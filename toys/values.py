# Values and variables, with alice's demo data.
username = "alice"        # text: a string
amount = 2500             # a whole number: 2500 cents is $25.00
in_wallet = True          # True or False
reason = None             # "no value yet"

print(username)
print(amount / 100)
print(username + " paid " + str(amount) + " cents")
print(f"{username} paid {amount} cents")
print(type(amount), type(in_wallet), type(reason))
