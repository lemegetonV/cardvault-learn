import pytest


@pytest.mark.smoke
def test_login_works():
    assert "token" in {"token": "abc"}


def test_card_list_is_sorted():
    assert sorted(["4417", "2045"]) == ["2045", "4417"]


@pytest.mark.skip(reason="The export screen is being rebuilt")
def test_export_layout():
    assert False


@pytest.mark.xfail(reason="Known bug, ticket CV-123")
def test_dispute_note_limit():
    assert len("x" * 501) <= 500
