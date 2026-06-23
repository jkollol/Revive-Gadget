from docx import Document
from docx.shared import Pt, RGBColor
from docx.enum.text import WD_ALIGN_PARAGRAPH
from docx.enum.table import WD_TABLE_ALIGNMENT
from docx.oxml.ns import qn
from docx.oxml import OxmlElement

doc = Document()

# Global style
style = doc.styles['Normal']
style.font.name = 'Times New Roman'
style.font.size = Pt(12)
style.paragraph_format.space_after = Pt(6)

for s in doc.sections:
    s.top_margin = Pt(72)
    s.bottom_margin = Pt(72)
    s.left_margin = Pt(72)
    s.right_margin = Pt(72)

def title(text):
    p = doc.add_paragraph()
    p.space_before = Pt(18)
    p.space_after = Pt(8)
    r = p.add_run(text)
    r.bold = True
    r.font.size = Pt(11)
    r.font.name = 'Times New Roman'
    return p

def body(text, size=12, bold=False, italic=False):
    p = doc.add_paragraph()
    p.alignment = WD_ALIGN_PARAGRAPH.JUSTIFY
    r = p.add_run(text)
    r.font.size = Pt(size)
    r.font.name = 'Times New Roman'
    r.bold = bold
    r.italic = italic
    return p

def code(text):
    p = doc.add_paragraph()
    p.paragraph_format.space_before = Pt(2)
    p.paragraph_format.space_after = Pt(2)
    # Google Colab monospace style: Courier New 10pt, dark grey
    r = p.add_run(text)
    r.font.name = 'Courier New'
    r.font.size = Pt(10)
    r.font.color.rgb = RGBColor(0x2D, 0x2D, 0x2D)
    return p

def shade(cell, fill):
    tcPr = cell._tc.get_or_add_tcPr()
    shd = OxmlElement('w:shd')
    shd.set(qn('w:val'), 'clear')
    shd.set(qn('w:color'), 'auto')
    shd.set(qn('w:fill'), fill)
    tcPr.append(shd)

def set_cell(cell, text, bold=False, size=11, align='left', fill=None):
    cell.text = ''
    p = cell.paragraphs[0]
    if align == 'center':
        p.alignment = WD_ALIGN_PARAGRAPH.CENTER
    r = p.add_run(str(text))
    r.bold = bold
    r.font.size = Pt(size)
    r.font.name = 'Times New Roman'
    if fill:
        shade(cell, fill)

def make_table(headers, rows, widths=None, sz=10):
    t = doc.add_table(rows=1, cols=len(headers))
    t.style = 'Table Grid'
    t.alignment = WD_TABLE_ALIGNMENT.CENTER
    for i, h in enumerate(headers):
        set_cell(t.rows[0].cells[i], h, bold=True, size=sz, align='center', fill='D9E2F3')
    for row in rows:
        cells = t.add_row().cells
        for i, v in enumerate(row):
            set_cell(cells[i], v, size=sz, align='center' if i > 0 else 'left')
    if widths:
        for r in t.rows:
            for i, w in enumerate(widths):
                r.cells[i].width = Pt(w)
    return t

def fig_placeholder(text):
    p = doc.add_paragraph()
    p.alignment = WD_ALIGN_PARAGRAPH.CENTER
    p.space_before = Pt(12)
    p.space_after = Pt(4)
    r = p.add_run(text)
    r.bold = True
    r.italic = True
    r.font.size = Pt(11)
    r.font.name = 'Times New Roman'

def fig_box(text):
    p = doc.add_paragraph()
    p.alignment = WD_ALIGN_PARAGRAPH.CENTER
    p.space_before = Pt(6)
    p.space_after = Pt(6)
    r = p.add_run(text)
    r.font.size = Pt(10)
    r.italic = True
    r.font.name = 'Times New Roman'
    r.font.color.rgb = RGBColor(128, 128, 128)

# ======================================================================
# COVER
# ======================================================================
for _ in range(4):
    doc.add_paragraph()
p = doc.add_paragraph()
p.alignment = WD_ALIGN_PARAGRAPH.CENTER
r = p.add_run('APPENDICES')
r.bold = True
r.font.size = Pt(22)
r.font.name = 'Times New Roman'
doc.add_paragraph()
p = doc.add_paragraph()
p.alignment = WD_ALIGN_PARAGRAPH.CENTER
r = p.add_run('Interpretable and Comparative Machine Learning Analysis\nof Calorie Expenditure Using Physiological and Exercise Features')
r.font.size = Pt(12)
r.font.name = 'Times New Roman'
doc.add_paragraph()
p = doc.add_paragraph()
p.alignment = WD_ALIGN_PARAGRAPH.CENTER
r = p.add_run('Jakaria Kollol')
r.font.size = Pt(12)
r.font.name = 'Times New Roman'
p = doc.add_paragraph()
p.alignment = WD_ALIGN_PARAGRAPH.CENTER
r = p.add_run('ID: 222-35-1184')
r.font.size = Pt(11)
r.font.name = 'Times New Roman'
doc.add_page_break()

# ======================================================================
# APPENDIX A — DATASET OVERVIEW
# ======================================================================
title('Appendix A — Dataset Overview')
body('This appendix presents the initial data inspection code and the Gym Members Exercise Tracking dataset '
     'structure. The dataset was loaded using pandas and inspected for shape, data types, and missing values.')
body('')
body('Code:', bold=True)
code('import pandas as pd')
code('df = pd.read_csv(\'/content/dataset.csv\')')
code('print(df.head())')
code('print(df.info())')
body('')
make_table(
    ['Property', 'Value'],
    [
        ['Dataset name', 'Gym Members Exercise Tracking'],
        ['Total records', '973'],
        ['Total columns', '15 (14 features + 1 target)'],
        ['Missing values', '0'],
        ['Target variable', 'Calories_Burned (kcal)'],
        ['Categorical features', 'Gender (Male/Female), Workout_Type (Strength/Cardio/Yoga/HIIT)'],
        ['Numerical features', 'Age, Weight, Height, Max_BPM, Avg_BPM, Resting_BPM,'],
        ['', 'Session_Duration, Fat_Percentage, Water_Intake, Workout_Frequency,'],
        ['', 'Experience_Level, BMI'],
    ],
    widths=[120, 340], sz=10
)

doc.add_page_break()

# ======================================================================
# APPENDIX B — EXPLORATORY DATA ANALYSIS
# ======================================================================
title('Appendix B — Exploratory Data Analysis (EDA)')
body('This appendix contains the visualisation code and output descriptions for three EDA figures: '
     'calorie expenditure by workout type (box plot), by experience level (bar chart with error bars), '
     'and the full Pearson correlation heatmap.')

title('B.1 — Calorie Expenditure by Workout Type (Figure 2)')
body('A box plot was generated to compare the distribution of Calories_Burned across the four workout '
     'modalities. The y-axis was set to 200\u20131900 kcal to capture the full range.')
body('')
body('Code:', bold=True)
code('plt.figure(figsize=(10, 7))')
code('sns.boxplot(x=\'Workout_Type\', y=\'Calories_Burned\', data=df, palette=\'viridis\')')
code('plt.title(\'Figure 2 \u2014 Calorie Expenditure by Workout Type \u2014 Box Plot (N = 973)\', fontsize=16)')
code('plt.xlabel(\'Workout Type\', fontsize=12)')
code('plt.ylabel(\'kcal 200\u20131900\', fontsize=12)')
code('plt.ylim(200, 1900)')
code('plt.grid(axis=\'y\', linestyle=\'--\', alpha=0.7)')
code('plt.tight_layout()')
code('plt.show()')
body('')
fig_placeholder('[FIGURE 2 — Calorie Expenditure by Workout Type — Box Plot (N = 973)]')
fig_box('(Insert exported PNG from Google Colab here)')
body('The box plot shows comparable median expenditures across all four workout types. HIIT exhibits a '
     'slightly higher median (~926 kcal), followed by Strength (~911 kcal), Yoga (~903 kcal), and '
     'Cardio (~885 kcal). The between-modality range is small (~41 kcal), while within-modality spread '
     'is large, confirming that execution quality matters more than modality choice.')

doc.add_paragraph()
title('B.2 — Calorie Expenditure by Experience Level (Figure 3)')
body('A bar chart with standard deviation error bars displays mean calorie expenditure across the three '
     'experience levels. Each bar is annotated with the exact mean value.')
body('')
body('Code:', bold=True)
code('means = df.groupby(\'Experience_Level\')[\'Calories_Burned\'].mean()')
code('ax = sns.barplot(x=\'Experience_Level\', y=\'Calories_Burned\', data=df,')
code('                 palette=\'plasma\', errorbar=\'sd\',')
code('                 hue=\'Experience_Level\', legend=False)')
code('plt.title(\'Figure 3 \u2014 Mean Calorie Expenditure by Experience Level\', fontsize=16)')
code('plt.ylim(0, 1400)')
code('for i, p in enumerate(ax.patches):')
code('    mean_val = means[i + 1]')
code('    ax.annotate(f\'{mean_val:.2f}\', (p.get_x() + p.get_width()/2., p.get_height()),')
code('                ha=\'center\', va=\'center\', xytext=(0, 15), textcoords=\'offset points\')')
code('plt.tight_layout()')
code('plt.show()')
body('')
fig_placeholder('[FIGURE 3 — Mean Calorie Expenditure by Experience Level (Error bars = \u00b11 SD)]')
fig_box('(Insert exported PNG from Google Colab here)')
body('')

make_table(
    ['Experience Level', 'Mean (kcal)', 'SD (kcal)'],
    [
        ['1 (Beginner)', '726.38', '227.34'],
        ['2 (Intermediate)', '901.92', '152.65'],
        ['3 (Expert)', '1265.34', '186.83'],
    ],
    widths=[140, 100, 100], sz=10
)
body('A clear experience gradient is observed. Expert members burn 74.3% more calories per session '
     'than beginners (1265.34 vs. 726.38 kcal). This is an original empirical finding with direct '
     'implications for personalised fitness prescription.')

doc.add_paragraph()
title('B.3 — Pearson Correlation Heatmap (Figure 4)')
body('A full Pearson correlation matrix was computed for all numerical features and the target variable, '
     'visualised as a heatmap with the RdBu diverging colour scale.')
body('')
body('Code:', bold=True)
code('numerical_df = df.select_dtypes(include=[\'float64\', \'int64\'])')
code('corr_matrix = numerical_df.corr()')
code('sns.heatmap(corr_matrix, annot=True, fmt=\'.2f\', cmap=\'RdBu\', center=0,')
code('            linewidths=0.5, cbar_kws={\'label\': \'Pearson r\'})')
code('plt.title(\'Figure 4 \u2014 Pearson Correlation Heatmap\', fontsize=16)')
code('plt.tight_layout()')
code('plt.show()')
body('')
fig_placeholder('[FIGURE 4 — Pearson Correlation Heatmap — All Numerical Features and Target Variable]')
fig_box('(Insert exported PNG from Google Colab here)')
body('Session_Duration (r = +0.91) and Experience_Level (r = +0.69) show the strongest positive '
     'correlations with Calories_Burned. Fat_Percentage (r = \u22120.60) shows a notable negative '
     'correlation. Max_BPM (r = +0.002) and Resting_BPM (r = +0.017) are near-zero, indicating '
     'they provide negligible independent predictive information.')

doc.add_page_break()

# ======================================================================
# APPENDIX C — GRADIENT BOOSTING MODEL PERFORMANCE
# ======================================================================
title('Appendix C — Gradient Boosting Model Performance')
body('This appendix documents the training and evaluation of the Gradient Boosting model, including '
     'the actual-vs-predicted scatter plot and residual analysis.')

title('C.1 — Data Preparation and Model Training')
body('The target Calories_Burned was separated from the feature matrix. Categorical variables (Gender and '
     'Workout_Type) were handled using pd.get_dummies(drop_first=True). A fixed test set of 195 samples '
     'was extracted (test_size=195, random_state=42).')
body('')
body('Code:', bold=True)
code('X = df.drop(columns=[\'Calories_Burned\'])')
code('X = pd.get_dummies(X, drop_first=True)')
code('y = df[\'Calories_Burned\']')
code('X_train, X_test, y_train, y_test = train_test_split(X, y, test_size=195, random_state=42)')
code('model = GradientBoostingRegressor(n_estimators=100, random_state=42)')
code('model.fit(X_train, y_train)')
code('y_pred = model.predict(X_test)')
code('r2 = r2_score(y_test, y_pred)')
code('mae = mean_absolute_error(y_test, y_pred)')
code('print(f"R\u00b2: {r2:.4f}, MAE: {mae:.2f} kcal")')
body('')

make_table(
    ['Metric', 'Value'],
    [
        ['Model', 'GradientBoostingRegressor (n_estimators=100, random_state=42)'],
        ['Encoding', 'pd.get_dummies(drop_first=True)'],
        ['Test set size', 'N = 195'],
        ['Test R\u00b2', '0.9942'],
        ['Test MAE', '15.69 kcal'],
        ['Relative error', '15.69 / 905.42 = 1.73%'],
    ],
    widths=[120, 340], sz=10
)

doc.add_paragraph()
title('C.2 — Actual vs. Predicted Scatter Plot (Figure 5)')
body('A scatter plot of actual vs. predicted calories was generated with a y=x reference line. '
     'R\u00b2 and MAE are annotated in the top-left corner.')
body('')
body('Code:', bold=True)
code('plt.scatter(y_test, y_pred, alpha=0.6, color=\'tab:blue\', edgecolors=\'w\')')
code('plt.plot([300, 1800], [300, 1800], color=\'red\', linestyle=\'--\', lw=2, label=\'y = x\')')
code('plt.xlim(300, 1800); plt.ylim(300, 1800)')
code('plt.text(350, 1700, f\'R\u00b2 = {r2:.4f}\\nMAE = {mae:.2f} kcal\',')
code('         fontsize=12, fontweight=\'bold\',')
code('         bbox=dict(facecolor=\'white\', alpha=0.8, edgecolor=\'gray\'))')
code('plt.title(\'Figure 5 \u2014 Actual vs. Predicted (GB, N = 195)\', fontsize=14)')
code('plt.show()')
body('')
fig_placeholder('[FIGURE 5 — Actual vs. Predicted Calorie Expenditure — Gradient Boosting (Test Set, N = 195)]')
fig_box('(Insert exported PNG from Google Colab here)')
body('Points cluster tightly along the y=x diagonal, confirming near-perfect prediction accuracy. '
     'No systematic deviation is visible at any point along the range, indicating the model captures '
     'both low and high expenditure equally well.')

doc.add_paragraph()
title('C.3 — Residual Plot (Figure 6)')
body('Residuals (Actual \u2212 Predicted) were plotted against predicted values to check for systematic bias.')
body('')
body('Code:', bold=True)
code('residuals = y_test - y_pred')
code('plt.scatter(y_pred, residuals, alpha=0.6, color=\'purple\', edgecolors=\'w\')')
code('plt.axhline(y=0, color=\'black\', linestyle=\'--\', lw=2)')
code('plt.xlim(300, 1800); plt.ylim(-150, 150)')
code('plt.title(\'Figure 6 \u2014 Residual Plot (GB, Test Set)\', fontsize=14)')
code('plt.show()')
body('')
fig_placeholder('[FIGURE 6 — Residual Plot — Gradient Boosting (Test Set; no systematic bias detected)]')
fig_box('(Insert exported PNG from Google Colab here)')
body('Residuals are symmetrically distributed around zero with no visible trend, confirming the absence '
     'of heteroscedasticity or systematic under/over-prediction across the calorie range.')

doc.add_page_break()

# ======================================================================
# APPENDIX D — CROSS-MODEL COMPARISON
# ======================================================================
title('Appendix D — Cross-Model Performance Comparison')
body('This appendix presents the four-model benchmark: Linear Regression, Decision Tree, Random Forest, '
     'and Gradient Boosting, evaluated on identical train-test splits with 5-fold cross-validation.')

title('D.1 — Model Training and Evaluation Code')
body('All four models were trained on the same X_train/y_train split. Test R\u00b2, CV R\u00b2 (5-fold), '
     'and normalised accuracy (1 \u2212 MAE/mean) were recorded.')
body('')
body('Code:', bold=True)
code('models = {')
code('    \'Gradient Boosting\': GradientBoostingRegressor(random_state=42),')
code('    \'Random Forest\': RandomForestRegressor(random_state=42),')
code('    \'Linear Regression\': LinearRegression(),')
code('    \'Decision Tree\': DecisionTreeRegressor(random_state=42)')
code('}')
code('for name, model in models.items():')
code('    model.fit(X_train, y_train)')
code('    test_pred = model.predict(X_test)')
code('    test_r2 = r2_score(y_test, test_pred)')
code('    cv_r2 = cross_val_score(model, X, y, cv=5, scoring=\'r2\').mean()')
code('    mae_val = mean_absolute_error(y_test, test_pred)')
code('    norm_acc = 1 - (mae_val / y.mean())')
body('')

make_table(
    ['Model', 'Test R\u00b2', 'CV R\u00b2 (5-fold)', 'Normalised Accuracy', 'Rank'],
    [
        ['Gradient Boosting', '0.9942', '0.9946', '0.9827', '1st'],
        ['Linear Regression', '0.9803', '0.9783', '0.9668', '2nd'],
        ['Random Forest', '0.9727', '0.9753', '0.9599', '3rd'],
        ['Decision Tree', '0.9433', '0.9391', '0.9429', '4th'],
    ],
    widths=[120, 65, 80, 90, 45], sz=10
)

doc.add_paragraph()
title('D.2 — Cross-Model Comparison Bar Chart (Figure 7)')
body('A grouped bar chart was created to visually compare the three metrics across all four models, '
     'sorted by Test R\u00b2 in descending order.')
body('')
body('Code:', bold=True)
code('plot_df = pd.DataFrame(results).melt(id_vars=\'Model\', var_name=\'Metric\', value_name=\'Value\')')
code('ax = sns.barplot(x=\'Value\', y=\'Model\', hue=\'Metric\', data=plot_df, palette=\'muted\')')
code('plt.xlim(0.90, 1.00)')
code('plt.title(\'Figure 7 \u2014 Cross-Model Performance Comparison\', fontsize=16)')
code('plt.show()')
body('')
fig_placeholder('[FIGURE 7 — Cross-Model Performance Comparison (Test R\u00b2, CV R\u00b2, Normalised Accuracy)]')
fig_box('(Insert exported PNG from Google Colab here)')
body('Gradient Boosting clearly outperforms the other three models across all metrics. Notably, even '
     'Linear Regression achieves CV R\u00b2 = 0.9783, exceeding most published benchmarks, confirming '
     'that the richness of the feature set is a primary driver of accuracy.')

doc.add_page_break()

# ======================================================================
# APPENDIX E — FEATURE IMPORTANCE & SHAP
# ======================================================================
title('Appendix E — Feature Importance and SHAP Interpretability')
body('This appendix presents the Random Forest Mean Decrease in Impurity (MDI) feature importance and '
     'the TreeSHAP interpretability analysis applied to the Gradient Boosting model.')

title('E.1 — Random Forest MDI Feature Importance (Figure 8)')
body('A Random Forest model was trained and its feature importances extracted via the MDI criterion, '
     'displayed as a horizontal bar chart.')
body('')
body('Code:', bold=True)
code('rf_model = RandomForestRegressor(random_state=42)')
code('rf_model.fit(X_train, y_train)')
code('importances = rf_model.feature_importances_')
code('feature_importance_df = pd.DataFrame({\'Feature\': X.columns, \'MDI\': importances})')
code('feature_importance_df = feature_importance_df.sort_values(by=\'MDI\', ascending=False)')
code('sns.barplot(x=\'MDI\', y=\'Feature\', data=feature_importance_df, palette=\'magma\')')
code('plt.title(\'Figure 8 \u2014 RF Feature Importance (MDI)\', fontsize=16)')
code('plt.xlim(0.00, 0.85)')
code('plt.show()')
body('')
fig_placeholder('[FIGURE 8 — Random Forest Feature Importance — Mean Decrease in Impurity (14 features)]')
fig_box('(Insert exported PNG from Google Colab here)')
body('')
make_table(
    ['Rank', 'Feature', 'MDI', '% Total', 'Interpretation'],
    [
        ['1', 'Session_Duration (hours)', '0.8341', '83.41%', 'Dominant predictor'],
        ['2', 'Avg_BPM', '0.0999', '9.99%', 'Secondary predictor'],
        ['3', 'Age', '0.0193', '1.93%', 'Minor effect'],
        ['4', 'Fat_Percentage', '0.0126', '1.26%', 'Higher fat = lower expenditure'],
        ['5', 'Gender', '0.0113', '1.13%', 'Body mass / RMR difference'],
        ['6', 'Height (m)', '0.0049', '0.49%', 'Minor anthropometric'],
        ['7', 'Weight (kg)', '0.0042', '0.42%', 'Absorbed by fat % and BMI'],
        ['8', 'Water_Intake (liters)', '0.0033', '0.33%', 'Effort proxy'],
        ['9', 'BMI', '0.0032', '0.32%', 'Largely redundant'],
        ['10', 'Resting_BPM', '0.0026', '0.26%', 'Fitness marker'],
        ['11', 'Max_BPM', '0.0025', '0.25%', 'Less useful than Avg_BPM'],
        ['12', 'Workout_Type', '0.0012', '0.12%', 'Type < effort'],
        ['13', 'Workout_Frequency', '0.0007', '0.07%', 'Weekly habit'],
        ['14', 'Experience_Level', '0.0002', '0.02%', 'Captured by duration/BPM'],
    ],
    widths=[35, 150, 55, 55, 160], sz=9
)
body('Session_Duration and Avg_BPM together account for 93.40% of total MDI importance, confirming '
     'them as the two dominant predictors. This supports a minimal two-sensor wearable design.')

doc.add_paragraph()
title('E.2 — SHAP Summary Plot (Figure 9)')
body('TreeSHAP was applied to the trained Gradient Boosting model. A beeswarm summary plot displays '
     'the distribution of SHAP values for each feature across all test-set instances.')
body('')
body('Code:', bold=True)
code('import shap')
code('explainer = shap.TreeExplainer(model)')
code('shap_values = explainer.shap_values(X_test)')
code('shap.summary_plot(shap_values, X_test, plot_type="dot", show=False)')
code('plt.title(\'Figure 9 \u2014 SHAP Summary Plot (GB, N = 195)\', fontsize=12)')
code('plt.show()')
body('')
fig_placeholder('[FIGURE 9 — SHAP Summary Plot — Gradient Boosting (Test Set N=195; features in global importance order)]')
fig_box('(Insert exported PNG from Google Colab here)')
body('Key observations from the SHAP beeswarm plot:')
body('\u2022 Session_Duration has the largest SHAP magnitude with a predominantly positive (high value = red = '
     'higher calorie) direction, consistent with its strong Pearson correlation.', size=11)
body('\u2022 Fat_Percentage shows a clear negative SHAP effect: higher values (red dots) shift predictions '
     'downward. This is an original finding not reported in prior gym-calorie studies.', size=11)
body('\u2022 Avg_BPM exhibits a positive effect, confirming that higher exercise intensity increases expenditure.', size=11)
body('\u2022 Experience_Level has a positive directional effect but low overall magnitude under SHAP, '
     'suggesting its predictive signal is partially absorbed by Session_Duration.', size=11)

doc.add_paragraph()
title('E.3 — SHAP Dependence Plot (Figure 10)')
body('A SHAP dependence plot for Session_Duration with interaction colouring by Avg_BPM reveals the '
     'non-linear relationship between session length and its SHAP contribution.')
body('')
body('Code:', bold=True)
code('shap.dependence_plot("Session_Duration (hours)", shap_values, X_test,')
code('                     interaction_index="Avg_BPM", show=False)')
code('plt.title(\'Figure 10 \u2014 SHAP Dependence Plot: Session Duration \u00d7 Avg_BPM\', fontsize=12)')
code('plt.show()')
body('')
fig_placeholder('[FIGURE 10 — SHAP Dependence Plot — Session Duration and its Interaction with Avg_BPM]')
fig_box('(Insert exported PNG from Google Colab here)')
body('The dependence plot reveals a non-linear, accelerating relationship between session duration '
     'and SHAP values, with a clear interaction effect with Avg_BPM. At longer durations, the SHAP '
     'contribution increases more steeply when Avg_BPM is also high (warm colours). This duration '
     '\u00d7 intensity interaction is the primary non-linear pattern that Gradient Boosting captures '
     'and that Linear Regression cannot represent, explaining the ~14.5 kcal MAE advantage of GB '
     'over the linear baseline.')

doc.add_page_break()

# ======================================================================
# APPENDIX F — REPRODUCIBILITY
# ======================================================================
title('Appendix F — Reproducibility Statement')
body('This appendix documents the computational environment and all experimental controls required to '
     'reproduce the analysis exactly.')
body('')
make_table(
    ['Item', 'Detail'],
    [
        ['Platform', 'Google Colab (Python 3 notebook)'],
        ['Python', '3.x (Colab default)'],
        ['pandas', '2.x'],
        ['numpy', '2.x'],
        ['scikit-learn', '1.x'],
        ['seaborn / matplotlib', 'Latest Colab versions'],
        ['shap', '0.4x+'],
        ['Random seed', '42 (train_test_split and all model constructors)'],
        ['Test set', 'Fixed N = 195 samples (test_size=195)'],
        ['Cross-validation', '5-fold (default, scoring=r2)'],
        ['Categorical encoding', 'pd.get_dummies(drop_first=True)'],
        ['GB hyperparameters', 'n_estimators=100, random_state=42 (all others default)'],
        ['RF hyperparameters', 'random_state=42 (all others default)'],
        ['Dataset', 'Gym Members Exercise Tracking, N = 973, 0 missing'],
    ],
    widths=[140, 320], sz=10
)
body('')
body('Note: All figures (Figures 2\u201310) were generated in Google Colab and should be exported as PNG '
     'files for insertion into the thesis document. Each figure placeholder in this appendix marks the '
     'exact location where the corresponding PNG should be inserted.', italic=True, size=11)

# Save
out = r"C:\Users\jakar\OneDrive\Desktop\Appendices_Simple.docx"
doc.save(out)
print("SAVED:", out)
