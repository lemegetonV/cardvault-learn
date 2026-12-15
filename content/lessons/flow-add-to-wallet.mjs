import { interview, checkYourself, table, keyIdea, shot, testerEye, mixUp, watchIt } from '../../src/components.mjs';
import { walk, runPy, predict, doIt, w } from '../../src/blocks.mjs';
import { addCardWalk } from '../diagrams/journeys.mjs';

export default {
  minutes: 9,
  lede: 'Adding a card to the checkout wallet is CardVault’s core journey. The bank checks eight rules first, then asks an outside company and waits for its answer later. This page walks through every step and lets you test the rules in Python.',
  body: `
<h2>Why this journey is different</h2>
<p>Logging in finishes in one round trip: you send a password and get a token straight back. Adding a card cannot work that way, because an outside wallet company has to register the card and issue a wallet token.</p>
<p>That outside call can be slow or briefly unavailable. Instead of making the screen hang, CardVault answers straight away with <code>PENDING</code> and finishes when the wallet company sends a ${w('callback')}. A journey that finishes later is ${w('asynchronous')}.</p>

<h2>Six steps from the button to ENROLLED</h2>
<p>Press <b>Start</b> to follow a card from the Wallet screen to ready for checkout. Watch how the web app uses ${w('polling')} and how Wallet announces an ${w('event')} for the Cards service.</p>
${walk({
  id: 'add-card-walk',
  svg: addCardWalk(),
  steps: [
    {
      title: 'Customer picks a card',
      note: 'The customer clicks **Add to wallet**, accepts the wallet company’s terms, and clicks **Add card**. The web app (BFF) sends `POST /v1/wallet/cards/{card_id}` with `terms_version` to the Wallet service (`enrollment-service`).',
    },
    {
      title: 'Wallet checks the rules and replies 202 PENDING',
      note: 'Wallet checks eight eligibility rules against its copy of the card facts (kept up to date by Cards) and verified contact details. A failed rule stops with `422 CARD_INELIGIBLE`. Passing rules save `PENDING` and return `202 Accepted` at once.',
    },
    {
      title: 'Wallet asks the wallet company',
      note: 'Wallet sends a signed `POST /v1/enrollments` request to the outside wallet company. The signature proves it came from the bank. The company replies `202` and arranges a wallet token.',
    },
    {
      title: 'The wallet company calls back',
      note: 'Around two seconds later, the wallet company sends a signed callback (`POST /v1/callbacks/operator`) with status `ENROLLED` and the wallet token. Wallet checks the signature and marks the card `ENROLLED`.',
    },
    {
      title: 'The screen shows ENROLLED',
      note: 'While a card is `PENDING`, the web app polls `GET /v1/wallet/cards/{card_id}` every two seconds (up to 60 seconds). As soon as `ENROLLED` comes back, the badge updates without reloading.',
    },
    {
      title: 'Events go out to the Cards service',
      note: 'Wallet publishes an `enrollment.changed` event on the message bus. The Cards service (`card-service`) listens and saves the wallet token as `ENROLLED`, so wallet purchases can now be approved.',
    },
  ],
  caption: 'Green is CardVault Bank, dashed slate is the outside wallet company, and gold is an event on the message bus.',
})}

${shot({ src: 'wallet-pending.png', alt: 'The Checkout wallet screen: card 4417 is ENROLLED, card 2045 is PENDING, cards 7380 and 5521 are NOT ADDED with reasons.', caption: 'Between steps 2 and 5: card 2045 shows PENDING until the wallet company’s callback arrives.' })}

<h2>The eight rules, in order</h2>
<p>Before asking the wallet company, Wallet checks these ${w('eligibility')} rules from top to bottom and stops at the first failure. That reason appears on the screen and in <code>details.reason</code> on a <code>422</code> error.</p>
${table(['Order', 'Rule', 'Reason if it fails'], [
  ['1', 'Card status is `ACTIVE` (not `LOST` or `CLOSED`)', '`CARD_NOT_ACTIVE`'],
  ['2', 'Card has not expired', '`CARD_EXPIRED`'],
  ['3', 'Type is `CREDIT` or `DEBIT` (not `PREPAID`)', '`PRODUCT_NOT_SUPPORTED`'],
  ['4', 'Used in the last 90 days (never used fails)', '`NOT_RECENTLY_USED`'],
  ['5', 'Customer has not opted out of the wallet', '`CUSTOMER_OPTED_OUT`'],
  ['6', 'Customer has not removed this card themselves', '`CARD_REMOVED_BY_CUSTOMER`'],
  ['7', 'Customer’s email is verified', '`EMAIL_NOT_VERIFIED`'],
  ['8', 'Customer’s phone is verified', '`PHONE_NOT_VERIFIED`'],
])}
<p>On <code>POST /v1/wallet/cards/{card_id}</code>, two checks run first: an opted-out customer gets <code>409 WALLET_OPTED_OUT</code>, and a card already in the wallet returns <code>200</code> with its current state. Adding a card by hand clears rule 6 if you removed it earlier.</p>
${mixUp('<p>“An enrolled card has status <code>ACTIVE</code>.” Not quite: <code>ACTIVE</code> is the card’s status in the Cards service. Its wallet status moves from <code>PENDING</code> to <code>ENROLLED</code>, and later to <code>SUSPENDED</code>, <code>REMOVED</code> or <code>FAILED</code>.</p>')}

<h2>Try it small: the wallet rules</h2>
<p>This plain-Python program checks the same rules on alice’s real ${w('demo data')} cards. Cards <code>4417</code> and <code>2045</code> are already in her wallet; <code>5521</code> is prepaid, and <code>7380</code> was last used 120 days ago. Press <b>Run</b> to check all four.</p>
${runPy({
  file: 'wallet_rules.py',
  output: `5521 PREPAID -> 422 CARD_INELIGIBLE, reason PRODUCT_NOT_SUPPORTED
7380 CREDIT -> 422 CARD_INELIGIBLE, reason NOT_RECENTLY_USED
2045 DEBIT -> 200 already in the wallet
4417 CREDIT -> 200 already in the wallet`,
  task: '<p>Press <b>Change the code</b> and change <code>7380</code>’s <code>"used_days_ago": 120</code> to <code>90</code>. Run it again: <code>7380 CREDIT -&gt; 202 PENDING</code>. Ninety days is inside the 90-day rule; <code>91</code> fails again with reason <code>NOT_RECENTLY_USED</code>.</p>',
})}
${predict('In the toy, change `5521`’s `"status"` from `"ACTIVE"` to `"CLOSED"` while leaving `"product": "PREPAID"`. Which reason prints?', '<p><code>5521 PREPAID -&gt; 422 CARD_INELIGIBLE, reason CARD_NOT_ACTIVE</code>. The rules run top to bottom and stop at the first failure. Active status is rule 1, ahead of card type at rule 3.</p>')}

<h2>See it on the live app</h2>
<p>These buttons run CardVault’s real add-card tests on the ${w('lab', 'live lab')}, using a fresh customer so alice’s data stays untouched.</p>
${watchIt({ intro: 'The API test sends <code>POST /v1/wallet/cards/{id}</code>, checks <code>202</code> and <code>PENDING</code>, then polls for <code>ENROLLED</code>. The browser test clicks through the Wallet screen and accepts the terms frame.', runs: [
  { api: 'tests/test_wallet.py::test_add_a_card_to_the_wallet', label: 'API: add a card and wait for ENROLLED' },
  { ui: 'tests/wallet-journey.spec.ts:6', label: 'Browser: add a card, then remove it', title: 'add a card to the wallet, then remove it' },
] })}

${keyIdea('<p>Adding a card is asynchronous: Wallet checks the rules itself, answers <code>202 PENDING</code> at once, asks the wallet company, and marks the card <code>ENROLLED</code> when the signed callback arrives. An <code>enrollment.changed</code> event then updates Cards.</p>')}
${testerEye('<p>Never check for <code>ENROLLED</code> right after <code>POST</code>, and never use a fixed sleep. Check <code>202 PENDING</code> first, then poll with a timeout. Test each rule on its own, plus the 90-day boundary.</p>')}

${checkYourself([
  {
    q: 'Why does `POST /v1/wallet/cards/{id}` return `202` and `PENDING` instead of `200` and `ENROLLED`?',
    options: [
      'Wallet has not checked the eligibility rules yet',
      'The bank accepted the request and is waiting for the outside wallet company to confirm by callback',
      '202 means the card failed a rule',
      'Cards is slow to answer during enrolment',
    ],
    answer: 1,
    why: '<p>Wallet checks all rules before replying; a failure gets <code>422</code> straight away. It uses its own card copy rather than calling Cards. It returns <code>202 PENDING</code> because the outside wallet company finishes later via callback.</p>',
  },
  {
    q: 'A prepaid card is reported `LOST`. Which reason comes back when a customer tries to add it?',
    options: ['`PRODUCT_NOT_SUPPORTED`', '`CARD_NOT_ACTIVE`', 'Both reasons in a list', '`NOT_RECENTLY_USED`'],
    answer: 1,
    why: '<p>Rules run in order and stop at the first failure, so only one reason comes back. Active status is rule 1 (<code>CARD_NOT_ACTIVE</code>), before card type at rule 3 (<code>PRODUCT_NOT_SUPPORTED</code>) and recent use at rule 4.</p>',
  },
  {
    q: 'How does the Cards service learn that a card is `ENROLLED` and ready for wallet purchases?',
    options: [
      'The web app sends a second request to Cards',
      'The wallet company sends a second callback to Cards',
      'Wallet publishes an `enrollment.changed` event on the message bus, and Cards listens',
      'Cards polls the Wallet database every two seconds',
    ],
    answer: 2,
    why: '<p>Services share changes through events rather than reading each other’s databases or making the browser or wallet company call twice. Wallet publishes <code>enrollment.changed</code>, and Cards listens and saves the token.</p>',
  },
])}

${doIt({
  task: '<p>In the toy above, remove <code>"2045"</code> from <code>IN_WALLET</code> (leaving <code>{"4417"}</code>) and pass <code>phone_verified=False</code> into <code>can_add_to_wallet(...)</code>. Predict what <code>2045</code> and <code>4417</code> print, then press <b>Run</b>.</p>',
  hint: '<p>Set <code>IN_WALLET = {"4417"}</code> and call <code>can_add_to_wallet(card, IN_WALLET, phone_verified=False)</code>. Notice that <code>in_wallet</code> is checked before <code>phone_verified</code>.</p>',
  answer: `<pre><code>5521 PREPAID -&gt; 422 CARD_INELIGIBLE, reason PRODUCT_NOT_SUPPORTED
7380 CREDIT -&gt; 422 CARD_INELIGIBLE, reason NOT_RECENTLY_USED
2045 DEBIT -&gt; 422 CARD_INELIGIBLE, reason PHONE_NOT_VERIFIED
4417 CREDIT -&gt; 200 already in the wallet</code></pre><p>Card <code>2045</code> is no longer in the wallet and passes rules 1 to 7, so it stops at rule 8 (<code>PHONE_NOT_VERIFIED</code>). Card <code>4417</code> is already in the wallet, which returns <code>200</code> first. Cards <code>5521</code> and <code>7380</code> still stop at earlier rules.</p>`,
})}

${interview({
  say: `<p>“In my practice project, adding a card to CardVault’s wallet is an asynchronous flow owned by the enrolment service. When a customer picks a card and accepts the terms, the web app posts to the enrolment service, which checks eight eligibility rules in order against its copy of the card and contact facts: active, not expired, credit or debit, used within 90 days, not opted out, not removed, and verified email and phone. If it passes, the service saves PENDING, returns 202 straight away, and sends a signed request to the outside wallet operator. When the operator confirms via a signed callback with a wallet token, the status becomes ENROLLED, the web app picks up the change by polling every two seconds, and an enrollment.changed event updates the card service so wallet purchases can be approved.”</p>`,
  qa: [
    ['Why return 202 instead of waiting for the wallet company?', '<p>The wallet company is outside the bank and can be slow or briefly down. Returning <code>202 PENDING</code> keeps the request fast and lets the bank finish and retry in the background.</p>'],
    ['How do you test an asynchronous flow like this?', '<p>Assert on the first response (<code>202</code> and <code>PENDING</code>), then poll the card’s wallet status until it reaches <code>ENROLLED</code> or a timeout expires, rather than sleeping for a fixed time.</p>'],
    ['How would you test the eligibility rules?', '<p>One case per rule failing only that rule, one card passing all eight, boundary cases around 90 days since last use, and a card failing two rules to verify rule order.</p>'],
  ],
})}
`,
};
