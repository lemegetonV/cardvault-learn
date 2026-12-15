import json

# A shortened copy of alice's real answer from the Cards service: JSON text.
answer = """
{"items": [
  {"last4": "5521", "product": "PREPAID", "status": "ACTIVE", "available": 50000},
  {"last4": "7380", "product": "CREDIT", "status": "ACTIVE", "available": 300000}
], "next_cursor": null}
"""

body = json.loads(answer)       # JSON text -> Python dictionary
cards = body["items"]           # a list of dictionaries

print(len(cards))
print(cards[0]["last4"])
print(cards[1]["product"], cards[1]["available"])
print(body["next_cursor"])
print("limit" in cards[0])
