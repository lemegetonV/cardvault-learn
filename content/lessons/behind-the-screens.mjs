import { interview, table, testerEye, tryIt, checkYourself, keyIdea } from '../../src/components.mjs';
import { walk, runPy, predict, doIt, w } from '../../src/blocks.mjs';
import { behindWalk } from '../diagrams/app.mjs';

const auth = { Authorization: 'Bearer {{token}}' };

export default {
  minutes: 9,
  lede: 'Every screen in the tour is drawn from data the web app asks a service for. This page shows that conversation for one screen, the rule that decides which service gets asked, and the calls behind every screen.',
  body: `
<h2>Why look behind a screen</h2>
<p>When a screen is wrong, there are two suspects: the screen drew good data badly, or the service sent bad data. Looking at the call behind the screen tells you which. It is also the bridge to API testing: an API test makes the same call the screen makes, without the browser.</p>

<h2>See it: opening the Cards screen</h2>
${walk({
  id: 'behind-walk',
  svg: behindWalk(),
  steps: [
    { title: 'The screen asks the web app', note: 'The Cards screen runs in the browser. It asks its own web app for `/api/cards`. Every address the browser uses starts with `/api/`.' },
    { title: 'The web app adds the pass and asks Cards', note: 'The web app’s server part, the BFF, takes the customer’s pass, called a token, from a locked cookie that the page’s own code cannot read, puts it on the request and asks the Cards service for `/v1/cards`. Service addresses start with `/v1/`.' },
    { title: 'Cards answers', note: 'Cards answers with the status `200`, which means OK, and the customer’s cards as ' + w('json', 'JSON') + ', data written as text. The web app passes the answer back unchanged, status and all.' },
    { title: 'The screen draws it', note: 'The screen turns the JSON into the card list you saw in the tour. If Cards had answered with an error, the screen would show that error.' },
  ],
  caption: 'The browser never talks to a service directly. It keeps the token only in a locked cookie that page code cannot read.',
})}
${keyIdea('<p>The ' + w('bff', 'BFF') + ' holds no business rules. It adds the pass, picks the service and passes the answer back unchanged. Every decision is made by a service.</p>')}

<h2>Try it small: which service gets asked?</h2>
<p>The web app picks the service by the first word or two of the address. This toy is that rule, copied from the web app’s code into plain Python. You do not need to read Python yet: the Python basics come at the start of Part 3, and in this part it is enough to read the comments, press <b>Run</b> and compare the output with the text. If you want to peek at the code: <code>path.split("/")</code> cuts <code>"wallet/transactions"</code> into a list, <code>["wallet", "transactions"]</code>; and <code>None</code> means “no answer”, used here when no service owns the address.</p>
${runPy({
  file: 'bff_route.py',
  output: `/api/cards -> Cards at /v1/cards
/api/wallet -> Wallet at /v1/wallet
/api/wallet/transactions -> Transactions at /v1/wallet/transactions
/api/profile -> Profile at /v1/profile
/api/help/articles -> Support assistant at /v1/help/articles
/api/shop -> 404 NOT_FOUND`,
  task: '<p>Press <b>Edit the code</b> and add <code>"wallet/cards/4417"</code> to the list in the last <code>for</code> line. Run it: <code>/api/wallet/cards/4417 -&gt; Wallet at /v1/wallet/cards/4417</code>. The first word is <code>wallet</code> and the second is not <code>transactions</code>, so Wallet owns it.</p>',
})}
${predict('In the toy, delete the line `if head == "wallet" and (second == "transactions" or second == "disputes"):` and the line under it. Where does `/api/wallet/transactions` go now?', '<p>To Wallet: <code>/api/wallet/transactions -&gt; Wallet at /v1/wallet/transactions</code>. The more specific rule has to come before the general “anything starting with wallet” rule. Wallet does not know that address, so the real screen would break. Order matters in rules like this.</p>')}

<h2>The calls behind every screen</h2>
${table(['When the customer…', 'The browser asks', 'Which goes to'], [
  ['signs in', '`POST /api/auth/login`', 'Login: `POST /v1/auth/login`'],
  ['opens Cards', '`GET /api/cards?limit=100`', 'Cards: `GET /v1/cards?limit=100`'],
  ['reports a card lost', '`POST /api/cards/{id}/report-lost`', 'Cards: the same path under `/v1/`'],
  ['opens Wallet', '`GET /api/wallet`', 'Wallet: `GET /v1/wallet`'],
  ['adds a card', '`POST /api/wallet/cards/{id}`, then `GET` the same address every 2 seconds', 'Wallet: the same paths under `/v1/`'],
  ['opens Transactions', '`GET /api/wallet/transactions?…`', 'Transactions: `GET /v1/wallet/transactions?…`'],
  ['sends a dispute', '`POST /api/wallet/transactions/{id}/disputes`', 'Transactions: the same path under `/v1/`'],
  ['opens Profile', '`GET /api/profile`', 'Profile: `GET /v1/profile`'],
  ['asks the assistant', '`POST /api/chat`', 'Support assistant: `POST /v1/chat`'],
])}
<p>Signing in is the one exception to the toy’s rule: <code>/api/auth/…</code> has its own small handler in the web app, because that is where the sign-in cookie is set.</p>
<p>Now see the answers. These boxes call the services directly, the way an API test does, so they need a pass: press <b>Send</b> on the first row to sign alice in, then on any other row.</p>
${tryIt({ title: 'Try it: the data behind each screen', requests: [
  { label: 'Sign alice in and save her pass', method: 'POST', service: 'auth', path: '/v1/auth/login', body: { username: 'alice', password: 'CardVault-Demo-1' } },
  { label: 'Cards screen', method: 'GET', service: 'cards', path: '/v1/cards', headers: auth },
  { label: 'Wallet screen', method: 'GET', service: 'wallet', path: '/v1/wallet', headers: auth },
  { label: 'Transactions screen: three latest settled purchases', method: 'GET', service: 'transactions', path: '/v1/wallet/transactions?status=SETTLED&limit=3', headers: auth },
  { label: 'Profile screen', method: 'GET', service: 'profile', path: '/v1/profile', headers: auth },
], foot: 'Amounts are in cents: <code>500000</code> is $5,000.00.' })}

<h2 id="status-codes">Status codes you will see</h2>
<p>Every answer starts with a three-digit ${w('status code')} that says how the request went. The next pages, which follow a customer through CardVault, use six of them. You only need the idea here; Part 3 tests them one by one.</p>
${table(['Code', 'Name', 'In CardVault it means'], [
  ['`200`', 'OK', 'It worked, and the answer holds the data, such as alice’s cards.'],
  ['`202`', 'Accepted', 'The request was taken, but the work finishes later in the background, such as adding a card to the wallet.'],
  ['`401`', 'Unauthorized', 'The caller is not signed in: no pass, or a pass that is wrong or too old.'],
  ['`404`', 'Not Found', 'There is no such thing, or it belongs to another customer.'],
  ['`409`', 'Conflict', 'The request clashes with how things are now, such as opening a second dispute on the same purchase.'],
  ['`422`', 'Unprocessable Content', 'The request breaks a rule or has bad input, such as a prepaid card that cannot join the wallet.'],
])}
<p>Codes starting with 2 mean it worked, 4 means the request was refused, and 5 means the service itself failed. An error answer also carries a short ${w('error code', 'error code')} in its body, such as <code>CARD_INELIGIBLE</code>, which says exactly why.</p>

${testerEye('<p>When a screen looks wrong, open the browser’s developer tools (right-click the page and choose <b>Inspect</b>, then the <b>Network</b> tab), find the <code>/api/</code> call there and read its answer. If the answer is wrong, the bug is in the service; if the answer is right, the bug is in the screen.</p>')}

${checkYourself([
  {
    q: 'The Transactions screen shows an empty list for alice. The `/api/wallet/transactions` answer in the Network tab holds five purchases. Where is the bug?',
    options: ['Transactions service', 'The screen', 'Login', 'The database'],
    answer: 1,
    why: '<p>The service sent the right data, so the service, its database and the sign-in all worked. The screen failed to draw what it was given.</p>',
  },
  {
    q: 'The Cards screen is empty. In the Network tab, `GET /api/cards?limit=100` answered `401`. What do you check first?',
    options: ['How the Cards screen draws its list', 'The sign-in: an expired or missing session', 'The card network', 'The database'],
    answer: 1,
    why: '<p><code>401</code> means the bank did not know who was asking, so the request never reached the card data. The screen, the database and the card network come later; the sign-in comes first.</p>',
  },
])}

${doIt({
  task: '<p>In the toy, add <code>"wallet/disputes"</code> to the list and predict its line before you run it.</p>',
  hint: '<p>Find the rule that checks the second word.</p>',
  answer: '<p><code>/api/wallet/disputes -&gt; Transactions at /v1/wallet/disputes</code>. Disputes belong to the Transactions service, so the rule that checks the second word catches it before the general wallet rule.</p>',
})}

${interview({
  say: `<p>“In my practice project the browser only talks to the web app’s backend-for-frontend, under <code>/api</code>. The BFF reads the sign-in cookie, adds the bearer token from it and forwards each call to the owning service under <code>/v1</code>, passing the answer back unchanged. So when a screen is wrong, I check the API answer in the Network tab first: wrong data means a service bug, right data means a UI bug.”</p>`,
  qa: [
    ['Why keep the token out of the browser?', '<p>So scripts in the page, including an injected one, cannot read it. The browser keeps it in an HttpOnly cookie that only the server side can read, and the BFF adds it to each call.</p>'],
    ['How does this help your API tests?', '<p>An API test makes the same call the screen makes, straight to the service, with its own token. It checks the business rules without a browser, and the UI tests only need to check the drawing.</p>'],
  ],
})}
`,
};
