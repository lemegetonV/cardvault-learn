# Rank features by risk: how likely a bug is, times how bad it would be.
# The scores (1 = low, 3 = high) are one tester's judgement, not facts from the app.
features = [
    {"name": "Purchase approval", "likely": 2, "impact": 3},
    {"name": "Wallet rules", "likely": 3, "impact": 3},
    {"name": "Sign-in and lockout", "likely": 2, "impact": 3},
    {"name": "Transactions filters", "likely": 2, "impact": 1},
    {"name": "Profile verification", "likely": 2, "impact": 2},
    {"name": "CSV export", "likely": 1, "impact": 1},
]

for f in features:
    f["risk"] = f["likely"] * f["impact"]

features.sort(key=lambda f: f["risk"], reverse=True)

for f in features:
    print(f["risk"], f["name"])
