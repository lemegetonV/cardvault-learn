import re

# The rule: a +, a first digit from 1 to 9, then 1 to 14 more digits.
PHONE = re.compile(r"^\+[1-9]\d{1,14}$")

cases = [
    "+447700900123",      # valid
    "447700900123",       # no + at the start
    "+05550100101",       # starts with +0
    "+44 7700 900123",    # spaces inside
    "+1",                 # 1 digit: one below the lowest
    "+12",                # 2 digits: the lowest allowed
    "+123456789012345",   # 15 digits: the highest allowed
    "+1234567890123456",  # 16 digits: one above the highest
]

for phone in cases:
    if PHONE.match(phone):
        print("accepted", phone)
    else:
        print("refused ", phone)
