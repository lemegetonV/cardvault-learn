import { code, interview, keyIdea, table, sequence, checkYourself, mixUp } from '../../src/components.mjs';
import { runPy, predict, doIt } from '../../src/blocks.mjs';

export default {
  minutes: 9,
  lede: 'Two questions decide whether a fixture is safe: how often does it run, and does it leave anything behind? This page covers scope, which answers the first, and yield, which lets a fixture clean up after the test.',
  body: `
<h2>Why it matters</h2>
<p>Signing alice in for every one of fifty tests is slow, so it is tempting to sign in once and share. But a shared thing is only safe if no test changes it. And a fixture that creates something, such as a session on the server, should not leave a pile of them behind.</p>

<h2>Scope: how often it runs</h2>
${table(['Scope', 'Runs', 'Used here for'], [
  ['`function` (the default)', 'Once for every test that asks', '`customer`: each test gets its own, so it can change anything'],
  ['`module`', 'Once per test file', 'Not used'],
  ['`session`', 'Once for the whole run', '`alice_token`: logging in again for every test would only slow the run'],
])}
<p>A shared fixture is only safe when no test changes what it shares. That is why alice is read-only, and every test that changes data uses <code>customer</code>.</p>

${sequence({
  id: 'fixture-run',
  label: 'Two tests that ask for fixtures',
  actors: [
    { id: 'p', label: 'pytest', kind: 'plain' },
    { id: 'a', label: 'alice_token', kind: 'plain' },
    { id: 'c', label: 'customer', kind: 'plain' },
    { id: 't', label: 'tests', kind: 'plain' },
  ],
  steps: [
    { from: 'p', to: 'a', label: 'first use', note: 'The first test that names `alice_token` makes pytest run it. alice logs in.' },
    { from: 'a', to: 'p', label: 'token (kept)', kind: 'reply', note: 'Session scope: pytest keeps the token for every later test that asks.' },
    { from: 'p', to: 'c', label: 'test 1 asks', note: 'Test 1 names `customer`, so pytest creates a new customer.' },
    { from: 'p', to: 't', label: 'run test 1', note: 'pytest calls test 1 with the customer dictionary.' },
    { from: 'p', to: 'c', label: 'test 2 asks', note: 'Function scope: test 2 gets another brand-new customer, never test 1’s.' },
    { from: 'p', to: 't', label: 'run test 2', note: 'Test 2 also asks for `alice_token`. pytest passes the kept token; no new login.' },
  ],
  caption: 'pytest decides when each fixture runs. Function scope gives every test a fresh copy; session scope shares one.',
})}

<h2>Try it small: clean-up with yield</h2>
<p>A fixture cleans up by using <code>yield</code> instead of <code>return</code>. The code before <code>yield</code> is set-up, the yielded value goes to the test, and the code after it, the <strong>tear-down</strong>, runs when the test ends. This toy keeps a pretend list of customers, so you can see the clean-up happen.</p>
${runPy({
  file: 'test_fixture_toy.py',
  pytest: '-v -s --no-header test_fixture_toy.py',
  output: `============================= test session starts ==============================
collecting ... collected 2 items

test_fixture_toy.py::test_new_customer_exists 
set-up: created customer-1
PASSED
clean-up: removed customer-1

test_fixture_toy.py::test_each_test_gets_its_own 
set-up: created customer-1
PASSED
clean-up: removed customer-1


============================== 2 passed in 0.01s ===============================`,
  task: '<p>Press <b>Change the code</b> and make the first test fail: change <code>in</code> to <code>not in</code> in its assert. Run it: the test shows <code>FAILED</code>, and <code>clean-up: removed customer-1</code> still prints right after it. pytest runs the tear-down even when the test fails, and still reports the original failure.</p>',
})}
${predict('Delete the line `customers.remove(name)` from the fixture and run again. What happens to the second test?', '<p>It fails: <code>customers</code> now holds <code>customer-1</code>, left behind by the first test, and <code>customer-2</code>. The assert <code>customers == [new_customer]</code> no longer holds. One test’s leftovers broke another test, which is exactly what clean-up prevents.</p>')}

<h2>See it in CardVault</h2>
<p>The suite has one fixture that cleans up: a fresh sign-in for alice that is signed out again after the test.</p>
${code({ title: 'tests/api/conftest.py', src: `
@pytest.fixture
def alice_session():
    """A new login for alice that is logged out again after the test.
...
    """
    login = AuthApi().login("alice", config.DEMO_PASSWORD)
    assert login.status_code == 200, login.text
    session = login.json()

    yield session

    AuthApi().logout(session["refresh_token"])
` })}
<p>Every login creates a session on the server, with a refresh token that stays valid for a week. A test that logs alice in again and again would leave a pile of open sessions behind. This fixture logs her out after the test, so it leaves nothing. A test asks for it like any other fixture:</p>
${code({ title: 'tests/api/tests/test_login.py', src: `
def test_alice_can_refresh_her_session(alice_session):
    # alice_session logs alice out again after this test, even if it fails.
    response = AuthApi().refresh(alice_session["refresh_token"])

    assert response.status_code == 200
    assert AuthApi().me(response.json()["access_token"]).status_code == 200
` })}
<p>If an assert fails, pytest still runs the code after <code>yield</code>, and still reports the original failure. If the set-up itself fails, before <code>yield</code>, there is nothing to undo, so the tear-down is skipped.</p>
<p>Most tests in the suite need no tear-down at all, because every test that changes data owns a throwaway customer that nothing else uses. Clean-up matters for shared things, like alice. A fixture can also ask for another fixture by naming it as a parameter, just as a test can.</p>

${mixUp('<p>“Session scope is always faster, so use it everywhere.” It is faster, but every test then shares one value. If one test changes it, the next test starts from the changed state, and results depend on the order tests run in. Share only what no test changes.</p>')}
${keyIdea('<p>Scope sets how often a fixture runs: per test for anything a test may change, once per session for read-only things that are slow to make. A fixture that creates something shared yields it and cleans up after the yield.</p>')}

${checkYourself([
  {
    q: 'Why is `customer` function-scoped while `alice_token` is session-scoped?',
    options: ['customer is slower', 'Tests change their customer, so each needs its own; nobody changes alice', 'Session scope only works for tokens', 'It is random'],
    answer: 1,
    why: '<p>Tests that report cards lost or open disputes change their customer, so sharing one would make tests depend on each other. alice is read-only, so one sign-in can be shared safely.</p>',
  },
  {
    q: 'A test that uses `alice_session` fails on its first assert. What happens to alice’s session?',
    options: ['It stays open', 'pytest runs the code after yield and signs her out, then reports the failure', 'The whole run stops', 'pytest retries the test'],
    answer: 1,
    why: '<p>The tear-down after <code>yield</code> runs whether the test passed or failed, and the original failure is still reported. Only a failure in set-up, before the yield, skips the tear-down, because there is nothing to undo.</p>',
  },
])}

${doIt({
  task: '<p>In the yield toy, make the clean-up message also say how many customers are left, for example <code>clean-up: removed customer-1, 0 left</code>.</p>',
  hint: '<p><code>len(customers)</code> counts them. Add it to the print after the remove line.</p>',
  answer: '<p><code>print("\\nclean-up: removed", name + ",", len(customers), "left")</code> prints <code>clean-up: removed customer-1, 0 left</code> after each test, because each test’s customer is removed before the next one is created.</p>',
})}

${interview({
  say: `<p>“In my practice project a session-scoped fixture signs in the read-only demo customer once per run, and a function-scoped fixture creates a fresh customer for every test that changes data, so tests are independent and can run in any order or in parallel. When a fixture must clean up, it yields the value and tears down after the yield, which runs even if the test fails.”</p>`,
  qa: [
    ['What fixture scopes are there?', '<p>function (the default), class, module, package and session. Wider scopes run less often, which is faster, but are shared, so they suit only data that tests do not change.</p>'],
    ['How does a fixture clean up?', '<p>It uses <code>yield</code>. Code after the yield runs when the test finishes, whether it passed or failed.</p>'],
  ],
})}
`,
};
