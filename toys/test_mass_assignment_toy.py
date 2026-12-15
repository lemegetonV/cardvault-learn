# A pretend Profile service. Customers may change only these fields.
CHANGEABLE = ["email", "phone", "display_name"]


def update_profile(profile, changes):
    for field in changes:
        if field in CHANGEABLE:
            profile[field] = changes[field]
    return 200


def test_a_customer_can_change_their_phone():
    profile = {"phone": "+447700900123", "email_verified": False}

    update_profile(profile, {"phone": "+447700900999"})

    assert profile["phone"] == "+447700900999"


def test_a_customer_cannot_mark_their_email_as_verified():
    profile = {"phone": "+447700900123", "email_verified": False}

    status = update_profile(profile, {"email_verified": True})

    assert status == 200
    assert profile["email_verified"] is False  # read it back: the real proof
