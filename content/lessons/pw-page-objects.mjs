import { code, interview, table, keyIdea, testerEye, figure, checkYourself, mixUp } from '../../src/components.mjs';
import { runTs, predict, doIt } from '../../src/blocks.mjs';
import { classAnatomy } from '../diagrams/playwright.mjs';

export default {
  minutes: 11,
  lede: 'A page object is a small class that knows one page of the app: where its fields and buttons are, and how to do things there. Tests call it instead of writing locators themselves. It is the best-known pattern in UI testing, and the first thing interviewers ask about. This page builds CardVault’s sign-in page object line by line, then shows the before and after.',
  body: `
<h2>Before: the same lines everywhere</h2>
${code({ lang: 'typescript', title: 'tests/ui/learn/first-test.spec.ts', src: `
  await page.goto('/login');

  await page.getByLabel('Username').fill('alice');
  await page.getByLabel('Password').fill('CardVault-Demo-1');
  await page.getByRole('button', { name: 'Sign in' }).click();
` })}
<p>These four steps, give or take the password’s spelling, open more than twenty of the plain files in <code>learn/</code>. They mix two kinds of knowledge: <em>what</em> the test does (sign in as alice) and <em>how</em> the page works (a field labelled Username, a button called Sign in). A page object takes the “how” away from the tests.</p>

<h3>Try it small: a class that knows the page</h3>
<p>Before reading the real page object, here is a toy one. <code>FakePage</code> stands in for Playwright’s page and only prints what it is asked to do. <code>LoginPage</code> keeps the field names and the sign-in steps in one place, so the test is two lines.</p>
${runTs({
  file: 'ts_page_object.ts',
  output: `test: sign in as alice
  goto /login
  fill Username with alice
  fill Password with CardVault-Demo-1
  click Sign in`,
  task: '<p>Imagine the app renames its button: change <code>readonly signInButton = \'Sign in\';</code> to <code>\'Log in\'</code> and run it. Only the click line changes, and the two lines of the test stay as they were. That is the whole point of a page object.</p>',
})}

<h2>The sign-in page object</h2>
${code({ lang: 'typescript', title: 'tests/ui/pages/LoginPage.ts', src: `
import { Page, Locator } from '@playwright/test';

// The sign-in page. A page object keeps a page's locators and actions in one
// place, so tests say what they do ("sign in") instead of how (fill, fill, click).
export class LoginPage {
  readonly page: Page;
  readonly username: Locator;
  readonly password: Locator;
  readonly signInButton: Locator;
  readonly error: Locator;

  constructor(page: Page) {
    this.page = page;
    this.username = page.getByLabel('Username');
    this.password = page.getByLabel('Password');
    this.signInButton = page.getByRole('button', { name: 'Sign in' });
    this.error = page.getByTestId('login-error');
  }

  async open() {
    await this.page.goto('/login');
  }

  async signIn(username: string, password: string) {
    await this.username.fill(username);
    await this.password.fill(password);
    await this.signInButton.click();
  }
}
` })}
${figure({ svg: classAnatomy(), caption: 'This is the first TypeScript class in this part. Read it in three parts, top to bottom; the list below explains each piece of new syntax.' })}
<ul>
<li><strong>A class</strong> is a template for making objects that hold values and functions together. <code>export class LoginPage</code> defines one and lets other files import it. <code>new LoginPage(page)</code> makes an object from it.</li>
<li><strong>Fields.</strong> <code>readonly username: Locator</code> declares a value every <code>LoginPage</code> object holds, with its type. <code>readonly</code> means it is set once and never replaced. <code>Page</code> and <code>Locator</code> are Playwright’s own types, imported on the first line.</li>
<li><strong>The constructor</strong> runs once, when the object is made. It receives the browser page and builds each locator. <code>this</code> means “the object being made”, so <code>this.username = ...</code> stores the locator in the object’s field.</li>
<li>Building a locator does not touch the page, as you saw in <a href="/learn/pw-locators/">locators</a>. The constructor only describes where things are; nothing is searched until a test acts on a locator.</li>
<li><strong>Methods</strong> are functions that belong to the class. <code>open()</code> and <code>signIn()</code> are <code>async</code> because they wait for the browser, so callers write <code>await loginPage.signIn(...)</code>.</li>
</ul>

<h2>After: a test that says what it does</h2>
${code({ lang: 'typescript', title: 'tests/ui/tests/sign-in.spec.ts', src: `
test('a wrong password is refused', async ({ loginPage, page }) => {
  await loginPage.open();
  await loginPage.signIn(unusedUsername(), 'not-the-password');

  await expect(loginPage.error).toBeVisible();
  await expect(page).toHaveURL('/login');
});
` })}
<p>The test asks for <code>loginPage</code> by name, like a built-in fixture; <a href="/learn/pw-custom-fixtures/">custom fixtures</a> shows where it comes from. If the Sign in button is renamed, only <code>LoginPage.ts</code> changes, and every framework test keeps working. (The plain files in <code>learn/</code> would still need their own fix, which is the point of the comparison.)</p>

<h2>Locators that take a value</h2>
${code({ lang: 'typescript', title: 'tests/ui/pages/CardsPage.ts', src: `
  // One card in the list, found by the last four digits of its number.
  card(last4: string): Locator {
    return this.cards.filter({ hasText: \`•••• \${last4}\` });
  }

  // The card's "Available" amount, for example "$4,970.00".
  available(last4: string): Locator {
    return this.card(last4).getByTestId('card-available');
  }
` })}
<p>Some things on a page come in many copies: four cards, twenty rows. A method that takes a value and <strong>returns a locator</strong> covers them all. <code>card('4417')</code> narrows the list to one card, as in <a href="/learn/pw-narrowing/">narrowing a match</a>. It is not <code>async</code>, because making a locator does not wait for anything. The test then checks whatever it needs: <code>await expect(cardsPage.card('4417')).toBeVisible()</code>.</p>

<h2>An action with several steps</h2>
${code({ lang: 'typescript', title: 'tests/ui/pages/TransactionPage.ts', src: `
  // Fill in the dispute form and send it. The note and the receipt are optional.
  async openDispute(reason: string, note = '', receiptFile = '') {
    await this.disputeButton.click();
    await this.reason.selectOption({ label: reason });
    if (note) await this.note.fill(note);
    if (receiptFile) await this.receipt.setInputFiles(receiptFile);
    await this.openDisputeButton.click();
  }
` })}
<p><code>note = ''</code> gives a parameter a <strong>default value</strong>, so callers can leave it out: <code>openDispute('Wrong amount')</code> works. <code>if (note)</code> is true only for text that is not empty, so the optional fields are filled only when a value is given. The method is named after what a customer does, not after the clicks.</p>

${mixUp('<p>“A page object should check things too, such as <code>signInWorked()</code>.” Keep the checks in the tests. One test expects a sign-in to work and another expects it to fail; a page object that asserts would suit only one of them. Page objects say where things are and how to act.</p>')}
${keyIdea('<p>A page object holds a page’s locators as fields, built in the constructor, and its actions as methods named after what a user does. Tests call those methods and keep the assertions for themselves.</p>')}

<h2>What goes where</h2>
${table(['In the page object', 'In the test'], [
  ['Locators, as fields or methods that return one', 'Which page objects to use, in which order'],
  ['Actions a user takes: open, sign in, filter, open a dispute', 'The data: which customer, which reason'],
  ['Waiting that is part of an action, when needed', 'Every `expect`: what must be true'],
])}
<p>Keeping assertions out of page objects means one page object serves every test: one test checks that a dispute opens, another that the note counter works, using the same methods. A page object that asserts would decide for the test what “correct” means.</p>

${testerEye('<p>Keep page objects plain: one class per page, no inheritance chains, no “base page” with dozens of helpers. When a part appears on many pages, such as a menu or a toast, a small class for that part is cleaner than copying it into every page object. CardVault’s suite has three, in <code>components/</code>, met in <a href="/learn/pw-journey-wallet/">the wallet journey</a>.</p>')}

${predict('`new LoginPage(page)` runs. Does Playwright search the page for the Username field at that moment?', '<p>No. The constructor only builds locators, which are descriptions. Nothing is searched until a test acts on one, such as <code>fill</code> inside <code>signIn</code>.</p>')}

${checkYourself([
  {
    q: 'What does `readonly` mean on a page object’s field?',
    options: ['The field cannot be read', 'The field is set once, in the constructor, and never replaced', 'The page is read-only', 'The test cannot use it'],
    answer: 1,
    why: '<p><code>readonly</code> stops code from assigning a new value later, so a locator cannot be swapped by accident.</p>',
  },
  {
    q: 'Why are `open()` and `signIn()` marked `async`?',
    options: ['Because classes need it', 'Because they wait for the browser, so callers must `await` them', 'To make them run in parallel', 'For TypeScript types only'],
    answer: 1,
    why: '<p>Each browser action returns a promise. An <code>async</code> method can <code>await</code> them in order, and the test awaits the method.</p>',
  },
])}

${doIt({
  task: '<p>Add a method <code>wrongPassword(username)</code> to <code>LoginPage</code> that signs in with the password <code>not-the-password</code>.</p>',
  hint: '<p>Reuse <code>signIn</code>.</p>',
  answer: '<p><code>async wrongPassword(username: string) { await this.signIn(username, \'not-the-password\'); }</code>. The test then checks <code>loginPage.error</code> itself.</p>',
})}

${interview({
  say: `<p>“In my practice project we use the Page Object Model. Each page of the app has a class in pages/ that takes Playwright’s page in its constructor, stores readonly locators for its fields and buttons, and has async methods for user actions, like signIn or openDispute. Methods that pick one item, like a card by its last four digits, return a locator. Assertions stay in the tests, so page objects can be reused and tests show what they verify.”</p>`,
  qa: [
    ['What is the Page Object Model and why use it?', '<p>A pattern where each page is a class holding its locators and actions. Tests call those methods, so locators live in one place, a UI change means one edit, and tests read as user steps.</p>'],
    ['Should page objects contain assertions?', '<p>Generally no. They describe and act; tests decide what must be true. Many teams allow small checks that an action finished, but expected results belong in the test, where they are visible and specific to that test.</p>'],
    ['How do you handle lists, like rows or cards, in a page object?', '<p>A field for the whole list and a method that takes a value and returns a filtered locator, for example <code>card(last4)</code>. Tests then assert on the returned locator.</p>'],
  ],
})}
`,
};
