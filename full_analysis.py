import pandas as pd
import numpy as np
from sklearn.model_selection import train_test_split, cross_val_score, KFold
from sklearn.linear_model import LinearRegression
from sklearn.tree import DecisionTreeRegressor
from sklearn.ensemble import RandomForestRegressor, GradientBoostingRegressor
from sklearn.preprocessing import StandardScaler
from sklearn.metrics import r2_score, mean_absolute_error, mean_squared_error
import warnings
warnings.filterwarnings('ignore')

df = pd.read_csv(r"C:\Users\jakar\OneDrive\Desktop\Research Paper\dataset.csv")

# Encode categoricals as in thesis
df['Gender_enc'] = (df['Gender'] == 'Male').astype(int)
wt_map = {'Strength':0, 'Cardio':1, 'Yoga':2, 'HIIT':3}
df['WorkoutType_enc'] = df['Workout_Type'].map(wt_map)

feature_cols = ['Age','Gender_enc','Weight (kg)','Height (m)','Max_BPM','Avg_BPM',
                'Resting_BPM','Session_Duration (hours)','Fat_Percentage',
                'Water_Intake (liters)','Workout_Frequency (days/week)',
                'Experience_Level','BMI','WorkoutType_enc']
X = df[feature_cols].values
y = df['Calories_Burned'].values

print("=" * 70)
print("DESCRIPTIVE STATISTICS")
print("=" * 70)
desc = df[['Age','Weight (kg)','Height (m)','Max_BPM','Avg_BPM','Resting_BPM',
           'Session_Duration (hours)','Fat_Percentage','Water_Intake (liters)',
           'Workout_Frequency (days/week)','Experience_Level','BMI','Calories_Burned']].describe().T
desc = desc[['count','min','max','mean','50%','std']]
desc.columns = ['N','Min','Max','Mean','Median','SD']
for idx, row in desc.iterrows():
    print(f"{idx:30s} N={int(row['N'])} min={row['Min']:.2f} max={row['Max']:.2f} "
          f"mean={row['Mean']:.2f} median={row['Median']:.2f} SD={row['SD']:.2f}")

print()
print("=" * 70)
print("PEARSON CORRELATIONS vs CALORIES_BURNED")
print("=" * 70)
num_cols = ['Age','Weight (kg)','Height (m)','Max_BPM','Avg_BPM','Resting_BPM',
            'Session_Duration (hours)','Fat_Percentage','Water_Intake (liters)',
            'Workout_Frequency (days/week)','Experience_Level','BMI']
corrs = []
for c in num_cols:
    r = df[c].corr(df['Calories_Burned'])
    corrs.append((c, r))
for c, r in sorted(corrs, key=lambda x: -abs(x[1])):
    print(f"{c:30s} r = {r:+.4f}")

print()
print("=" * 70)
print("SUBGROUP ANALYSES")
print("=" * 70)
print("\n-- By Workout Type --")
g = df.groupby('Workout_Type')['Calories_Burned'].agg(['count','mean','std','min','max'])
print(g.round(2))
print("\n-- By Experience Level --")
g = df.groupby('Experience_Level')['Calories_Burned'].agg(['count','mean','std','min','max'])
print(g.round(2))
print("\n-- By Gender --")
g = df.groupby('Gender')['Calories_Burned'].agg(['count','mean','std','min','max'])
print(g.round(2))

# BMI categories
def bmi_cat(b):
    if b < 18.5: return 'Underweight'
    if b < 25: return 'Normal'
    if b < 30: return 'Overweight'
    return 'Obese'
df['BMI_cat'] = df['BMI'].apply(bmi_cat)
print("\n-- By BMI Category --")
g = df.groupby('BMI_cat')['Calories_Burned'].agg(['count','mean','std','min','max'])
print(g.round(2))

print()
print("=" * 70)
print("MODEL TRAINING & EVALUATION")
print("=" * 70)
# 80/20 split, random_state=42 (as in thesis)
Xtr, Xte, ytr, yte = train_test_split(X, y, test_size=0.2, random_state=42)
print(f"Train: {Xtr.shape[0]}  Test: {Xte.shape[0]}")

# Scale for LR only
scaler = StandardScaler()
Xtr_s = scaler.fit_transform(Xtr)
Xte_s = scaler.transform(Xte)

models = {
    'Linear Regression': LinearRegression(),
    'Decision Tree': DecisionTreeRegressor(random_state=42),
    'Random Forest': RandomForestRegressor(n_estimators=100, random_state=42),
    'Gradient Boosting': GradientBoostingRegressor(random_state=42),
}

kf = KFold(n_splits=5, shuffle=True, random_state=42)
print(f"\n{'Model':22s} {'Test R2':>8s} {'MAE':>8s} {'RMSE':>8s} {'CV R2':>8s} {'CV SD':>8s}")
print("-" * 70)
results = {}
for name, m in models.items():
    if name == 'Linear Regression':
        m.fit(Xtr_s, ytr)
        pred = m.predict(Xte_s)
        cv = cross_val_score(m, scaler.transform(X), y, cv=kf, scoring='r2')
    else:
        m.fit(Xtr, ytr)
        pred = m.predict(Xte)
        cv = cross_val_score(m, X, y, cv=kf, scoring='r2')
    r2 = r2_score(yte, pred)
    mae = mean_absolute_error(yte, pred)
    rmse = np.sqrt(mean_squared_error(yte, pred))
    results[name] = {'R2':r2,'MAE':mae,'RMSE':rmse,'CV':cv.mean(),'CVsd':cv.std(),'model':m}
    print(f"{name:22s} {r2:8.4f} {mae:8.2f} {rmse:8.2f} {cv.mean():8.4f} {cv.std():8.4f}")

# Rank by test R2
print("\nRanking by test R2:")
for i, (n, r) in enumerate(sorted(results.items(), key=lambda x: -x[1]['R2']), 1):
    print(f"  {i}. {n}: R2={r['R2']:.4f}")

# MDI from Random Forest
print()
print("=" * 70)
print("RANDOM FOREST MDI FEATURE IMPORTANCE")
print("=" * 70)
rf = results['Random Forest']['model']
mdi = rf.feature_importances_
feat_names = ['Age','Gender','Weight (kg)','Height (m)','Max_BPM','Avg_BPM',
              'Resting_BPM','Session_Duration (hours)','Fat_Percentage',
              'Water_Intake (liters)','Workout_Frequency (days/week)',
              'Experience_Level','BMI','Workout_Type']
total = mdi.sum()
order = np.argsort(-mdi)
for rank, i in enumerate(order, 1):
    print(f"{rank:2d}. {feat_names[i]:30s} MDI={mdi[i]:.4f}  ({100*mdi[i]/total:.2f}%)")

print()
print("=" * 70)
print("GRADIENT BOOSTING FEATURE IMPORTANCE")
print("=" * 70)
gb = results['Gradient Boosting']['model']
gbi = gb.feature_importances_
total2 = gbi.sum()
order = np.argsort(-gbi)
for rank, i in enumerate(order, 1):
    print(f"{rank:2d}. {feat_names[i]:30s} GB_imp={gbi[i]:.4f}  ({100*gbi[i]/total2:.2f}%)")

# Save results for appendix generation
import json
out = {
    'desc': desc.to_dict(),
    'corrs': corrs,
    'models': {k: {kk: (vv if kk != 'model' else None) for kk, vv in v.items()} for k, v in results.items()},
    'mdi': [(feat_names[i], float(mdi[i])) for i in order],
    'gbi': [(feat_names[i], float(gbi[i])) for i in order],
    'N': int(len(df)),
}
def conv(o):
    if isinstance(o, (np.floating,)): return float(o)
    if isinstance(o, (np.integer,)): return int(o)
    if isinstance(o, dict): return {k: conv(v) for k, v in o.items()}
    if isinstance(o, list): return [conv(x) for x in o]
    if isinstance(o, tuple): return [conv(x) for x in o]
    return o
with open(r"C:\Users\jakar\ZCodeProject\analysis_results.json", "w") as f:
    json.dump(conv(out), f, indent=2, default=str)
print("\n[Saved analysis_results.json]")
