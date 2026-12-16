import { interview, table, keyIdea, checkYourself } from '../../src/components.mjs';
import { walk, doIt } from '../../src/blocks.mjs';
import { systemWalk } from '../diagrams/app.mjs';

export default {
  minutes: 8,
  lede: '“Walk me through the architecture of the application you tested” is one of the most common SDET interview questions. This page turns the pages so far into one answer you can say in about two minutes and draw on a whiteboard.',
  body: `
<h2>The shape of a good answer</h2>
<p>Interviewers are not checking that you can recite every detail. They want to see that you understand how the parts fit together and what that means for testing. A good answer goes from the outside in, then ends with your part:</p>
<ol>
<li><strong>The business</strong>: what the app does and for whom. One or two sentences.</li>
<li><strong>The front end</strong>: what the customer uses.</li>
<li><strong>The services</strong>: the main backend parts and what each owns.</li>
<li><strong>How they talk</strong>: direct calls and events.</li>
<li><strong>Data and outside systems</strong>: databases and partners.</li>
<li><strong>How it runs</strong>: containers and CI.</li>
<li><strong>Your part</strong>: how you tested it.</li>
</ol>

<h2>The two-minute answer</h2>
<p>Read it out loud a few times, then say it in your own words. Each paragraph matches one step above.</p>
<blockquote class="script">
<p>1. “It is a bank’s card and wallet application. Customers manage their cards, add them to a checkout wallet for online payments, and see and dispute their wallet transactions.</p>
<p>2. The front end is a Next.js web app. It has a thin backend-for-frontend layer that holds the session in secure cookies and forwards calls to the services.</p>
<p>3. Behind it are five Python microservices for the bank: authentication, cards, which also approves purchases, profile, wallet enrolment, and transactions. A sixth service runs the support assistant, a chat agent that uses those services on the customer’s behalf.</p>
<p>4. The front end calls them over REST. Between themselves, services publish events on Kafka. For example, an approved purchase becomes an event that the transactions service uses to build the customer’s history.</p>
<p>5. Each service owns its own Postgres database. Two external partners integrate over HTTP: the card network calls the bank with a service key, and the wallet operator exchanges signed requests and confirms changes asynchronously with callbacks.</p>
<p>6. Everything runs in Docker, and GitHub Actions starts the whole stack for every change.</p>
<p>7. In my practice project I built the API tests in Python with pytest and requests, and the UI tests in TypeScript with Playwright, both running in CI.”</p>
</blockquote>
<p>Some names in this answer are only taught later. You should still know what each one is before you say it:</p>
${table(['Name', 'What it is', 'Where you meet it'], [
  ['Next.js', 'A popular framework for building web apps; the screens and the BFF are built with it', 'The system at a glance'],
  ['REST', 'A common style for direct calls: each thing has an address, and the kind of request says what to do with it', 'The system at a glance; A request and its answer'],
  ['Kafka', 'The message bus that carries events between services', 'Events: how services tell each other'],
  ['Postgres', 'The database server where each service keeps its data', 'Where the data lives'],
  ['Docker', 'A tool that runs each program in its own sealed box, a container, the same on every computer', 'CardVault on your laptop'],
  ['CI, GitHub Actions', 'CI (continuous integration) is a server that runs the tests on every change. GitHub Actions is the CI service CardVault uses', 'Running in CI'],
  ['pytest, requests', 'Python tools: pytest runs the tests, requests sends the API calls', 'Your first test'],
  ['Playwright', 'A tool that drives a real browser for UI tests, written here in TypeScript', 'What Playwright is'],
])}

<h2>What to draw</h2>
${walk({
  id: 'draw-walk',
  svg: systemWalk(),
  steps: [
    { title: 'Start with the customer', note: 'Draw the browser and the web app on the left, and say “the customer uses a web app with a thin server part”.' },
    { title: 'Add the services', note: 'Draw a column of services and name each one’s job in a few words while you draw it.' },
    { title: 'Add what they share', note: 'Draw the database and the message bus underneath, and say “each service owns its data and shares changes as events”.' },
    { title: 'Add the partners', note: 'Draw the card network and the wallet company on the right, and say they are simulated in test.' },
  ],
  caption: 'Draw in this order, talking as you go. If you are short of time, the browser, web app, a column of services and the two partners are enough.',
})}
<p>Keep the labels short: a word or two per box. The sentences belong in what you say.</p>

${keyIdea('<p>Always finish by connecting the architecture to testing. “Because purchases reach the history through events, our tests wait for them” shows far more understanding than another box on the diagram.</p>')}

<h2>Follow-up questions to expect</h2>
${table(['They ask', 'The idea to get across'], [
  ['What happens if a service goes down?', 'Others keep working. Events wait on the bus and are processed when it comes back.'],
  ['How do services trust each other?', 'Customer calls carry a signed token that each service checks. Calls between machines use keys or signatures.'],
  ['Why events instead of direct calls?', 'Services stay independent and a slow one does not block the others. The cost: results arrive a moment later.'],
  ['How did you test the outside partners?', 'With simulators that act like them and can be told to be slow, fail, or answer twice.'],
  ['Where were most of your tests?', 'API level for business rules, a smaller set of UI tests for key journeys.'],
  ['Where did the tests run?', 'Locally in Docker while writing them, on a fresh copy in CI for every change, and against a shared stage server. Addresses came from settings, so the same suite ran everywhere.'],
  ['Where does each service keep its data?', 'Its own database in one Postgres server, and it shares changes through five Kafka topics.'],
])}
${checkYourself([
  {
    q: 'The interviewer asks: “What happens if the transactions service goes down?” Which answer shows the most understanding?',
    options: ['“The app stops working.”', '“Purchases are still approved; the approval events wait on Kafka, and the history catches up when the service is back, so our tests wait for the purchase to appear.”', '“We restart it.”', '“That never happened.”'],
    answer: 1,
    why: '<p>It names the mechanism (events wait on the bus), the effect (history catches up later) and the testing consequence (wait, do not check once). The others are either wrong or say nothing about the design.</p>',
  },
  {
    q: 'Where should your answer end?',
    options: ['With the database', 'With the Docker set-up', 'With how you tested it, and why the design shaped your tests', 'With the list of ports'],
    answer: 2,
    why: '<p>An SDET interview is about testing. Ending with your tests, and with one way the architecture shaped them, turns a description into evidence that you understood it.</p>',
  },
])}

${doIt({
  task: '<p>Record yourself giving the two-minute answer on your phone, drawing on paper as you talk. Play it back once.</p>',
  hint: '<p>Use the seven steps as a checklist while you listen.</p>',
  answer: '<p>Listen for three things: you said what the business does in the first two sentences; you named how the services talk (direct calls and events); and you ended with your tests. If one is missing, record it again.</p>',
})}

<h2>Being honest about the project</h2>
<p>If you are asked where the app comes from, say plainly that CardVault is a realistic demo banking application that you built a test framework for, to practise on something close to production. The depth of your answers is what convinces an interviewer, and you will have that depth.</p>

${interview({
  say: `<p>“In my practice project, CardVault is a bank’s card and wallet app: a Next.js web app with a backend-for-frontend, five Python banking services and a support assistant, each with its own Postgres database, sharing changes as Kafka events, with a card network and a wallet company as simulated partners. I tested business rules at the API level with pytest and key journeys with Playwright, all in CI.”</p>`,
  qa: [
    ['Which part of the system was hardest to test, and why?', '<p>The asynchronous parts, such as adding a card to the wallet, because the final result arrives later through a callback and an event. We handled it with polling helpers that wait for the expected status with a timeout, instead of fixed sleeps.</p>'],
    ['If you had to pick one service to test most, which would it be?', '<p>Cards, because it approves purchases and moves money: holds, settlements and available balances. Mistakes there cost real money. Then the wallet service, because its eligibility rules are the core business logic.</p>'],
    ['How would you scale this system?', '<p>Each service can run several copies behind a load balancer, a small server that shares incoming requests between the copies, because they are separate. Kafka lets several consumers share the work. As a tester, I would then add performance tests and check behaviour while copies start and stop.</p>'],
  ],
})}
`,
};
