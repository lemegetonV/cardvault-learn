# Purchase status rules, matching wallet-txn-service's derive_status.
# Amounts are in whole cents ($25.00 is 2500).
def derive_status(decision, auth_amount, cleared, reversed_, refunded, settled):
    if decision == "DECLINED":
        return "DECLINED"
    if not settled and reversed_ > 0:
        if auth_amount is not None and reversed_ >= auth_amount:
            return "REVERSED"
        return "PARTIALLY_REVERSED"
    if refunded > 0 and refunded == cleared:
        return "REFUNDED"
    if 0 < refunded < cleared:
        return "PARTIALLY_REFUNDED"
    if settled:
        return "SETTLED"
    return "AUTHORIZED"


def fold_events(events):
    decision, auth_amount = None, None
    cleared, reversed_, refunded, settled = 0, 0, 0, False
    for kind, amount in events:
        if kind in ("APPROVED", "DECLINED"):
            decision, auth_amount = kind, amount
        elif kind == "SETTLE":
            cleared, settled = amount, True
        elif kind == "REVERSE":
            reversed_ += amount
        elif kind == "REFUND":
            refunded += amount
    return derive_status(decision, auth_amount, cleared, reversed_, refunded, settled)


PURCHASES = [
    ("Coffee (hold only)", [("APPROVED", 2500)]),
    ("Fuel (settled higher)", [("APPROVED", 2500), ("SETTLE", 2800)]),
    ("Books (partial refund)", [("APPROVED", 2500), ("SETTLE", 2500), ("REFUND", 1000)]),
    ("Cinema (cancelled)", [("APPROVED", 2500), ("REVERSE", 2500)]),
    ("Over limit (declined)", [("DECLINED", 900000)]),
    ("Cleared before auth", [("SETTLE", 1500), ("APPROVED", 1500)]),
]

for name, events in PURCHASES:
    print(f"{name:24} -> {fold_events(events)}")
