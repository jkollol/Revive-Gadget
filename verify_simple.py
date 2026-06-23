import docx
d = docx.Document(r"C:\Users\jakar\OneDrive\Desktop\Appendices_Simple.docx")

print("Total paragraphs:", len(d.paragraphs))
print("Total tables:", len(d.tables))
print()

# Print all headings (bold 11pt runs) and table counts per section
heading_count = 0
for p in d.paragraphs:
    for r in p.runs:
        if r.bold and r.font.size and r.font.size <= 1400:  # 11pt = 1400 EMU
            heading_count += 1
            print(f"  H{heading_count}: {p.text[:80]}")

print(f"\nTotal appendix headings: {heading_count}")
print(f"Total tables: {len(d.tables)}")

# Check each table
for i, t in enumerate(d.tables):
    print(f"\n  Table {i+1}: {len(t.rows)} rows x {len(t.columns)} cols")
    header = [c.text.strip() for c in t.rows[0].cells]
    print(f"    Headers: {header}")
