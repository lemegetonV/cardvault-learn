# A pretend card network. Amounts are in cents: 10000 is 100.00.
def purchase(card, amount):
    if amount <= card["available"]:
        card["available"] = card["available"] - amount
        return "APPROVED"
    return "DECLINED"


def test_exactly_the_available_amount_is_approved():
    card = {"available": 10000}
    assert purchase(card, 10000) == "APPROVED"
    assert card["available"] == 0


def test_one_cent_more_is_declined():
    card = {"available": 10000}
    assert purchase(card, 10001) == "DECLINED"


def test_a_declined_purchase_holds_no_money():
    card = {"available": 10000}
    purchase(card, 50000)
    assert card["available"] == 10000
