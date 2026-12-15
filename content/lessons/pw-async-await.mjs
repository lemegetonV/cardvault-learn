import { interview, checkYourself, terminal, table, keyIdea, testerEye, mixUp } from '../../src/components.mjs';
import { runTs, codeWalk, predict, doIt, w } from '../../src/blocks.mjs';

export default {
  minutes: 9,
  lede: 'Almost every line of a Playwright test starts with await. A browser takes time to open pages, type and click, and TypeScript does not wait on its own. Once you see promises and await in action, Playwright code reads like plain steps.',
  body: `
<h2>Why tests have to wait</h2>
<p>When a test clicks <strong>Sign in</strong>, the browser sends a request, waits for CardVault to answer and draws the Wallet page. That takes a fraction of a second. Without help, TypeScript would run the next line of your test long before the new page appeared.</p>
<p>JavaScript and TypeScript never freeze while waiting for slow work such as a browser action or a timer. Instead, a slow method returns a ${w('promise')} straight away: an object that stands for a result that is not ready yet. Think of a ticket at a coffee counter. You hold the ticket now; the coffee arrives later.</p>
<p>Putting ${w('await')} in front of a promise pauses that function until the result arrives, then gives you the real value. Only a function marked ${w('async')} may use <code>await</code>.</p>

<h2>Try it small: with and without await</h2>
<p>This small TypeScript program has no browser in it. Instead, a pretend <code>page</code> object waits a few milliseconds before changing its URL or reading its heading, so both methods return <code>Promise&lt;string&gt;</code> (a promise of text). Press <b>Run</b> to see what happens when you forget <code>await</code> versus when you use it.</p>
${runTs({
  file: 'ts_async.ts',
  output: `without await: Promise { <pending> }
with await:    Checkout wallet`,
  task: '<p>Press <b>Change the code</b> and delete <code>await</code> in front of <code>page.goto(\'/wallet\')</code>, then press <b>Run</b>. Now it prints <code>with await:    Sign in</code>. Because nothing waited for navigation to finish, <code>page.heading()</code> read the old page before <code>goto</code> completed.</p>',
})}
<p>Look at the two lines of output from the original run:</p>
<ul>
<li><code>withoutAwait()</code> did not wait, so <code>title</code> holds the ticket itself: <code>Promise { &lt;pending&gt; }</code>.</li>
<li><code>withAwait()</code> waited for <code>page.goto('/wallet')</code> to finish, then waited for <code>page.heading()</code>, and got <code>Checkout wallet</code>.</li>
</ul>
${predict('Put `await` back on `goto`, then delete the word `async` in front of `function withAwait()` and run it. What happens?', '<p>Nothing runs at all, not even the first line. You get a <code>SyntaxError</code> saying <code>await</code> is only allowed inside an <code>async</code> function (the exact words differ between Node and browsers). Whenever you write <code>await</code> inside a function, that function must be marked <code>async</code>.</p>')}

<h2>See it in CardVault</h2>
<p>Here is the first Playwright test in CardVault’s UI suite. Every step that touches the browser is awaited, inside an <code>async</code> test function. Click each numbered stop, then press <b>Run</b> to watch it on the ${w('lab', 'live lab')}.</p>
${codeWalk({
  title: 'tests/ui/learn/first-test.spec.ts',
  lang: 'typescript',
  src: `
import { test, expect } from '@playwright/test';

test('alice can sign in and see her wallet', async ({ page }) => {
  await page.goto('/login');

  await page.getByLabel('Username').fill('alice');
  await page.getByLabel('Password').fill('CardVault-Demo-1');
  await page.getByRole('button', { name: 'Sign in' }).click();

  await expect(page).toHaveURL('/wallet');
  await expect(page.getByRole('heading', { name: 'Checkout wallet' })).toBeVisible();
});
`,
  notes: [
    ['async ({ page })', '<p><code>async</code> marks the test’s arrow function so it can use <code>await</code>. <code>{ page }</code> asks Playwright for a fresh browser tab for this test.</p>'],
    ['await page.goto', '<p><code>page.goto(\'/login\')</code> tells the tab to open the sign-in page and returns a promise. <code>await</code> pauses the test until the page finishes loading.</p>'],
    ['page.getByLabel(\'Username\').fill', '<p><code>page.getByLabel(...)</code> builds a ' + w('locator') + ' (where to look), and <code>.fill(\'alice\')</code> types into it. Because typing touches the browser, the line needs <code>await</code>.</p>'],
    ['.click()', '<p><code>.click()</code> finds the Sign in button, waits until it is ready, clicks it and returns a promise. <code>await</code> keeps the checks below from starting too early.</p>'],
    ['await expect(page).toHaveURL', '<p><code>expect(page).toHaveURL(\'/wallet\')</code> is a ' + w('web-first assertion') + ': it keeps checking until the address matches or times out, so it returns a promise and must be awaited.</p>'],
    ['toBeVisible()', '<p>Another web-first assertion: it waits until the <strong>Checkout wallet</strong> heading is visible on screen, then passes.</p>'],
  ],
})}
<p>When we removed just one <code>await</code> from this real test (in front of filling the username), the test still ran, then failed four lines lower:</p>
${terminal([['npx playwright test learn/first-test.spec.ts', `  ✘  2 [learn] › learn/first-test.spec.ts:6:1 › alice can sign in and see her wallet (5.5s)

    Error: expect(page).toHaveURL(expected) failed

    Expected: "http://localhost:3000/wallet"
    Received: "http://localhost:3000/login"
    Timeout:  5000ms`]], 'Real output, shortened, with one await removed')}
<p>That is why a missing <code>await</code> is tricky: TypeScript allows an unawaited promise, so the mistake shows up on a later line, or the test passes by luck on a fast run.</p>

<h2>Which lines need await?</h2>
${table(['Line', 'await?', 'Why'], [
  ['`page.goto(...)`, `.fill()`, `.click()`', 'Yes', 'They ask the browser to act, which takes time'],
  ['`expect(page).toHaveURL(...)`, `expect(loc).toBeVisible()`', 'Yes', 'Web-first assertions retry until the page matches'],
  ['`const btn = page.getByRole(...)`', 'No', 'A locator only describes where to look; nothing runs yet'],
  ['`expect(4).toBe(4)`', 'No', 'The value is already in memory, with nothing to wait for'],
])}
${mixUp('<p>“Put <code>await</code> on every line in a Playwright test.” No: a locator on its own (<code>const signIn = page.getByRole(\'button\', { name: \'Sign in\' })</code>) does not return a promise. Only await lines that touch the browser or wait for the page.</p>')}
${keyIdea('<p>Slow browser actions and web-first assertions return promises. Mark the test <code>async</code> and <code>await</code> each one so steps run in order.</p>')}
${testerEye('<p>When a Playwright test fails on a line that looks fine, or passes only half the time, check every action and <code>expect(...)</code> above it for a missing <code>await</code> first.</p>')}

${checkYourself([
  {
    q: 'You call `const heading = page.heading()` without `await` and log `heading`. What do you see?',
    options: [
      'An empty string',
      '`Promise { <pending> }`',
      '`Checkout wallet` after a short pause',
      'A syntax error',
    ],
    answer: 1,
    why: '<p>Calling an async method without <code>await</code> is valid code (no syntax error) and returns the promise object straight away, before its timer finishes, so it logs <code>Promise { &lt;pending&gt; }</code> rather than an empty string or the eventual text.</p>',
  },
  {
    q: 'Which of these lines does NOT need `await`?',
    options: [
      '`page.goto(\'/wallet\')`',
      '`page.getByRole(\'button\', { name: \'Sign in\' }).click()`',
      '`const button = page.getByRole(\'button\', { name: \'Sign in\' })`',
      '`expect(page).toHaveURL(\'/wallet\')`',
    ],
    answer: 2,
    why: '<p><code>page.getByRole(...)</code> on its own only creates a locator object; it does not touch the browser. <code>goto()</code>, <code>click()</code> and <code>expect(page).toHaveURL()</code> all wait on the browser and return promises that must be awaited.</p>',
  },
  {
    q: 'What happens if you forget `await` in front of `page.getByLabel(\'Username\').fill(\'alice\')`?',
    options: [
      'Playwright stops with a compile error before the browser opens',
      'The next line runs without waiting for typing to finish, so the test can fail later or pass by luck',
      'Playwright automatically adds the missing `await`',
      'The browser freezes until the test times out',
    ],
    answer: 1,
    why: '<p>An unawaited promise is allowed in JavaScript and Playwright does not insert <code>await</code> for you. The browser does not freeze; instead, later actions race ahead, often causing a confusing failure several lines down.</p>',
  },
])}

${doIt({
  task: '<p>In the TypeScript toy above, save the result of <code>await page.goto(\'/wallet\')</code> in a <code>const path</code> variable and log it before the heading, using <code>console.log(\'opened:       \', path)</code>. Predict all three lines of output, then press <b>Run</b>.</p>',
  hint: '<p>Change the first line inside <code>withAwait()</code> to <code>const path = await page.goto(\'/wallet\');</code> and add the new <code>console.log</code> line right above the existing one.</p>',
  answer: `<pre><code>async function withAwait(): Promise&lt;void&gt; {
  const path = await page.goto('/wallet');
  const title = await page.heading();
  console.log('opened:       ', path);
  console.log('with await:   ', title);
}</code></pre><p>Output:</p><pre><code>without await: Promise { &lt;pending&gt; }
opened:        /wallet
with await:    Checkout wallet</code></pre><p><code>page.goto('/wallet')</code> resolves with the path string, and <code>await</code> unwraps it into <code>path</code>.</p>`,
})}

${interview({
  say: `<p>“In my practice project I explain it like this: browser actions take time and JavaScript does not block while waiting, so Playwright actions and web-first assertions return promises. I mark each test function async and await every action and web-first assertion so steps run in order and retries finish before the next line. Locators like page.getByRole only describe where to look and do not need await. Forgetting an await lets later lines race ahead and is one of the most common causes of flaky or confusing Playwright failures.”</p>`,
  qa: [
    ['What is a promise in TypeScript?', '<p>An object representing an operation that has not finished yet, such as a click or page navigation. It starts pending and later settles as fulfilled with a value or rejected with an error; <code>await</code> pauses until it settles.</p>'],
    ['Why does getByRole() not need await, while click() and toBeVisible() do?', '<p><code>getByRole()</code> only builds a lazy locator without touching the browser. <code>click()</code> performs an action in the browser and <code>toBeVisible()</code> retries checks until the element appears or times out, so both return promises.</p>'],
    ['How do teams catch a missing await early?', '<p>By enabling a TypeScript linter rule such as ESLint’s <code>no-floating-promises</code> in the editor and in CI, which flags any promise that is neither awaited nor handled.</p>'],
  ],
})}
`,
};
