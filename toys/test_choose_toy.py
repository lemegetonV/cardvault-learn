# Five small tests named the way the real suite names them, so you can practise
# choosing which ones run. One of them fails on purpose.
CARDS = ["4417", "2045", "7380", "5521"]
IN_WALLET = ["4417", "2045"]


def test_login_with_correct_password_works():
    assert "Bearer" == "Bearer"


def test_login_with_wrong_password_is_refused():
    assert 401 != 200


def test_the_prepaid_card_is_in_the_wallet():
    assert "5521" in IN_WALLET


def test_alice_has_four_cards():
    assert len(CARDS) == 4


def test_a_lost_card_is_not_in_the_wallet():
    assert "9999" not in IN_WALLET
