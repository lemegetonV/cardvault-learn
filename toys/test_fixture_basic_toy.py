import pytest


@pytest.fixture
def alice():
    print("\nthe fixture runs")
    return {"username": "alice", "cards": ["5521", "7380", "2045", "4417"]}


def test_alice_has_four_cards(alice):
    assert len(alice["cards"]) == 4


def test_alice_is_called_alice(alice):
    assert alice["username"] == "alice"


def test_needs_no_fixture():
    assert 1 + 1 == 2
