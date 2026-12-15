import re

# Hide the value after "password": so it never reaches the log.
PASSWORDS = re.compile(r'("password"\s*:\s*")[^"]*')


def hide_secrets(text):
    return PASSWORDS.sub(r"\1<hidden>", text)


# A pretend session. After every answer it calls each function in hooks.
hooks = []


def send(method, path, body, status):
    answer = {"method": method, "path": path, "sent": body, "status": status}
    for hook in hooks:
        hook(answer)
    return answer


def log_call(answer):
    print(answer["method"], answer["path"], "->", answer["status"])
    print("  sent:", hide_secrets(answer["sent"]))


send("GET", "/v1/cards", "", 200)
hooks.append(log_call)
send("POST", "/v1/auth/login", '{"username": "alice", "password": "CardVault-Demo-1"}', 200)
send("PATCH", "/v1/profile", '{"phone": "+44 7700 900123"}', 422)
