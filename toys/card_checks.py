# Decisions, loops and functions on alice's four cards.
# Amounts are in cents, copied from stage when this page was written.
cards = [
    {"last4": "5521", "product": "PREPAID", "available": 50000},
    {"last4": "7380", "product": "CREDIT", "available": 300000},
    {"last4": "2045", "product": "DEBIT", "available": 157928},
    {"last4": "4417", "product": "CREDIT", "available": 137974},
]


def dollars(cents):
    return "$" + str(cents / 100)


def can_join_wallet(card):
    if card["product"] == "PREPAID":
        return False
    return True


for card in cards:
    print(card["last4"], dollars(card["available"]), can_join_wallet(card))

assert can_join_wallet(cards[0]) is False
print("all checks passed")
