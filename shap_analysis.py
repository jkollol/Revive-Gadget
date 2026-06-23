import pandas as pd
import numpy as np
from sklearn.model_selection import train_test_split
from sklearn.ensemble import GradientBoostingRegressor
from sklearn.preprocessing import StandardScaler
import shap
import warnings
warnings.filterwarnings('ignore')

df = pd.read_csv(r"C:\Users\jakar\OneDrive\Desktop\Research Paper\dataset.csv")
df['Gender_enc'] = (df['Gender'] == 'Male').astype(int)
df['WorkoutType_enc'] = df['Workout_Type'].map({'Strength':0,'Cardio':1,'Yoga':2,'HIIT':3})

feature_cols = ['Age','Gender_enc','Weight (kg)','Height (m)','Max_BPM','Avg_BPM',
                'Resting_BPM','Session_Duration (hours)','Fat_Percentage',
                'Water_Intake (liters)','Workout_Frequency (days/week)',
                'Experience_Level','BMI','WorkoutType_enc']
feat_names = ['Age','Gender','Weight (kg)','Height (m)','Max_BPM','Avg_BPM',
              'Resting_BPM','Session_Duration (hours)','Fat_Percentage',
              'Water_Intake (liters)','Workout_Frequency (days/week)',
              'Experience_Level','BMI','Workout_Type']
X = df[feature_cols].values
y = df['Calories_Burned'].values

Xtr, Xte, ytr, yte = train_test_split(X, y, test_size=0.2, random_state=42)
gb = GradientBoostingRegressor(random_state=42).fit(Xtr, ytr)

print("=" * 70)
print("SHAP ANALYSIS (Gradient Boosting)")
print("=" * 70)
# Use TreeSHAP on a sample of test set
explainer = shap.TreeExplainer(gb)
sample_idx = np.random.RandomState(42).choice(len(Xte), 100, replace=False)
shap_values = explainer.shap_values(Xte[sample_idx])

# Global mean |SHAP| per feature
mean_abs = np.abs(shap_values).mean(axis=0)
total = mean_abs.sum()
order = np.argsort(-mean_abs)
print("\nGlobal SHAP Feature Importance (mean |SHAP value|):")
for r, i in enumerate(order, 1):
    print(f"{r:2d}. {feat_names[i]:30s} |SHAP|={mean_abs[i]:7.2f}  ({100*mean_abs[i]/total:5.2f}%)")

# Direction of effect (mean signed SHAP)
print("\nDirection of SHAP effect (mean signed value):")
signed = shap_values.mean(axis=0)
for i in order:
    direction = "POSITIVE" if signed[i] > 0 else "NEGATIVE" if signed[i] < 0 else "NEUTRAL"
    print(f"  {feat_names[i]:30s} mean signed SHAP = {signed[i]:+7.2f}  [{direction}]")

# Local explanations: 3 sample individuals
print()
print("=" * 70)
print("LOCAL SHAP (3 representative individuals)")
print("=" * 70)
exp = float(np.array(explainer.expected_value).ravel()[0])
print(f"\nBase value (mean prediction): {exp:.2f} kcal")
for idx in [0, 50, 99]:
    actual = yte[sample_idx[idx]]
    pred = gb.predict(Xte[sample_idx[idx]:sample_idx[idx]+1])[0]
    print(f"\n--- Individual {idx+1}: actual={actual:.0f}, predicted={pred:.1f} ---")
    sv = shap_values[idx]
    top = np.argsort(-np.abs(sv))[:5]
    for i in top:
        print(f"   {feat_names[i]:30s} value={Xte[sample_idx[idx]][i]:7.2f}  SHAP={sv[i]:+8.2f}")

print("\n[SHAP analysis complete]")
