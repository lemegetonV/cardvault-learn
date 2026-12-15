import re

import pytest

PHONE = re.compile(r"^\+[1-9]\d{1,14}$")


def is_valid_phone(phone):
    return PHONE.match(phone) is not None


# Each row: a phone number and what the rule says should happen.
@pytest.mark.parametrize(
    "phone, expected",
    [
        ("+447700900123", True),
        ("+44 7700 900123", False),
        ("+12", True),
        ("+1", False),
    ],
    ids=["valid", "spaces", "fewest-digits", "too-few-digits"],
)
def test_phone_rule(phone, expected):
    assert is_valid_phone(phone) == expected
