import base64
import hashlib
import hmac
import json

# Only the pretend Login service knows this secret.
SECRET = b"known-only-to-the-login-service"


def encode(data):
    return base64.urlsafe_b64encode(data).rstrip(b"=").decode()


def decode(text):
    return base64.urlsafe_b64decode(text + "=" * (-len(text) % 4))


def sign(header_and_body):
    return encode(hmac.new(SECRET, header_and_body.encode(), hashlib.sha256).digest())


def make_token(payload):
    header = encode(json.dumps({"alg": "HS256", "typ": "JWT"}).encode())
    body = encode(json.dumps(payload).encode())
    return header + "." + body + "." + sign(header + "." + body)


def is_genuine(token):
    header, body, signature = token.split(".")
    return hmac.compare_digest(signature, sign(header + "." + body))


token = make_token({"sub": "alice", "exp": 1765800000})
print("token:", token[:40] + "...")

# Anyone can read the middle part: it is only encoded, not secret.
body = token.split(".")[1]
print("payload:", json.loads(decode(body)))
print("genuine:", is_genuine(token))

# Change the payload to say bob, keep alice's signature.
header, body, signature = token.split(".")
forged_body = encode(json.dumps({"sub": "bob", "exp": 1765800000}).encode())
forged = header + "." + forged_body + "." + signature
print("forged genuine:", is_genuine(forged))
