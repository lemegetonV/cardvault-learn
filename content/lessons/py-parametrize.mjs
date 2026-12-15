import { code, terminal, interview, keyIdea, testerEye, checkYourself, mixUp } from '../../src/components.mjs';
import { runPy, predict, doIt } from '../../src/blocks.mjs';

export default {
  minutes: 9,
  lede: 'The wallet has eight rules that can keep a card out. Writing eight almost identical tests would bury the rules in repeated code. pytest’s parametrize writes the test once and runs it once per row of data.',
  body: `
<h2>The repetition problem</h2>
<p>Each eligibility test would do the same three things: create a customer with one card, ask the wallet about that card, and check the reason. Only the card, the verification flags and the expected reason change. That is a table of data, so pytest lets you write it as one.</p>

<h2>Try it small</h2>
<p>Here are four of the phone cases from <a href="/learn/py-test-design/">Test design techniques</a>, written once as a table. <code>@pytest.mark.parametrize</code> is a decorator, like <code>@pytest.fixture</code>; it tells pytest to run the test once per row.</p>
${runPy({
  file: 'test_phone_param_toy.py',
  pytest: '-v --no-header test_phone_param_toy.py',
  output: `============================= test session starts ==============================
collecting ... collected 4 items

test_phone_param_toy.py::test_phone_rule[valid] PASSED                   [ 25%]
test_phone_param_toy.py::test_phone_rule[spaces] PASSED                  [ 50%]
test_phone_param_toy.py::test_phone_rule[fewest-digits] PASSED           [ 75%]
test_phone_param_toy.py::test_phone_rule[too-few-digits] PASSED          [100%]

============================== 4 passed in 0.01s ===============================`,
  task: '<p>Put a wrong expectation in one row: change <code>("+1", False)</code> to <code>("+1", True)</code>. Run it: only <code>test_phone_rule[too-few-digits] FAILED</code>, with <code>1 failed, 3 passed</code>. The id tells you which case broke, and the other rows still ran.</p>',
})}
<p>One function, four tests. Each row is its own test that passes or fails alone, which a <code>for</code> loop inside one test would not give you: there, the first failing value would stop the loop and hide the rest.</p>
${predict('Delete the whole `ids=[...]` argument (and the comma before it) and run. What do the test names look like now?', '<p>pytest builds names from the values, such as <code>test_phone_rule[+447700900123-True]</code>. That works, but a readable id like <code>too-few-digits</code> says which rule failed without decoding values.</p>')}

<h2>See it in CardVault</h2>
<h3>The wallet eligibility test</h3>
${code({ title: 'tests/api/tests/test_wallet.py', src: `
# Each row: the card and customer we create, and the reason we expect.
# The rules come from the wallet's eligibility requirements.
@pytest.mark.parametrize(
    "card, email_verified, phone_verified, expected_reason",
    [
        ({"product": "PREPAID"}, True, True, "PRODUCT_NOT_SUPPORTED"),
        ({"product": "CREDIT", "status": "LOST"}, True, True, "CARD_NOT_ACTIVE"),
        ({"product": "CREDIT", "used_days_ago": 91}, True, True, "NOT_RECENTLY_USED"),
        ({"product": "CREDIT", "used_days_ago": None}, True, True, "NOT_RECENTLY_USED"),
        ({"product": "CREDIT"}, False, True, "EMAIL_NOT_VERIFIED"),
        ({"product": "CREDIT"}, True, False, "PHONE_NOT_VERIFIED"),
    ],
    ids=[
        "prepaid",
        "lost-card",
        "used-91-days-ago",
        "never-used",
        "email-unverified",
        "phone-unverified",
    ],
)
def test_card_that_may_not_join_the_wallet(card, email_verified, phone_verified, expected_reason):
    someone = create_logged_in_customer([card], email_verified, phone_verified)
    card_id = someone["cards"][0]["card_id"]

    wallet_card = WalletApi(someone["token"]).get_card(card_id).json()

    assert wallet_card["eligible"] is False
    assert wallet_card["ineligible_reason"] == expected_reason
` })}
<ol>
<li>The first argument is a string of names, separated by commas. They must match the test function’s parameters.</li>
<li>The second is a list of rows. Each row is a <strong>tuple</strong>, values in round brackets, one per name, in the same order. A tuple is like a list that cannot be changed.</li>
<li><code>ids</code> gives each row a readable name. Without it, pytest invents names such as <code>card0-True-True-PRODUCT_NOT_SUPPORTED</code>.</li>
<li>pytest runs the function once per row, passing that row’s values in. Each run is a separate test that passes or fails on its own.</li>
</ol>

<h2>What you see when it runs</h2>
${terminal([['pytest "tests/test_wallet.py::test_card_that_may_not_join_the_wallet"', `collected 6 items

tests/test_wallet.py::test_card_that_may_not_join_the_wallet[prepaid] PASSED [ 16%]
tests/test_wallet.py::test_card_that_may_not_join_the_wallet[lost-card] PASSED [ 33%]
tests/test_wallet.py::test_card_that_may_not_join_the_wallet[used-91-days-ago] PASSED [ 50%]
tests/test_wallet.py::test_card_that_may_not_join_the_wallet[never-used] PASSED [ 66%]
tests/test_wallet.py::test_card_that_may_not_join_the_wallet[email-unverified] PASSED [ 83%]
tests/test_wallet.py::test_card_that_may_not_join_the_wallet[phone-unverified] PASSED [100%]`]], 'Terminal')}
<p>The id in square brackets tells you which rule failed. You can also run a single case by putting its id in the command, for example <code>...[never-used]</code>.</p>

<h2>The expected values come from the rules</h2>
<p>Each row is one requirement. 91 days sits just outside the 90-day rule, and a card never used at all must fail the same rule. Another test in the same file checks 89 days, just inside it, with a single parameter:</p>
${code({ title: 'tests/api/tests/test_wallet.py', src: `
@pytest.mark.parametrize("product", ["CREDIT", "DEBIT"])
def test_recently_used_credit_and_debit_cards_may_join(product):
` })}
<p>With one name, the rows are plain values, so no tuples are needed.</p>

<h2>Parametrize in the login tests</h2>
<p>The same tool covers two empty-field cases in <code>test_login.py</code>: an empty username and an empty password both get <code>422</code>. Whenever you catch yourself copying a test to change one value, parametrize is the better tool.</p>

<h2>Cases in a data file</h2>
<p>Some tests are the same steps with different values: send these contact details, expect this status. When there are many such cases, the values can live in a file instead of the code. This is <strong>data-driven testing</strong>. Anyone can add a case by adding a line, and the file can be reviewed, or even produced, by someone who does not read Python.</p>
${code({ title: 'tests/api/data/contact_details.json', lang: 'json', src: `
[
  {"case": "email with no @", "changes": {"email": "jane.example.com"}, "expected_status": 422},
  {"case": "email with a space", "changes": {"email": "jane doe@example.com"}, "expected_status": 422},
...
  {"case": "phone with 15 digits, the most allowed", "changes": {"phone": "+123456789012345"}, "expected_status": 200},
...
]
` })}
<p>Each line is one case: a readable name, the change to send, and the status the rule says to expect. One test reads the file and runs once per case:</p>
${code({ title: 'tests/api/tests/test_profile.py', src: `
# The cases live in a JSON file, so adding one is a new line of data, not a new test.
# Path(__file__).parent is the folder this file is in; ".." goes up one, to tests/api.
CONTACT_CASES_FILE = Path(__file__).parent / ".." / "data" / "contact_details.json"
CONTACT_CASES = json.loads(CONTACT_CASES_FILE.read_text())


# ids= gives each case a readable name in the results, such as [phone without the +].
@pytest.mark.parametrize("case", CONTACT_CASES, ids=[case["case"] for case in CONTACT_CASES])
def test_contact_details_are_checked(case):
    someone = create_logged_in_customer(cards=[])

    response = ProfileApi(someone["token"]).update_profile(case["changes"])

    assert response.status_code == case["expected_status"], response.text
    if case["expected_status"] == 422:
        assert response.json()["error_code"] == "VALIDATION_ERROR"
` })}
<ul>
<li><code>Path</code> comes from <code>pathlib</code>, Python’s module for file paths. <code>/</code> joins parts of a path, so the line builds the path to the JSON file whatever folder pytest was started from.</li>
<li><code>read_text()</code> reads the whole file as text, and <code>json.loads</code> turns that text into Python: here, a list of dictionaries.</li>
<li><code>[case["case"] for case in CONTACT_CASES]</code> is a <strong>list comprehension</strong>: a short way to build a list. It makes the list of names, so a failure reads <code>test_contact_details_are_checked[phone with spaces]</code>.</li>
<li>Each case gets a new customer, because accepted changes really change the profile.</li>
</ul>
<p>JSON suits this suite because Python reads it with no extra library. Teams also use CSV files, which open in a spreadsheet, or YAML. The pattern is the same: the file holds the values, the test holds the steps.</p>

${mixUp('<p>“A loop inside one test does the same job.” A loop stops at the first failing value, so you see one failure and the rest never run. Parametrize makes each row a separate test with its own result and name.</p>')}
${keyIdea('<p>Parametrize turns one test function into many tests, one per row of data. Use it when tests differ only in their inputs and expected results, and give every row a readable id.</p>')}

${testerEye('<p>This is <strong>data-driven testing</strong>. Rows can also come from a file, read into a list before the decorator, as the contact-details test in <a href="/learn/py-test-data/">Test data</a> does with JSON. Keep the rows visible in the test when there are only a few, because the data is the test.</p>')}

${checkYourself([
  {
    q: 'A parametrized test has 6 rows and the 3rd fails. What does pytest report?',
    options: ['1 failed, and the other rows are skipped', '1 failed, 5 passed', 'The whole test failed once', '6 failed'],
    answer: 1,
    why: '<p>Each row is a separate test, so the other five still run and pass. Only a loop inside one test would stop at the first failure.</p>',
  },
  {
    q: 'In `@pytest.mark.parametrize("phone, expected", [...])`, what must match the names `phone` and `expected`?',
    options: ['The ids', 'The test function’s parameter names', 'The file name', 'Nothing, they are labels'],
    answer: 1,
    why: '<p>pytest passes each row’s values into the parameters with those names. The ids only name the runs.</p>',
  },
])}

${doIt({
  task: '<p>Add the two edge rows for the top of the range to the toy: 15 digits <code>"+123456789012345"</code> and 16 digits <code>"+1234567890123456"</code>, with ids <code>most-digits</code> and <code>too-many-digits</code>.</p>',
  hint: '<p>Each row needs a value in the list and an id in the same position in <code>ids</code>. The rule allows at most 15 digits.</p>',
  answer: '<p>Rows <code>("+123456789012345", True)</code> and <code>("+1234567890123456", False)</code>, and the two ids at the end of the list. The run shows six PASSED lines and <code>6 passed</code>.</p>',
})}

${interview({
  say: `<p>“In my practice project I use pytest.mark.parametrize for data-driven tests. The wallet has a list of eligibility rules, so one test function takes the card set-up and the expected rejection reason, with one row per rule and readable ids. pytest reports each row as its own test, so a failure names the exact rule.”</p>`,
  qa: [
    ['What does parametrize do?', '<p>It runs the same test function once for each set of arguments you list, reporting each run as a separate test.</p>'],
    ['Why give ids to parameters?', '<p>So test names and failure reports say which case it was, such as <code>[never-used]</code>, instead of a string built from the values.</p>'],
    ['When would you not parametrize?', '<p>When the cases need different set-up or different checks. Forcing them into one function with if statements makes the test harder to read than two simple tests.</p>'],
  ],
})}
`,
};
