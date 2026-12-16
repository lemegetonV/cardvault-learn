import { code, figure, interview, checkYourself, keyIdea, mixUp, shot, table, testerEye } from '../../src/components.mjs';
import { walk, runPy, predict, doIt, w } from '../../src/blocks.mjs';
import { eventWalk } from '../diagrams/journeys.mjs';
import { topicMap } from '../diagrams/app.mjs';

export default {
  minutes: 9,
  lede: 'In the wallet and purchase flows you saw gold arrows on the message bus. This page opens up how CardVault’s services share news through Kafka, what one event envelope looks like, and why every consumer must ignore duplicates.',
  body: `
<h2>Why services announce events</h2>
<p>When alice reports card <code>4417</code> lost, Wallet must suspend that card in the checkout wallet. Cards could call Wallet directly, but then Cards would need to know every service that cares and would struggle whenever one was down.</p>
<p>Instead, Cards publishes an ${w('event')} on a Kafka ${w('topic')} and moves on. Any interested service listens and reacts in its own time. Locally and on ${w('stage')}, CardVault runs Redpanda, a broker that speaks the Kafka protocol so standard Kafka tools work with it.</p>

<h2>One event from producer to consumer</h2>
<p>Press <b>Start</b> to trace a <code>CARD_LOST</code> event from Cards to Wallet, including what happens on a repeat or a bad message.</p>
${walk({
  id: 'event-walk',
  svg: eventWalk(),
  steps: [
    {
      title: 'Producer wraps the event',
      note: 'Cards (`card-service`) wraps the `CARD_LOST` facts in CardVault’s standard JSON envelope with a fresh `event_id` and tags the message with key `card_id`.',
    },
    {
      title: 'Kafka picks a partition by key',
      note: 'Each CardVault topic has three partitions. Kafka hashes the key (`card_id` on card topics, `customer_id` on `contact.updated`) so every event for the same card lands in the same partition and stays in order.',
    },
    {
      title: 'Consumer reads at-least-once',
      note: 'Wallet (`enrollment-service`) reads from `card.lifecycle`. Kafka promises at-least-once delivery: after a restart or timeout, the same event can arrive again.',
    },
    {
      title: 'Consumer checks its inbox of seen IDs',
      note: 'Wallet records each handled `event_id` in its database. If the ID is new, it updates its local card copy and suspends the wallet card. If it was already seen, it skips the repeat.',
    },
    {
      title: 'Unreadable events go to the DLQ',
      note: 'Before acting, the consumer checks the event has the agreed shape: the right fields, each of the right kind (its **schema**). If an event fails that check or has an unknown envelope version, the consumer retries three times and then moves it to the dead-letter queue (`enrollment.dlq` or `wallet.txn.dlq`) so healthy events are not blocked.',
    },
  ],
  caption: 'Green is CardVault Bank, gold is Kafka, plain is the consumer’s database, and red is the dead-letter queue.',
})}

<h2>The five topics and the envelope</h2>
${figure({ svg: topicMap(), caption: 'CardVault’s five main topics (3 partitions each), plus two dead-letter queues: enrollment.dlq and wallet.txn.dlq.' })}
<p>All four card, purchase and wallet topics use <code>card_id</code> as their key; <code>contact.updated</code> uses <code>customer_id</code>. Every event shares the same six-field outer envelope, with topic details inside <code>payload</code>:</p>
${shot({ src: 'kafka-message.png', alt: 'Redpanda Console showing one card.lifecycle message: key is the card ID, partition 0, offset 0, and the JSON value with payload, version, event_id, event_type, occurred_at and correlation_id.', caption: 'A real card.lifecycle event in Redpanda Console on a local stack.' })}
${code({ lang: 'json', title: 'An event on card.lifecycle', src: `
{
  "event_id": "3adab5c0-74cd-4f0e-9a9c-aaf7cf10e1ef",
  "event_type": "card.lifecycle",
  "version": 1,
  "occurred_at": "2026-11-28T09:17:52.286929Z",
  "correlation_id": "a425f1b3-1fa6-4dab-a234-cf113dc913ba",
  "payload": {
    "card_id": "ca4d0000-a11c-4000-8000-000000000001",
    "customer_id": "a11ce000-0000-4000-8000-000000000001",
    "event": "CARD_ACTIVATED",
    "status": "ACTIVE",
    "product": "CREDIT",
    "last4": "4417",
    "expiry": "2029-06",
    "last_used_at": "2026-11-26T09:17:52Z"
  }
}` })}
${table(['Envelope field', 'What it is for'], [
  ['`event_id`', 'A unique ID for this event, a UUID: a long random string such as `3f2a…` that is never repeated. Consumers check it to ignore duplicates.'],
  ['`event_type`', 'The topic name, such as `card.lifecycle` or `txn.cleared`.'],
  ['`version`', 'Schema version of the envelope (currently `1`).'],
  ['`occurred_at`', 'When the event happened, in UTC.'],
  ['`correlation_id`', 'Shared across every call and event caused by one customer action, so you can trace it in logs.'],
  ['`payload`', 'The event’s facts. On `card.lifecycle`, `event` is `CARD_ACTIVATED`, `CARD_LOST`, `CARD_REISSUED`, `CARD_CLOSED` or `CARD_USED`, with only `last4` (never the full card number).'],
])}
${mixUp('<p>“Kafka guarantees every event is delivered once and in global order.” Neither is true. Delivery is <strong>at-least-once</strong> (so consumers must be ' + w('idempotent') + '), and order holds only inside one ' + w('partition') + ' (same key), never across different cards.</p>')}

<h2>Try it small: why duplicates must be ignored</h2>
<p>Suppose Kafka delivers the same <code>$10.00</code> refund event (<code>evt-102</code>) twice after a consumer restart. Press <b>Run</b> to see how checking <code>event_id</code> keeps the refund total accurate.</p>
${runPy({
  file: 'event_inbox.py',
  output: `apply evt-101 (SETTLE 2500) -> refunded=0
apply evt-102 (REFUND 1000) -> refunded=1000
skip  evt-102 (REFUND 1000) - already handled
apply evt-103 (REFUND 500) -> refunded=1500
Final: cleared=2500 cents, refunded=1500 cents`,
  task: '<p>Press <b>Edit the code</b> and change <code>CHECK_DUPLICATES = True</code> to <code>CHECK_DUPLICATES = False</code>. Run it again: <code>evt-102</code> is applied twice and <code>Final: cleared=2500 cents, refunded=2500 cents</code>. Ignoring duplicates prevented a $10.00 over-refund.</p>',
})}
${predict('With `CHECK_DUPLICATES = True`, change the third row’s `"event_id"` from `"evt-102"` to `"evt-104"` (same `REFUND` and `1000`). What does `Final` print?', '<p><code>Final: cleared=2500 cents, refunded=2500 cents</code>. A new <code>event_id</code> means a genuinely separate refund of $10.00, not a redelivery of <code>evt-102</code>, so the consumer applies it.</p>')}

${keyIdea('<p>Services share facts through five keyed Kafka topics using one six-field envelope. Because delivery is at-least-once and asynchronous, consumers ignore duplicate <code>event_id</code>s, send broken messages to a ' + w('dlq') + ', and tests wait with a timeout.</p>')}
${testerEye('<p>Never assert on an event-driven change immediately: poll until it arrives or times out. Verify the topic, key and schema, and replay an event to confirm nothing is applied twice. You will write these tests in <a href="/learn/py-kafka-events/">Testing Kafka and event flows</a>.</p>')}

${checkYourself([
  {
    q: 'Why does CardVault key `card.lifecycle` events by `card_id`?',
    options: [
      'So all events for every customer stay in one global order',
      'So all events about the same card go to the same partition and are handled in order',
      'So Kafka deletes duplicate events automatically',
      'So the full card number does not need to be stored',
    ],
    answer: 1,
    why: '<p>Kafka routes identical keys to the same partition, preserving order per card (for example <code>CARD_LOST</code> before <code>CARD_REISSUED</code>). Order across different cards is not guaranteed, and consumers still deduplicate by <code>event_id</code>.</p>',
  },
  {
    q: 'A consumer receives a message on `card.lifecycle` whose `payload` is missing required fields. What happens?',
    options: [
      'The consumer crashes and stops the whole service',
      'The consumer silently deletes it on the first try',
      'After three retries, the consumer moves it to `enrollment.dlq` so other events keep moving',
      'Cards sends a `422` error back to the browser',
    ],
    answer: 2,
    why: '<p>Malformed events are retried three times and then sent to the dead-letter queue (<code>enrollment.dlq</code> or <code>wallet.txn.dlq</code>). That stops one bad message from blocking the partition forever.</p>',
  },
  {
    q: 'Which field in the envelope lets you follow one customer action across logs and events in different services?',
    options: ['`event_id`', '`version`', '`correlation_id`', '`occurred_at`'],
    answer: 2,
    why: '<p><code>correlation_id</code> stays the same across every request and event triggered by one customer action. <code>event_id</code> is unique per event (used for deduplication), <code>version</code> is the schema version, and <code>occurred_at</code> is the UTC timestamp.</p>',
  },
])}

${doIt({
  task: '<p>In <code>event_inbox.py</code>, keep <code>CHECK_DUPLICATES = True</code> and append a copy of <code>evt-101</code> (<code>{"event_id": "evt-101", "event_type": "txn.cleared", "kind": "SETTLE", "amount": 2500}</code>) to the end of <code>EVENTS</code>. Predict the new line and <code>Final</code>, then press <b>Run</b>.</p>',
  hint: '<p><code>seen</code> already contains <code>"evt-101"</code> from the first event, so the loop hits <code>continue</code>.</p>',
  answer: `<pre><code>skip  evt-101 (SETTLE 2500) - already handled
Final: cleared=2500 cents, refunded=1500 cents</code></pre><p>Because <code>evt-101</code> is already in <code>seen</code>, it is skipped and the final totals do not change.</p>`,
})}

${interview({
  say: `<p>“In my practice project, CardVault’s services share state changes through five Kafka topics with three partitions each: card.lifecycle, auth.decided, txn.cleared, contact.updated and enrollment.changed, plus two dead-letter queues. Every message uses one envelope with event_id, event_type, version, occurred_at, correlation_id and payload. Card topics are keyed by card_id for per-card order. Delivery is at-least-once, so consumers deduplicate by event_id, and tests poll rather than checking immediately.”</p>`,
  qa: [
    ['What does at-least-once delivery mean for your tests?', '<p>The same event can arrive twice after a restart or retry, so consumers must be idempotent. I test it by replaying an event and asserting that balances, counts and rows do not duplicate.</p>'],
    ['Why send malformed events to a dead-letter queue instead of retrying forever?', '<p>A message with a bad schema will never pass validation. Retrying forever would block every healthy event behind it in that partition; moving it to the DLQ keeps the queue moving and preserves the evidence.</p>'],
    ['How do you keep events for one card in order?', '<p>Use <code>card_id</code> as the Kafka message key. Every event with the same key lands in the same partition, and a partition is consumed in order.</p>'],
  ],
})}
`,
};
