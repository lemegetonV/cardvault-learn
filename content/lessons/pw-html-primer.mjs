import { code, interview, keyIdea, table, testerEye, checkYourself, mixUp } from '../../src/components.mjs';
import { runTs, predict, doIt } from '../../src/blocks.mjs';

export default {
  minutes: 9,
  lede: 'A Playwright test finds a button or a heading before it can click or check it. To choose a good way of finding things, you need to know what a web page is made of. This page is a short tour of HTML, the language every page is written in, using pieces of CardVault’s own screens.',
  body: `
<h2>Why a tester needs HTML</h2>
<p>When you look at CardVault’s Cards screen you see a title, four cards and some buttons. The browser sees a tree of <strong>elements</strong>, written in <strong>HTML</strong>. A test talks to those elements, so a little HTML turns locators from magic words into something you can reason about. You will not write HTML; you only need to read it.</p>

<h2>Elements, tags and attributes</h2>
<p>Here is a simplified piece of the Cards screen. The real page has more around it, but the shape is the same:</p>
${code({ lang: 'html', title: 'Example · part of the Cards screen, simplified', src: `
<h1>Cards</h1>
<ul>
  <li>
    <strong>CREDIT •••• 4417</strong>
    <button type="button">Report lost</button>
    <button type="button">Reissue</button>
    <button type="button">Close card</button>
  </li>
</ul>
` })}
<ul>
<li>An <strong>element</strong> is written as an opening <strong>tag</strong>, <code>&lt;button&gt;</code>, some content, and a closing tag, <code>&lt;/button&gt;</code>. The content of this one is the text a person sees: “Report lost”.</li>
<li>Elements sit inside each other. The buttons are inside a list item (<code>li</code>), which is inside a list (<code>ul</code>). That nesting is why a page is called a <strong>tree</strong>.</li>
<li><code>type="button"</code> is an <strong>attribute</strong>: an extra setting written inside the opening tag, as a name and a value.</li>
</ul>

<h2>The tags you will meet</h2>
${table(['Tag', 'What it is', 'Its role'], [
  ['`h1`, `h2`', 'A heading, level 1 is the page title', '`heading`'],
  ['`a`', 'A link to another page', '`link`'],
  ['`button`', 'Something to press', '`button`'],
  ['`input`', 'A field to type in, or a checkbox', '`textbox`, `checkbox`'],
  ['`label`', 'The visible name of a field', 'Names the field it belongs to'],
  ['`ul`, `li`', 'A list and its items', '`list`, `listitem`'],
  ['`nav`', 'The navigation area', '`navigation`'],
  ['`div`, `span`', 'Plain boxes for layout, with no meaning of their own', 'None'],
])}
<p>The last column is the important one. Most tags have a <strong>role</strong>: what kind of thing the element is. Screen readers, the programs blind people use to hear a page, announce elements by role and name, such as “button, Report lost”. The <strong>accessible name</strong> is usually the element’s text, or for a field, its label.</p>

<h2>Try it small: finding by role and name</h2>
<p>This toy is a pretend page as a list of elements, and a tiny <code>getByRole</code> that finds elements the way a screen reader names them. <code>name?: string</code> means the name is optional, and <code>filter</code> keeps the items for which the arrow function says true.</p>
${runTs({
  file: 'ts_roles.ts',
  output: `buttons: 3
the Reissue button: [ { tag: 'button', text: 'Reissue' } ]
a heading called Cards: 1`,
  task: '<p>Pretend a developer restyled the page and turned the Reissue button into a plain box: change its <code>tag</code> to <code>\'div\'</code>. Run it: <code>buttons: 2</code>, and the Reissue button is no longer found. The screen looks the same, but for a screen reader, and for a role locator, it is no longer a button. That is a real accessibility bug, and a role-based test catches it.</p>',
})}
${predict('Put the tag back, then ask for `getByRole(\'button\', \'reissue\')` with a small r. What do you get?', '<p>An empty list. This toy compares names exactly. Real Playwright matches the name ignoring case and as a part of the text by default, and <code>{ exact: true }</code> makes it strict; <a href="/learn/pw-locators/">Locators</a> shows both.</p>')}

<h2>Labels and fields</h2>
<p>The sign-in form pairs each field with a label:</p>
${code({ lang: 'html', title: 'Example · the sign-in form, simplified', src: `
<label for="username">Username</label>
<input id="username">
<label for="password">Password</label>
<input id="password" type="password">
<button type="submit">Sign in</button>
` })}
<p><code>for="username"</code> on the label points at the field with <code>id="username"</code>. That link is what gives the field its accessible name, “Username”, and it is why <code>page.getByLabel('Username')</code> in your first test found it.</p>

<h2>Test IDs</h2>
<p>Some elements carry an attribute just for tests, such as <code>data-testid="card-list"</code> on CardVault’s list of cards. It never changes when the text or the styling does. Playwright finds it with <code>page.getByTestId('card-list')</code>. It is a good fallback for things with no useful role or name, such as the list itself, but it says nothing about what a person sees, so roles and labels come first.</p>

${mixUp('<p>“A button is anything that looks like a button.” What counts is the tag or role in the HTML. A styled <code>div</code> can look exactly like a button while screen readers and role locators do not see one, which is why role-based tests double as a small accessibility check.</p>')}
${keyIdea('<p>A page is a tree of elements. Most have a role (button, link, heading, textbox) and an accessible name (their text or their label). Locators that use role and name find elements the way people do.</p>')}
${testerEye('<p>Your browser can show you the tree: right-click an element and choose Inspect. When a locator does not find something, looking at the real tag, text and label usually tells you why in seconds.</p>')}

${checkYourself([
  {
    q: 'In `<button type="button">Close card</button>`, what is the accessible name?',
    options: ['button', 'type', 'Close card', 'btn-danger'],
    answer: 2,
    why: '<p>The accessible name of a button is usually its text. <code>button</code> is the tag and role; <code>type</code> is an attribute.</p>',
  },
  {
    q: 'Why does `getByLabel(\'Username\')` find the username field?',
    options: ['The field contains the word Username', 'A label with `for="username"` points at the field’s id, which names it', 'Playwright guesses from the position', 'The field has a test ID'],
    answer: 1,
    why: '<p>The label’s <code>for</code> attribute links it to the field, giving the field its accessible name. Without that link the label is just text next to a box.</p>',
  },
])}

${doIt({
  task: '<p>Add a link called <code>Help centre</code> to the toy page and find it with <code>getByRole(\'link\', \'Help centre\')</code>.</p>',
  hint: '<p>A link’s tag is <code>a</code>. Add <code>{ tag: \'a\', text: \'Help centre\' }</code> to the list.</p>',
  answer: '<p>It prints a list with one item, <code>{ tag: \'a\', text: \'Help centre\' }</code>. CardVault really has a “Help centre” link, in the footer of every page.</p>',
})}

${interview({
  say: `<p>“In my practice project I choose locators from the page’s HTML the way a user sees it: by role and accessible name, such as the button called Report lost, or by a field’s label. I check the real tag and label with the browser’s Inspect tool. Test IDs are my fallback for elements with no useful role, like a list container.”</p>`,
  qa: [
    ['What is an accessible name?', '<p>The name assistive technology announces for an element: usually its text, or for a field, its label. Role-based locators match on it, so they find elements the way people and screen readers do.</p>'],
    ['When would you use a test ID?', '<p>For an element with no useful role or name, such as a list or a container. They are stable when text or styling changes, but they do not reflect what a user sees, so I prefer roles and labels first.</p>'],
  ],
})}
`,
};
