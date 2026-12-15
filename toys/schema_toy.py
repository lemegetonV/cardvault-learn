from jsonschema import ValidationError, validate

CARD_SCHEMA = {
    "type": "object",
    "required": ["last4", "status", "available"],
    "properties": {
        "last4": {"type": "string", "pattern": "^[0-9]{4}$"},
        "status": {"enum": ["ACTIVE", "LOST", "CLOSED"]},
        "available": {"type": "integer"},
    },
}

good = {"last4": "4417", "status": "ACTIVE", "available": 412550}
validate(instance=good, schema=CARD_SCHEMA)
print("good card: fits the schema")

bad_cards = [
    {"last4": "44177", "status": "ACTIVE", "available": 412550},
    {"last4": "4417", "status": "FROZEN", "available": 412550},
    {"last4": "4417", "status": "ACTIVE", "available": "4125.50"},
    {"last4": "4417", "status": "ACTIVE"},
]
for card in bad_cards:
    try:
        validate(instance=card, schema=CARD_SCHEMA)
        print("fits")
    except ValidationError as error:
        print("refused:", error.message)
