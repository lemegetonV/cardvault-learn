import { interview, checkYourself, table, keyIdea, shot, testerEye, mixUp, tryIt, watchIt } from '../../src/components.mjs';
import { walk, runPy, predict, doIt, w } from '../../src/blocks.mjs';
import { purchaseWalk } from '../diagrams/journeys.mjs';

export default {
  minutes: 9,
  lede: 'A purchase is where the money moves. Every card payment has two stages: an instant approval that holds the money, and a later clearing step that settles, reverses or refunds it. This page walks through both and lets you run CardVault’s status rules in Python.',
  body: `
<h2>Approve now, clear later</h2>
<p>When alice taps a wallet card at a shop, the money does not leave her account straight away. First comes ${w('authorisation')}: the bank says <code>APPROVED</code> or <code>DECLINED</code> in milliseconds and puts a ${w('hold')} on the amount.</p>
<p>The answers on this page use status codes such as <code>200</code> and <code>422</code>; <a href="/learn/behind-the-screens/#status-codes">Status codes you will see</a> explains them.</p>
<p>Later, the card network sends a clearing record. Usually that is ${w('settlement')}, which turns the hold into a real charge (sometimes for a slightly different amount, like a tip or fuel). It can also be a reversal before settling, or a refund afterwards.</p>

<h2>Six steps from checkout to your list</h2>
<p>Press <b>Start</b> to follow a $25.00 wallet purchase from the shop to alice’s Transactions screen. Notice how Cards decides the money while Transactions builds the customer’s history from ${w('event', 'events')}.</p>
${walk({
  id: 'purchase-walk',
  svg: purchaseWalk(),
  steps: [
    {
      title: 'Card network asks Cards to approve',
      note: 'alice pays $25.00 (`2500` cents) with a wallet card. The card network calls `POST /internal/v1/authorizations` on `card-service` with a unique `trace_id` (an ID that follows this one purchase through every service), the `card_id`, the wallet `token_ref` (the wallet’s stand-in for the card number) and the amount.',
    },
    {
      title: 'Cards checks the rules and holds $25.00',
      note: 'Cards checks in order, and declines at the first problem: the card is lost (`CARD_LOST`), closed (`CARD_CLOSED`) or expired (`CARD_EXPIRED`); the wallet token does not belong to this card (`TOKEN_MISMATCH`) or is not active in the wallet (`TOKEN_INACTIVE`); or there is not enough money available (`INSUFFICIENT_FUNDS`). If all pass, it creates a hold, lowers `available` by `2500`, and replies `200` with `decision: "APPROVED"`.',
    },
    {
      title: 'Cards announces the decision',
      note: 'Whether approved or declined, Cards publishes an `auth.decided` event on Kafka with the `trace_id`, merchant name, amount and outcome.',
    },
    {
      title: 'Transactions saves AUTHORIZED',
      note: 'The Transactions service (`wallet-txn-service`) reads `auth.decided` for wallet purchases and writes a row with status `AUTHORIZED` (or `DECLINED` with its `decline_code`).',
    },
    {
      title: 'Later, the network settles the purchase',
      note: 'The card network calls `POST /internal/v1/clearing` with `type: "SETTLE"` (or `"REVERSE"` or `"REFUND"`). Cards turns the hold into a final charge, adjusts `available` if the amount changed, and publishes `txn.cleared`.',
    },
    {
      title: 'Transactions updates the row to SETTLED',
      note: 'Transactions reads `txn.cleared`, updates the amounts on that `trace_id`, recalculates the status to `SETTLED`, and shows it on alice’s Transactions screen.',
    },
  ],
  caption: 'Dashed slate is the outside card network, green is CardVault Bank, and gold is an event on Kafka.',
})}

<h2>The seven purchase statuses</h2>
<p>Transactions calculates a purchase’s status from its amounts and decision, never from which event arrived first. Money is always integer cents in the ${w('api')} (so $25.00 is <code>2500</code>) to avoid rounding drift.</p>
${table(['What happened', 'Effect on available money', 'Status'], [
  ['Bank said no (`CARD_LOST`, `INSUFFICIENT_FUNDS`, etc.)', 'Nothing held', '`DECLINED`'],
  ['Approved, not settled yet', 'Authorised amount is held', '`AUTHORIZED`'],
  ['Shop cancelled part of the hold before settling', 'Reversed part returns to `available`', '`PARTIALLY_REVERSED`'],
  ['Shop cancelled the whole hold before settling', 'Full hold returns to `available`', '`REVERSED`'],
  ['Network settled the purchase', 'Hold becomes the final charge', '`SETTLED`'],
  ['Shop refunded part of the settled charge', 'Refunded amount returns to `available`', '`PARTIALLY_REFUNDED`'],
  ['Shop refunded the whole settled charge', 'Full charge returns to `available`', '`REFUNDED`'],
])}
${mixUp('<p>“A declined purchase returns HTTP <code>400</code> or <code>402</code>.” Not on the card network call: <code>POST /internal/v1/authorizations</code> returns HTTP <code>200</code> with <code>decision: "DECLINED"</code> and a <code>decline_code</code> such as <code>INSUFFICIENT_FUNDS</code> or <code>CARD_LOST</code>.</p>')}

<h2>Try it small: folding purchase events</h2>
<p>A ${w('topic')} is one named channel on the message bus; Events: how services tell each other shows them in detail. Because <code>auth.decided</code> and <code>txn.cleared</code> travel on two different topics, a clearing event can arrive before its approval event. This Python code copies CardVault’s exact <code>derive_status</code> rules from <code>wallet-txn-service</code>. Press <b>Run</b> to see all six examples.</p>
${runPy({
  file: 'purchase_status.py',
  output: `Coffee (hold only)       -> AUTHORIZED
Fuel (settled higher)    -> SETTLED
Books (partial refund)   -> PARTIALLY_REFUNDED
Cinema (cancelled)       -> REVERSED
Over limit (declined)    -> DECLINED
Cleared before auth      -> SETTLED`,
  task: '<p>Press <b>Edit the code</b> and add a second <code>("REFUND", 1500)</code> to the <code>Books (partial refund)</code> list so the two refunds total <code>2500</code>. Run it again: <code>Books (partial refund) -&gt; REFUNDED</code>.</p>',
})}
${predict('In the toy, change `Cinema (cancelled)` from `("REVERSE", 2500)` to `("REVERSE", 1000)`. What status prints?', '<p><code>PARTIALLY_REVERSED</code>. The purchase is not settled, <code>reversed_</code> is <code>1000</code> (greater than zero), and <code>1000</code> is less than the <code>2500</code> authorised amount.</p>')}

<h2>See it on the live app</h2>
${shot({ src: 'transactions.png', alt: 'The Wallet transactions screen with card, status and date filters and a list of purchases.', caption: 'Step 6 of the walk: every row in alice’s Transactions screen was built from events.' })}
<p>Only the card network simulator can create new purchases, so this panel reads alice’s ${w('demo data')} results on ${w('stage')}: her card’s balance and her purchases in each status.</p>
${tryIt({ title: 'Try it: follow the money', requests: [
  { label: 'Sign alice in', method: 'POST', service: 'auth', path: '/v1/auth/login', body: { username: 'alice', password: 'CardVault-Demo-1' } },
  { label: 'Card 4417: limit and available', note: 'Both in cents. `limit` minus `available` is everything currently held or charged on the card.', method: 'GET', service: 'cards', path: '/v1/cards/ca4d0000-a11c-4000-8000-000000000001', headers: { Authorization: 'Bearer {{token}}' } },
  { label: 'Purchases approved but not settled yet', note: 'Status `AUTHORIZED`: `amount` is held, `cleared_amount` is `0`, and `settled_at` is `null`.', method: 'GET', service: 'transactions', path: '/v1/wallet/transactions?status=AUTHORIZED&limit=3', headers: { Authorization: 'Bearer {{token}}' } },
  { label: 'Settled purchases', note: 'Status `SETTLED`: `cleared_amount` holds the final charge and `settled_at` has a UTC time.', method: 'GET', service: 'transactions', path: '/v1/wallet/transactions?status=SETTLED&limit=3', headers: { Authorization: 'Bearer {{token}}' } },
  { label: 'Declined purchases', note: 'Status `DECLINED` with a `decline_code` such as `INSUFFICIENT_FUNDS`. Nothing was held.', method: 'GET', service: 'transactions', path: '/v1/wallet/transactions?status=DECLINED&limit=3', headers: { Authorization: 'Bearer {{token}}' } },
  { label: 'One purchase in detail', note: 'Reads one transaction by `txn_id`. Its `trace_id` is the card network reference linking Cards to this record. Another customer’s ID returns `404 TRANSACTION_NOT_FOUND`.', method: 'GET', service: 'transactions', path: '/v1/wallet/transactions/7a000000-0000-4000-8000-000000000007', headers: { Authorization: 'Bearer {{token}}' } },
] })}
${watchIt({ intro: 'These tests create real purchases for a fresh test customer on the live lab: approving and holding money, settling it, and finding the new purchase on the Transactions screen.', runs: [
  { api: 'tests/test_purchases.py::test_a_purchase_is_approved_and_the_money_is_held', label: 'API: approve and hold' },
  { api: 'tests/test_purchases.py::test_settling_a_purchase_charges_it', label: 'API: settle it' },
  { ui: 'tests/transactions.spec.ts:23', label: 'Browser: the purchase is in the list', title: 'the purchase is in the list' },
] })}

${keyIdea('<p>Cards makes the instant yes-or-no decision and tracks holds and available balance. Transactions listens to <code>auth.decided</code> and <code>txn.cleared</code> events and derives the status from the amounts.</p>')}
${testerEye('<p>Check exact cent maths: an approval lowers <code>available</code> by the exact amount, a decline changes nothing, and exact-available approves while one cent over declines with <code>INSUFFICIENT_FUNDS</code>. Always poll Transactions because the list catches up via events.</p>')}

${checkYourself([
  {
    q: 'A card has `10000` cents ($100.00) available. What happens to `available` after a `10001`-cent purchase?',
    options: [
      '`available` drops to `-1`',
      'It is declined with `INSUFFICIENT_FUNDS`, and `available` stays `10000`',
      'It is approved for `10000` cents',
      'The API returns `422` and suspends the card',
    ],
    answer: 1,
    why: '<p>Authorisation checks <code>amount &gt; available</code>, declines with <code>INSUFFICIENT_FUNDS</code>, and creates no hold, so <code>available</code> stays <code>10000</code>. CardVault never approves a partial amount or suspends a card for low funds.</p>',
  },
  {
    q: 'Why does Transactions derive a purchase’s status from its amounts instead of simply trusting the last event that arrived?',
    options: [
      'Amounts use less database space',
      'Cards does not send a status field on clearing events',
      'Approval and clearing travel on two different topics, so clearing can arrive before approval and the final status must still be right',
      'Kafka always delivers events in reverse order',
    ],
    answer: 2,
    why: '<p><code>auth.decided</code> and <code>txn.cleared</code> are separate topics, so <code>txn.cleared</code> can arrive first. Deriving status from the amounts ensures the final status is the same regardless of arrival order.</p>',
  },
  {
    q: 'A customer’s card is reported `LOST`, and a shop tries a purchase larger than the card’s available balance. Which `decline_code` comes back?',
    options: ['`INSUFFICIENT_FUNDS`', '`CARD_LOST`', '`TOKEN_INACTIVE`', 'Both `CARD_LOST` and `INSUFFICIENT_FUNDS`'],
    answer: 1,
    why: '<p>Cards checks rules in a fixed order and returns one code: <code>CARD_LOST</code> is first, ahead of closed, expired, token checks and <code>INSUFFICIENT_FUNDS</code>.</p>',
  },
])}

${doIt({
  task: '<p>In <code>purchase_status.py</code>, add <code>("Reversed then settled", [("APPROVED", 30), ("REVERSE", 10), ("SETTLE", 20)])</code> to <code>PURCHASES</code>. Predict what status prints, then press <b>Run</b>.</p>',
  hint: '<p>Look at line 6 of the toy, inside <code>derive_status</code>: the reversal branch only runs when <code>not settled</code>.</p>',
  answer: `<pre><code>Reversed then settled    -&gt; SETTLED</code></pre><p>Once <code>SETTLE</code> arrives, <code>settled</code> becomes <code>True</code>, so the reversal branch is skipped. With <code>refunded == 0</code>, the purchase ends in <code>SETTLED</code> (this matches alice’s real 30-cent Penny Arcade Kiosk demo transaction).</p>`,
})}

${interview({
  say: `<p>“In my practice project, a CardVault wallet purchase has two stages. First, the card network asks the card service to authorise it. Cards checks card status, expiry, wallet token and available balance in integer cents, places a hold, and publishes auth.decided. Later, the network sends a clearing record to settle, reverse or refund, publishing txn.cleared. The transactions service consumes both topics and derives the status from the amounts.”</p>`,
  qa: [
    ['Why store money as integer cents instead of decimals?', '<p>Floating-point decimals like 0.1 cannot be represented exactly in binary, so totals drift by pennies. Integer cents keep every hold, settlement and refund exact.</p>'],
    ['What happens if a credit card settles for more than the original hold, such as with a tip?', '<p>Cards releases the original hold and charges the settled amount, updating <code>available</code> for the difference. Only <code>CREDIT</code> cards may settle above the hold; <code>DEBIT</code> and <code>PREPAID</code> return <code>422 OVER_SETTLE_NOT_ALLOWED</code>.</p>'],
    ['What boundary tests would you write for purchases?', '<p>Exact available amount (approved, available becomes zero), one cent over (declined with <code>INSUFFICIENT_FUNDS</code>, available unchanged), a lost card (<code>CARD_LOST</code>), and waiting for the record to appear in Transactions.</p>'],
  ],
})}
`,
};
