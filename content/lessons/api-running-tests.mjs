import { interview, checkYourself, terminal, table, keyIdea, watchIt } from '../../src/components.mjs';
import { runPy, codeWalk, predict, doIt, w } from '../../src/blocks.mjs';

export default {
  minutes: 8,
  lede: 'CardVault’s API suite has 93 tests. While you work on one of them, running all 93 every time is slow and noisy. pytest lets you choose: one test, the tests whose names match a word, or a labelled group. This page shows the four ways you will use every day.',
  body: `
<h2>Why choose</h2>
<p>You change one test and want to see it pass. Or a colleague says “the login tests are red”. Or a release needs a five-minute check before the full run. Each of these needs a different slice of the suite, and each is one short option after <code>pytest</code>.</p>

<h2>Try it small</h2>
<p>This file has five tiny tests named the way the real suite names them, and one of them fails on purpose. The line above <b>Run</b> is the command: change what comes after <code>pytest</code> and run again. Try each row of the table below.</p>
${runPy({
  file: 'test_choose_toy.py',
  pytest: '-v --no-header test_choose_toy.py',
  output: `============================= test session starts ==============================
collecting ... collected 5 items

test_choose_toy.py::test_login_with_correct_password_works PASSED        [ 20%]
test_choose_toy.py::test_login_with_wrong_password_is_refused PASSED     [ 40%]
test_choose_toy.py::test_the_prepaid_card_is_in_the_wallet FAILED        [ 60%]
test_choose_toy.py::test_alice_has_four_cards PASSED                     [ 80%]
test_choose_toy.py::test_a_lost_card_is_not_in_the_wallet PASSED         [100%]

=================================== FAILURES ===================================
____________________ test_the_prepaid_card_is_in_the_wallet ____________________

    def test_the_prepaid_card_is_in_the_wallet():
>       assert "5521" in IN_WALLET
E       AssertionError: assert '5521' in ['4417', '2045']

test_choose_toy.py:16: AssertionError
=========================== short test summary info ============================
FAILED test_choose_toy.py::test_the_prepaid_card_is_in_the_wallet - Assertion...
========================= 1 failed, 4 passed in 0.01s ==========================`,
})}
${table(['Type after pytest', 'What runs', 'Real result'], [
  ['`-v test_choose_toy.py`', 'Every test in the file, one line each', '`1 failed, 4 passed`'],
  ['`-v test_choose_toy.py::test_alice_has_four_cards`', 'One test, by its **node id**', '`1 passed`'],
  ['`-v -k login test_choose_toy.py`', 'Tests whose names contain “login”', '`2 passed, 3 deselected`'],
  ['`-v -k "login and not wrong" test_choose_toy.py`', 'Names with “login” but not “wrong”', '`1 passed, 4 deselected`'],
  ['`-v -x test_choose_toy.py`', 'Everything, but stop at the first failure', '`1 failed, 2 passed`, then it stops'],
])}
<p>A few words from that table:</p>
<ul>
<li>A ${w('node id')} is pytest’s full name for one test: the file, two colons, the function. pytest prints it on every <code>-v</code> line, so you can copy it straight from a failure.</li>
<li><code>-k</code> matches part of the name, so good names pay off: <code>-k wallet</code> finds every wallet test without any list.</li>
<li><code>-x</code> is for when one failure makes the rest pointless, such as the app being down.</li>
<li><code>-v</code> means verbose, one line per test; <code>-q</code> means quiet, one dot per test.</li>
</ul>
${predict('What does `-k "card"` select in this file?', '<p>Three tests: <code>test_the_prepaid_card_is_in_the_wallet</code>, <code>test_alice_has_four_cards</code> and <code>test_a_lost_card_is_not_in_the_wallet</code>. <code>-k</code> matches anywhere in the name, so “cards” counts as a match for “card”. Run it to check: <code>1 failed, 2 passed, 2 deselected</code>.</p>')}

<h2>Labels: markers</h2>
<p>Names are one way to group tests. The other is a ${w('marker')}, a label you put above the test. You met one in <a href="/learn/api-first-test/">Your first test</a>: <code>@pytest.mark.smoke</code>. The real suite puts it on five tests that together show the main features work, so <code>pytest -m smoke</code> runs just those five as a quick check. Markers are listed in the suite’s settings file, which pytest reads every time it starts:</p>
${codeWalk({
  title: 'tests/api/pytest.ini',
  lang: 'ini',
  src: `
[pytest]
testpaths = tests
pythonpath = .
addopts = -v
markers =
    smoke: a few quick tests that show the main features work
    database: tests that read a service's database directly (need access to Postgres)
    events: tests that read events from Kafka directly (need access to Kafka)
`,
  notes: [
    ['testpaths = tests', '<p>Where to look when you type plain <code>pytest</code>: only the <code>tests/</code> folder.</p>'],
    ['pythonpath = .', '<p>Lets test files import the suite’s own code, such as <code>config.py</code> and <code>api/</code>. <a href="/learn/py-framework-map/">The framework map</a> shows those files.</p>'],
    ['addopts = -v', '<p>Options added to every run, so you never type <code>-v</code> yourself.</p>'],
    ['smoke:', '<p>The quick group: <code>pytest -m smoke</code>.</p>'],
    ['database:', '<p>Tests that need direct access to the databases. On a machine without it, <code>pytest -m "not database and not events"</code> runs everything else.</p>'],
  ],
})}

<h2>See it in CardVault</h2>
<p>The live lab can run a whole file. Press the button to run every test in the real <code>test_login.py</code>; here is a real run:</p>
${watchIt({ title: 'Run a whole file on the live app', intro: 'Runs <code>pytest tests/test_login.py</code> on the live lab. Each line in the panel is one test.', runs: [{ api: 'tests/test_login.py', label: 'Run test_login.py' }] })}
${terminal([['pytest tests/test_login.py', `collecting ... collected 12 items

tests/test_login.py::test_login_with_correct_password_returns_a_token PASSED [  8%]
tests/test_login.py::test_login_with_wrong_password_is_refused PASSED    [ 16%]
tests/test_login.py::test_unknown_user_gets_the_same_error_as_a_wrong_password PASSED [ 25%]
tests/test_login.py::test_login_with_an_empty_field_is_refused[-CardVault-Demo-1] PASSED [ 33%]
tests/test_login.py::test_login_with_an_empty_field_is_refused[alice-] PASSED [ 41%]
…
tests/test_login.py::test_account_locks_after_five_wrong_passwords PASSED [100%]

============================== 12 passed in 1.92s ==============================`]], 'The live lab, shortened')}
<p>The file has 11 test functions but pytest collected 12 items. One function runs twice with different data, which is why two lines end in square brackets. <a href="/learn/py-parametrize/">Many cases with parametrize</a> explains how.</p>

${keyIdea('<p>Run one test by its node id while you work on it, a group by name with <code>-k</code> or by label with <code>-m</code>, and the whole suite before you share your change.</p>')}

${checkYourself([
  {
    q: 'You want to run only `test_login_with_wrong_password_is_refused` from `tests/test_login.py`. Which command?',
    options: ['`pytest -m wrong`', '`pytest tests/test_login.py::test_login_with_wrong_password_is_refused`', '`pytest -x tests/test_login.py`', '`pytest -q`'],
    answer: 1,
    why: '<p>The node id names exactly one test. <code>-m wrong</code> looks for a marker called “wrong”, which does not exist. <code>-x</code> still runs the whole file until a failure, and <code>-q</code> only changes how results are printed.</p>',
  },
  {
    q: 'What is the difference between `-k smoke` and `-m smoke`?',
    options: ['None', '`-k` matches test names; `-m` matches markers', '`-k` is faster', '`-m` only works with `-v`'],
    answer: 1,
    why: '<p><code>-k smoke</code> picks tests with “smoke” in their name. <code>-m smoke</code> picks tests labelled <code>@pytest.mark.smoke</code>, whatever they are called. In CardVault no test name contains “smoke”, so <code>-k smoke</code> would select nothing.</p>',
  },
])}

${doIt({
  task: '<p>In the toy, run only the tests about the wallet, then all the tests except the failing one.</p>',
  hint: '<p>Both names you need contain the word “wallet”. For the second, combine words with <code>not</code>, inside quotes.</p>',
  answer: '<p><code>-v -k wallet test_choose_toy.py</code> runs two tests: <code>1 failed, 1 passed, 3 deselected</code>. <code>-v -k "not prepaid" test_choose_toy.py</code> runs the other four: <code>4 passed, 1 deselected</code>.</p>',
})}

${interview({
  say: `<p>“In my practice project, while I work on a test I run just that one by its node id. To check an area I use -k with part of the test names, which is why I name tests after the behaviour they check. The suite also has markers, such as smoke for a five-test quick check, which I run with -m. Before I share a change I run the whole suite.”</p>`,
  qa: [
    ['How would you run a quick check after a deployment?', '<p>Run the tests marked smoke: a handful that cover the main features and finish in seconds. The full suite runs afterwards, or in CI.</p>'],
    ['How do you rerun only the tests that failed last time?', '<p><code>pytest --lf</code> (last failed). pytest remembers failures in a cache folder between runs.</p>'],
  ],
})}
`,
};
