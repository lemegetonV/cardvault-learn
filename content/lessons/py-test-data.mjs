import { code, interview, keyIdea, testerEye, table, checkYourself, mixUp } from '../../src/components.mjs';
import { runPy, predict, doIt } from '../../src/blocks.mjs';

export default {
  minutes: 9,
  lede: 'A test is only as good as its expected values, and only as reliable as its data. This page covers where the suite’s expected values come from, why tests that change things get a brand-new customer, and a test that broke on its sixth run because its data was not unique.',
  body: `
<h2>Why data needs rules</h2>
<p>Tests share one environment. If one test changes alice’s card, every other test that reads that card now sees something unexpected, and the failure appears in a test that did nothing wrong. Three simple rules prevent that: read from known data, change only data you created, and make any value the app remembers unique.</p>

<h2>Two kinds of data</h2>
${table(['', 'Known demo data', 'Fresh data per test'], [
  ['What', 'alice and the other demo customers, loaded the same way every time the environment is set up', 'A brand-new customer made just for one test'],
  ['Used for', 'Tests that only read', 'Tests that change anything'],
  ['Expected values', 'Written down in `data/demo_customers.py`', 'Chosen by the test when it creates the data'],
])}

<h2>Known data: written down once</h2>
${code({ title: 'tests/api/data/demo_customers.py', src: `
ALICE = {
    "username": "alice",
    "display_name": "Alice Archer",
    # Her four cards, by the last four digits of the card number.
    "cards": {
        "4417": "CREDIT",
        "2045": "DEBIT",
        "7380": "CREDIT",
        "5521": "PREPAID",
    },
...
}
` })}
<p>These are the expected results for every test that reads alice. They come from the demo data, which is known in advance. They do not come from running the app and copying its answer, which would only prove the app returns what it returned.</p>
<p>Because many tests share alice, no test may change her. One test reporting her card lost would break every test that expects it to be active.</p>


<h2>Fresh data: create what you need</h2>
<p>Test environments usually offer a way to create data, through an admin API, a database script or a set-up endpoint. CardVault’s test environment has an endpoint that creates a customer with exactly the cards a test describes. The helper wraps it and logs the new customer in:</p>
${code({ title: 'tests/api/helpers.py', src: `
def create_logged_in_customer(cards, email_verified=True, phone_verified=True):
...
    response = CustomersApi().create_customer(cards, email_verified, phone_verified)
    assert response.status_code == 201, response.text
    customer = response.json()

    login = AuthApi().login(customer["username"], customer["password"])
    assert login.status_code == 200, login.text

    return {
        "username": customer["username"],
        "password": customer["password"],
        "token": login.json()["access_token"],
        "cards": customer["cards"],
    }
` })}
<p>A test describes the customer it needs, and the expected values follow from that description:</p>
${code({ title: 'tests/api/tests/test_purchases.py', src: `
def test_a_purchase_above_the_available_amount_is_declined():
    someone = create_logged_in_customer([{"product": "CREDIT", "enrolled": True, "limit": 10000}])
    card = someone["cards"][0]

    response = CardNetworkApi().make_purchase(card["token_ref"], amount=10001)
` })}
<p>The test set the limit to 10,000 cents, so it knows a purchase of 10,001 must be declined. The data and the expectation sit side by side.</p>

<h2>Unique values: try it small</h2>
<p>Some values are remembered by the app between tests. CardVault counts failed logins for every name, even one that does not exist, and locks the name after five failures. A test that uses a fixed made-up name therefore changes something the next run will see. This toy runs the same check six times each way:</p>
${runPy({
  file: 'lockout_toy.py',
  output: `run 1 fixed name: 401
run 2 fixed name: 401
run 3 fixed name: 401
run 4 fixed name: 401
run 5 fixed name: 401
run 6 fixed name: 423
run 1 nobody-1dbb08d2 401
run 2 nobody-5672b89e 401
run 3 nobody-9288753c 401
run 4 nobody-0e2119a5 401
run 5 nobody-e228eaa0 401
run 6 nobody-373dbb37 401`,
  task: '<p>Press <b>Run</b> twice. The random names change every time, and the answers stay <code>401</code>. Then change <code>>= 5</code> to <code>>= 3</code>: the fixed name is now locked from run 4.</p>',
})}
<p><code>uuid.uuid4()</code> comes from Python’s <code>uuid</code> module and makes a random ID. <code>.hex</code> writes it as 32 letters and digits, and <code>[:8]</code> keeps the first eight, which is plenty to never repeat in practice.</p>

<h2>See it in CardVault</h2>
<p>This is a real story from the suite. A test checked that an unknown username gets the same error as a wrong password, using the fixed name <code>nobody-has-this-name</code>. It passed five times and failed on the sixth run with <code>423 Locked</code>, with no change to the test or the app. The fix was a new name every run:</p>
${code({ title: 'tests/api/tests/test_login.py', src: `
    # A new made-up name every run: failed logins count towards a lockout even
    # for names that do not exist, so a fixed name would be locked after 5 runs.
    unknown_username = f"nobody-{uuid.uuid4().hex[:8]}"
    response = AuthApi().login(unknown_username, "not-the-password")
` })}
<p>The idempotency tests, which <a href="/learn/py-api-behaviours/">Pages and safe retries</a> covers later, use the same idea: a new random key every run, because the app remembers keys it has seen.</p>
${predict('A teammate says “the login test is flaky, it fails every few days”. What do you check first?', '<p>Whether the test uses a value the app remembers, such as a fixed username, email or key, and whether failures line up with how many times it has run. Retrying the test would hide the cause; making the value unique removes it.</p>')}

<h2>Files are data too</h2>
<p>Test files live beside the other data: <code>data/files/receipt.png</code> is a real tiny picture, and <code>not_a_picture.png</code> is plain text with a picture’s name. Later, the contact-details cases also live in a data file, read by one test that runs once per case; <a href="/learn/py-parametrize/">Many cases with parametrize</a> shows how.</p>

${mixUp('<p>“Run the app, copy what it returns into the assert.” That only proves the app returns what it returned. The expected value must come from somewhere you trust: the requirement, the demo data written down in advance, or the data the test created itself.</p>')}
${keyIdea('<p>Read from known data, change only your own fresh data, and make any value that the app remembers unique for every run. Then tests do not depend on each other, on their order, or on how many times they have run.</p>')}
${testerEye('<p>When a test passes alone but fails after many runs, or only in a certain order, suspect shared or left-over data before suspecting the app.</p>')}

${checkYourself([
  {
    q: 'A new test reports a card lost. Which customer should it use?',
    options: ['alice, because her cards are known', 'A fresh customer created for this test', 'Whichever customer the last test used', 'bob, because fewer tests read him'],
    answer: 1,
    why: '<p>Reporting a card lost changes data, so the test needs its own customer. Using any shared demo customer, alice or bob, would break every other test that expects that card to be active.</p>',
  },
  {
    q: 'Where should the expected value “alice has 4 cards” come from?',
    options: ['From running the API once and copying the answer', 'From the demo data written down in data/demo_customers.py', 'From the database', 'From the previous test'],
    answer: 1,
    why: '<p>The demo data is known before any test runs, so it is a trusted source. Copying a response proves nothing, and the database is the app’s own state, not an independent expectation.</p>',
  },
])}

${doIt({
  task: '<p>In the toy, add a third loop that uses a name made from the run number, <code>"nobody-" + str(run)</code>. Run it twice in your head: does it fix the problem?</p>',
  hint: '<p>Within one page run each name is new. But what happens the next time the whole suite runs?</p>',
  answer: '<p>In one run it prints six <code>401</code>s, so it looks fixed. But <code>nobody-1</code> to <code>nobody-6</code> are the same names every time the suite runs, so after five suite runs each of them is locked. Only a value that is new every run, such as a UUID, stays safe.</p>',
})}

${interview({
  say: `<p>“In my practice project read-only tests use known demo data, with the expected values written down in one data module. Any test that changes state creates its own customer through a set-up API, so tests are isolated and can run in parallel. Values the system remembers, like usernames or idempotency keys, are made unique with a UUID, because a test once failed on its sixth run when a fixed username got locked out.”</p>`,
  qa: [
    ['Where do your expected values come from?', '<p>From requirements and from data I control: the known demo data, or the data the test itself created. Never from copying the current response, because that only proves the app returns what it returned.</p>'],
    ['How do you clean up test data?', '<p>Either delete what you created in a fixture’s tear-down, or use throwaway data that nothing else depends on and let the environment reset clear it. This suite uses throwaway customers, and a <code>yield</code> fixture that signs the shared demo customer out after use.</p>'],
  ],
})}
`,
};
