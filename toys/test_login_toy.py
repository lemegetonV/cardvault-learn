# A pretend Login service, so this file runs anywhere, with no network.
# It answers the way the real one does: a status code and a JSON body.
def login(username, password):
    if username == "alice" and password == "CardVault-Demo-1":
        return {"status_code": 200, "body": {"token_type": "Bearer", "expires_in": 900}}
    return {"status_code": 401, "body": {"error_code": "INVALID_CREDENTIALS"}}


def test_alice_can_log_in():
    response = login("alice", "CardVault-Demo-1")

    assert response["status_code"] == 200
    assert response["body"]["token_type"] == "Bearer"
