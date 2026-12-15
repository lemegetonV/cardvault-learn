import sqlite3

# A pretend card database, in memory. Postgres works the same way for this.
db = sqlite3.connect(":memory:")
db.row_factory = sqlite3.Row  # rows behave like dictionaries
db.execute("CREATE TABLE cards (card_id TEXT, last4 TEXT, status TEXT)")
db.execute("INSERT INTO cards VALUES ('card-1', '4417', 'ACTIVE')")
db.execute("INSERT INTO cards VALUES ('card-2', '2045', 'ACTIVE')")


def report_lost(card_id):
    """The pretend Cards service: what the API call would do."""
    db.execute("UPDATE cards SET status = 'LOST' WHERE card_id = ?", (card_id,))


def query_one(sql, values=()):
    return db.execute(sql, values).fetchone()


# The test: act through the "API", then read the row.
report_lost("card-1")
row = query_one("SELECT status FROM cards WHERE card_id = ?", ("card-1",))
print("card-1 status:", row["status"])

# The same lookup with the value pasted into the SQL text.
card_id = "nobody' OR '1'='1"
rows = db.execute(f"SELECT last4 FROM cards WHERE card_id = '{card_id}'").fetchall()
print("pasted into the SQL:", len(rows), "rows")
rows = db.execute("SELECT last4 FROM cards WHERE card_id = ?", (card_id,)).fetchall()
print("passed separately:", len(rows), "rows")
