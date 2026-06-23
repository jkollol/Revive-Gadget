import pandas as pd
import numpy as np

# Load your dataset
df = pd.read_csv(r"C:\Users\jakar\OneDrive\Desktop\Research Paper\dataset.csv")

print("=" * 70)
print("DATASET VERIFICATION")
print("=" * 70)
print(f"Shape: {df.shape}  (expect 973 rows x 15 cols)")
print(f"Total missing values: {df.isnull().sum().sum()}")
print(f"Duplicates: {df.duplicated().sum()}")
print()
print("GENDER:")
print(df['Gender'].value_counts())
print()
print("WORKOUT TYPE:")
print(df['Workout_Type'].value_counts())
print()
print("EXPERIENCE LEVEL:")
print(df['Experience_Level'].value_counts())
print()
print("DTYPES:")
print(df.dtypes)
