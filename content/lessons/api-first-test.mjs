import { interview, checkYourself, code, terminal, keyIdea, testerEye } from '../../src/components.mjs';
import { walk, runPy, codeWalk, predict, doIt, w } from '../../src/blocks.mjs';
import { pytestRun } from '../diagrams/api.mjs';

export default {
  minutes: 9,
  lede: 'You can send a request and read the answer. Checking that answer by eye works once. A test checks it for you, the same way, every time anyone runs it. Here you write your first one, run it in this page, and then meet the real CardVault test that does the same job.',
  body: `
<h2>Why a test</h2>
<p>In <a href="/learn/api-request-response/">A request and its answer</a> you logged alice in and looked at the response yourself: <code>200</code>, and a token of type <code>Bearer</code>. Next week someone changes the Login service. Will anyone look again? A test is that look, written down as code, so a computer repeats it after every change.</p>
<p>A Python API test uses two ${w('library', 'libraries')}, and each has one job:</p>
<ul>
<li>${w('requests')} sends the request and hands you the response. It knows nothing about testing.</li>
<li>${w('pytest')} finds your tests, runs them and reports which passed. It knows nothing about HTTP.</li>
</ul>

<h2>What pytest does</h2>
<p>Press <b>Start</b> to follow one run.</p>
${walk({
  id: 'pytest-run',
  svg: pytestRun(),
  steps: [
    { title: 'You type pytest', note: 'In a terminal, in the folder with your tests.' },
    { title: 'It finds the tests', note: 'Every file whose name starts with `test_`, and in it every ' + w('test function') + ' whose name starts with `test_`. No list to keep up to date.' },
    { title: 'It runs each one', note: 'Your function sends its request and gets the answer back.' },
    { title: 'It reports', note: 'If every ' + w('assert') + ' was true, the test PASSED. At the first false one, it stops and the test FAILED, with the values it compared.' },
  ],
})}

<h2>Try it small</h2>
<p>This file is a complete test. To run anywhere, even in this page, it talks to a pretend Login service: a function that answers the way the real one does, with a status code and a body. The test itself is what matters. It has two parts, separated by a blank line: <strong>act</strong> (send the request) and <strong>assert</strong> (check the answer).</p>
<p>The Python here is all from the basics pages. <code>assert</code> and <code>==</code> are from <a href="/learn/py-decisions-functions/">Decisions, loops and functions</a>: the test stops with an error if the comparison is false. <code>response["body"]["token_type"]</code> reads a value inside a value, as in <a href="/learn/py-lists-dicts/">Lists and dictionaries</a>: first the body, then the token type in it.</p>
${runPy({
  file: 'test_login_toy.py',
  pytest: '-v --no-header test_login_toy.py',
  output: `============================= test session starts ==============================
collecting ... collected 1 item

test_login_toy.py::test_alice_can_log_in PASSED                          [100%]

============================== 1 passed in 0.01s ===============================`,
  task: '<p>Press <b>Edit the code</b> and add a second test at the end, for a wrong password: <code>response = login("alice", "not-the-password")</code>, then <code>assert response["status_code"] == 401</code>, inside a function named <code>test_a_wrong_password_is_refused</code>. Run it: pytest now finds <code>2 items</code> and both pass. You did not tell it about the new test; the name was enough.</p>',
})}
${predict('Rename the first function to `check_alice_can_log_in` and run it. What does pytest report?', '<p><code>collected 0 items</code> and <code>no tests ran</code>. The function still exists, but its name does not start with <code>test_</code>, so pytest does not treat it as a test. A test with a typo in its name never fails, because it never runs.</p>')}

<h2>The same test against the real app</h2>
<p>Swap the pretend service for the real one and the test barely changes. <code>requests.post</code> sends the request to the Login service on your laptop, and the response object gives you <code>status_code</code> and <code>.json()</code>, which turns the JSON body into the same kind of dictionary the toy used.</p>
${code({ title: 'Example · test_first.py', src: `
import requests


def test_alice_can_log_in():
    response = requests.post(
        "http://localhost:8001/v1/auth/login",
        json={"username": "alice", "password": "CardVault-Demo-1"},
    )

    assert response.status_code == 200
    assert response.json()["token_type"] == "Bearer"
` })}
${terminal([['pytest -v', `============================= test session starts ==============================
collected 1 item

test_first.py::test_alice_can_log_in PASSED                              [100%]

============================== 1 passed in 0.11s ===============================`]], 'Terminal, with CardVault running on the laptop')}

<h2>See it in CardVault</h2>
<p>Here is the first test in CardVault’s real suite. It checks the same thing, written the way a framework writes it. Click a number, then press <b>Run</b> to run it on the ${w('lab', 'live lab')}.</p>
${codeWalk({
  title: 'tests/api/tests/test_login.py',
  src: `
@pytest.mark.smoke
def test_login_with_correct_password_returns_a_token():
    response = AuthApi().login("alice", config.DEMO_PASSWORD)

    assert response.status_code == 200
    body = response.json()
    assert body["token_type"] == "Bearer"
    assert body["access_token"] != ""
`,
  notes: [
    ['@pytest.mark.smoke', '<p>A label that puts this test in the quick “smoke” group. You will use it in <a href="/learn/api-running-tests/">Choosing which tests run</a>.</p>'],
    ['def test_login', '<p>The name says what should be true, so a failure report reads like a sentence.</p>'],
    ['AuthApi().login(', '<p>No address here. <code>AuthApi</code> is the suite’s small class for the Login service; it holds the address and calls <code>requests</code> for you. The password comes from one settings file, <code>config.py</code>. <a href="/learn/py-api-clients/">API client classes</a> shows why.</p>'],
    ['assert response.status_code == 200', '<p>The status code first: if this fails, the body is not worth reading.</p>'],
    ['body = response.json()', '<p>Turn the JSON body into a dictionary once, and keep it in <code>body</code>.</p>'],
    ['assert body["access_token"] != ""', '<p><code>!=</code> means “is not equal to”. The token changes every time, so the test cannot know its value; it checks that there is one.</p>'],
  ],
})}
<p>A real run on the lab printed this, with the header lines about versions shortened:</p>
${terminal([['pytest tests/test_login.py::test_login_with_correct_password_returns_a_token', `============================= test session starts ==============================
…
collecting ... collected 1 item

tests/test_login.py::test_login_with_correct_password_returns_a_token PASSED [100%]

============================== 1 passed in 0.09s ===============================`]], 'The live lab')}

${keyIdea('<p>A test is a function named <code>test_…</code> that sends a request and asserts on the answer. The expected values, <code>200</code> and <code>Bearer</code>, come from what the app promises and from known ' + w('demo data') + ', never from copying whatever it answered today.</p>')}
${testerEye('<p>The toy and the real test check the same promise. That is the habit to build: decide what must be true first, then write the code that checks it.</p>')}

${checkYourself([
  {
    q: 'A file is named `login_test_cases.py` and holds `def test_login():`. You run `pytest` in its folder. What happens?',
    options: ['The test runs', 'pytest finds no tests', 'pytest fails with an error', 'Only the function runs, not the file'],
    answer: 1,
    why: '<p>By default pytest only opens files named <code>test_*.py</code> or <code>*_test.py</code>, and this name is neither, so it never looks inside. There is no error: “no tests ran” is the quiet result, which is why naming matters.</p>',
  },
  {
    q: 'Why does the real test check `body["access_token"] != ""` instead of comparing it with a token?',
    options: ['Tokens are secret', 'A new token is made at every login, so its value cannot be known in advance', 'pytest cannot compare long strings', 'It is a shortcut and a worse test'],
    answer: 1,
    why: '<p>Each login makes a different token, so there is no fixed value to expect. Checking that one exists is the right check here. pytest compares strings of any length, and secrecy is about logs, not assertions.</p>',
  },
])}

${doIt({
  task: '<p>In the toy, add a test that alice’s token lasts 900 seconds. The pretend service returns <code>"expires_in": 900</code> in the body, like the real one.</p>',
  hint: '<p>Copy the first test, give it a new name starting with <code>test_</code>, and change the last <code>assert</code> to read <code>expires_in</code>.</p>',
  answer: `<pre><code>def test_alice_token_lasts_900_seconds():
    response = login("alice", "CardVault-Demo-1")

    assert response["body"]["expires_in"] == 900</code></pre><p>pytest now reports <code>2 passed</code>. The number 900 is the 15 minutes the real Login service gives an access token.</p>`,
})}

${interview({
  say: `<p>“In my practice project my API tests use pytest as the runner and requests for HTTP. A test is a function named test_ something: it sends a request, then asserts on the status code and the JSON body. pytest finds tests by their names, runs them and shows the values whenever an assert fails. The expected values come from the requirements and known test data, never from copying the current response.”</p>`,
  qa: [
    ['How does pytest find tests?', '<p>By name: files named <code>test_*.py</code> or <code>*_test.py</code>, and in them functions named <code>test_*</code>. The folders it searches can be set in <code>pytest.ini</code>.</p>'],
    ['Why is a plain assert enough in pytest?', '<p>pytest rewrites <code>assert</code> statements so that a failure reports the values on both sides. No special assertion methods are needed.</p>'],
  ],
})}
`,
};
