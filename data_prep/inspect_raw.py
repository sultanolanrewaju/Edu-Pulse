import pandas as pd, glob

for f in sorted(glob.glob("data/raw/*.csv")):
    df = pd.read_csv(f)
    print(f, df.shape)
    print(list(df.columns))
    print(df.head(3).to_string())
    print()