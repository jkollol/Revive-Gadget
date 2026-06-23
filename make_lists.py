from docx import Document
from docx.shared import Pt, RGBColor
from docx.enum.text import WD_ALIGN_PARAGRAPH
from docx.enum.table import WD_TABLE_ALIGNMENT
from docx.oxml.ns import qn
from docx.oxml import OxmlElement

doc = Document()

# Set base font
style = doc.styles['Normal']
style.font.name = 'Times New Roman'
style.font.size = Pt(12)

def shade_cell(cell, fill):
    tcPr = cell._tc.get_or_add_tcPr()
    shd = OxmlElement('w:shd')
    shd.set(qn('w:val'), 'clear')
    shd.set(qn('w:color'), 'auto')
    shd.set(qn('w:fill'), fill)
    tcPr.append(shd)

def set_cell_text(cell, text, bold=False, size=11, color=None, align='left'):
    cell.text = ''
    p = cell.paragraphs[0]
    if align == 'center':
        p.alignment = WD_ALIGN_PARAGRAPH.CENTER
    r = p.add_run(text)
    r.bold = bold
    r.font.size = Pt(size)
    r.font.name = 'Times New Roman'
    if color:
        r.font.color.rgb = color
    return cell

def add_heading(text, size=16):
    p = doc.add_paragraph()
    p.alignment = WD_ALIGN_PARAGRAPH.LEFT
    r = p.add_run(text)
    r.bold = True
    r.font.size = Pt(size)
    r.font.name = 'Times New Roman'
    p.space_after = Pt(6)
    return p

# ===================== LIST OF FIGURES =====================
add_heading('LIST OF FIGURES', 16)

figures = [
    ('1',  'Research Methodology Flowchart'),
    ('2',  '[MISSING IN DOCUMENT — no Figure 2 caption present]'),
    ('3',  'Calorie Expenditure by Workout Type — Box Plot (N=973)'),
    ('4',  'Mean Calorie Expenditure by Experience Level (Error bars = ±1 SD)'),
    ('5',  'Pearson Correlation Heatmap — All Numerical Features and Target Variable'),
    ('6',  'Actual vs. Predicted Calorie Expenditure — Gradient Boosting (Test Set, N=195)'),
    ('7',  'Residual Plot — Gradient Boosting (Test Set; no systematic bias detected)'),
    ('8',  'Cross-Model Performance Comparison (Test R², CV R², and Normalised Accuracy)'),
    ('9',  'Random Forest Feature Importance — Mean Decrease in Impurity (14 features)'),
    ('10', 'SHAP Summary Plot — Gradient Boosting (Test Set N=195; features in global importance order)'),
    ('11', 'SHAP Dependence Plot — Session Duration and its Interaction with Avg_BPM'),
]

t1 = doc.add_table(rows=1, cols=3)
t1.style = 'Table Grid'
t1.alignment = WD_TABLE_ALIGNMENT.CENTER
hdr = t1.rows[0].cells
set_cell_text(hdr[0], 'No.', bold=True, size=12, align='center')
set_cell_text(hdr[1], 'Figure Caption', bold=True, size=12)
set_cell_text(hdr[2], 'Page', bold=True, size=12, align='center')
for c in hdr:
    shade_cell(c, 'D9E2F3')

# set column widths
for row in t1.rows:
    row.cells[0].width = Pt(40)
    row.cells[1].width = Pt(380)
    row.cells[2].width = Pt(40)

for num, cap in figures:
    cells = t1.add_row().cells
    set_cell_text(cells[0], num, align='center')
    set_cell_text(cells[1], cap)
    set_cell_text(cells[2], '', align='center')

# widen again after adding rows
for row in t1.rows:
    row.cells[0].width = Pt(40)
    row.cells[1].width = Pt(380)
    row.cells[2].width = Pt(40)

doc.add_paragraph()

# ===================== LIST OF TABLES =====================
add_heading('LIST OF TABLES', 16)

tables_list = [
    ('1', 'Literature Review Summary — 15 Selected Key Papers, 2019–2026'),
    ('2', 'Dataset Description — 14 Input Features and Target Variable'),
    ('3', 'Machine Learning Models and Key Hyperparameters'),
    ('4', 'Descriptive Statistics of Numerical Features and Target Variable (text refers to this as “Table 5”)'),
    ('5', 'Calorie Expenditure by Workout Type (Count, Share, Mean, SD, Min, Max)'),
    ('6', 'Pearson Correlation Coefficients Between Features and Calories Burned'),
    ('7', 'Cross-Model Performance Comparison (Test R², MAE, RMSE, CV R², Rank)'),
    ('8', 'Random Forest Feature Importance — Mean Decrease in Impurity (MDI)'),
]

t2 = doc.add_table(rows=1, cols=3)
t2.style = 'Table Grid'
t2.alignment = WD_TABLE_ALIGNMENT.CENTER
hdr2 = t2.rows[0].cells
set_cell_text(hdr2[0], 'No.', bold=True, size=12, align='center')
set_cell_text(hdr2[1], 'Table Caption', bold=True, size=12)
set_cell_text(hdr2[2], 'Page', bold=True, size=12, align='center')
for c in hdr2:
    shade_cell(c, 'D9E2F3')

for num, cap in tables_list:
    cells = t2.add_row().cells
    set_cell_text(cells[0], num, align='center')
    set_cell_text(cells[1], cap)
    set_cell_text(cells[2], '', align='center')

for row in t2.rows:
    row.cells[0].width = Pt(40)
    row.cells[1].width = Pt(380)
    row.cells[2].width = Pt(40)

doc.add_paragraph()

# Note
note = doc.add_paragraph()
nr = note.add_run('Note: ')
nr.bold = True
nr.font.size = Pt(10)
nr2 = note.add_run('In the current document only “Table 1” carries a formal caption. Table numbers 2–8 above are assigned by order of appearance in the body and should be added as captions above the corresponding tables. Figure 2 has no caption in the document (numbering jumps Figure 1 → Figure 3), and Figure 12 is referenced in text but is not present. Fill the Page column after finalising pagination.')
nr2.font.size = Pt(10)
nr2.italic = True

out = r"C:\Users\jakar\OneDrive\Desktop\List_of_Figures_and_Tables.docx"
doc.save(out)
print("SAVED:", out)
