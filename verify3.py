import docx
d = docx.Document(r"C:\Users\jakar\OneDrive\Desktop\List_of_Figures_and_Tables.docx")
print("Total tables:", len(d.tables))
t = d.tables[3]
print(f"\n--- Appendices Table: {len(t.rows)} rows ---")
for r in t.rows:
    cells=[c.text.strip() for c in r.cells]
    # truncate description for display
    cells[2] = cells[2][:60] + "..." if len(cells[2])>60 else cells[2]
    print(" | ".join(cells))
