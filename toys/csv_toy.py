# Two real lines from alice's CSV export (settled purchases), as the service sends them: plain text.
answer = """txn_id,occurred_at_utc,card_id,merchant_name,mcc,status,decline_code,amount,cleared_amount,reversed_amount,refunded_amount,currency,settled_at_utc
7a000000-0000-4000-8000-000000000005,2026-12-12T19:58:23Z,ca4d0000-a11c-4000-8000-000000000001,Northwind Coffee,5814,SETTLED,,14.50,14.50,0.00,0.00,USD,2026-12-13T15:58:23Z
7a000000-0000-4000-8000-000000000006,2026-12-12T16:58:23Z,ca4d0000-a11c-4000-8000-000000000001,Fabrikam Fuel,5541,SETTLED,,175.75,175.75,0.00,0.00,USD,2026-12-13T12:58:23Z
"""

lines = answer.strip().split("\n")    # one string per line
print(len(lines))
print(lines[0].startswith("txn_id,"))

fields = lines[1].split(",")         # one string per column
print(fields[3], fields[7])
assert "Fabrikam Fuel" in lines[2]
print("checks passed")
