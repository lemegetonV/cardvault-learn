import { interview, keyIdea, checkYourself, mixUp, testerEye } from '../../src/components.mjs';
import { runTs, predict, doIt } from '../../src/blocks.mjs';

export default {
  minutes: 10,
  lede: 'Playwright tests in this track are written in TypeScript. You only need a small part of the language to read and write them. This page teaches the first half, values, text, lists and objects, with one short program you can run; <a href="/learn/pw-typescript-functions/">Functions, loops and imports</a> teaches the rest. No earlier JavaScript is needed.',
  body: `
<h2>JavaScript and TypeScript</h2>
<p><strong>JavaScript</strong> is the language of the web: every browser runs it, and Node.js runs it outside the browser. <strong>TypeScript</strong> is JavaScript plus <strong>types</strong>: little labels such as <code>: string</code> that say what kind of value a name holds. A <strong>type checker</strong> reads those labels and warns you about mistakes, such as passing a number where text was expected: your code editor shows the warnings as you type, and <code>npm run typecheck</code> checks the whole suite. When the code runs, the labels are simply removed and plain JavaScript runs. A test run does not check types, so a type mistake can still run; that is why CI runs the type check as its own step.</p>
<p>For tests, that means mistakes show up in your editor while you type instead of halfway through a test run. It is also why Playwright’s own examples use TypeScript.</p>

<h2>Try it small</h2>
<p>This program has no browser in it; it only shows the language. Comments start with <code>//</code> and are notes for people. Press <b>Run</b>, then read the explanations below with the output beside you.</p>
${runTs({
  file: 'ts_values.ts',
  output: `alice has signed in 1 time(s)
limit in cents: 500000 | in the wallet? true
first card: 4417 | cards: 4
product: CREDIT`,
  task: '<p>Change <code>attempts = attempts + 1;</code> to <code>attempts = attempts + 2;</code> and run: the first line says <code>2 time(s)</code>. Then try changing <code>const username</code> to point at another value by adding <code>username = \'bob\';</code> under it: the run stops with an error, because a <code>const</code> name cannot be pointed elsewhere.</p>',
})}

<h2>Values, types and names</h2>
<ul>
<li><code>const username: string = 'alice';</code> creates a name, <code>username</code>, for the text <code>'alice'</code>. Text is called a <strong>string</strong> and goes in quotes. <code>: string</code> is the type. The <code>;</code> ends the statement.</li>
<li><code>number</code> is any number, whole or not. <code>boolean</code> is <code>true</code> or <code>false</code>.</li>
<li><code>const</code> means the name can never point at another value (the contents of a <code>const</code> object can still change; the name just keeps pointing at the same object). <code>let</code> means it can, which is why <code>attempts</code> can go up by one. Use <code>const</code> unless you need to change the value; most test code is all <code>const</code>.</li>
<li>You may leave the type out when the value makes it obvious, as in <code>let attempts = 0</code>. TypeScript works out that it is a number.</li>
<li><code>console.log(...)</code> prints its values, separated by spaces. Tests rarely print, but it is handy while learning.</li>
</ul>

<h2>Template strings</h2>
<p>Text in backticks, <code>\`like this\`</code>, is a <strong>template string</strong>: each <code>\${...}</code> inside it is replaced by the value of what is in the brackets. Tests use them to build addresses and names, for example <code>\`\${WALLET_URL}/test/customers\`</code>.</p>

<h2>Arrays and objects</h2>
<p>An <strong>array</strong> keeps values in order, in square brackets. <code>string[]</code> means “an array of strings”. Positions are counted from 0, so <code>lastFours[0]</code> is the first item, and <code>.length</code> is how many there are.</p>
<p>An <strong>object</strong> keeps values under names, in curly brackets: <code>{ last4: '4417', product: 'CREDIT' }</code>. You read a value with a dot: <code>card.product</code>. Objects are everywhere in Playwright: <code>{ name: 'Sign in' }</code> in <code>getByRole('button', { name: 'Sign in' })</code> is an object that carries the options.</p>
<p>An <strong>interface</strong> describes the shape an object must have: which names, and the type of each. <code>const card: Card</code> promises that <code>card</code> has exactly that shape, and the checker complains if a name is missing or misspelt.</p>

${predict('Change the card to `{ last4: 4417, product: \'CREDIT\', available: 500000 }`, a number instead of text for last4, and press Run. What happens?', '<p>It runs and prints <code>product: CREDIT</code> as before. Types are labels for the editor and the type checker; when the code runs they are stripped away and nothing checks them. Your editor would underline <code>4417</code> at once, and <code>npm run typecheck</code> would fail, which is why the suite runs a type check in CI.</p>')}

${mixUp('<p>“TypeScript checks types while the test runs.” It does not: the types are removed before the code runs, and Playwright runs tests without checking them. Mistakes are caught by the editor and a separate type-check step.</p>')}
${keyIdea('<p>Most test code is <code>const</code> names, strings, template strings, and objects of options. Types such as <code>: string</code> are labels the editor and <code>npm run typecheck</code> read; they never change what the code does.</p>')}
${testerEye('<p>Objects of options are everywhere in Playwright: <code>{ name: \'Sign in\' }</code> in <code>getByRole(\'button\', { name: \'Sign in\' })</code> is one. Once you can read an object, most Playwright lines read like sentences.</p>')}

${checkYourself([
  {
    q: 'What does `lastFours[0]` give for `[\'4417\', \'2045\', \'7380\']`?',
    options: ['`\'2045\'`', '`\'4417\'`', '`3`', 'An error'],
    answer: 1,
    why: '<p>Positions are counted from 0, so <code>[0]</code> is the first item. <code>.length</code> would give 3.</p>',
  },
  {
    q: 'What does `` `${username} has ${n} cards` `` print when username is alice and n is 4?',
    options: ['`${username} has ${n} cards`', '`alice has 4 cards`', '`username has n cards`', 'An error'],
    answer: 1,
    why: '<p>Backticks make a template string, and each <code>${...}</code> is replaced by its value. In normal quotes the text would print as written.</p>',
  },
])}

${doIt({
  task: '<p>In the toy, add a second card object for alice’s debit card, last4 <code>2045</code>, product <code>DEBIT</code>, available <code>157928</code>, and print its product.</p>',
  hint: '<p>Copy the <code>const card: Card = {...}</code> line, give it a new name such as <code>debit</code>, and change the values.</p>',
  answer: '<p><code>const debit: Card = { last4: \'2045\', product: \'DEBIT\', available: 157928 };</code> then <code>console.log(\'product:\', debit.product);</code> prints <code>product: DEBIT</code>. The <code>Card</code> interface fits both cards.</p>',
})}

${interview({
  say: `<p>“In my practice project I write Playwright tests in TypeScript. It is JavaScript with type annotations, so the editor and a type-check step in CI catch mistakes like a misspelt property before a test run, and the editor can autocomplete Playwright’s API. Day to day I use const, template strings and objects of options.”</p>`,
  qa: [
    ['What is the difference between TypeScript and JavaScript?', '<p>TypeScript is JavaScript with types added. A type checker (the editor, or <code>tsc</code>) reads the types and reports mistakes; when the code runs, the types are removed and ordinary JavaScript runs. Playwright does not check types during a test run, so teams run <code>tsc</code> as a separate step.</p>'],
    ['What is the difference between const and let?', '<p>A <code>const</code> name can never be pointed at another value; a <code>let</code> name can. I use <code>const</code> by default, so a reader knows the value will not change, and <code>let</code> only for something like a counter.</p>'],
  ],
})}
`,
};
