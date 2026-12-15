import { interview, keyIdea, table, checkYourself, mixUp } from '../../src/components.mjs';
import { runTs, predict, doIt } from '../../src/blocks.mjs';

export default {
  minutes: 9,
  lede: 'Every Playwright test is a function, most helpers are functions, and the top of every test file imports names from somewhere else. This page finishes the TypeScript you need, after <a href="/learn/pw-typescript-basics/">The TypeScript you need, part 1</a>: functions, arrow functions, decisions, loops and imports.',
  body: `
<h2>Try it small</h2>
${runTs({
  file: 'ts_functions.ts',
  output: `available: $4125.50
limit: $5000.00
4417 is the main credit card
2045
7380
5521`,
  task: '<p>Change <code>===</code> to <code>!==</code> (not equal) in the <code>if</code>, and run: now every card except 4417 gets the “main credit card” line. One character flips the decision.</p>',
})}

<h2>Functions</h2>
<p>A <strong>function</strong> is a named, reusable piece of code. <code>function dollars(cents: number): string</code> takes one input, called a <strong>parameter</strong>, of type number, and promises to give back a string. <code>return</code> hands back the result. <code>toFixed(2)</code> writes a number with two decimals.</p>
<p>The second version, <code>const dollarsArrow = (cents: number): string =&gt; ...</code>, is the same function written as an <strong>arrow function</strong>: the inputs in brackets, then <code>=&gt;</code>, then the result. Every Playwright test is an arrow function: <code>async ({ page }) =&gt; { ... }</code>. When the body has several lines it goes in curly brackets.</p>

<h2>Decisions and repeats</h2>
<p><code>for (const last4 of lastFours)</code> runs the block in curly brackets once for each item of the array. <code>if (...)</code> runs its block only when the condition is true. <code>===</code> compares two values. JavaScript also has <code>==</code>, which converts values before comparing and can give surprising answers, so always use <code>===</code>.</p>

<p><code>else</code> runs its block when the condition is false. <code>!==</code> means “not equal”.</p>

${predict('What does `dollars(5)` return?', '<p><code>$0.05</code>: 5 cents divided by 100 is 0.05, and <code>toFixed(2)</code> writes two decimals. Money in cents avoids the rounding errors decimals cause, and a helper like this turns it into text only for display.</p>')}

<h2>The toolkit on one page</h2>
${table(['You see', 'It means'], [
  ['`const x = 5` / `let n = 0`', 'A name that never changes / one that can'],
  ['`name: string`, `n: number`, `ok: boolean`', 'Type labels: text, number, true or false'],
  ['`\'text\'`', 'A string'],
  ['`${name}` inside backticks', 'A template string fills in the value of name'],
  ['`[a, b]`, `items[0]`, `items.length`', 'An array; its first item; how many'],
  ['`{ k: v }`, `obj.k`', 'An object; the value under k'],
  ['`interface Card { ... }`', 'The shape an object must have'],
  ['`function f(a: number): string { ... }`', 'A function with typed input and result'],
  ['`(a) => ...`', 'An arrow function'],
  ['`for (const x of items)` / `if (...)`', 'Repeat for each item / decide'],
  ['`import { a } from \'./file\'`', 'Use a name that another file exports'],
])}
<p>The last row appears at the top of every test file: <code>import { test, expect } from '@playwright/test'</code> takes two names from the Playwright package, and <code>import { DEMO_PASSWORD } from '../config'</code> takes one from the suite’s own <code>config.ts</code>, where it is marked with <code>export</code>. The next page, on <a href="/learn/pw-async-await/">async and await</a>, adds the last piece of language you need.</p>

${mixUp('<p>“An arrow function is a different kind of thing from a function.” It is the same idea in a shorter form: inputs, <code>=&gt;</code>, result. Playwright tests are arrow functions: <code>async ({ page }) =&gt; { ... }</code>, where the inputs are the fixtures the test asks for.</p>')}
${keyIdea('<p>A function takes inputs and returns a result; an arrow function is the short way to write one, and every test body is one. <code>for ... of</code> repeats for each item, <code>if</code> decides, and <code>import</code> brings in names another file exports.</p>')}

${checkYourself([
  {
    q: 'In `test(\'sign in\', async ({ page }) => { ... })`, what is the second argument?',
    options: ['A string', 'An arrow function that receives the page and runs the test', 'An import', 'An array'],
    answer: 1,
    why: '<p>The first argument is the test’s name. The second is an async arrow function; Playwright calls it and passes in the fixtures it names, here <code>page</code>.</p>',
  },
  {
    q: 'What does `0 === \'0\'` give?',
    options: ['true', 'false', 'An error', '0'],
    answer: 1,
    why: '<p><code>===</code> compares without converting, and a number is not a string. <code>==</code> would convert and say true, which is why tests use <code>===</code>.</p>',
  },
])}

${doIt({
  task: '<p>Write an arrow function <code>isCredit</code> that takes a product name and returns <code>true</code> when it is <code>\'CREDIT\'</code>. Print <code>isCredit(\'CREDIT\')</code> and <code>isCredit(\'DEBIT\')</code>.</p>',
  hint: '<p><code>const isCredit = (product: string): boolean =&gt; ...</code> and compare with <code>===</code>.</p>',
  answer: '<p><code>const isCredit = (product: string): boolean =&gt; product === \'CREDIT\';</code> prints <code>true</code> and then <code>false</code>.</p>',
})}

${interview({
  say: `<p>“In my practice project every test is an async arrow function that receives Playwright’s fixtures, and shared steps are small typed functions, for example one that turns cents into a dollar string. Each test file starts with imports: test and expect from Playwright, and our own page objects and config. I use === for comparisons, never ==.”</p>`,
  qa: [
    ['Why use === instead of ==?', '<p><code>===</code> compares values without converting them, so <code>0 === \'0\'</code> is false. <code>==</code> converts first, so <code>0 == \'0\'</code> is true, which hides bugs.</p>'],
    ['What is an arrow function?', '<p>A short way to write a function: the inputs in brackets, <code>=&gt;</code>, then the result or a block in curly brackets. Test bodies and callbacks are usually arrow functions.</p>'],
  ],
})}
`,
};
