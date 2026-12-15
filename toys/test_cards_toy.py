# A pretend Cards service: alice's four cards, by their last four digits.
def list_cards(username):
    cards = {"alice": ["5521", "7380", "2045", "4417"]}
    return {"status_code": 200, "body": {"items": cards.get(username, [])}}


def test_listing_cards_works():
    response = list_cards("alice")

    assert response["status_code"] == 200


def test_alice_has_three_cards():
    response = list_cards("alice")

    assert len(response["body"]["items"]) == 3
