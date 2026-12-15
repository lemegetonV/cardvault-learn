# Consumer inbox: ignore an event whose event_id was already handled.
# Matches how CardVault's Wallet and Transactions consumers deduplicate events.
CHECK_DUPLICATES = True

EVENTS = [
    {"event_id": "evt-101", "event_type": "txn.cleared", "kind": "SETTLE", "amount": 2500},
    {"event_id": "evt-102", "event_type": "txn.cleared", "kind": "REFUND", "amount": 1000},
    {"event_id": "evt-102", "event_type": "txn.cleared", "kind": "REFUND", "amount": 1000},
    {"event_id": "evt-103", "event_type": "txn.cleared", "kind": "REFUND", "amount": 500},
]


def process_stream(events, check_duplicates=True):
    seen = set()
    cleared = 0
    refunded = 0
    for ev in events:
        if check_duplicates and ev["event_id"] in seen:
            print(f"skip  {ev['event_id']} ({ev['kind']} {ev['amount']}) - already handled")
            continue
        seen.add(ev["event_id"])
        if ev["kind"] == "SETTLE":
            cleared = ev["amount"]
        elif ev["kind"] == "REFUND":
            refunded += ev["amount"]
        print(f"apply {ev['event_id']} ({ev['kind']} {ev['amount']}) -> refunded={refunded}")
    return cleared, refunded


cleared, refunded = process_stream(EVENTS, CHECK_DUPLICATES)
print(f"Final: cleared={cleared} cents, refunded={refunded} cents")
