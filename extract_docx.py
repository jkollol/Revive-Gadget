import docx

path = r"C:\Users\jakar\OneDrive\Desktop\Research Paper\final.docx"
doc = docx.Document(path)

out_lines = []
for i, p in enumerate(doc.paragraphs):
    style = p.style.name if p.style else ""
    text = p.text.strip()
    if text:
        out_lines.append(f"[{style}] {text}")

# Also extract tables
for ti, table in enumerate(doc.tables):
    out_lines.append(f"\n===== TABLE {ti+1} =====")
    for row in table.rows:
        cells = [c.text.strip().replace("\n", " ") for c in row.cells]
        out_lines.append(" | ".join(cells))

full_text = "\n".join(out_lines)
print(f"TOTAL PARAGRAPHS WITH TEXT: {sum(1 for l in out_lines if l.startswith('['))}")
print(f"TOTAL TABLES: {len(doc.tables)}")
print(f"TOTAL CHARS: {len(full_text)}")
print("=" * 80)
print(full_text[:8000])
