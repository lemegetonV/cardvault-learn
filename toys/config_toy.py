import os

# The same pattern as the suite's config.py: an environment variable if set, else a default.
CARD_URL = os.getenv("CARD_URL", "http://localhost:8002")
print("before:", CARD_URL)

# Pretend we typed  export CARD_URL=https://cards.stage.example  in the terminal.
os.environ["CARD_URL"] = "https://cards.stage.example"

print("os.getenv now:", os.getenv("CARD_URL", "http://localhost:8002"))
print("but CARD_URL is still:", CARD_URL)
