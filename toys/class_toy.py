# A class bundles data with the functions that use it.
# This pretend client never calls the network: it only builds what it would send.


class CardsClient:
    def __init__(self, token):
        self.base_url = "http://localhost:8002"
        self.headers = {"Authorization": "Bearer " + token}

    def list_cards_request(self):
        return "GET " + self.base_url + "/v1/cards"

    def close_request(self, card_id):
        return "POST " + self.base_url + "/v1/cards/" + card_id + "/close"


alice = CardsClient("token-for-alice")
bob = CardsClient("token-for-bob")

print(alice.list_cards_request())
print(alice.close_request("card-123"))
print(alice.headers)
print(bob.headers)
