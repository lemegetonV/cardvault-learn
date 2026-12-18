import { code, tree, sequence, terminal, interview, table, keyIdea, checkYourself, mixUp } from '../../src/components.mjs';
import { predict, doIt, w } from '../../src/blocks.mjs';

export default {
  minutes: 12,
  lede: 'Your first tests repeated the same address, password and login call. Write fifty tests like that and one changed address means fifty edits. A test framework is simply a tidy home for those repeated pieces. This page is the map of CardVault’s pytest framework: every file, its job, and what happens when you run it.',
  body: `
<h2>Every file and its job</h2>
<p>The whole framework lives in <code>tests/api/</code> in the CardVault repository. It has about twenty small files around the tests.</p>
${tree([
  ['tests/api/', 0, ''],
  ['requirements.txt', 1, 'The libraries to install: pytest, requests, the report plugins, and the database and Kafka readers'],
  ['pytest.ini', 1, 'pytest’s settings: where the tests are, the `smoke`, `database` and `events` labels, and logging'],
  ['config.py', 1, 'Every service address and shared setting, in one place'],
  ['envs/', 1, ''],
  ['stage.env', 2, 'The addresses of another environment, picked with `TEST_ENV=stage`'],
  ['conftest.py', 1, '**Fixtures**: set-up that tests ask for by name, such as a logged-in customer'],
  ['helpers.py', 1, 'Create a fresh customer; wait for changes that finish later'],
  ['database.py', 1, 'Read one row from a service’s database, as a read-only user'],
  ['events.py', 1, 'List Kafka topics; watch a topic for one event'],
  ['api/', 1, 'One class per service. Each method sends one API call'],
  ['client.py', 2, 'The one HTTP session every class sends through; logs every call'],
  ['auth_api.py', 2, 'Log in, refresh, log out, who am I'],
  ['cards_api.py', 2, 'List cards, report lost, reissue, close'],
  ['wallet_api.py', 2, 'Wallet status, add and remove cards, opt out'],
  ['transactions_api.py', 2, 'List, detail, CSV export, disputes'],
  ['profile_api.py', 2, 'Contact details and verification'],
  ['customers_api.py', 2, 'Create a brand-new test customer'],
  ['card_network_api.py', 2, 'Make and settle purchases through the simulator'],
  ['data/', 1, ''],
  ['demo_customers.py', 2, 'What we know in advance about alice: the expected values'],
  ['schemas.py', 2, 'JSON Schemas: the shape a card and an error must have'],
  ['contact_details.json', 2, 'Good and bad emails and phone numbers, one test case per line'],
  ['files/', 2, 'A receipt picture and a fake one, for dispute uploads'],
  ['tests/', 1, 'The tests themselves, one file per feature (93 tests)'],
  ['test_login.py', 2, '12 tests: sign-in, wrong passwords, tokens, refresh, log out, lockout'],
  ['test_cards.py', 2, '10 tests: listing cards, changing them, and how fast the list answers'],
  ['test_wallet.py', 2, '15 tests: eligibility rules, add, remove, opt out'],
  ['test_purchases.py', 2, '6 tests: approvals, declines, settlement'],
  ['test_transactions.py', 2, '11 tests: the history, CSV export, disputes and receipts'],
  ['test_profile.py', 2, '17 tests: contact details, verification, and 11 cases from a data file'],
  ['test_response_shape.py', 2, '3 tests: responses checked against a JSON Schema'],
  ['test_security.py', 2, '5 tests: other customers’ data, forged tokens, protected fields'],
  ['test_api_behaviours.py', 2, '7 tests: pages, idempotency keys, version checks, rate limits'],
  ['test_database.py', 2, '4 tests: stored data the API cannot show, read from the database'],
  ['test_events.py', 2, '3 tests: the Kafka broker and the events the services send'],
], 'tests/api')}

<h2>Three layers</h2>
<p>The files fall into three layers, and each layer only talks to the one below it.</p>
${table(['Layer', 'Files', 'Answers the question'], [
  ['Tests', '`tests/test_*.py`', 'What should be true? (the checks)'],
  ['Support', '`conftest.py`, `helpers.py`, `database.py`, `events.py`, `data/`', 'What does a test need before it starts, or to look behind the API?'],
  ['API clients', '`api/*.py`, `config.py`, `envs/`', 'How do we talk to each service, and where is it?'],
])}
<p>Because of this split, a test reads like a description of behaviour. If the Cards service changes an address, you change one line in <code>cards_api.py</code> or <code>config.py</code>, and no test changes at all.</p>

<h2>Before and after</h2>
<p>Here is the “alice has four cards” test from <a href="/learn/api-reading-failure/">When a test fails</a>, as it looks in the framework:</p>
${code({ title: 'tests/api/tests/test_cards.py', src: `
@pytest.mark.smoke
def test_alice_has_her_four_cards(alice_token):
    response = CardsApi(alice_token).list_cards()

    assert response.status_code == 200
    cards = response.json()["items"]
    # Turn the list into {last4: product}, to compare with what we expect.
    found = {card["last4"]: card["product"] for card in cards}
    assert found == ALICE["cards"]
` })}
<ul>
<li><code>alice_token</code> in the brackets asks pytest for a <strong>fixture</strong>. pytest finds the function with that name in <code>conftest.py</code>, which logs alice in, and passes her token in. The login code is no longer in the test.</li>
<li><code>CardsApi(alice_token).list_cards()</code> replaces the URL and headers. The address lives in <code>config.py</code>, and the request is built in <code>cards_api.py</code>.</li>
<li><code>ALICE["cards"]</code> comes from <code>data/demo_customers.py</code>, so the expected values are written down once, where everyone can see them.</li>
<li><code>@pytest.mark.smoke</code> puts a label on the test, so <code>pytest -m smoke</code> runs just the quick checks.</li>
</ul>
<p>One new piece of Python: <code>{card["last4"]: card["product"] for card in cards}</code> builds a dictionary in one line, with one entry per card, such as <code>"4417": "CREDIT"</code>. It is a short way of writing a <code>for</code> loop that fills a dictionary.</p>
<p>The test is also stronger now: it checks which four cards alice has, not just that there are four.</p>
${predict('The Cards service moves from port 8002 to 9002. How many files in the framework need to change?', '<p>One: <code>config.py</code>, where <code>CARD_URL</code> is set. Or none, if you set the <code>CARD_URL</code> environment variable instead. No test changes, because no test contains an address.</p>')}

<h2>What happens when you type pytest</h2>
${sequence({
  id: 'pytest-run',
  label: 'One pytest run, from the command to the result',
  actors: [
    { id: 'p', label: 'pytest', kind: 'plain' },
    { id: 'f', label: 'conftest.py', kind: 'plain' },
    { id: 't', label: 'test function', kind: 'plain' },
    { id: 'a', label: 'CardsApi', kind: 'plain' },
    { id: 's', label: 'Cards service', kind: 'bank' },
  ],
  steps: [
    { from: 'p', to: 'p', label: 'read pytest.ini, find tests', kind: 'self', note: 'pytest reads `pytest.ini`, looks in `tests/`, and collects every `test_` function: 93 of them.' },
    { from: 'p', to: 'f', label: 'alice_token?', note: 'The first test asks for `alice_token`. pytest runs that fixture in `conftest.py`, which logs alice in through `AuthApi`.' },
    { from: 'f', to: 'p', label: 'token', kind: 'reply', note: 'The fixture returns her token. Its scope is the whole session, so later tests reuse it without logging in again.' },
    { from: 'p', to: 't', label: 'run the test', note: 'pytest calls the test function and passes the token in.' },
    { from: 't', to: 'a', label: 'list_cards()', note: 'The test asks the client class for alice’s cards.' },
    { from: 'a', to: 's', label: 'GET /v1/cards', note: 'The client builds the URL from `config.CARD_URL`, adds the token header, and sends the request with requests.' },
    { from: 's', to: 'a', label: '200 + JSON', kind: 'reply', note: 'The Cards service answers.' },
    { from: 'a', to: 't', label: 'response', kind: 'reply', note: 'The client hands the response back untouched, so the test can check anything in it.' },
    { from: 't', to: 't', label: 'assert ...', kind: 'self', note: 'The asserts run. If all pass, the test passes; the first one that fails stops the test.' },
    { from: 't', to: 'p', label: 'PASSED', kind: 'reply', note: 'pytest records the result and moves on to the next test.' },
  ],
  caption: 'The order of one run. pytest drives everything; the test only says what to check.',
})}

<h2>Running it</h2>
${terminal([
  ['cd tests/api', ''],
  ['pip install -r requirements.txt', ''],
  ['pytest', '============================= 93 passed in 30.52s ============================='],
  ['pytest -m smoke', '======================= 5 passed, 88 deselected in 3.72s ======================='],
], 'Terminal, against CardVault on a laptop (install output left out)')}
<p>Choosing a file, a name with <code>-k</code> or a label with <code>-m</code> works exactly as in <a href="/learn/api-running-tests/">Choosing which tests run</a>.</p>
${mixUp('<p>“A framework is a big library you install.” Not here. This one is about twenty small, plain Python files that the team wrote, sitting next to the tests. pytest and requests are the libraries; the framework is how the team organised its own code around them.</p>')}

${keyIdea('<p>Tests say <strong>what</strong> should be true. Fixtures and helpers prepare <strong>what the test needs</strong>. API classes know <strong>how</strong> to talk to each service. Each repeated detail lives in exactly one file.</p>')}

<p>The next pages open these files one at a time. First comes a short page on Python classes, because the API clients are classes; then <a href="/learn/py-config/">config.py</a>. The interview answer at the end of this page uses words such as session-scoped and environment variables; those pages explain each one.</p>

${checkYourself([
  {
    q: 'Where does the test `test_alice_has_her_four_cards` get alice’s token from?',
    options: ['It logs in itself', 'From the `alice_token` fixture in conftest.py, which pytest runs because the test names it', 'From config.py', 'From the Cards service'],
    answer: 1,
    why: '<p>Naming <code>alice_token</code> as a parameter asks pytest for that fixture. The test contains no login code, and config.py only holds addresses and settings, not tokens.</p>',
  },
  {
    q: 'Which layer should know the path `/v1/cards`?',
    options: ['The tests', 'The API clients (`api/cards_api.py`)', 'conftest.py', 'pytest.ini'],
    answer: 1,
    why: '<p>How to talk to a service is the API clients’ job. Tests describe behaviour, fixtures prepare what a test needs, and pytest.ini only holds pytest’s settings.</p>',
  },
])}

${doIt({
  task: '<p>Open <a href="/suite/">the code explorer</a> and find the file that knows the demo customers’ expected cards. Which layer is it in?</p>',
  hint: '<p>Look in the folder for data the tests compare against.</p>',
  answer: '<p><code>data/demo_customers.py</code>, in the support layer. It holds what we know in advance about alice, such as her four cards, so the expected values are written down once.</p>',
})}

${interview({
  say: `<p>“In my practice project the framework has three layers. At the bottom, one client class per microservice wraps the HTTP calls with requests, reading base URLs from a config module driven by environment variables. In the middle, pytest fixtures in conftest.py handle set-up, such as a session-scoped login for a read-only demo customer and a fresh customer per test for anything that changes data. On top, tests are grouped by feature and only describe behaviour and assertions. Markers like smoke let us run subsets, and CI runs the whole suite and publishes an HTML report.”</p>`,
  qa: [
    ['Why wrap API calls in client classes?', '<p>So each endpoint’s URL and headers are written once. Tests stay short and readable, and when an endpoint changes, only the client changes.</p>'],
    ['What is conftest.py?', '<p>A special file that pytest loads automatically. Fixtures defined there can be used by every test in that folder and below it, without any import.</p>'],
    ['How do you keep tests independent?', '<p>Tests that only read data share the demo customer. Any test that changes data gets its own fresh customer from a fixture, so tests never affect each other and can run in any order.</p>'],
  ],
})}
`,
};
