import { figure, interview, checkYourself, keyIdea, mixUp, realWorld, table, testerEye } from '../../src/components.mjs';
import { predict, doIt, w } from '../../src/blocks.mjs';
import { dataCopies } from '../diagrams/journeys.mjs';

export default {
  minutes: 8,
  lede: 'Every screen in CardVault is drawn from data stored in PostgreSQL. This page shows which service owns which database, how services keep local copies built from Kafka events, and when a tester should look inside a database.',
  body: `
<h2>One server, a database per service</h2>
<p>CardVault stores its data in <strong>PostgreSQL</strong> (Postgres), a relational database made of tables with rows and columns. One Postgres server runs, and inside it each of the five bank services owns its <strong>own database</strong> with its own login. A sixth database, <code>agent</code>, belongs to the support assistant in the chat window; this page sticks to the five bank services.</p>
<p>No service can read another service’s tables. This “database per service” rule lets one team change its tables without breaking anyone else. Whenever a service needs facts owned by another service, those facts travel through an ${w('api')} call or a Kafka ${w('event')}.</p>

${figure({ svg: dataCopies(), caption: 'Top: five services, each with an arrow only to its own Postgres database. Bottom: four local copies built from Kafka events.' })}

<h2>Who owns what</h2>
<p>Every record has one owner, the single source of truth:</p>
${table(['Service', 'Database', 'Records it owns'], [
  ['Login (`auth-service`)', '`auth`', 'Customers and usernames, password hashes (never plain passwords), failed login counts and lockouts, hashed refresh tokens'],
  ['Cards (`card-service`)', '`card`', 'Cards (encrypted full card number, `last4`, status, limit and `available`), purchase decisions and holds, local copy of wallet tokens'],
  ['Wallet (`enrollment-service`)', '`enrollment`', 'One wallet record per card (`status` and history), opt-out and per-card choices, local copies of card and contact facts'],
  ['Transactions (`wallet-txn-service`)', '`wallet_txn`', 'The customer’s wallet purchase history (built from events), disputes and receipt uploads'],
  ['Profile (`profile-service`)', '`profile`', 'Email and phone, whether each is verified, and verification code lockout state'],
])}
<p>Three rules hold across every database: money is integer cents with currency <code>USD</code>, timestamps are UTC, and full card numbers live encrypted only inside <code>card</code>. Every other service and API sees only <code>last4</code>.</p>

<h2>Copies built from events</h2>
<p>To check the eight ${w('eligibility')} rules, Wallet needs card facts owned by Cards and contact flags owned by Profile. Calling both services on every screen load would tie them together. Instead, services keep a ${w('projection')} updated from Kafka ${w('topic', 'topics')}:</p>
${table(['Local copy in…', 'Owner', 'Built from topic', 'Used for'], [
  ['Wallet (`enrollment`)', 'Cards (`card`)', '`card.lifecycle`', 'Eligibility rules: active, expiry, product type, last used'],
  ['Wallet (`enrollment`)', 'Profile (`profile`)', '`contact.updated`', 'Eligibility rules: verified email and phone'],
  ['Transactions (`wallet_txn`)', 'Cards (`card`)', '`auth.decided`, `txn.cleared`', 'Transactions screen, CSV export and disputes'],
  ['Cards (`card`)', 'Wallet (`enrollment`)', '`enrollment.changed`', 'Checking that a wallet token is `ENROLLED` during a purchase'],
])}
${predict('alice changes her email in Profile, so it becomes unverified, and 50 milliseconds later you check Wallet’s copy of her contact details. What might you see?', '<p>You might still see <code>email_verified = true</code> for a brief moment. Profile owns the truth and updates <code>profile</code> straight away, but Wallet’s copy only updates after the <code>contact.updated</code> event arrives and is processed.</p>')}
${mixUp('<p>“If a screen shows stale data, the database must be broken.” Not necessarily: the owner’s database may already be right while a downstream copy is still catching up from an event (or missed one). Always check the owner first, then the copy.</p>')}

<h2>How testers look inside</h2>
<p>Each of the six bank databases has a <strong>read-only</strong> login meant for tests, named after it: <code>auth_ro</code>, <code>card_ro</code>, <code>enrollment_ro</code>, <code>wallet_txn_ro</code>, <code>profile_ro</code> and <code>agent_ro</code>. It can run <code>SELECT</code> queries, the SQL command that reads rows, on any table in that database but cannot change or delete a row.</p>
<p>Most checks belong at the API, because that is what customers and other services see. Save database checks for facts no API response exposes: that a password is stored as a hash, that a card number is stored encrypted, or that a replayed event did not create a second row. You will write those checks in <a href="/learn/py-database-checks/">Database checks in API tests</a>.</p>

${keyIdea('<p>One owner per record, five separate databases, and four local copies built from events. Because copies catch up asynchronously, comparing the owner with the copy is one of the sharpest tests you can write.</p>')}
${testerEye('<p>Check the owning service’s API first to know the truth, then wait and verify the downstream copy matches. Use the read-only database logins only for checks that no response can prove.</p>')}
${realWorld('<p>In a real bank, each service runs on its own database server with separate backups, encryption keys and network rules. CardVault shares one Postgres server so it fits on a laptop, while keeping the rule that matters: separate databases and logins.</p>')}

${checkYourself([
  {
    q: 'Card `4417` is reported `LOST` in Cards, but Wallet still shows it as `ENROLLED` a minute later. Which database holds the source of truth for the card’s `LOST` status?',
    options: [
      '`enrollment` (Wallet)',
      '`card` (Cards)',
      '`wallet_txn` (Transactions)',
      'Both `card` and `enrollment` equally',
    ],
    answer: 1,
    why: '<p>Cards owns card status in the <code>card</code> database. Wallet only keeps a local copy fed by <code>card.lifecycle</code>, and Transactions keeps a purchase history fed by purchase events.</p>',
  },
  {
    q: 'Why does Cards keep its own copy of wallet token statuses from `enrollment.changed` instead of calling Wallet on every purchase?',
    options: [
      'Wallet has no HTTP API',
      'Cards needs to approve purchases in milliseconds without depending on Wallet being reachable',
      'Postgres forces both services to share one table',
      'Only Cards can talk to Kafka',
    ],
    answer: 1,
    why: '<p>A shop checkout cannot wait on a chain of cross-service calls. Keeping a local copy of active wallet tokens lets Cards check <code>TOKEN_MISMATCH</code> and <code>TOKEN_INACTIVE</code> locally and fast. Wallet has its own API and database.</p>',
  },
  {
    q: 'When should an API test query Postgres directly with a `*_ro` login?',
    options: [
      'After every single API request, to replace response assertions',
      'To insert fresh demo customers before a test',
      'Only for facts no API response shows, such as password hashing or proving no duplicate row was written',
      'To fix a stale local copy during a test',
    ],
    answer: 2,
    why: '<p>The <code>*_ro</code> roles are read-only, so they cannot insert or fix data. Most behaviour should be checked through the API; direct SQL checks are reserved for hidden storage guarantees.</p>',
  },
])}

${doIt({
  task: '<p>Using the two tables on this page, trace what happens when alice reports card <code>4417</code> lost: name the owning database that changes first, the Kafka topic that carries the news, and the downstream database copy that must catch up.</p>',
  hint: '<p>Start with who owns cards, then find that service in the “Owner” column of the copies table.</p>',
  answer: '<p>First, Cards updates card <code>4417</code> to <code>LOST</code> in the <code>card</code> database. Next, Cards publishes a <code>CARD_LOST</code> event on <code>card.lifecycle</code>. Wallet consumes it, updates its local card copy in <code>enrollment</code>, and suspends the wallet card (which in turn sends <code>enrollment.changed</code> back to update Cards’s wallet token copy).</p>',
})}

${interview({
  say: `<p>“In my practice project, CardVault follows database-per-service on Postgres: six services own six separate databases (auth, card, enrollment, wallet_txn, profile and agent), and no service reads another’s tables. When a service needs another’s facts, it keeps a local copy built from Kafka events, such as Wallet’s copies of card and contact data, or Cards’s copy of wallet tokens. Money is integer cents, times are UTC, and tests use read-only logins only for storage checks.”</p>`,
  qa: [
    ['Why give each service its own database instead of one shared database?', '<p>Each service can change its schema, the layout of its tables and columns, independently without breaking other teams, and boundaries stay clear: sharing happens only through APIs and events. The trade-off is that local copies can briefly lag behind the owner.</p>'],
    ['A card is LOST in Cards, yet still ENROLLED in Wallet. How do you investigate?', '<p>Check the source of truth in Cards first, then trace the event chain: did <code>card.lifecycle</code> receive <code>CARD_LOST</code>, did Wallet update its card copy in <code>enrollment</code>, and did the wallet company callback confirm suspension?</p>'],
    ['Why use read-only database logins in tests?', '<p>So a test can inspect storage details (like password hashes or duplicate rows) without any risk of accidentally mutating or corrupting test data.</p>'],
  ],
})}
`,
};
