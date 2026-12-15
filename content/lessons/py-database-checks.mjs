import { code, interview, keyIdea, testerEye, table, sequence, checkYourself, mixUp } from '../../src/components.mjs';
import { runPy, predict, doIt } from '../../src/blocks.mjs';

export default {
  minutes: 12,
  lede: 'Almost every API test checks its result through the API, the way a customer or another service would see it. A few facts never appear in any response, such as how a password is stored, or whether a refused request really left the data alone. For those, a test can look inside the service’s database. This page covers when that is worth doing, and how the suite does it safely.',
  body: `
<h2>Through the API first</h2>
<p>In <a href="/learn/system-at-a-glance/">The system at a glance</a> you saw that each CardVault service keeps its own data. The Cards service stores cards in the <em>card</em> database, Profile stores contact details in the <em>profile</em> database, and so on. All of them live on one <strong>Postgres</strong> server, a widely used database system that stores data in tables and answers questions written in <strong>SQL</strong>.</p>
<p>The tables are a service’s private business. A developer may rename a column, and as long as the API answers the same way, nothing is broken for its users, yet a test that reads tables would fail. So the default is to check through the API: report a card lost, then fetch the card and expect <code>LOST</code>. A database check is the exception, for questions the API cannot answer.</p>

<h2>When a database check is worth it</h2>
${table(['Situation', 'Why', 'Check'], [
  ['A secret must be stored safely, such as a password or card number', 'No response ever shows the stored form', 'Database'],
  ['A refused request must change nothing', 'The error says what was refused; the stored row shows nothing changed, with no service code in between', 'Database, or read it back through the API'],
  ['A record with no endpoint, such as an audit trail', 'There is nothing to call', 'Database'],
  ['A field the API returns', 'The API is the promise; a GET is enough', 'API'],
])}

<h2>Try it small</h2>
<p>Python comes with <strong>sqlite3</strong>, a tiny database that can live in memory, which is enough to try the idea in the page. The SQL is the same kind CardVault’s tests send to Postgres. Only the placeholder differs: sqlite writes <code>?</code> where psycopg writes <code>%s</code>.</p>
${runPy({
  file: 'db_toy.py',
  output: `card-1 status: LOST
pasted into the SQL: 2 rows
passed separately: 0 rows`,
  task: '<p>The last part asks for a card whose id is the text <code>nobody\' OR \'1\'=\'1</code>. No card has that id. Pasted into the SQL with an f-string, the quote ends the text early and <code>OR \'1\'=\'1</code> becomes part of the query, so it returns every card. Passed separately, it is just an odd id, and nothing matches. Change <code>card_id</code> to <code>"card-2"</code>: both ways now return 1 row.</p>',
})}
<ul>
<li><code>execute(sql, values)</code> sends the query with its values kept apart; <code>fetchone()</code> returns the first row, or <code>None</code> if nothing matched.</li>
<li><code>(card_id,)</code> is a <strong>tuple</strong> with one item: values in round brackets, like a list that cannot change. The comma is what makes it a tuple.</li>
<li>Pasting a value into SQL text lets the value change the query. That bug is called <strong>SQL injection</strong>, and passing values separately prevents it.</li>
</ul>
${predict('In the toy, comment out `report_lost("card-1")` with a `#` and run. What status does the test read, and what would a real test then report?', '<p><code>ACTIVE</code>. A real test asserting <code>LOST</code> would fail, correctly: the row proves whether the change was really saved, whatever the API answered.</p>')}

<h2>See it in CardVault</h2>
<h3>How the suite reaches a database</h3>
${sequence({
  id: 'db-check',
  label: 'An API action followed by a database check',
  actors: [
    { id: 't', label: 'test', kind: 'plain' },
    { id: 'c', label: 'Cards', kind: 'bank' },
    { id: 'd', label: 'card database', kind: 'bank' },
  ],
  steps: [
    { from: 't', to: 'c', label: 'report lost', note: 'The test reports its own new card lost through the API, exactly as a customer would.' },
    { from: 'c', to: 'd', label: 'save LOST', note: 'Cards stores the new status in its database.' },
    { from: 'c', to: 't', label: '200 OK', kind: 'reply', note: 'Cards answers that the change is done.' },
    { from: 't', to: 'd', label: 'SELECT (read-only)', note: 'The test connects to the card database directly, as a user that can only read, and asks for that card’s status.' },
    { from: 'd', to: 't', label: 'status: LOST', kind: 'reply', note: 'The row comes back as a Python dictionary, and the test checks it.' },
  ],
  caption: 'Steps 1 to 3 are an ordinary API test. Steps 4 and 5 are the database check, which only reads.',
})}
<p>Each database in the test environment has a user whose name ends in <code>_ro</code>, for read-only: <code>card_ro</code>, <code>profile_ro</code> and so on. It can look but not change, so a mistake in a test’s SQL cannot damage data other tests rely on, and there is nothing to clean up.</p>

<h3>The helper: database.py</h3>
${code({ title: 'tests/api/database.py', src: `
import psycopg
from psycopg.rows import dict_row

import config


def query_one(database, sql, values=()):
...
    # "with" closes the connection at the end, even if the query fails.
    with psycopg.connect(
        host=config.DB_HOST,
        port=config.DB_PORT,
        dbname=database,
        user=f"{database}_ro",
        password=config.DB_READONLY_PASSWORD,
        connect_timeout=config.TIMEOUT,
        row_factory=dict_row,
    ) as connection:
        return connection.execute(sql, values).fetchone()
` })}
<ul>
<li><strong>psycopg</strong> is the usual Python library for Postgres. It does for the database what requests does for HTTP.</li>
<li><code>values=()</code> defaults to an empty tuple.</li>
<li><code>psycopg.connect(...)</code> opens a connection. The address and password come from <code>config.py</code>, like the URLs in <a href="/learn/py-config/">Config</a>. <code>f"{database}_ro"</code> builds the user name: for <code>"card"</code> it is <code>card_ro</code>.</li>
<li><code>with ... as connection:</code> runs the block, then closes the connection, even if the query failed.</li>
<li><code>row_factory=dict_row</code> returns each row as a dictionary keyed by column name, so a test writes <code>row["status"]</code>.</li>
<li><code>execute(sql, values)</code> and <code>fetchone()</code> work as in the toy.</li>
</ul>
<p>As in the toy, values never go into the SQL text: <code>query_one("card", "SELECT status FROM cards WHERE card_id = %s", (card_id,))</code>.</p>

<h3>Four checks</h3>
${code({ title: 'tests/api/tests/test_database.py', src: `
pytestmark = pytest.mark.database


def test_reporting_a_card_lost_is_saved_in_the_database(customer):
    card_id = customer["new_card"]["card_id"]

    CardsApi(customer["token"]).report_lost(card_id)

    row = query_one("card", "SELECT status FROM cards WHERE card_id = %s", (card_id,))
    assert row["status"] == "LOST"
` })}
<p><code>pytestmark</code> puts a label called <code>database</code> on every test in the file (labels, called markers, have their own lesson: <a href="/learn/py-markers/">Markers</a>), so <code>pytest -m "not database and not events"</code> runs the 86 API-only tests on a machine that can reach the services but not the database. This first test could be made through the API too. It is here because it shows the pattern at its simplest: act through the API, then read the row.</p>

${code({ title: 'tests/api/tests/test_database.py', src: `
def test_passwords_are_stored_as_hashes_not_as_plain_text():
    someone = create_logged_in_customer(cards=[])

    row = query_one(
        "auth", "SELECT password_hash FROM users WHERE username = %s", (someone["username"],)
    )

    assert someone["password"] not in row["password_hash"]
    # scrypt is a slow, salted hashing method made for passwords.
    assert row["password_hash"].startswith("scrypt$")


def test_card_numbers_are_stored_encrypted(customer):
    card_id = customer["wallet_card"]["card_id"]

    row = query_one("card", "SELECT pan_encrypted FROM cards WHERE card_id = %s", (card_id,))

    # A card number in plain text would be 16 digits. Encrypted, it is not digits at all.
    assert not row["pan_encrypted"].isdigit()
    assert len(row["pan_encrypted"]) > 16
` })}
<p>A <strong>hash</strong> is a one-way scramble: the service can check a password against it but cannot turn it back. These tests prove the stored form is not the plain value. They do not prove the method is strong; that is a security review’s job, and saying so shows you know where a test’s evidence stops.</p>

${code({ title: 'tests/api/tests/test_database.py', src: `
def test_a_refused_profile_update_writes_nothing():
    someone = create_logged_in_customer(cards=[])
    profile_api = ProfileApi(someone["token"])
    profile = profile_api.get_profile().json()

    response = profile_api.update_profile(
        {"email": "never-saved@example.com"}, version=profile["version"] + 5
    )

    assert response.status_code == 412
    row = query_one(
        "profile",
        "SELECT email, version FROM profiles WHERE customer_id = %s",
        (profile["customer_id"],),
    )
    assert row["email"] == profile["email"]
    assert row["version"] == profile["version"]
` })}
<p>The profile carries a version number, and an update that names the wrong version is refused with <code>412</code>; <a href="/learn/py-api-behaviours/">Pages, safe retries, versions and limits</a> explains version checks in full. The expected values come from the profile the test read before acting, so the check is “exactly what was there before”, whatever that was.</p>

<h2>Things to watch</h2>
<ul>
<li><strong>Few, in one place.</strong> Database checks depend on table and column names, so keep them in one file, through one helper.</li>
<li><strong>Timing.</strong> Cards saves the status before it answers. A row written later in the background needs polling, as in <a href="/learn/py-flow-test/">A flow test</a>.</li>
<li><strong>Read, do not write.</strong> Set up data through the API, so the service’s own rules still apply.</li>
</ul>

${mixUp('<p>“Checking the database is more thorough, so do it everywhere.” Tables are a service’s private detail and change without notice, while the API is the promise. Database checks everywhere make the suite break on harmless refactors. Keep them for facts the API cannot show.</p>')}
${keyIdea('<p>Check through the API by default. Read the database only for facts no response shows, such as how secrets are stored or that a refused change wrote nothing, and always as a read-only user with values passed separately from the SQL.</p>')}

${testerEye('<p>Each database check should name the requirement it proves. “Passwords are never stored in plain text” is a requirement. “Column x equals y” is a detail that will break on the next refactor.</p>')}

${checkYourself([
  {
    q: 'Which requirement needs a database check rather than an API check?',
    options: ['A lost card shows status LOST', 'Passwords are never stored in plain text', 'The card list has four cards', 'A profile update returns the new email'],
    answer: 1,
    why: '<p>No response ever shows the stored password, so only the database can prove how it is kept. The other three are visible through the API, which is the better place to check them.</p>',
  },
  {
    q: 'Why do the database tests connect as `card_ro` and not as the service’s own user?',
    options: ['It is faster', 'A read-only user cannot change data, so a test mistake cannot damage it', 'The service user has no password', 'Postgres requires it'],
    answer: 1,
    why: '<p>The tests only need to look. A read-only user means a wrong query cannot change data other tests rely on, and there is nothing to clean up.</p>',
  },
])}

${doIt({
  task: '<p>In the toy, write the “refused change wrote nothing” idea: read <code>card-2</code>’s status, call <code>report_lost("card-99")</code> (a card that does not exist), then check <code>card-2</code> is still <code>ACTIVE</code>.</p>',
  hint: '<p>Use <code>query_one</code> before and after, and compare the two <code>["status"]</code> values with <code>assert</code>.</p>',
  answer: '<p>Both reads return <code>ACTIVE</code> and the assert passes: an update with no matching row changes nothing. The expected value came from the row read before the action, just like the profile test above.</p>',
})}

${interview({
  say: `<p>“In my practice project the API tests check through the API by default, because the API is the contract and tables change. I add a few database checks where the API cannot show the fact: passwords stored as hashes, card numbers stored encrypted, and that a refused update wrote nothing. They connect as a read-only user, pass values as query parameters, and live in one helper so a schema change is one fix.”</p>`,
  qa: [
    ['When would you check the database in an API test?', '<p>When the requirement is about stored data the API never returns: how secrets are stored, audit records, or that a failed request left no partial write. Otherwise a GET through the API is the better check.</p>'],
    ['How do you keep database checks safe?', '<p>Use a read-only user so tests cannot change data, pass values as query parameters rather than building SQL strings, and keep connection details in configuration, out of the code.</p>'],
    ['What are the downsides of database assertions?', '<p>They tie tests to the schema, so a harmless rename breaks them. They need network access and credentials that not every environment allows. And they can see a change too early or too late if it is written in the background.</p>'],
  ],
})}
`,
};
