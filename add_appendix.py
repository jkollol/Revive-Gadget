from docx import Document
from docx.shared import Pt
from docx.enum.text import WD_ALIGN_PARAGRAPH
from docx.enum.table import WD_TABLE_ALIGNMENT
from docx.oxml.ns import qn
from docx.oxml import OxmlElement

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

doc.add_page_break()
p = doc.add_paragraph()
r = p.add_run('LIST OF APPENDICES')
r.bold = True
r.font.size = Pt(16)
r.font.name = 'Times New Roman'

appendices = [
    ('A', 'Dataset Schema and Full Variable Dictionary',
     'Complete description of the Gym Members Exercise Tracking dataset: all 14 input features and the target variable (Calories Burned), including variable names, data types, units, admissible ranges, source/measurement method, and the 973-record sample composition (511 M / 462 F; Beginner / Intermediate / Expert; Strength / Cardio / Yoga / HIIT).'),
    ('B', 'Extended Exploratory Data Analysis',
     'Supplementary EDA not included in the main text: per-feature univariate distributions, density plots by experience level, pairwise feature pair-plots stratified by workout type, and outlier-inspection plots.'),
    ('C', 'Complete Model Evaluation Output',
     'Full numerical results behind the reported summary metrics: per-fold cross-validation scores for all four models, complete residual diagnostics (residual histogram and Q-Q plot for Gradient Boosting), and the Linear Regression coefficient table with standard errors and significance.'),
    ('D', 'Extended SHAP Interpretability Results',
     'Additional SHAP artefacts for the Gradient Boosting model: local force/waterfall plots for representative individual predictions (beginner vs. expert, low vs. high BMI), interaction dependence plots for secondary features (e.g., Experience Level, Fat Percentage), and the SHAP feature-importance variance table.'),
    ('E', 'Machine Learning Pipeline — Source Code',
     'Annotated Python source code for the full reproducible pipeline: data loading and preprocessing (encoding, scaling), 80/20 split with random_state=42, training of Linear Regression, Decision Tree, Random Forest and Gradient Boosting, 5-fold cross-validation, evaluation, and TreeSHAP generation (summary, dependence, waterfall plots).'),
    ('F', 'Reproducibility Statement',
     'Computational environment and reproducibility details: Python version, library versions (pandas, scikit-learn, xgboost/GradientBoostingRegressor, shap, matplotlib, numpy), random seeds (random_state=42), hardware specification, dataset access link / DOI, and a GitHub repository link for the code (if applicable).'),
]

t = doc.add_table(rows=1, cols=4)
t.style = 'Table Grid'
t.alignment = WD_TABLE_ALIGNMENT.CENTER
hdr = t.rows[0].cells
set_cell_text(hdr[0], 'No.', bold=True, size=12, align='center')
set_cell_text(hdr[1], 'Appendix Title', bold=True, size=12)
set_cell_text(hdr[2], 'Description', bold=True, size=12)
set_cell_text(hdr[3], 'Page', bold=True, size=12, align='center')
for c in hdr:
    shade_cell(c, 'D9E2F3')

for no, title, desc in appendices:
    cells = t.add_row().cells
    set_cell_text(cells[0], no, bold=True, align='center')
    set_cell_text(cells[1], title, bold=True)
    set_cell_text(cells[2], desc)
    set_cell_text(cells[3], '', align='center')

for row in t.rows:
    row.cells[0].width = Pt(36)
    row.cells[1].width = Pt(150)
    row.cells[2].width = Pt(260)
    row.cells[3].width = Pt(36)

doc.add_paragraph()
note = doc.add_paragraph()
nr = note.add_run('Note: ')
nr.bold = True
nr.font.size = Pt(10)
nr2 = note.add_run('These appendices are not yet present in final (444).docx (the document ends after the References and the MDI feature-importance table). Add the corresponding Appendix A-F sections to the thesis before inserting this list, then fill the Page column.')
nr2.font.size = Pt(10)
nr2.italic = True

doc.save(path)
print("SAVED. Total tables now:", len(doc.tables))
