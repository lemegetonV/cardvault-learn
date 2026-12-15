import { interview, checkYourself, terminal, keyIdea, testerEye } from '../../src/components.mjs';
import { runPy, codeWalk, predict, doIt, w } from '../../src/blocks.mjs';

export default {
  minutes: 9,
  lede: 'So far your tests checked that something works. Half of testing is the other side: checking that the app says no, and says it in the right way. This page writes a test for a wrong password, and shows why that test must never use alice.',
  body: `
<h2>Why test a refusal</h2>
<p>A login that lets everyone in passes every “happy” test you could write. Only a ${w('negative test')} catches it: send something wrong on purpose, then check the app refuses. For a bank, the refusals are where the risk is.</p>
<p>A good negative test checks two things, not one:</p>
<ul>
<li>the <strong>status code</strong>, such as <code>401</code>, which says what kind of problem it was;</li>
<li>the ${w('error code')} in the body, such as <code>INVALID_CREDENTIALS</code>, which says exactly which problem. Many different mistakes give a <code>401</code>; only one gives this error code.</li>
</ul>

<h2>Try it small</h2>
<p>This pretend Login service behaves like the real one: it counts wrong passwords per username, and after five in a row it locks the account, so even the right password gets <code>423</code>. Two new pieces of Python:</p>
<ul>
<li><code>failed = {}</code> is a dictionary that lives outside the functions, so every call to <code>login</code> sees the same counts.</li>
<li><code>for attempt in range(5):</code> runs the indented line five times. <code>range(5)</code> counts 0, 1, 2, 3, 4.</li>
</ul>
${runPy({
  file: 'test_refusal_toy.py',
  pytest: '-v --no-header test_refusal_toy.py',
  output: `============================= test session starts ==============================
collecting ... collected 3 items

test_refusal_toy.py::test_a_wrong_password_is_refused PASSED             [ 33%]
test_refusal_toy.py::test_five_wrong_passwords_lock_the_account PASSED   [ 66%]
test_refusal_toy.py::test_alice_can_log_in PASSED                        [100%]

============================== 3 passed in 0.01s ===============================`,
  task: '<p>The lockout test uses <code>erin</code>. Change both <code>"erin"</code>s to <code>"alice"</code> and run again. Now <code>test_alice_can_log_in</code> fails with <code>assert 423 == 200</code>. Nothing is wrong with the login: an earlier test locked the account that a later test needed.</p>',
})}
${predict('With `"alice"` in the lockout test, what happens if you move `test_alice_can_log_in` to the top of the file?', '<p>All three pass again. pytest runs tests in the order they appear in the file, so alice logs in before she is locked. That is worse, not better: the tests now pass or fail depending on their order, and any reordering, or a parallel run, brings the failure back.</p>')}

<h2>See it in CardVault</h2>
<p>The real suite tests the wrong password like this. The interesting line is the first one: the test makes a brand-new customer just to fail their login. Click a number, then press <b>Run</b>.</p>
${codeWalk({
  title: 'tests/api/tests/test_login.py',
  src: `
def test_login_with_wrong_password_is_refused():
    # A new customer: wrong passwords count towards a lockout, so never use a shared account.
    someone = create_logged_in_customer(cards=[])

    response = AuthApi().login(someone["username"], "not-the-password")

    assert response.status_code == 401
    assert response.json()["error_code"] == "INVALID_CREDENTIALS"
`,
  notes: [
    ['def test_login_with_wrong_password_is_refused', '<p>The name says what must be true: the login is refused.</p>'],
    ['someone = create_logged_in_customer(cards=[])', '<p>A suite helper that asks CardVault to create a new customer and logs them in. It returns a dictionary with their <code>username</code>, <code>password</code> and token. <code>cards=[]</code> means the customer needs no cards for this test. The toy showed why: a shared account like alice could end up locked for the tests after this one.</p>'],
    ['AuthApi().login(someone["username"], "not-the-password")', '<p>The act: the new customer’s real username with a wrong password.</p>'],
    ['assert response.status_code == 401', '<p>The kind of problem: not signed in.</p>'],
    ['assert response.json()["error_code"] == "INVALID_CREDENTIALS"', '<p>The exact problem. A missing token or an expired one would also be <code>401</code>, with a different error code.</p>'],
  ],
})}
${terminal([['pytest tests/test_login.py::test_login_with_wrong_password_is_refused', `…
tests/test_login.py::test_login_with_wrong_password_is_refused PASSED    [100%]

============================== 1 passed in 0.23s ===============================`]], 'A real run on the live lab, header lines shortened')}
<p>The next test in the same file goes one step further. It logs in with a username that does not exist, and expects exactly the same answer: <code>401</code> and <code>INVALID_CREDENTIALS</code>. If the app said “no such user” instead, anyone could find out which usernames exist.</p>

${keyIdea('<p>A negative test checks the status code and the error code. Any test that changes state on the server, even by failing a login, uses its own fresh data, so it cannot break another test.</p>')}
${testerEye('<p>In the real app the lock lasts 15 minutes. A suite that locks alice fails every test after it for a quarter of an hour, and then passes again on its own: the kind of failure that wastes a morning.</p>')}

${checkYourself([
  {
    q: 'A test sends a wrong password and checks only `status_code == 401`. What can it miss?',
    options: ['Nothing: 401 says it all', 'A refusal for the wrong reason, such as a broken token check', 'Whether the password was hashed', 'How long the request took'],
    answer: 1,
    why: '<p>Many problems produce <code>401</code>. Checking <code>INVALID_CREDENTIALS</code> proves it was refused because of the password. Hashing and timing are real concerns, but this response cannot show them.</p>',
  },
  {
    q: 'Why does the real test create a new customer instead of using alice?',
    options: ['alice has no password', 'Failed logins count towards a lockout, which would break other tests that log in as alice', 'New customers log in faster', 'pytest needs a new user per test'],
    answer: 1,
    why: '<p>Wrong passwords change the server’s state: a failure count that leads to a lock. A fresh customer keeps that change away from shared demo data. alice has a known password, speed is not the reason, and pytest has no rule about users.</p>',
  },
])}

${doIt({
  task: '<p>In the toy, add a test that an unknown username gets the same answer as a wrong password: <code>401</code> and <code>INVALID_CREDENTIALS</code>.</p>',
  hint: '<p>Use a name that is not in <code>PASSWORDS</code>, such as <code>"nobody"</code>. Copy the first test and change the username.</p>',
  answer: `<pre><code>def test_an_unknown_user_gets_the_same_error():
    response = login("nobody", "not-the-password")

    assert response["status_code"] == 401
    assert response["body"]["error_code"] == "INVALID_CREDENTIALS"</code></pre><p>It passes: <code>PASSWORDS.get("nobody")</code> is <code>None</code>, which never equals a password. The real suite’s version uses a new random name each run, because the real app counts failures even for names that do not exist.</p>`,
})}

${interview({
  say: `<p>“In my practice project, for every feature I write negative tests as well as positive ones. A negative test sends something invalid and checks both the status code and the error code, because many problems share a status code. Tests that change state, even by failing a login and moving a lockout counter, create their own fresh user, so they never affect shared test data or each other.”</p>`,
  qa: [
    ['Why should an unknown username and a wrong password get the same error?', '<p>Different answers would let anyone discover which usernames exist, which makes guessing passwords easier. The same 401 and error code give nothing away.</p>'],
    ['What is the difference between 401 and 423 here?', '<p><code>401</code> means these credentials are wrong. <code>423</code> means the account is locked, so the app does not even check the password until the lock ends.</p>'],
  ],
})}
`,
};
