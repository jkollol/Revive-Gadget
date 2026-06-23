import docx
d = docx.Document(r"C:\Users\jakar\OneDrive\Desktop\List_of_Figures_and_Tables.docx")
print("Total tables:", len(d.tables))
t = d.tables[2]
print(f"\n--- Abbreviation Table: {len(t.rows)} rows ---")
for r in t.rows:
    cells=[c.text.strip() for c in r.cells]
    print(" | ".join(cells))
