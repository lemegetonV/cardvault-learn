# Token lifetimes, matching CardVault's auth-service and web BFF.
# Access token: 900 s (15 min). Warning in the UI: 60 s left (at 840 s).
# Refresh token: 604800 s (7 days).
ACCESS_TTL = 900
REFRESH_TTL = 604800
WARN_LEFT = 60

CHECKPOINTS = [
    ("Just signed in", 0),
    ("At 14 minutes", 840),
    ("At 15 minutes", 900),
    ("At 1 day", 86400),
    ("At 7 days", 604800),
]


def check_tokens(seconds_since_login):
    access_left = ACCESS_TTL - seconds_since_login
    refresh_left = REFRESH_TTL - seconds_since_login

    if access_left <= 0:
        access = "401 TOKEN_EXPIRED"
    elif access_left <= WARN_LEFT:
        access = f"OK ({access_left} s left, show warning)"
    else:
        access = f"OK ({access_left} s left)"

    if refresh_left <= 0:
        refresh = "401 REFRESH_TOKEN_EXPIRED"
    else:
        refresh = f"OK ({refresh_left} s left)"

    return access, refresh


for label, elapsed in CHECKPOINTS:
    access, refresh = check_tokens(elapsed)
    print(f"{label:15} ({elapsed:6} s) -> access: {access} | refresh: {refresh}")
