import docx

path = r"C:\Users\jakar\OneDrive\Desktop\Research Paper\final.docx"
doc = docx.Document(path)

out_lines = []
for p in doc.paragraphs:
    style = p.style.name if p.style else ""
    text = p.text.strip()
    if text:
        out_lines.append(f"[{style}] {text}")

# Tables
for ti, table in enumerate(doc.tables):
    out_lines.append(f"\n===== TABLE {ti+1} =====")
    for row in table.rows:
        cells = [c.text.strip().replace("\n", " ") for c in row.cells]
        out_lines.append(" | ".join(cells))

full_text = "\n".join(out_lines)
# Write to file for full inspection
with open(r"C:\Users\jakar\ZCodeProject\thesis_full.txt", "w", encoding="utf-8") as f:
    f.write(full_text)
print("WROTE FILE. Total chars:", len(full_text))
