/** Parse +page +limit from query, with sane bounds. */
export function parsePagination(query: Record<string, unknown>): {
  page: number;
  limit: number;
  skip: number;
  take: number;
} {
  const page = clampInt(query.page, 1, 1, 1_000_000);
  const limit = clampInt(query.limit, 20, 1, 100);
  return { page, limit, skip: (page - 1) * limit, take: limit };
}

function clampInt(value: unknown, def: number, min: number, max: number): number {
  const n = Number(value);
  if (!Number.isFinite(n)) return def;
  const int = Math.trunc(n);
  return Math.min(max, Math.max(min, int));
}

export function paginatedResult<T>(
  rows: T[],
  total: number,
  page: number,
  limit: number,
) {
  return {
    data: rows,
    pagination: {
      page,
      limit,
      total,
      totalPages: Math.ceil(total / limit) || 0,
      hasNext: page * limit < total,
      hasPrev: page > 1,
    },
  };
}
