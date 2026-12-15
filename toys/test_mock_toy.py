from unittest.mock import Mock


# Our code. fetch_rate is the partner: a function that asks a rates service.
def get_exchange_rate(currency, fetch_rate):
    try:
        rate = fetch_rate(currency)
    except ConnectionError:
        return "Rates are unavailable right now"
    return f"1 {currency.upper()} = {rate} GBP"


def test_shows_the_rate():
    fake_partner = Mock(return_value=0.79)  # always answers 0.79

    assert get_exchange_rate("usd", fake_partner) == "1 USD = 0.79 GBP"
    fake_partner.assert_called_once_with("usd")  # and it was asked correctly


def test_shows_a_friendly_message_when_the_partner_is_down():
    fake_partner = Mock(side_effect=ConnectionError)  # always fails

    assert get_exchange_rate("usd", fake_partner) == "Rates are unavailable right now"
