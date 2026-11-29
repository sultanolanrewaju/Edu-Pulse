import json, os
import numpy as np
import pandas as pd

RAW, OUT, MIN_YEAR = "data/raw", "data/processed", 2010
WEIGHTS = {"access": 1, "retention": 1, "learning": 1, "gender": 1}

SSA = ("AGO BEN BWA BFA BDI CPV CMR CAF TCD COM COD COG CIV GNQ ERI SWZ ETH GAB GMB GHA "
       "GIN GNB KEN LSO LBR MDG MWI MLI MRT MUS MOZ NAM NER NGA RWA STP SEN SYC SLE SOM "
       "ZAF SSD SDN TZA TGO UGA ZMB ZWE").split()
SA = "AFG BGD BTN IND MDV NPL PAK LKA".split()
REGION = {c: "Sub-Saharan Africa" for c in SSA} | {c: "South Asia" for c in SA}
LABEL = {"access": "Access gap", "retention": "Retention gap",
         "learning": "Learning gap", "gender": "Gender gap"}

os.makedirs(OUT, exist_ok=True)

def read(name):
    df = pd.read_csv(f"{RAW}/{name}")
    df = df.rename(columns={"Entity": "country", "Code": "iso3", "Year": "year"})
    df = df[df["iso3"].astype(str).str.fullmatch(r"[A-Z]{3}")]
    return df[df["iso3"].isin(REGION)].copy()

def latest(df, col, min_year=MIN_YEAR):
    d = df.dropna(subset=[col])
    d = d[d["year"] >= min_year].sort_values("year").groupby("iso3").tail(1)
    return d.set_index("iso3")[[col, "year"]].rename(columns={col: "value"})

def scale(s, reverse=False):
    lo, hi = s.min(), s.max()
    sc = 100 * (s - lo) / (hi - lo)
    return 100 - sc if reverse else sc

acc = read("basic_edu_share.csv")
acc_col = [c for c in acc.columns if c.startswith("Share of population with no formal")][0]
gen = read("gender_edu_gap.csv")
lays = read("learning_adjusted_years.csv")
oos = read("out_of_school_children.csv")

P_F = "Combined total net enrolment rate, primary, female"
P_M = "Combined total net enrolment rate, primary, male"
S_F = "Combined total net enrolment rate, secondary, female"
S_M = "Combined total net enrolment rate, secondary, male"

gen["retention"] = gen[[P_F, P_M]].mean(axis=1, skipna=False) - gen[[S_F, S_M]].mean(axis=1, skipna=False)
gen["gender"] = gen[S_M] - gen[S_F]

raw = {
    "access": latest(acc, acc_col),
    "retention": latest(gen, "retention"),
    "learning": latest(lays, "Learning-Adjusted Years of School"),
    "gender": latest(gen, "gender"),
}

raw["retention"]["value"] = raw["retention"]["value"].clip(lower=0)
raw["gender"]["value"] = raw["gender"]["value"].clip(lower=0)

scores = pd.DataFrame({
    t: scale(raw[t]["value"], reverse=(t == "learning")) for t in raw
}).reindex(list(REGION))

w = pd.Series(WEIGHTS)
num = (scores * w).sum(axis=1, skipna=True)
den = (scores.notna() * w).sum(axis=1)
index = (num / den.replace(0, np.nan)).round(1)
n_themes = scores.notna().sum(axis=1)

eligible = index[n_themes >= 3]
rank = eligible.rank(ascending=False, method="min")

oos["total"] = oos.iloc[:, 3] + oos.iloc[:, 4]
oos_all = oos.dropna(subset=["total"]).sort_values("year")

names = (pd.concat([d[["iso3", "country"]] for d in (acc, gen, lays, oos)])
         .drop_duplicates("iso3").set_index("iso3")["country"])

def num_or_none(x, nd=2):
    return None if pd.isna(x) else round(float(x), nd)

medians = {t: num_or_none(raw[t]["value"].median()) for t in raw}

records = []
for iso in REGION:
    themes = {}
    for t in raw:
        if iso in raw[t].index:
            r = raw[t].loc[iso]
            themes[t] = {"score": num_or_none(scores.loc[iso, t], 1),
                         "value": num_or_none(r["value"]), "year": int(r["year"])}
        else:
            themes[t] = {"score": None, "value": None, "year": None}
    avail = scores.loc[iso].dropna()
    top = avail.idxmax() if len(avail) else None
    o = oos_all[oos_all["iso3"] == iso]
    records.append({
        "iso3": iso, "country": names.get(iso, iso), "region": REGION[iso],
        "priority_index": num_or_none(index.get(iso), 1),
        "rank": int(rank[iso]) if iso in rank.index else None,
        "themes_available": int(n_themes[iso]),
        "largest_need": top, "profile": LABEL.get(top),
        "themes": themes,
        "out_of_school": {
            "latest": {"value": int(o.iloc[-1]["total"]), "year": int(o.iloc[-1]["year"])} if len(o) else None,
            "trend": [{"year": int(y), "value": int(v)} for y, v in zip(o["year"], o["total"])],
        },
        "regional_median": medians,
    })

records.sort(key=lambda r: (r["rank"] is None, r["rank"] or 0))
json.dump(records, open(f"{OUT}/countries.json", "w"), indent=2)

flat = pd.DataFrame([{
    "iso3": r["iso3"], "country": r["country"], "region": r["region"],
    "priority_index": r["priority_index"], "rank": r["rank"],
    "themes_available": r["themes_available"], "profile": r["profile"],
    **{f"{t}_score": r["themes"][t]["score"] for t in raw},
    **{f"{t}_value": r["themes"][t]["value"] for t in raw},
    **{f"{t}_year": r["themes"][t]["year"] for t in raw},
} for r in records])
flat.to_csv(f"{OUT}/priority_index.csv", index=False)

print("Countries:", len(records))
print("Ranked (3+ themes):", int((n_themes >= 3).sum()))
print("Countries per theme:", {t: int(scores[t].notna().sum()) for t in raw})
print(flat.dropna(subset=["rank"]).head(10)[["rank", "country", "priority_index", "profile"]].to_string(index=False))