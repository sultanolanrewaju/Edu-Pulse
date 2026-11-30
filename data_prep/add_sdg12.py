import json, pathlib

SRC = pathlib.Path("data/processed/countries.json")
OUTS = [pathlib.Path("frontend/public/data/countries.json"),
        pathlib.Path("frontend/src/data/countries.json")]

ACTIONS = {
    "access": ("Access and first-time enrolment",
               "Build sustainability and resource-literacy content into new curricula from the start, and use durable, shareable learning materials for first-time learners."),
    "retention": ("Primary-to-secondary retention",
                  "Target the transition to secondary school. Materials bought for pupils who drop out go unused, so favour reusable, shared textbooks and low-waste supplies."),
    "learning": ("Learning quality",
                 "Invest in teacher training and durable, reusable learning materials before buying more new materials. Spending without learning gains wastes resources."),
    "gender": ("Girls' secondary retention",
               "Focus retention support on girls, and pair it with reusable materials and sustainability curricula in girls' secondary schooling."),
}

data = json.loads(SRC.read_text())
for c in data:
    need = c.get("largest_need")
    if need in ACTIONS:
        focus, action = ACTIONS[need]
        c["sdg12_focus"] = focus
        c["sdg12_action"] = action
    oos = (c.get("out_of_school") or {}).get("latest")
    if oos:
        c["resource_at_risk"] = (
            f"About {oos['value']:,} children were out of school in {oos['year']}. "
            "Learning materials supplied for them risk going unused."
        )
    c["sdg12_note"] = "Rule-based recommendation, not measured data."

for out in [SRC] + OUTS:
    out.parent.mkdir(parents=True, exist_ok=True)
    out.write_text(json.dumps(data, indent=2))
print("updated", len(data), "countries")