import { interview, keyIdea, table, tryIt, watchIt, checkYourself, mixUp } from '../../src/components.mjs';
import { walk, predict, doIt, w } from '../../src/blocks.mjs';
import { labWalk } from '../diagrams/app.mjs';

export default {
  minutes: 6,
  lede: 'Many pages on this site have boxes that talk to the real CardVault: a Send button that asks the bank something, or a Run button that runs a real test. They all go through the live lab. This page shows how, and the few rules that keep it working for everyone.',
  body: `
<h2>Why a lab</h2>
<p>Reading about an app only takes you so far. You learn faster when you can ask it a question and see the real answer, or run a real test and watch it pass. But stage keeps its inner doors locked, as the last page showed. The ${w('lab', 'live lab')} is a small helper program on the stage server that does a few safe things for you: it passes on questions a customer’s app would ask, and it runs the course’s real tests against stage.</p>

<h2>See it</h2>
<p>Press <b>Start</b> to follow one press of a Send or Run button.</p>
${walk({
  id: 'lab-walk',
  svg: labWalk(),
  steps: [
    { title: 'You press Send or Run', note: 'Your browser sends the request, or the name of the test to run, to this site. Nothing goes to stage directly.' },
    { title: 'This site signs in to the lab', note: 'The site adds the lab’s key on its own server, so you never type a password and the key never reaches your browser.' },
    { title: 'The lab does the work', note: 'The lab helper passes the request to the right part of the bank, or runs the test against stage. It only allows what a customer’s app may ask, plus the reset button, never the locked tools.' },
    { title: 'The answer comes back', note: 'The bank’s answer, or the test’s output line by line, comes back to your page. A test run opens a panel beside the page.' },
  ],
  caption: 'Slate is your side and this site; green is the stage server.',
})}

<h2>Try it</h2>
<p>Here is your first live box. Press <b>Send</b> on the first row to sign alice in, then on the second row to ask for her wallet. You will learn to read these answers properly in the API part; for now, find her four cards and the word <code>ENROLLED</code> in the second answer.</p>
${tryIt({ title: 'Try it: alice’s wallet', requests: [
  { label: 'Sign alice in', method: 'POST', service: 'auth', path: '/v1/auth/login', body: { username: 'alice', password: 'CardVault-Demo-1' } },
  { label: 'Her wallet', method: 'GET', service: 'wallet', path: '/v1/wallet', headers: { Authorization: 'Bearer {{token}}' } },
] })}
${predict('Press Send on “Her wallet” first, before signing in, on a fresh page. What do you expect?', '<p>The page stops you before anything is sent: it says <code>{{token}}</code> is not saved yet. The second row needs the pass that the first row saves. Without that pass the bank would answer <code>401</code>, which means “I do not know who you are”. The API part explains this pass, called a token.</p>')}

<h2>Run a real test</h2>
<p>A Run button runs one of the course’s real tests on stage and shows each step in a panel. Try this one: it signs alice in and checks the answer. You will write this exact test yourself later.</p>
${watchIt({ title: 'Run a real test on stage', intro: 'Runs <code>test_login_with_correct_password_returns_a_token</code> from the API test suite.', runs: [{ api: 'tests/test_login.py::test_login_with_correct_password_returns_a_token', label: 'Run the sign-in test' }] })}

<h2>The house rules</h2>
${table(['Rule', 'Why'], [
  ['alice is for reading only', 'She is shared by everyone. Tests that change data create their own new, made-up customer.'],
  ['One test run at a time', 'The server is small. A second Run while one is going is turned away with “try again shortly”.'],
  ['Reset when a demo changed something', 'The [Live lab page](/lab/) has a **Reset the app** button that puts every customer back to the starting data.'],
])}
${keyIdea('<p>Boxes on this site are real: real requests to the bank on stage, and real test runs. Small examples that run inside the page, which you meet later, are different: they never touch the bank, and the page says so.</p>')}
${mixUp('<p>“The lab is a copy of CardVault.” It is not. It is a helper that talks to the one stage copy. What you change through it, everyone sees.</p>')}

${checkYourself([
  {
    q: 'Where is the key that lets this site use the lab?',
    options: ['In your browser', 'On this site’s server, added to each request there', 'In the page’s source code', 'You type it when asked'],
    answer: 1,
    why: '<p>The site’s server adds the key, so it never reaches your browser or the page source, and you are never asked for a password.</p>',
  },
  {
    q: 'You want to try reporting a card lost. Which customer should you use?',
    options: ['alice', 'A fresh, made-up customer', 'bob', 'Any, it does not matter'],
    answer: 1,
    why: '<p>Reporting a card lost changes data. The demo customers are shared, so changes go on a fresh customer. The tests that change data create one each time.</p>',
  },
])}

${doIt({
  task: '<p>Open the <a href="/lab/">Live lab page</a> and look at the “Is the app up?” section. How many services does it list, and are they all up?</p>',
  hint: '<p>It checks each part of the bank as the page loads.</p>',
  answer: '<p>Five: login, cards, wallet, transactions and profile, the parts these boxes call. The support assistant, the sixth service, is not checked here. Normally all five are up. If one is down, the boxes that use it will fail, and that is the first thing to check.</p>',
})}

${interview({
  say: `<p>“In my practice project there was a small lab service on the stage server, so the course pages could send real customer requests and run the real test suites against stage without exposing any test tools publicly. The site added the credentials server-side. Read-only checks used a shared demo customer, and anything that changed data created its own fresh customer.”</p>`,
  qa: [
    ['Why not let tests use the shared demo customer for everything?', '<p>A test that changes shared data breaks the starting point for everyone else, and for other tests. A fresh customer per test keeps tests independent.</p>'],
    ['How did you keep credentials out of the browser?', '<p>A small server in front, here a Cloudflare Worker (a little program that runs on Cloudflare’s servers, in front of the site), added them on the way through. The page only ever talks to that server.</p>'],
  ],
})}
`,
};
