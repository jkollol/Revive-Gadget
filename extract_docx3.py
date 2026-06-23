import docx

path = r"C:\Users\jakar\OneDrive\Desktop\final (444).docx"
doc = docx.Document(path)

out_lines = []
para_count = 0
for p in doc.paragraphs:
    style = p.style.name if p.style else ""
    text = p.text.strip()
    if text:
        para_count += 1
        out_lines.append(f"[{para_count}|{style}] {text}")

# tables
table_count = 0
for ti, table in enumerate(doc.tables):
    table_count += 1
    out_lines.append(f"\n===== TABLE_OBJECT_{ti+1} =====")
    for row in table.rows:
        cells = [c.text.strip().replace("\n", " ") for c in row.cells]
        out_lines.append(" | ".join(cells))

full_text = "\n".join(out_lines)
with open(r"C:\Users\jakar\ZCodeProject\thesis_444.txt", "w", encoding="utf-8") as f:
    f.write(full_text)
print("Paragraphs:", para_count, "Tables:", table_count, "Chars:", len(full_text))
