import { code, terminal, interview, keyIdea, testerEye, table, checkYourself, mixUp } from '../../src/components.mjs';
import { runPy, predict, doIt } from '../../src/blocks.mjs';

export default {
  minutes: 9,
  lede: 'A full run takes about 30 seconds today, and real suites take far longer. Most of the time you want only part of it: the quick checks after a deploy, one file you are working on, or only the tests that just failed. This page shows how to choose.',
  body: `
<h2>Try it small</h2>
<p>A <strong>marker</strong> is a label you put on a test with a decorator. This toy has four tests: one labelled <code>smoke</code>, one plain, and two with markers that pytest itself understands, <code>skip</code> and <code>xfail</code>.</p>
${runPy({
  file: 'test_marker_toy.py',
  pytest: '-v --no-header test_marker_toy.py',
  output: `============================= test session starts ==============================
collecting ... collected 4 items

test_marker_toy.py::test_login_works PASSED                              [ 25%]
test_marker_toy.py::test_card_list_is_sorted PASSED                      [ 50%]
test_marker_toy.py::test_export_layout SKIPPED (The export screen is...) [ 75%]
test_marker_toy.py::test_dispute_note_limit XFAIL (Known bug, ticket...) [100%]

=============================== warnings summary ===============================
test_marker_toy.py:4
  /home/pyodide/test_marker_toy.py:4: PytestUnknownMarkWarning: Unknown pytest.mark.smoke - is this a typo?  You can register custom marks to avoid this warning - for details, see https://docs.pytest.org/en/stable/how-to/mark.html
    @pytest.mark.smoke

-- Docs: https://docs.pytest.org/en/stable/how-to/capture-warnings.html
============== 2 passed, 1 skipped, 1 xfailed, 1 warning in 0.15s ==============`,
  task: '<p>Edit the command line to <code>-v --no-header -m smoke test_marker_toy.py</code> and run: <code>collected 4 items / 3 deselected / 1 selected</code>, and only the smoke test runs. Then try <code>-k "card or login"</code> instead of <code>-m smoke</code>: two tests whose names contain those words run.</p>',
})}
<ul>
<li><code>SKIPPED</code>: <code>skip</code> never runs the test and shows the reason.</li>
<li><code>XFAIL</code>: <code>xfail</code> (expected to fail) runs the test, and a failure does not fail the run. It marks a known bug.</li>
<li>The warning is pytest guarding against typos: it has never heard of <code>smoke</code>, and <code>@pytest.mark.smoek</code> would look just the same. A real suite registers its markers, as below, and the warning goes away.</li>
</ul>
${predict('Fix the “known bug”: change `501` to `500` in the xfail test. What does pytest report for it now?', '<p><code>XPASS</code>, an unexpected pass, and the summary says <code>1 xpassed</code>. The test was expected to fail and did not, which is pytest’s hint that the bug was fixed and the marker should come off.</p>')}

<h2>See it in CardVault</h2>
<h3>The smoke label</h3>
<p>The suite registers three labels of its own. <code>smoke</code> is on five tests that together show the main features work: logging in, listing cards, a purchase, the transactions list and adding a card to the wallet. <code>database</code> and <code>events</code> mark the few tests that read a service’s database or Kafka directly, so a run without that access can leave them out.</p>
${code({ title: 'tests/api/tests/test_cards.py', src: `
@pytest.mark.smoke
def test_alice_has_her_four_cards(alice_token):
` })}
<p>It is registered in <code>pytest.ini</code>, so pytest knows it and gives no warning:</p>
${code({ lang: 'ini', title: 'tests/api/pytest.ini', src: `
# Labels we can put on tests to run a group of them, for example: pytest -m smoke
markers =
    smoke: a few quick tests that show the main features work
` })}

<h3>Running by label</h3>
${terminal([['pytest -m smoke', `collecting ... collected 93 items / 88 deselected / 5 selected

tests/test_cards.py::test_alice_has_her_four_cards PASSED                [ 20%]
tests/test_login.py::test_login_with_correct_password_returns_a_token PASSED [ 40%]
tests/test_purchases.py::test_a_purchase_is_approved_and_the_money_is_held PASSED [ 60%]
tests/test_transactions.py::test_a_purchase_appears_in_the_transactions_list PASSED [ 80%]
tests/test_wallet.py::test_add_a_card_to_the_wallet PASSED               [100%]

======================= 5 passed, 88 deselected in 3.72s =======================`]], 'Terminal')}
<p><strong>Deselected</strong> means collected but not run because of your choice. Marker expressions can combine labels, such as <code>-m "smoke and not slow"</code>.</p>

<h2>Other ways to choose</h2>
${table(['Command', 'Runs'], [
  ['`pytest tests/test_cards.py`', 'One file'],
  ['`pytest tests/test_cards.py::test_get_one_card`', 'One test, by its node id: file, two colons, name'],
  ['`pytest -k lost`', 'Tests whose name contains “lost” (8 today)'],
  ['`pytest -k "lost and not wallet"`', 'Name expressions with and, or, not'],
  ['`pytest --lf`', 'Only the tests that failed last time (last failed)'],
  ['`pytest -x`', 'Everything, but stop at the first failure'],
])}
<p><code>--lf</code> is the one to remember when fixing a failure: change the code, run only what failed, repeat, then run everything once at the end.</p>

<p>Use <code>skip</code> and <code>xfail</code> sparingly and always with a reason. A skipped test checks nothing, and skips tend to be forgotten. <code>skipif</code> is a third built-in that skips only when a condition is true, such as running on Windows.</p>

${mixUp('<p>“Mark a flaky test xfail so the run stays green.” xfail is for a known, tracked bug that makes a test fail every time. A flaky test fails only sometimes, and hiding it hides whatever makes it flaky; <a href="/learn/py-flaky-and-parallel/">Flaky tests</a> deals with those.</p>')}
${keyIdea('<p>Markers label tests; <code>-m</code> runs a label, <code>-k</code> runs by name, a path or node id runs a file or one test, and <code>--lf</code> reruns only the failures.</p>')}

${testerEye('<p>Teams often run a smoke set on every deploy, the full regression set on every merge, and slow or expensive groups at night. Markers are how one suite serves all three.</p>')}

${checkYourself([
  {
    q: 'You changed one function and want to rerun only the 3 tests that failed in the last run. Which command?',
    options: ['`pytest -m smoke`', '`pytest --lf`', '`pytest -x`', '`pytest -k failed`'],
    answer: 1,
    why: '<p><code>--lf</code> (last failed) reruns exactly the failures. <code>-x</code> runs everything and stops at the first failure, and <code>-k failed</code> matches test names containing “failed”.</p>',
  },
  {
    q: 'What does “88 deselected” mean in a run with `-m smoke`?',
    options: ['88 tests failed', '88 tests were collected but not run because they do not have the smoke label', '88 tests were skipped with skip markers', '88 tests have errors'],
    answer: 1,
    why: '<p>Deselected tests are left out by your choice on the command line. Skipped tests are left out by a marker in the code, and are reported separately.</p>',
  },
])}

${doIt({
  task: '<p>In the toy, label <code>test_card_list_is_sorted</code> as smoke too, then run with <code>-m smoke</code>. Then try <code>-m "not smoke"</code>.</p>',
  hint: '<p>Add <code>@pytest.mark.smoke</code> on the line above its <code>def</code>.</p>',
  answer: '<p>With <code>-m smoke</code>: <code>2 selected</code>, both PASSED. With <code>-m "not smoke"</code>: the other two run, one SKIPPED and one XFAIL.</p>',
})}

${interview({
  say: `<p>“In my practice project I tag tests with markers registered in pytest.ini, for example a small smoke set covering login, cards, a purchase, transactions and the wallet. CI can run pytest -m smoke after a deploy and the full suite on every merge. Locally I use -k to run by name and --lf to rerun only the failures while I fix them.”</p>`,
  qa: [
    ['How do you run only smoke tests?', '<p>Mark them with <code>@pytest.mark.smoke</code>, register the marker in pytest.ini, and run <code>pytest -m smoke</code>.</p>'],
    ['What is the difference between skip and xfail?', '<p>skip does not run the test at all. xfail runs it and expects it to fail, so the run stays green, and pytest tells you if it starts passing.</p>'],
    ['Why register custom markers?', '<p>So a typo in a marker name is reported instead of silently leaving the test out of the group. With <code>--strict-markers</code>, an unregistered marker is an error.</p>'],
  ],
})}
`,
};
