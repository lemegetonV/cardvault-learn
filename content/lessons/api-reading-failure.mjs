import { interview, checkYourself, terminal, keyIdea, mixUp } from '../../src/components.mjs';
import { runPy, predict, doIt, w } from '../../src/blocks.mjs';

export default {
  minutes: 8,
  lede: 'A test that passes tells you little. A test that fails is where the work starts: something you expected is not true. pytest prints a lot when that happens, and most beginners stop reading after the first red line. This page shows where to look, in what order, and how to decide who is wrong: the app or the test.',
  body: `
<h2>Why this matters</h2>
<p>In an interview, and on the job, “the test failed” is never the end of a sentence. The next words are “because…”. To say them you need two skills: reading pytest’s ${w('traceback')} quickly, and judging whether the failure is a bug in the app or a mistake in the test.</p>

<h2>Try it small: a test that fails</h2>
<p>This file has two tests against a pretend Cards service. One of them expects the wrong number of cards. Press <b>Run</b> and look at the output before reading on.</p>
${runPy({
  file: 'test_cards_toy.py',
  pytest: '-v --no-header test_cards_toy.py',
  output: `============================= test session starts ==============================
collecting ... collected 2 items

test_cards_toy.py::test_listing_cards_works PASSED                       [ 50%]
test_cards_toy.py::test_alice_has_three_cards FAILED                     [100%]

=================================== FAILURES ===================================
__________________________ test_alice_has_three_cards __________________________

    def test_alice_has_three_cards():
        response = list_cards("alice")

>       assert len(response["body"]["items"]) == 3
E       AssertionError: assert 4 == 3
E        +  where 4 = len(['5521', '7380', '2045', '4417'])

test_cards_toy.py:16: AssertionError
=========================== short test summary info ============================
FAILED test_cards_toy.py::test_alice_has_three_cards - AssertionError: assert...
========================= 1 failed, 1 passed in 0.01s ==========================`,
  task: '<p>alice has four cards in the demo data, so the test is wrong, not the app. Change the <code>3</code> to <code>4</code> and run it again: <code>2 passed</code>. Then rename the test to say what it now checks, such as <code>test_alice_has_four_cards</code>.</p>',
})}

<h2>Where to look, in order</h2>
<p>Read a failure from the bottom up, then into the middle:</p>
<ol>
<li><strong>The last line</strong> counts the damage: <code>1 failed, 1 passed</code>. One problem, not two.</li>
<li><strong>The summary line</strong> above it names the test: <code>FAILED test_cards_toy.py::test_alice_has_three_cards</code>.</li>
<li><strong>The <code>&gt;</code> line</strong> in the middle is the exact line that stopped. Everything above it ran fine.</li>
<li><strong>The <code>E</code> lines</strong> say what was compared. <code>assert 4 == 3</code> means the left side was really 4, and you expected 3. The <code>where</code> line shows where the 4 came from: the length of a list with four card numbers.</li>
<li><strong>The file and line</strong>, <code>test_cards_toy.py:16</code>, is where to open your editor.</li>
</ol>
${predict('Without running it, what will the `E` line say if the test expects `5` cards?', '<p><code>AssertionError: assert 4 == 5</code>. The left side is always what the code really produced, and the right side is what you wrote in the test. pytest shows both because it rewrites every <code>assert</code> to remember its values.</p>')}

<h2>The same thing against the real app</h2>
<p>Here is a real run of the test from <a href="/learn/api-first-test/">Your first test</a> against CardVault on a laptop, with one expected value changed on purpose to lowercase <code>"bearer"</code>:</p>
${terminal([['pytest', `test_first.py F                                                          [100%]

=================================== FAILURES ===================================
____________________________ test_alice_can_log_in _____________________________

    def test_alice_can_log_in():
        response = requests.post(
            "http://localhost:8001/v1/auth/login",
            json={"username": "alice", "password": "CardVault-Demo-1"},
        )

        assert response.status_code == 200
>       assert response.json()["token_type"] == "bearer"
E       AssertionError: assert 'Bearer' == 'bearer'
E
E         - bearer
E         ? ^
E         + Bearer
E         ? ^

test_first.py:11: AssertionError
=========================== short test summary info ============================
FAILED test_first.py::test_alice_can_log_in - AssertionError: assert 'Bearer'...
============================== 1 failed in 0.11s ===============================`]], 'Terminal')}
<p>For text, pytest adds a small diff: the <code>-</code> line is what you expected, the <code>+</code> line is what came back, and the <code>^</code> marks the first character that differs. One capital letter.</p>

<h2>App bug or test bug?</h2>
<p>pytest tells you <em>what</em> differed. It cannot tell you <em>who</em> is right. You decide by going back to where the expected value came from:</p>
<ul>
<li>If the requirement, the API documentation or the known demo data says <code>Bearer</code>, the test is wrong. Fix the test.</li>
<li>If the documentation promises four cards and the app returns three, the app is wrong. Report a bug, with the request, the response and the failing line.</li>
<li>If you cannot tell, ask before changing either. Changing a test until it passes hides bugs.</li>
</ul>
${mixUp('<p>“A red test means the app is broken.” Often it does not: the test may expect the wrong thing, use old data, or run before the app is ready. A failure is a question. The traceback is the evidence you answer it with.</p>')}

${keyIdea('<p>Read a failure bottom up: the count, the test’s name, the <code>&gt;</code> line, then the <code>E</code> lines with the real value on the left and your expected value on the right. Then check where the expected value came from before you decide who is wrong.</p>')}

${checkYourself([
  {
    q: 'A failure says `E  AssertionError: assert 401 == 200`. What did the app answer?',
    options: ['200', '401', 'Nothing: the request never left', 'It cannot be told from this line'],
    answer: 1,
    why: '<p>The left side of an <code>assert ==</code> is what the code produced, and the test compared the status code with 200. So the app answered 401. If the request had never left, the failure would be a connection error, not an assertion.</p>',
  },
  {
    q: 'A test that has passed for months fails after a release: it expects `"status": "ACTIVE"` and the app now says `"status": "Active"`. What do you do first?',
    options: ['Change the test to "Active"', 'Check the API documentation or ask whether the change was intended', 'Delete the test', 'Rerun it until it passes'],
    answer: 1,
    why: '<p>The expected value came from the contract, so check the contract first. If the change was not intended, it is a bug that may break other programs that rely on the old value. Changing or deleting the test hides it, and rerunning cannot change a fixed value.</p>',
  },
])}

${doIt({
  task: '<p>In the toy, add a third test that expects an unknown user, <code>"nobody"</code>, to have no cards: <code>assert response["body"]["items"] == []</code> after <code>list_cards("nobody")</code>. Predict whether it passes before you run it.</p>',
  hint: '<p>Look at what <code>cards.get(username, [])</code> returns for a name that is not in the dictionary.</p>',
  answer: '<p>It passes. <code>.get(username, [])</code> returns the second value, an empty list, when the name is missing, so <code>"nobody"</code> gets <code>[]</code>. The run ends with <code>1 failed, 2 passed</code>, or <code>3 passed</code> if you already fixed the three-cards test.</p>',
})}

${interview({
  say: `<p>“In my practice project, when a test fails I read pytest from the bottom: how many failed, which test, the line marked with an arrow, and the E lines, which show the real value against the expected one. Then I go back to where the expected value came from, the requirement or the test data, to decide whether the app or the test is wrong. I never change a test just to make it pass.”</p>`,
  qa: [
    ['A test failed in CI but passes on your laptop. Where do you start?', '<p>With the evidence from the CI run: the traceback, the request and response in the log, and the environment it ran against. Then I look for differences such as data, timing or configuration, rather than rerunning until it passes.</p>'],
    ['Why does pytest show the values in a failed assert?', '<p>It rewrites <code>assert</code> statements when it loads a test file, so a failure can report both sides of the comparison and where they came from.</p>'],
  ],
})}
`,
};
