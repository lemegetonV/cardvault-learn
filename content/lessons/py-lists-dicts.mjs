import { interview, keyIdea, checkYourself, mixUp, table } from '../../src/components.mjs';
import { runPy, predict, doIt, w } from '../../src/blocks.mjs';

export default {
  minutes: 8,
  lede: 'Every answer a CardVault service sends is JSON, and in Python JSON becomes lists and dictionaries. Reading those two is most of the Python an API test needs.',
  body: `
<h2>Why these two</h2>
<p>When you asked for alice’s cards in the tour pages, the bank answered with ${w('json', 'JSON')} text. A test cannot check text easily, so it turns the JSON into Python values first. Two kinds come out: a <strong>list</strong> for every <code>[ ]</code> in the JSON, and a <strong>dictionary</strong> for every <code>{ }</code>.</p>

<h2>Try it small</h2>
<p>This toy holds a shortened copy of alice’s real answer from the Cards service, then reads values out of it. <code>json.loads(...)</code> turns JSON text into Python values; <code>import json</code> at the top brings in the library that does it.</p>
${runPy({
  file: 'cards_data.py',
  output: `2
5521
CREDIT 300000
None
False`,
  task: '<p>Press <b>Change the code</b> and change <code>cards[0]["last4"]</code> to <code>cards[-1]["last4"]</code>. Run it: the second line becomes <code>7380</code>. A negative position counts from the end, so <code>-1</code> is the last item.</p>',
})}

<h2>Lists: values in order</h2>
<p>A list keeps values in order, inside square brackets. You fetch one by its position, counted <strong>from 0</strong>: <code>cards[0]</code> is the first card, <code>cards[1]</code> the second. <code>len(cards)</code> counts the items, which is why the first line printed <code>2</code>.</p>

<h2>Dictionaries: values with names</h2>
<p>A dictionary stores values under names called <strong>keys</strong>, inside curly brackets. You fetch a value by its key: <code>card["product"]</code>. The keys in CardVault’s answers are always strings, so they always have quotes.</p>
<p>The two nest inside each other, and you read them from left to right: <code>body["items"]</code> is the list of cards; <code>[0]</code> is the first card in it; <code>["last4"]</code> is that card’s last four digits. You will read lines like <code>cards[0]["last4"]</code> in almost every test.</p>
${table(['JSON', 'Python', 'Fetch with'], [
  ['`{"last4": "5521"}`', 'dictionary', '`card["last4"]`'],
  ['`[ … , … ]`', 'list', '`cards[0]`, `len(cards)`'],
  ['`"ACTIVE"`', 'string', ''],
  ['`300000`', 'whole number', ''],
  ['`true`, `false`', '`True`, `False`', ''],
  ['`null`', '`None`', ''],
])}
<p>The last two lines of the toy show two handy checks. <code>body["next_cursor"]</code> printed <code>None</code>, because JSON <code>null</code> becomes Python <code>None</code>. And <code>"limit" in cards[0]</code> asks “does this dictionary have a <code>limit</code> key?”, which is <code>False</code> in this shortened copy.</p>
${predict('In the toy, change `cards[1]["product"]` to `cards[2]["product"]`. What happens?', '<p>Python stops with <code>IndexError: list index out of range</code>. The list has two cards, at positions 0 and 1, so there is no position 2. In a real test this error often means the answer had fewer items than you expected.</p>')}
${mixUp('<p>“<code>card["Last4"]</code> and <code>card["last4"]</code> are the same.” They are not: keys must match exactly, capital letters included. The first one stops with <code>KeyError: \'Last4\'</code>. When you see a KeyError, compare your key with the real JSON letter by letter.</p>')}
${keyIdea('<p>A JSON answer becomes nested lists and dictionaries. Read a path like <code>body["items"][0]["last4"]</code> one step at a time, from left to right.</p>')}

${checkYourself([
  {
    q: 'Given the toy’s data, what is `body["items"][1]["last4"]`?',
    options: ['`"5521"`', '`"7380"`', '`2`', 'An error'],
    answer: 1,
    why: '<p><code>body["items"]</code> is the list of two cards, <code>[1]</code> is the second one (counting from 0), and its <code>last4</code> is <code>"7380"</code>. <code>2</code> would be <code>len(...)</code>, and there is no error because position 1 exists.</p>',
  },
  {
    q: 'A test fails with `KeyError: \'availible\'`. What is the most likely cause?',
    options: ['The service is down', 'The key is misspelled in the test', 'The list is empty', 'The JSON is broken'],
    answer: 1,
    why: '<p>A KeyError names the key that was not found, and <code>availible</code> is a misspelling of <code>available</code>. A service that was down would fail earlier, and an empty list gives an IndexError.</p>',
  },
])}

${doIt({
  task: '<p>Add a line to the toy that prints the <code>status</code> of the first card, and one that prints how many keys the first card has. Predict both before you run.</p>',
  hint: '<p><code>len(...)</code> works on a dictionary too: it counts the keys.</p>',
  answer: '<p><code>print(cards[0]["status"])</code> prints <code>ACTIVE</code>, and <code>print(len(cards[0]))</code> prints <code>4</code>: <code>last4</code>, <code>product</code>, <code>status</code> and <code>available</code>.</p>',
})}

${interview({
  say: `<p>“In my practice project every API answer is JSON, which Python’s json library, or requests’ response.json(), turns into dictionaries and lists. A test then reads values by key and position, such as body["items"][0]["status"], and asserts on them. A KeyError usually means a misspelled key or a changed contract; an IndexError means fewer items than expected.”</p>`,
  qa: [
    ['What is the difference between a list and a dictionary?', '<p>A list keeps values in order and you fetch them by position, such as <code>items[0]</code>. A dictionary stores values under keys and you fetch them by name, such as <code>card["status"]</code>. A JSON array becomes a list and a JSON object becomes a dictionary.</p>'],
    ['How would you check that a key exists before reading it?', '<p>With <code>"key" in d</code>, which is True or False. In a test that is often an assertion of its own: the contract says the field must be there.</p>'],
  ],
})}
`,
};
