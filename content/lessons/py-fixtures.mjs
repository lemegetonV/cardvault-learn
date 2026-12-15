import { code, interview, keyIdea, testerEye, checkYourself, mixUp } from '../../src/components.mjs';
import { runPy, predict, doIt, w } from '../../src/blocks.mjs';

export default {
  minutes: 9,
  lede: 'Almost every test needs something ready before it starts: a signed-in customer, a card, a token. pytest’s answer is the fixture, a function that prepares that thing and hands it to any test that asks for it by name. This page shows how asking by name works, then reads the suite’s fixtures.',
  body: `
<h2>Why fixtures</h2>
<p>In <a href="/learn/api-first-test/">your first test</a>, the test signed alice in itself. Twenty tests later, twenty copies of the sign-in code sit at the top of twenty tests, and the important part of each test is buried under set-up. A <strong>fixture</strong> moves that set-up into one function, and each test simply says what it needs.</p>

<h2>Try it small</h2>
<p>A fixture is a function marked with <code>@pytest.fixture</code>. The <code>@</code> line above a function is a <strong>decorator</strong>: it gives the function extra behaviour, here registering it with pytest. A test asks for the fixture by naming it as a parameter. The <code>-s</code> in the command lets <code>print</code> lines through, so you can see when the fixture runs.</p>
${runPy({
  file: 'test_fixture_basic_toy.py',
  pytest: '-v -s --no-header test_fixture_basic_toy.py',
  output: `============================= test session starts ==============================
collecting ... collected 3 items

test_fixture_basic_toy.py::test_alice_has_four_cards 
the fixture runs
PASSED
test_fixture_basic_toy.py::test_alice_is_called_alice 
the fixture runs
PASSED
test_fixture_basic_toy.py::test_needs_no_fixture PASSED

============================== 3 passed in 0.01s ===============================`,
  task: '<p>Press <b>Change the code</b> and misspell the parameter of the second test as <code>alicee</code>. Run it: that test does not fail, it <b>errors</b> before it starts, with <code>fixture \'alicee\' not found</code> and a list of the fixtures pytest does know. The summary reads <code>2 passed, 1 error</code>.</p>',
})}
<p>Three things to notice. No test calls <code>alice()</code>: the name in the brackets is enough for pytest. The fixture ran once <em>for each test</em> that asked, so each test got a fresh copy. And the third test asked for nothing, so nothing ran for it.</p>
${predict('Change `@pytest.fixture` to `@pytest.fixture(scope="module")` and run again. How many times does “the fixture runs” appear?', '<p>Once. With <code>scope="module"</code> pytest runs the fixture for the first test that asks, then hands the same value to every later test in the file. The next page explains scope, and why sharing is only safe for data no test changes.</p>')}

<h2>See it in CardVault: conftest.py</h2>
<p><code>conftest.py</code> is a file name pytest knows. It loads it automatically, and every test in that folder and below can use its fixtures without an <code>import</code>. The suite keeps its fixtures there. Here are the two most used:</p>
${code({ title: 'tests/api/conftest.py', src: `
@pytest.fixture(scope="session")
def alice_token():
    """Log in as alice once for the whole run, and share her token.
...
    """
    response = AuthApi().login("alice", config.DEMO_PASSWORD)
    assert response.status_code == 200, response.text
    return response.json()["access_token"]


@pytest.fixture
def customer():
    """A brand-new customer for one test, logged in.
...
    """
    created = create_logged_in_customer(
        cards=[
            {"product": "CREDIT", "enrolled": True},
            {"product": "DEBIT"},
        ]
    )
    return {
        "token": created["token"],
        "wallet_card": created["cards"][0],
        "new_card": created["cards"][1],
    }
` })}
<ul>
<li><code>alice_token</code> logs in the demo customer alice and returns her token. The <code>assert</code> with a second value prints the response body if the login fails, so a broken login is obvious at once.</li>
<li><code>customer</code> creates a brand-new customer with two cards: a credit card already in the wallet and a debit card that is not. It returns a dictionary with the token and both cards. The work of creating and signing in lives in <code>create_logged_in_customer()</code> in <code>helpers.py</code>, which <a href=\"/learn/py-test-data/\">Test data</a> looks at.</li>
</ul>

<p>A test then asks for one by name:</p>
${code({ title: 'tests/api/tests/test_cards.py', src: `
def test_get_one_card(customer):
    card_id = customer["wallet_card"]["card_id"]

    response = CardsApi(customer["token"]).get_card(card_id)
` })}
${mixUp('<p>“A misspelled fixture name makes the test fail.” It makes the test <b>error</b>, which pytest reports separately from a failure: the test never started. Errors usually mean a problem in set-up, not in the app.</p>')}
${keyIdea('<p>A fixture prepares what a test needs, and a test asks for it by naming it as a parameter. conftest.py makes fixtures available to every test below it, with no import.</p>')}
${testerEye('<p>If you know other frameworks, fixtures replace set-up methods such as <code>setUp</code> in unittest or <code>@BeforeEach</code> in JUnit. The difference is that each test lists exactly what it needs, so you can see its dependencies at a glance.</p>')}

${checkYourself([
  {
    q: 'How does pytest know to run the `customer` fixture for `test_get_one_card`?',
    options: ['The test calls `customer()`', 'The test has a parameter named `customer`', 'conftest.py lists the tests', 'pytest runs every fixture before every test'],
    answer: 1,
    why: '<p>pytest reads the test’s parameter names and runs the fixture with each name. Fixtures that no test asks for never run, and conftest.py does not list tests.</p>',
  },
  {
    q: 'Where must a fixture live so every test in `tests/` can use it without an import?',
    options: ['In any test file', 'In `conftest.py` in `tests/api` (or a folder above the tests)', 'In `pytest.ini`', 'In `config.py`'],
    answer: 1,
    why: '<p>pytest loads conftest.py automatically and shares its fixtures with every test in that folder and below. A fixture inside one test file is only visible to that file.</p>',
  },
])}

${doIt({
  task: '<p>In the toy, add a fixture <code>bob</code> that returns <code>{"username": "bob", "cards": ["1029", "8836"]}</code>, and a test that asks for both <code>alice</code> and <code>bob</code> and checks they have six cards together.</p>',
  hint: '<p>A test can ask for several fixtures: <code>def test_together(alice, bob):</code>. Two lists join with <code>+</code>.</p>',
  answer: '<p><code>assert len(alice["cards"] + bob["cards"]) == 6</code>. pytest runs both fixtures for that test; the run ends with <code>4 passed</code>.</p>',
})}

${interview({
  say: `<p>“In my practice project set-up lives in pytest fixtures in conftest.py. A test asks for what it needs by naming it as a parameter, such as alice_token or customer, and pytest runs the fixture and passes the value in. That keeps set-up out of the tests, so each test reads as just the action and the checks.”</p>`,
  qa: [
    ['What is conftest.py?', '<p>A file pytest loads automatically. Fixtures in it are available to every test in its folder and below, with no import.</p>'],
    ['What is the difference between a test failing and a test erroring?', '<p>A failure is an assert that was false inside the test. An error is a problem before or after the test body, such as a fixture that could not be found or crashed during set-up.</p>'],
  ],
})}
`,
};
