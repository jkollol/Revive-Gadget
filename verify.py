import docx
d = docx.Document(r"C:\Users\jakar\OneDrive\Desktop\List_of_Figures_and_Tables.docx")
print("Tables:", len(d.tables))
for ti, t in enumerate(d.tables):
    print(f"\n--- Table {ti+1}: {len(t.rows)} rows ---")
    for r in t.rows:
        cells=[c.text.strip() for c in r.cells]
        print(" | ".join(cells))
