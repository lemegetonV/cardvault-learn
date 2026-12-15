import { interview, keyIdea, checkYourself, mixUp, code } from '../../src/components.mjs';
import { runPy, predict, doIt, w } from '../../src/blocks.mjs';

export default {
  minutes: 9,
  lede: 'The last piece of Python before your first test: making a decision with if, repeating with for, packing steps into a function, and checking with assert. With these and the previous two pages you can read every test in the suite’s first module.',
  body: `
<h2>Why these four</h2>
<p>A test is a short story: get some data, look at each item, decide whether it is right, and fail loudly if it is not. <code>for</code> looks at each item, <code>if</code> decides, a function gives the steps a name, and <code>assert</code> fails loudly.</p>

<h2>Try it small</h2>
<p>This toy works on alice’s four cards. It has two small functions, a loop that prints one line per card, and one check at the end.</p>
${runPy({
  file: 'card_checks.py',
  output: `5521 $500.0 False
7380 $3000.0 True
2045 $1579.28 True
4417 $1379.74 True
all checks passed`,
  task: '<p>Press <b>Edit the code</b> and change the last check to <code>assert can_join_wallet(cards[1]) is False</code>. Run it: the four card lines print, then Python stops with <code>AssertionError</code> and never prints <code>all checks passed</code>. Card 7380 is a credit card, so the function says <code>True</code>.</p>',
})}

<h2>Functions: named steps</h2>
<p><code>def dollars(cents):</code> creates a <strong>function</strong> called <code>dollars</code>. The name in brackets, <code>cents</code>, is its <strong>parameter</strong>: the input it is given each time. <code>return</code> hands back the result. Calling <code>dollars(50000)</code> runs the indented lines with <code>cents</code> set to 50000 and gives back <code>"$500.0"</code>.</p>
<p>The lines that belong to a function are <strong>indented</strong> by four spaces. Python uses indentation instead of brackets to decide what belongs to what, so it matters: move <code>return True</code> to the left edge and Python refuses to run, with <code>SyntaxError: 'return' outside function</code>.</p>
<p>Every pytest test is a function too, with a name that starts with <code>test_</code>. Your first tests take no parameters; later ones ask pytest for ready-made values through them.</p>

<h2>Decisions: if</h2>
<p><code>if card["product"] == "PREPAID":</code> runs the indented line under it only when the comparison is true. <code>==</code> asks “is this equal to that?”, and <code>!=</code> asks “is it different?”. Here a prepaid card returns <code>False</code> straight away; any other card goes on to <code>return True</code>.</p>

<h2>Repeating: for</h2>
<p><code>for card in cards:</code> runs the indented line once for each item in the list, with <code>card</code> set to that item. That is why four lines came out, one per card.</p>

<h2>Checking: assert</h2>
<p><code>assert</code> followed by something true or false is the heart of every test. True: nothing happens, and the program carries on. False: Python stops at once with an <code>AssertionError</code>. pytest, which you meet in <a href="/learn/api-first-test/">Your first test</a>, catches that error and reports the test as failed, with the values that did not match.</p>
<p><code>is False</code> on the last line is the right way to compare with <code>True</code>, <code>False</code> and <code>None</code>; use <code>==</code> for everything else.</p>
${predict('What does `dollars(1999)` return?', '<p><code>"$19.99"</code>. <code>1999 / 100</code> is <code>19.99</code>, <code>str(...)</code> turns it into text, and <code>"$" +</code> puts the sign in front. Notice the toy printed <code>$500.0</code>, not <code>$500.00</code>: it does no formatting, which a real app would add.</p>')}
${mixUp('<p>“<code>assert</code> prints a message when it passes.” It does not: a passing assert is silent. The toy prints <code>all checks passed</code> only because a separate <code>print</code> runs after the assert, and only if the assert did not stop the program.</p>')}

<h2>Using code from elsewhere</h2>
<p>One more word you will see at the top of every test file: <code>import</code>. It brings in code from a ${w('library')} or from another file of the suite.</p>
${code({ title: 'Example · the first lines of a test file', lang: 'python', src: `
import requests                   # a library for sending web requests
import config                     # the suite's own config.py
from api.auth_api import AuthApi  # one name from the file api/auth_api.py
` })}
${keyIdea('<p>A function gives steps a name, <code>if</code> decides, <code>for</code> repeats, and indentation says which lines belong to which. <code>assert</code> is silent when true and stops everything when false.</p>')}

${checkYourself([
  {
    q: 'What does `can_join_wallet({"product": "DEBIT"})` return?',
    options: ['`False`', '`True`', 'An error, because the card has no `last4`', '`None`'],
    answer: 1,
    why: '<p>The function only looks at <code>product</code>. DEBIT is not PREPAID, so the <code>if</code> is skipped and the function returns <code>True</code>. A missing <code>last4</code> does not matter because the function never reads it.</p>',
  },
  {
    q: 'The toy prints four card lines but not `all checks passed`. Why?',
    options: ['The loop ran out of cards', 'The assert was false, so Python stopped before the last print', 'print only works once', 'The function returned None'],
    answer: 1,
    why: '<p>A false assert stops the program with an AssertionError, so nothing after it runs. The loop finished normally, and that is why all four card lines appeared first.</p>',
  },
])}

${doIt({
  task: '<p>Change <code>can_join_wallet</code> so a card with less than <code>100000</code> cents available also returns <code>False</code>. Predict which cards print <code>False</code>, then run.</p>',
  hint: '<p>Add a second <code>if</code> before <code>return True</code>, using <code>&lt;</code> for “less than”.</p>',
  answer: '<p>Add <code>if card["available"] &lt; 100000:</code> with <code>return False</code> under it. Only 5521 prints <code>False</code>: it is prepaid anyway, and the other three all have more than 100000 cents available. The final assert still passes.</p>',
})}

${interview({
  say: `<p>“In my practice project the tests use a small part of Python: functions, if, for loops, dictionaries and lists, and the plain assert statement. Each pytest test is a function named test_ something, and an assert that is false stops it with an AssertionError, which pytest turns into a readable failure that shows the values that did not match.”</p>`,
  qa: [
    ['Why does indentation matter in Python?', '<p>Python uses it to decide which lines belong to an <code>if</code>, a <code>for</code> or a function. Wrong indentation either stops the program from running or runs a line at the wrong time.</p>'],
    ['What is the difference between == and is?', '<p><code>==</code> compares values. <code>is</code> checks for the very same object, which is the right way to compare with <code>None</code>, <code>True</code> and <code>False</code>.</p>'],
  ],
})}
`,
};
