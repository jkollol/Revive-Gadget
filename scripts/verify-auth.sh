#!/usr/bin/env bash
#
# End-to-end verification of the GadgetHub auth surface.
#
#   ./scripts/verify-auth.sh                 # functional suite
#   ./scripts/verify-auth.sh --ratelimit     # also probe the auth rate limiter (burns the budget)
#
# Requires the API running on $API (default http://localhost:4000/api) and a
# seeded database (npm run db:setup) for the admin/customer accounts.
#
# NOTE: /auth/login and /auth/register are limited to 10 requests / 10 min per IP.
# This suite spends 9 of them. If you see unexpected 429s, restart the server —
# the limiter is in-memory and resets on boot.

set -uo pipefail

API="${API:-http://localhost:4000/api}"
ADMIN_EMAIL="admin@revivegadget.test"
ADMIN_PASS="Admin#1234"
CUST_EMAIL="alice@revivegadget.test"
CUST_PASS="Alice#1234"

RUN_RATELIMIT=0
[[ "${1:-}" == "--ratelimit" ]] && RUN_RATELIMIT=1

JAR="$(mktemp -d)"
trap 'rm -rf "$JAR"' EXIT

pass=0; fail=0; warn=0; skipped=0
G=$'\033[32m'; R=$'\033[31m'; Y=$'\033[33m'; DIM=$'\033[2m'; N=$'\033[0m'

ok()   { printf "  ${G}PASS${N}  %s\n" "$1"; pass=$((pass+1)); }
bad()  { printf "  ${R}FAIL${N}  %s\n    ${DIM}%s${N}\n" "$1" "$2"; fail=$((fail+1)); }
note() { printf "  ${Y}WARN${N}  %s\n    ${DIM}%s${N}\n" "$1" "$2"; warn=$((warn+1)); }
skip() { printf "  ${DIM}SKIP  %s (rate-limited)${N}\n" "$1"; skipped=$((skipped+1)); }
section() { printf "\n${N}== %s ==\n" "$1"; }

# expect EXPECTED_STATUS LABEL RESPONSE
# A 429 means the limiter ate the request, not that the assertion failed.
expect() {
  local want="$1" label="$2" got; got=$(status "$3")
  if [[ "$got" == "429" ]]; then skip "$label"; return 2; fi
  if [[ "$got" == "$want" ]]; then ok "$label ($got)"; return 0; fi
  bad "$label — expected $want" "got $got: $(body "$3" | head -c 200)"; return 1
}

# req METHOD PATH [JSON_BODY] [BEARER] [COOKIE_JAR]
# Emits "<http_status>\n<body>"
req() {
  local method="$1" path="$2" body="${3:-}" token="${4:-}" jar="${5:-}"
  local -a args=(-s -w $'\n%{http_code}' -X "$method" "$API$path" -H 'Content-Type: application/json')
  [[ -n "$body"  ]] && args+=(-d "$body")
  [[ -n "$token" ]] && args+=(-H "Authorization: Bearer $token")
  [[ -n "$jar"   ]] && args+=(-c "$jar" -b "$jar")
  curl "${args[@]}" 2>/dev/null
}

status() { tail -n1 <<<"$1"; }
body()   { sed '$d' <<<"$1"; }
jsonval() { sed -n "s/.*\"$2\"[[:space:]]*:[[:space:]]*\"\([^\"]*\)\".*/\1/p" <<<"$1" | head -1; }

# ---------------------------------------------------------------- reachability
section "Reachability"
health=$(curl -s -m 5 -w $'\n%{http_code}' "${API%/api}/health" 2>/dev/null)
if [[ "$(status "$health")" != "200" ]]; then
  printf "  ${R}FAIL${N}  API not reachable at %s\n" "${API%/api}/health"
  printf "    ${DIM}Start it with: docker compose up -d && npm run dev:server${N}\n"
  exit 1
fi
ok "API is up ($(status "$health"))"

# ------------------------------------------------------------------ input rules
section "Registration input validation"
NEWMAIL="verify+$(date +%s)@example.test"

r=$(req POST /auth/register '{"email":"not-an-email","password":"Str0ng#Pass1","fullName":"Bad Email"}')
expect 400 "malformed email rejected" "$r"

r=$(req POST /auth/register "{\"email\":\"short-$NEWMAIL\",\"password\":\"abc\",\"fullName\":\"Short Pass\"}")
expect 400 "password under 8 chars rejected" "$r"

# Policy probe: 8 chars but trivially weak. Schema only enforces length.
r=$(req POST /auth/register "{\"email\":\"weak-$NEWMAIL\",\"password\":\"password\",\"fullName\":\"Weak Pass\"}")
case "$(status "$r")" in
  201) note "'password' accepted as a valid password" \
            "auth.dto.ts enforces length only — no complexity check, no breached-password list" ;;
  429) skip "weak-password policy probe" ;;
  *)   ok "weak password rejected ($(status "$r"))" ;;
esac

# ------------------------------------------------------------------- happy path
section "Register → token → /me"
r=$(req POST /auth/register "{\"email\":\"$NEWMAIL\",\"password\":\"Str0ng#Pass1\",\"fullName\":\"Verify Bot\"}" "" "$JAR/new.txt")
if [[ "$(status "$r")" == "201" ]]; then
  ok "register returns 201"
  NEWTOK=$(jsonval "$(body "$r")" accessToken)
  [[ -n "$NEWTOK" ]] && ok "register returns an accessToken" || bad "no accessToken in register body" "$(body "$r")"

  if grep -q 'gh_refresh' "$JAR/new.txt" 2>/dev/null; then
    ok "refresh token set as a cookie"
    grep -q 'HttpOnly\|#HttpOnly' "$JAR/new.txt" && ok "refresh cookie is HttpOnly" \
      || note "refresh cookie not marked HttpOnly" "readable by JS — check auth.controller.ts refreshCookieOptions()"
  else
    bad "no gh_refresh cookie set" "$(cat "$JAR/new.txt" 2>/dev/null)"
  fi

  r=$(req POST /auth/register "{\"email\":\"$NEWMAIL\",\"password\":\"Str0ng#Pass1\",\"fullName\":\"Verify Bot\"}")
  expect 409 "duplicate email rejected" "$r"

  # Same address, different case. register() checks existence case-sensitively
  # but writes the lowercased email, so this path takes a different branch.
  r=$(req POST /auth/register "{\"email\":\"$(tr '[:lower:]' '[:upper:]' <<<"$NEWMAIL")\",\"password\":\"Str0ng#Pass1\",\"fullName\":\"Case Clash\"}")
  st=$(status "$r"); msg=$(jsonval "$(body "$r")" message)
  if [[ "$st" == "201" ]]; then
    bad "UPPERCASE duplicate created a second account" "case-insensitive uniqueness is broken"
  elif [[ "$st" == "429" ]]; then
    skip "case-variant duplicate probe"
  elif [[ "$msg" == *"Duplicate value"* ]]; then
    note "case-variant duplicate hits the DB constraint, not the app check" \
         "auth.service.ts:27 looks up input.email as typed but line 33 stores .toLowerCase() — leaks 'Duplicate value for: email' instead of the friendly 409"
  else
    ok "case-variant duplicate rejected cleanly ($st)"
  fi
elif [[ "$(status "$r")" == "429" ]]; then
  skip "register happy path"
  NEWTOK=""
else
  bad "register failed" "$(status "$r") — $(body "$r")"
  NEWTOK=""
fi

# ------------------------------------------------------------------------ login
section "Login"
r=$(req POST /auth/login "{\"email\":\"$CUST_EMAIL\",\"password\":\"$CUST_PASS\"}" "" "$JAR/cust.txt")
if [[ "$(status "$r")" == "200" ]]; then
  ok "seeded customer logs in (200)"
  CUSTTOK=$(jsonval "$(body "$r")" accessToken)
elif [[ "$(status "$r")" == "429" ]]; then
  skip "customer login"
  CUSTTOK=""
else
  bad "customer login failed" "$(status "$r") — did you run npm run db:setup?"
  CUSTTOK=""
fi

r=$(req POST /auth/login "{\"email\":\"$CUST_EMAIL\",\"password\":\"wrong-password\"}")
wrongpw_st=$(status "$r"); wrongpw_msg=$(jsonval "$(body "$r")" message)
expect 401 "wrong password rejected" "$r"

r=$(req POST /auth/login '{"email":"nobody-at-all@example.test","password":"wrong-password"}')
nouser_st=$(status "$r"); nouser_msg=$(jsonval "$(body "$r")" message)
expect 401 "unknown user rejected" "$r"

# Only meaningful if both probes actually reached the handler.
if [[ "$wrongpw_st" == "401" && "$nouser_st" == "401" ]]; then
  [[ "$wrongpw_msg" == "$nouser_msg" ]] \
    && ok "identical error for bad-password and unknown-user — no enumeration via response body" \
    || bad "error messages differ — user enumeration" "wrong-pw='$wrongpw_msg' vs no-user='$nouser_msg'"
else
  skip "user-enumeration comparison"
fi

# ------------------------------------------------------------- token integrity
section "Access token enforcement"
r=$(req GET /auth/me)
[[ "$(status "$r")" == "401" ]] && ok "/me without token → 401" || bad "/me unauthenticated should be 401" "got $(status "$r")"

r=$(req GET /auth/me "" "not-a-jwt")
[[ "$(status "$r")" == "401" ]] && ok "/me with garbage token → 401" || bad "garbage token should be 401" "got $(status "$r")"

if [[ -n "$CUSTTOK" ]]; then
  r=$(req GET /auth/me "" "$CUSTTOK")
  [[ "$(status "$r")" == "200" ]] && ok "/me with valid token → 200" || bad "/me with valid token should be 200" "$(status "$r") — $(body "$r")"

  # Flip the last character of the signature.
  sig="${CUSTTOK##*.}"; last="${sig: -1}"; repl='A'; [[ "$last" == "A" ]] && repl='B'
  r=$(req GET /auth/me "" "${CUSTTOK%?}$repl")
  [[ "$(status "$r")" == "401" ]] && ok "tampered signature → 401" || bad "tampered signature should be 401" "got $(status "$r")"

  # alg:none forgery — header {"alg":"none","typ":"JWT"}, admin payload, empty signature.
  hdr=$(printf '{"alg":"none","typ":"JWT"}' | base64 | tr -d '=\n' | tr '/+' '_-')
  pl=$(printf '{"sub":"forged","role":"ADMIN","email":"forged@evil.test"}' | base64 | tr -d '=\n' | tr '/+' '_-')
  r=$(req GET /auth/me "" "$hdr.$pl.")
  [[ "$(status "$r")" == "401" ]] && ok "alg:none forgery → 401" \
    || bad "alg:none forgery accepted" "CRITICAL — got $(status "$r")"

  # Header parsing: correct token, wrong scheme.
  raw=$(curl -s -w $'\n%{http_code}' -X GET "$API/auth/me" -H "Authorization: $CUSTTOK" 2>/dev/null)
  [[ "$(status "$raw")" == "401" ]] && ok "token without 'Bearer ' prefix → 401" || bad "bare token should be 401" "got $(status "$raw")"
fi

# --------------------------------------------------------------------- refresh
section "Refresh + logout"
if grep -q 'gh_refresh' "$JAR/cust.txt" 2>/dev/null; then
  cp "$JAR/cust.txt" "$JAR/stolen.txt"   # snapshot the cookie for the revocation test

  r=$(req POST /auth/refresh '{}' "" "$JAR/cust.txt")
  if expect 200 "refresh via cookie" "$r"; then
    [[ -n "$(jsonval "$(body "$r")" accessToken)" ]] && ok "refresh returns a fresh accessToken" \
      || bad "refresh returned no accessToken" "$(body "$r")"
  fi

  r=$(req POST /auth/refresh '{"refreshToken":"forged.refresh.token"}')
  [[ "$(status "$r")" =~ ^(400|401)$ ]] && ok "forged refresh token rejected ($(status "$r"))" \
    || bad "forged refresh token should be 400/401" "got $(status "$r")"

  r=$(req POST /auth/logout '{}' "" "$JAR/cust.txt")
  expect 200 "logout" "$r"

  # Replay the pre-logout cookie. Stateless JWTs with no denylist stay valid.
  r=$(req POST /auth/refresh '{}' "" "$JAR/stolen.txt")
  if [[ "$(status "$r")" == "200" ]]; then
    note "pre-logout refresh token still works after logout" \
         "logout only clears the cookie — the JWT itself stays valid for JWT_REFRESH_TTL (7d). There is no server-side denylist, so a stolen refresh token survives logout and cannot be revoked."
  else
    ok "pre-logout refresh token rejected after logout ($(status "$r"))"
  fi
else
  skip "refresh/logout suite (no refresh cookie — login did not succeed)"
fi

# ----------------------------------------------------------------- authz / RBAC
section "Authorization (RBAC + object ownership)"
r=$(req GET /cart)
[[ "$(status "$r")" == "401" ]] && ok "GET /cart unauthenticated → 401" || bad "cart should require auth" "got $(status "$r")"

r=$(req POST /products '{"name":"Anon Product"}')
[[ "$(status "$r")" == "401" ]] && ok "POST /products unauthenticated → 401" || bad "product create should require auth" "got $(status "$r")"

if [[ -n "$CUSTTOK" ]]; then
  r=$(req POST /products '{"name":"Escalation Test","slug":"escalation-test","brand":"X","model":"Y","category":"Z","basePrice":"100","type":"NEW"}' "$CUSTTOK")
  st=$(status "$r")
  if [[ "$st" == "403" ]]; then
    ok "customer creating a product → 403"
  elif [[ "$st" == "401" ]]; then
    note "customer hitting an admin route gets 401, not 403" \
         "middleware/auth.ts:45 requireRole() uses unauthorized(); forbidden() exists in utils/errors.ts. The web client treats 401 as 'session expired' and logs the user out."
  elif [[ "$st" =~ ^2 ]]; then
    bad "customer created a product" "CRITICAL privilege escalation — got $st"
  else
    ok "customer blocked from product create ($st)"
  fi

  r=$(req PATCH /orders/some-order-id/status '{"status":"DELIVERED"}' "$CUSTTOK")
  [[ ! "$(status "$r")" =~ ^2 ]] && ok "customer cannot patch order status ($(status "$r"))" \
    || bad "customer patched an order status" "CRITICAL — got $(status "$r")"
fi

# Cross-account object access: read the admin's order as the customer.
r=$(req POST /auth/login "{\"email\":\"$ADMIN_EMAIL\",\"password\":\"$ADMIN_PASS\"}")
if [[ "$(status "$r")" == "200" ]]; then
  ok "seeded admin logs in (200)"
  ADMINTOK=$(jsonval "$(body "$r")" accessToken)
  r=$(req GET /orders "" "$ADMINTOK")
  victim=$(sed -n 's/.*"id"[[:space:]]*:[[:space:]]*"\([^"]*\)".*/\1/p' <<<"$(body "$r")" | head -1)
  if [[ -n "$victim" && -n "$CUSTTOK" ]]; then
    r=$(req GET "/orders/$victim" "" "$CUSTTOK")
    st=$(status "$r")
    if [[ "$st" =~ ^2 ]]; then
      # Could legitimately be Alice's own order; confirm the owner differs.
      if grep -q "$CUST_EMAIL" <<<"$(body "$r")"; then
        ok "order lookup scoped to owner (returned the customer's own order)"
      else
        bad "customer read another user's order" "CRITICAL IDOR on GET /orders/$victim"
      fi
    else
      ok "cross-account order read blocked ($st)"
    fi
  else
    note "order IDOR probe skipped" "no orders in the seed data — place one, then re-run"
  fi

  # Address IDOR: the seed gives the customer an address. Admin must not be able
  # to mutate it through the /users/me/* routes, which scope by req.user.id.
  if [[ -n "$CUSTTOK" ]]; then
    r=$(req GET /users/me/addresses "" "$CUSTTOK")
    if [[ "$(status "$r")" == "500" ]]; then
      bad "GET /users/me/addresses returns 500" \
          "users.service.ts:19 orders by createdAt, which does not exist on the Address model (schema.prisma). The account page cannot list addresses."
    else
      ok "GET /users/me/addresses responds ($(status "$r"))"
    fi

    # Source the address id from /auth/me, which embeds addresses and works.
    addr=$(req GET /auth/me "" "$CUSTTOK" | sed -n 's/.*"addresses":\[{"id":"\([^"]*\)".*/\1/p' | head -1)
    if [[ -n "$addr" ]]; then
      r=$(req DELETE "/users/me/addresses/$addr" "" "$ADMINTOK")
      st=$(status "$r")
      if [[ "$st" =~ ^2 ]]; then
        bad "admin deleted the customer's address" "IDOR — DELETE /users/me/addresses/$addr returned $st"
      else
        ok "cross-account address delete blocked ($st)"
      fi

      # Confirm it survived.
      grep -q "$addr" <<<"$(body "$(req GET /auth/me "" "$CUSTTOK")")" \
        && ok "customer's address intact after the cross-account attempt" \
        || bad "customer's address disappeared" "the cross-account delete took effect"
    else
      note "address IDOR probe skipped" "no address on the seeded customer"
    fi
  fi
else
  if [[ "$(status "$r")" == "429" ]]; then
    skip "admin login + IDOR probe"
  else
    bad "admin login failed" "$(status "$r") — check the seeded admin account"
  fi

fi

# ------------------------------------------------------------------ rate limit
if [[ "$RUN_RATELIMIT" == "1" ]]; then
  section "Rate limiting"
  got429=0
  for i in $(seq 1 14); do
    r=$(req POST /auth/login '{"email":"ratelimit@example.test","password":"wrong-password"}')
    [[ "$(status "$r")" == "429" ]] && { got429=1; ok "login limiter tripped (429) — $i extra attempt(s) after the ~9 this suite already spent"; break; }
  done
  [[ "$got429" == "1" ]] || bad "no 429 after 14 failed logins" "authLimiter may not be applied"

  r=$(req POST /auth/refresh '{"refreshToken":"x"}')
  note "/auth/refresh has no authLimiter" \
       "auth.routes.ts:10 — only the global 100/15min apiLimiter applies, so refresh tokens can be brute-forced 10x faster than login"
else
  section "Rate limiting"
  printf "  ${DIM}skipped — re-run with --ratelimit (spends the 10/10min login budget)${N}\n"
fi

# ----------------------------------------------------------------------- report
printf "\n${N}== Summary ==\n"
printf "  ${G}%d passed${N}   ${R}%d failed${N}   ${Y}%d warnings${N}   ${DIM}%d skipped${N}\n" \
  "$pass" "$fail" "$warn" "$skipped"
if [[ "$skipped" -gt 0 ]]; then
  printf "  ${DIM}Skips are rate-limit collateral (10 login+register / 10 min per IP).\n  Restart the API to reset the in-memory limiter, then re-run.${N}\n"
fi
printf "\n"
[[ "$fail" -gt 0 ]] && exit 1
exit 0
