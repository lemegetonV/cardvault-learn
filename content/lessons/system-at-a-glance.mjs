import { figure, interview, keyIdea, table, testerEye, checkYourself, mixUp } from '../../src/components.mjs';
import { walk, predict, doIt, w } from '../../src/blocks.mjs';
import { systemWalk, twoWays } from '../diagrams/app.mjs';

export default {
  minutes: 9,
  lede: 'In almost every interview someone says: “Draw the system you tested.” This page builds that drawing one box at a time, so you can draw it yourself and say what each box does in one sentence.',
  body: `
<h2>Why the picture matters</h2>
<p>When a screen shows something wrong, the first question is “which part of the system is wrong?”. A tester who knows the parts can answer it in a minute; one who does not starts guessing. The picture is also how you show an interviewer that you understood the product, not only the tests.</p>

<h2>See it, one box at a time</h2>
<p>Press <b>Start</b> and follow a customer’s click from left to right.</p>
${walk({
  id: 'system-walk',
  svg: systemWalk(),
  steps: [
    { title: 'The browser and the web app', note: 'The customer uses a **browser**, which loads the **web app**: the screens from the tour. It is built with **Next.js**, a popular framework for web apps. The web app also has a small server part, the **BFF** (backend for frontend). The browser only ever talks to the BFF, which keeps the customer’s sign-in safe and passes each request on.' },
    { title: 'Six services', note: 'Behind the web app are six **services**: small, separate programs, each with one job and its own way in. Login, Cards, Profile, Wallet and Transactions are the bank. The sixth is the **support assistant** behind the chat window.' },
    { title: 'A database and a message bus', note: 'Every service keeps its own data in the **database** server, and no service reads another’s data. Services announce changes, such as “this card was reported lost”, on the **message bus**.' },
    { title: 'Two outside companies', note: 'Cards answers the **card network**, which asks the bank to approve each purchase. Wallet asks the **wallet company** to add, pause or remove cards, and the wallet company calls back to confirm.' },
  ],
  caption: 'Everything inside the dotted line is CardVault Bank. Green is the bank, gold is the message bus, slate is outside.',
})}

<h2>Each service in one sentence</h2>
${table(['Service', 'Its one job', 'Screen'], [
  ['Login (`auth-service`)', 'Checks passwords, locks accounts after repeated failures, and hands out the pass that proves who the customer is.', 'Sign in'],
  ['Cards (`card-service`)', 'The cards themselves: status, limit and amount available. It also approves or declines each purchase.', 'Cards'],
  ['Profile (`profile-service`)', 'Email and phone number, and verifying them with one-time codes.', 'Profile'],
  ['Wallet (`enrollment-service`)', 'Which cards are in the wallet: it checks the rules and talks to the wallet company.', 'Wallet'],
  ['Transactions (`wallet-txn-service`)', 'The customer’s list of wallet purchases, the CSV export and disputes.', 'Transactions'],
  ['Support assistant (`agent-service`)', 'The chat window and the Help centre articles. It uses the other services on the customer’s behalf.', 'Help, chat'],
])}
<p>Splitting an app into small services like this is called a ${w('microservice architecture', 'microservice architecture')}. The names in brackets are the programs’ names. Logs shorten them to the first word, such as <code>auth</code> or <code>card</code>.</p>
${keyIdea('<p>One service, one job, its own data. When something is wrong on a screen, the table tells you which service to suspect first.</p>')}
${mixUp('<p>“The web app decides whether a card may join the wallet.” It does not. The web app only draws screens and passes requests on. The rules live in the services, which is why most rule-checking tests talk to the services directly, without a browser.</p>')}

<h2>Two ways services talk</h2>
${figure({ svg: twoWays(), caption: 'Top: a direct call. Bottom: an event on the message bus.' })}
<p>A <strong>direct call</strong> is a question with an answer: the web app asks Cards for alice’s cards and waits. Screens use direct calls, because they need their data now. CardVault’s direct calls follow a common style called <strong>REST</strong>: each thing has an address, such as <code>/v1/cards</code>, and the kind of request says what to do with it, such as get it or change it.</p>
<p>An ${w('event')} is an announcement. When Cards approves a purchase, it does not call Transactions and wait. It announces “this purchase was approved” on the message bus, and Transactions adds it to the customer’s list a moment later. Events keep services independent: Cards can approve purchases even while Transactions is restarting. The cost is that the result appears a moment later.</p>
${predict('Transactions is down for one minute. A customer pays with a wallet card during that minute. What happens to the purchase?', '<p>It is still approved, because Cards does not wait for Transactions. The announcement stays on the message bus, and when Transactions comes back it picks it up, so the purchase appears in the list late but is not lost.</p>')}
${testerEye('<p>Because events arrive a moment later, a test that checks the transactions list once, straight after a purchase, can fail when nothing is wrong. Good tests wait for the purchase to appear, with a time limit.</p>')}

<h2>How it all runs</h2>
<p>Each box runs in its own Docker container, and one command starts them all together: the web app, the six services, the two simulators of the outside companies, one Postgres database server with a separate database per service, and Kafka, the message bus. The same set starts on stage and, later in the course, on your laptop.</p>

${checkYourself([
  {
    q: 'A card shows the wrong amount available on the Cards screen. Which service do you suspect first?',
    options: ['Login', 'Cards', 'Transactions', 'The web app'],
    answer: 1,
    why: '<p>Cards owns the cards, their limits and the amount available. The web app only draws what Cards sends, Transactions keeps the purchase list, and Login only deals with signing in.</p>',
  },
  {
    q: 'Why does Cards announce an approved purchase as an event instead of calling Transactions?',
    options: ['Events are faster to read', 'So Cards keeps working even when Transactions is slow or down', 'Transactions has no way in', 'The card network asks for it'],
    answer: 1,
    why: '<p>An announcement does not wait for anyone, so approving a purchase never depends on Transactions being up. The price is that the purchase list updates a moment later.</p>',
  },
])}

${doIt({
  task: '<p>Close this page and draw the system on paper from memory: browser, web app, six services, database, message bus, two outside companies. Then press <b>Start again</b> above and compare.</p>',
  hint: '<p>Draw it left to right, the way a click travels: customer, web app, services, then what the services use, then who is outside.</p>',
  answer: '<p>Check three things: the browser only touches the web app; the two outside companies connect to Cards and Wallet, not to the web app; and the database and message bus sit under the services. If those three are right, the drawing is right.</p>',
})}

${interview({
  say: `<p>“In my practice project the system is a set of microservices. A Next.js web app with a backend-for-frontend sits in front. Behind it are five banking services, login, cards, profile, wallet and transactions, plus a support assistant, each with its own database. Screens use direct REST calls; services share changes as events on Kafka. A card network and a wallet company are outside partners, simulated in test.”</p>`,
  qa: [
    ['Why microservices instead of one application?', '<p>Each area can change and be released on its own, and a problem in one does not stop the others. The cost is more moving parts: network calls, data spread across databases, and results that appear a moment later. Those costs are exactly what testing has to cover.</p>'],
    ['Where would you test business rules: in the UI or the API?', '<p>Mostly at the API level. The rules live in the services, and API tests are faster and steadier than browser tests. UI tests then cover the main journeys and what only the screen shows.</p>'],
  ],
})}
`,
};
