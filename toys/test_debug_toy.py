import re


# A pretend Profile service: it answers with a status code and a body.
def update_phone(phone):
    if not re.match(r"^\+[1-9]\d{1,14}$", phone):
        return 422, {"error_code": "VALIDATION_ERROR", "field": "phone",
                     "msg": "phone must be E.164, e.g. +15550100101"}
    return 200, {"phone": phone}


def test_a_new_phone_number_is_saved():
    status, body = update_phone("+44 7700 900123")

    # The text after the comma is shown when the assert fails: the evidence.
    assert status == 200, body
    assert body["phone"] == "+44 7700 900123"
