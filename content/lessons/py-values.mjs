import { interview, keyIdea, checkYourself, mixUp, table } from '../../src/components.mjs';
import { runPy, predict, doIt } from '../../src/blocks.mjs';

export default {
  minutes: 7,
  lede: 'API tests in Python use a small part of the language, and you will learn it in three short pages. This first one covers the smallest pieces: values, the names you give them, and printing them so you can see what is going on.',
  body: `
<h2>Why start here</h2>
<p>A test is a handful of values checked against each other: a status code of <code>200</code>, a username of <code>"alice"</code>, an amount of <code>2500</code> cents. Before you can read a test, you need to read those values and the names they are stored under. Nothing here needs installing: every example runs in this page.</p>

<h2>Try it small</h2>
<p>Press <b>Run</b>. Python runs the file from top to bottom, one line at a time, and each <code>print(...)</code> writes one line of output. Everything after a <code>#</code> is a <strong>comment</strong>: a note for people that Python ignores.</p>
${runPy({
  file: 'values.py',
  output: `alice
25.0
alice paid 2500 cents
alice paid 2500 cents
<class 'int'> <class 'bool'> <class 'NoneType'>`,
  task: '<p>Press <b>Edit the code</b>, change <code>amount = 2500</code> to <code>amount = 1999</code> and run it. The second line becomes <code>19.99</code>: the amount is stored in whole cents and divided by 100 only for showing it, which is how CardVault keeps money.</p>',
})}

<h2>What each line did</h2>
<p><code>username = "alice"</code> creates a <strong>variable</strong>: a name, <code>username</code>, for a value, <code>"alice"</code>. The <code>=</code> means “store”, not “equals”. Python works out the kind of value on its own, so there is nothing else to declare.</p>
${table(['Kind', 'Python name', 'Looks like', 'In CardVault'], [
  ['Text, called a string', '`str`', '`"alice"` (quotes)', 'usernames, card numbers’ last four digits, statuses'],
  ['Whole number', '`int`', '`2500`', 'amounts in cents, status codes'],
  ['Decimal number', '`float`', '`25.0`', 'only when you divide, as in `amount / 100`'],
  ['True or false', '`bool`', '`True`, `False`', '`eligible`, `email_verified`'],
  ['No value', '`None`', '`None`', 'a field that is empty, such as no reason'],
])}
<p>The last line asks Python what kind each value is, with <code>type(...)</code>. You rarely need it in a test, but it is a good way to settle a doubt.</p>
<p>The two middle lines build the same sentence in two ways. The first glues strings together with <code>+</code>, and needs <code>str(amount)</code> to turn the number into text first. The second is an <strong>f-string</strong>: an <code>f</code> before the quotes, and any name inside <code>{ }</code> is filled in. The test suite builds web addresses this way, such as <code>f"{base_url}/v1/cards"</code>.</p>
${predict('In the toy, change `str(amount)` to just `amount` on the line that uses `+`. What happens when you run it?', '<p>Python stops with an error: <code>TypeError: can only concatenate str (not "int") to str</code>. <code>+</code> can add two numbers or join two strings, but not join a string and a number. The f-string line never has this problem, which is one reason the suite uses f-strings.</p>')}
${mixUp('<p>“<code>"2500"</code> and <code>2500</code> are the same.” They are not: the first is text and the second is a number. A test that compares <code>"2500" == 2500</code> gets <code>False</code>. JSON keeps the difference too, so a test must compare against the right kind.</p>')}
${keyIdea('<p>A variable is a name for a value. Strings have quotes, numbers do not, and <code>True</code>, <code>False</code> and <code>None</code> are special words with capital letters.</p>')}

${checkYourself([
  {
    q: 'What does `print(amount / 100)` show when `amount = 2500`?',
    options: ['`25`', '`25.0`', '`2500`', '`$25.00`'],
    answer: 1,
    why: '<p>Dividing with <code>/</code> always gives a decimal number in Python, so the answer is <code>25.0</code>, never <code>25</code>. Nothing adds a dollar sign unless you write one.</p>',
  },
  {
    q: 'Which line stores the word ACTIVE in a variable called `status`?',
    options: ['`status == "ACTIVE"`', '`status = ACTIVE`', '`status = "ACTIVE"`', '`"ACTIVE" = status`'],
    answer: 2,
    why: '<p>One <code>=</code> stores, and the name goes on the left. <code>==</code> compares instead of storing. Without quotes, Python looks for a variable called <code>ACTIVE</code> and fails because there is none.</p>',
  },
])}

${doIt({
  task: '<p>In the toy, add a variable <code>card = "4417"</code> and a line that prints <code>alice paid 2500 cents with card 4417</code> using an f-string.</p>',
  hint: '<p>Copy the f-string line and add <code>with card {card}</code> inside the quotes.</p>',
  answer: '<p><code>card = "4417"</code> near the top, then <code>print(f"{username} paid {amount} cents with card {card}")</code>. The output gains the line <code>alice paid 2500 cents with card 4417</code>.</p>',
})}

${interview({
  say: `<p>“In my practice project’s API tests most values are strings, whole numbers, booleans and None, matching what the JSON answers contain. Money is always whole cents, so there are no rounding problems. I build URLs and messages with f-strings, and I am careful to compare like with like, because the string "200" is not the number 200.”</p>`,
  qa: [
    ['Why would an API keep money in cents?', '<p>Whole numbers add up exactly. Decimal numbers such as 0.1 cannot be stored exactly in binary, so sums of them can be off by a tiny amount. Cents avoid that.</p>'],
    ['What is None?', '<p>Python’s “no value”. A JSON <code>null</code> becomes <code>None</code> in Python, so tests check for it with <code>is None</code>, which asks “is this the no-value?”.</p>'],
  ],
})}
`,
};
