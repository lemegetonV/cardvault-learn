import uuid

# A pretend sign-in service. It counts failed logins per name,
# even for names that do not exist, and locks a name after 5.
failed = {}


def login(username, password):
    if failed.get(username, 0) >= 5:
        return 423  # Locked
    failed[username] = failed.get(username, 0) + 1
    return 401  # wrong name or password


# The same test, run six times with a fixed made-up name.
for run in range(1, 7):
    print("run", run, "fixed name:", login("nobody-has-this-name", "wrong"))

# The same test with a new name every run.
for run in range(1, 7):
    name = "nobody-" + uuid.uuid4().hex[:8]
    print("run", run, name, login(name, "wrong"))
