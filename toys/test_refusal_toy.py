# A pretend Login service that counts wrong passwords, like the real one:
# after five in a row, the account is locked and even the right password gets 423.
PASSWORDS = {"alice": "CardVault-Demo-1", "dana": "CardVault-Demo-1", "erin": "CardVault-Demo-1"}
failed = {}  # wrong passwords so far, per username


def login(username, password):
    if failed.get(username, 0) >= 5:
        return {"status_code": 423, "body": {"error_code": "ACCOUNT_LOCKED"}}
    if PASSWORDS.get(username) == password:
        failed[username] = 0
        return {"status_code": 200, "body": {"token_type": "Bearer"}}
    failed[username] = failed.get(username, 0) + 1
    return {"status_code": 401, "body": {"error_code": "INVALID_CREDENTIALS"}}


def test_a_wrong_password_is_refused():
    response = login("dana", "not-the-password")

    assert response["status_code"] == 401
    assert response["body"]["error_code"] == "INVALID_CREDENTIALS"


def test_five_wrong_passwords_lock_the_account():
    for attempt in range(5):
        login("erin", "not-the-password")

    response = login("erin", "CardVault-Demo-1")

    assert response["status_code"] == 423
    assert response["body"]["error_code"] == "ACCOUNT_LOCKED"


def test_alice_can_log_in():
    response = login("alice", "CardVault-Demo-1")

    assert response["status_code"] == 200
