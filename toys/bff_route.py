# The web app's "which service owns this?" rule, copied from its proxy.
# The browser asks for /api/<path>; the web app sends it to one service at /v1/<path>.


def owner(path):
    parts = path.split("/")
    head = parts[0]
    second = parts[1] if len(parts) > 1 else ""
    if head == "cards":
        return "Cards"
    if head == "profile":
        return "Profile"
    if head == "chat" or head == "help":
        return "Support assistant"
    if head == "wallet" and (second == "transactions" or second == "disputes"):
        return "Transactions"
    if head == "wallet":
        return "Wallet"
    return None


for path in ["cards", "wallet", "wallet/transactions", "profile", "help/articles", "shop"]:
    service = owner(path)
    if service is None:
        print("/api/" + path, "-> 404 NOT_FOUND")
    else:
        print("/api/" + path, "->", service, "at /v1/" + path)
