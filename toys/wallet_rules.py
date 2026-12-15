# Wallet rules, matching CardVault's enrollment-service.
# Each answer is what POST /v1/wallet/cards/{card_id} would return: status code, then error code.
# alice's real demo cards: 4417 and 2045 are already in her wallet.
TODAY = "2026-12"
IN_WALLET = {"4417", "2045"}
ALICE_CARDS = [
    {"last4": "5521", "product": "PREPAID", "status": "ACTIVE", "expiry": "2027-09", "used_days_ago": 3},
    {"last4": "7380", "product": "CREDIT", "status": "ACTIVE", "expiry": "2030-02", "used_days_ago": 120},
    {"last4": "2045", "product": "DEBIT", "status": "ACTIVE", "expiry": "2028-11", "used_days_ago": 5},
    {"last4": "4417", "product": "CREDIT", "status": "ACTIVE", "expiry": "2029-06", "used_days_ago": 2},
]


def can_add_to_wallet(card, in_wallet, opted_out=False, email_verified=True, phone_verified=True):
    if opted_out:
        return "409 WALLET_OPTED_OUT"
    if card["last4"] in in_wallet:
        return "200 already in the wallet"
    if card["status"] != "ACTIVE":
        return "422 CARD_INELIGIBLE, reason CARD_NOT_ACTIVE"
    if card["expiry"] < TODAY:
        return "422 CARD_INELIGIBLE, reason CARD_EXPIRED"
    if card["product"] not in ("CREDIT", "DEBIT"):
        return "422 CARD_INELIGIBLE, reason PRODUCT_NOT_SUPPORTED"
    if card["used_days_ago"] is None or card["used_days_ago"] > 90:
        return "422 CARD_INELIGIBLE, reason NOT_RECENTLY_USED"
    if not email_verified:
        return "422 CARD_INELIGIBLE, reason EMAIL_NOT_VERIFIED"
    if not phone_verified:
        return "422 CARD_INELIGIBLE, reason PHONE_NOT_VERIFIED"
    return "202 PENDING"


for card in ALICE_CARDS:
    print(card["last4"], card["product"], "->", can_add_to_wallet(card, IN_WALLET))
