# A pretend Transactions service. The purchase event arrives
# 1.2 seconds after the purchase; before that the list is empty.
ARRIVES_AT = 1.2


def list_transactions(now):
    if now >= ARRIVES_AT:
        return ["Northwind Coffee 25.00"]
    return []


# Check once, straight after the purchase.
print("check once:", list_transactions(0.0))


# Poll: ask every half second until it is there, or give up at the deadline.
def wait_for_transactions(count, timeout=10):
    now = 0.0
    while now < timeout:
        items = list_transactions(now)
        print("at", now, "seconds:", len(items), "found")
        if len(items) >= count:
            return items
        now = now + 0.5  # the real helper calls time.sleep(0.5) here
    raise AssertionError(f"Found {len(items)} transactions, expected {count} within {timeout}s")


print("poll:", wait_for_transactions(count=1))
