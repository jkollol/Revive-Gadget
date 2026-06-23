from docx import Document
from docx.shared import Pt, RGBColor
from docx.enum.text import WD_ALIGN_PARAGRAPH
from docx.enum.table import WD_TABLE_ALIGNMENT
from docx.oxml.ns import qn
from docx.oxml import OxmlElement

# Open the existing lists file to append the abbreviation table
path = r"C:\Users\jakar\OneDrive\Desktop\List_of_Figures_and_Tables.docx"
doc = Document(path)

def shade_cell(cell, fill):
    tcPr = cell._tc.get_or_add_tcPr()
    shd = OxmlElement('w:shd')
    shd.set(qn('w:val'), 'clear')
    shd.set(qn('w:color'), 'auto')
    shd.set(qn('w:fill'), fill)
    tcPr.append(shd)

def set_cell_text(cell, text, bold=False, size=11, align='left'):
    cell.text = ''
    p = cell.paragraphs[0]
    if align == 'center':
        p.alignment = WD_ALIGN_PARAGRAPH.CENTER
    r = p.add_run(text)
    r.bold = bold
    r.font.size = Pt(size)
    r.font.name = 'Times New Roman'
    return cell

# page break then heading
doc.add_page_break()
p = doc.add_paragraph()
r = p.add_run('LIST OF ABBREVIATIONS')
r.bold = True
r.font.size = Pt(16)
r.font.name = 'Times New Roman'

abbreviations = [
    ('AI',        'Artificial Intelligence'),
    ('BMI',       'Body Mass Index'),
    ('BPM',       'Beats Per Minute'),
    ('CV',        'Cross-Validation'),
    ('DT',        'Decision Tree'),
    ('EU',        'European Union'),
    ('FL',        'Federated Learning'),
    ('GB',        'Gradient Boosting'),
    ('HIIT',      'High-Intensity Interval Training'),
    ('HR',        'Heart Rate'),
    ('LR',        'Linear Regression'),
    ('LSTM',      'Long Short-Term Memory'),
    ('MAE',       'Mean Absolute Error'),
    ('MDI',       'Mean Decrease in Impurity'),
    ('MET',       'Metabolic Equivalent of Task'),
    ('ML',        'Machine Learning'),
    ('MLP',       'Multi-Layer Perceptron'),
    ('MSE',       'Mean Squared Error'),
    ('OLS',       'Ordinary Least Squares'),
    ('PPG',       'Photoplethysmography'),
    ('R\u00b2',   'Coefficient of Determination'),
    ('RF',        'Random Forest'),
    ('RMSE',      'Root Mean Squared Error'),
    ('RMR',       'Resting Metabolic Rate'),
    ('SD',        'Standard Deviation'),
    ('SHAP',      'SHapley Additive exPlanations'),
    ('TreeSHAP',  'Tree-based SHAP algorithm'),
    ('VO\u2082max','Maximal Oxygen Uptake (Maximal Oxygen Consumption)'),
    ('WHO',       'World Health Organization'),
    ('XAI',       'Explainable Artificial Intelligence'),
]

t = doc.add_table(rows=1, cols=2)
t.style = 'Table Grid'
t.alignment = WD_TABLE_ALIGNMENT.CENTER
hdr = t.rows[0].cells
set_cell_text(hdr[0], 'Abbreviation', bold=True, size=12, align='center')
set_cell_text(hdr[1], 'Full Form', bold=True, size=12)
for c in hdr:
    shade_cell(c, 'D9E2F3')

for abbr, full in abbreviations:
    cells = t.add_row().cells
    set_cell_text(cells[0], abbr, bold=True, align='center')
    set_cell_text(cells[1], full)

# column widths
for row in t.rows:
    row.cells[0].width = Pt(120)
    row.cells[1].width = Pt(340)

doc.save(path)
print("SAVED with abbreviation table:", path)
print("Total tables now:", len(doc.tables))
