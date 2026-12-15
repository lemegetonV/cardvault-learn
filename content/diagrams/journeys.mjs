// Diagrams for Part 2, How it works (customer journeys). Each returns an SVG string.
import { arrow, box, text, svg } from '../../src/components.mjs';
import { at } from '../../src/blocks.mjs';

/** Adding a card to the wallet, built up one step at a time. */
export function addCardWalk() {
  const W = 880, H = 324;
  let b = '';
  b += at(1, box(20, 32, 160, 64, 'Web app', { kind: 'bank', sub: 'browser + BFF' })
    + arrow([[180, 52], [336, 52]])
    + text(258, 42, 'add card + terms', 't-sm')
    + box(340, 32, 190, 64, 'Wallet', { kind: 'bank', sub: 'enrollment-service' }));
  b += at(2, arrow([[336, 80], [184, 80]], 'ln-mock', 'ah-mock')
    + text(260, 98, '8 rules checked', 't-sm t-muted')
    + text(260, 114, '202 PENDING', 't-mono'));
  b += at(3, arrow([[530, 52], [676, 52]])
    + text(603, 42, 'enrol (signed)', 't-sm')
    + box(680, 32, 180, 64, 'Wallet company', { kind: 'mock', sub: 'outside operator' }));
  b += at(4, arrow([[676, 80], [534, 80]], 'ln-mock', 'ah-mock')
    + text(605, 98, 'callback: ENROLLED', 't-mono')
    + text(605, 114, 'signed + token', 't-sm t-muted'));
  b += at(5, arrow([[370, 96], [370, 174], [100, 174], [100, 232]], 'ln-accent', 'ah-accent')
    + text(235, 164, 'polls every 2 s -> ENROLLED', 't-sm')
    + box(20, 236, 160, 64, 'Wallet screen', { kind: 'bank', sub: 'badge: ENROLLED' }));
  b += at(6, arrow([[460, 96], [460, 232]], 'ln-event', 'ah-event')
    + text(472, 168, 'event: ENROLLED', 't-sm t-event', 'start')
    + box(340, 236, 190, 64, 'Message bus', { kind: 'event', sub: 'enrollment.changed' })
    + arrow([[530, 268], [676, 268]], 'ln-event', 'ah-event')
    + text(603, 258, 'saves token', 't-sm t-event')
    + box(680, 236, 180, 64, 'Cards', { kind: 'bank', sub: 'card-service' }));
  return svg(
    W,
    H,
    'Six steps to add a card to the wallet. First, the web app sends the chosen card and accepted terms to the Wallet service. Second, Wallet checks its eight eligibility rules and replies 202 PENDING straight away. Third, Wallet sends a signed enrolment request to the outside wallet company. Fourth, the wallet company calls back with a signed ENROLLED status and wallet token. Fifth, the web app polls every two seconds and updates the badge on the Wallet screen to ENROLLED. Sixth, Wallet publishes an enrollment.changed event on the message bus, and the Cards service saves the token so the card can pay.',
    b,
  );
}

/** Logging in from the sign-in form to the first screen of cards, one step at a time. */
export function loginWalk() {
  const W = 880, H = 328;
  let b = '';
  b += at(1, box(20, 32, 160, 64, 'Browser', { kind: 'plain', sub: 'sign-in form' })
    + arrow([[180, 52], [336, 52]])
    + text(258, 42, 'username + password', 't-sm')
    + box(340, 32, 190, 64, 'Web app (BFF)', { kind: 'bank', sub: 'Next.js server' }));
  b += at(2, arrow([[530, 52], [676, 52]])
    + text(603, 42, 'POST /v1/auth/login', 't-mono')
    + box(680, 32, 180, 64, 'Login', { kind: 'bank', sub: 'auth-service' }));
  b += at(3, arrow([[676, 80], [534, 80]], 'ln-mock', 'ah-mock')
    + text(605, 98, 'access (900 s)', 't-mono')
    + text(605, 114, 'refresh (604800 s)', 't-sm t-muted'));
  b += at(4, arrow([[336, 80], [184, 80]], 'ln-mock', 'ah-mock')
    + text(260, 98, 'HttpOnly cookies', 't-sm t-muted')
    + text(260, 114, 'cv_access · cv_refresh', 't-mono'));
  b += at(5, arrow([[100, 96], [100, 168], [435, 168], [435, 232]], 'ln-accent', 'ah-accent')
    + text(268, 158, 'cookie sent automatically', 't-sm')
    + box(340, 236, 190, 64, 'BFF proxy', { kind: 'bank', sub: 'adds Bearer header' })
    + arrow([[530, 256], [676, 256]])
    + text(603, 246, 'GET /v1/cards', 't-mono')
    + box(680, 236, 180, 64, 'Cards', { kind: 'bank', sub: 'card-service' }));
  b += at(6, arrow([[770, 96], [770, 232]], 'ln-mock', 'ah-mock')
    + text(758, 168, 'cached public key', 't-sm t-muted', 'end')
    + arrow([[676, 282], [534, 282]], 'ln-mock', 'ah-mock')
    + text(605, 300, '200 alice’s cards', 't-mono')
    + arrow([[336, 268], [184, 268]], 'ln-mock', 'ah-mock')
    + text(260, 258, 'cards as JSON', 't-sm t-muted')
    + box(20, 236, 160, 64, 'Cards screen', { kind: 'plain', sub: 'only alice’s cards' }));
  return svg(
    W,
    H,
    'Six steps for logging in. First, the browser sends username and password to the web app BFF. Second, the BFF posts them to the Login service. Third, Login returns a 900-second access token and a 604800-second refresh token. Fourth, the BFF stores them in HttpOnly cookies. Fifth, when the browser opens Cards, the cookie travels automatically and the BFF proxy sends GET /v1/cards with a Bearer header to Cards. Sixth, Cards checks the signature locally with Login’s cached public key and returns only alice’s cards.',
    b,
  );
}

/** A wallet purchase from shop approval to settlement and the customer's list. */
export function purchaseWalk() {
  const W = 880, H = 324;
  let b = '';
  b += at(1, box(20, 32, 160, 64, 'Card network', { kind: 'mock', sub: 'shop checkout' })
    + arrow([[180, 52], [336, 52]])
    + text(258, 42, 'approve $25.00?', 't-sm')
    + box(340, 32, 190, 64, 'Cards', { kind: 'bank', sub: 'card-service' }));
  b += at(2, arrow([[336, 80], [184, 80]], 'ln-mock', 'ah-mock')
    + text(260, 98, 'hold $25.00', 't-sm t-muted')
    + text(260, 114, 'APPROVED', 't-mono'));
  b += at(3, arrow([[530, 52], [676, 52]], 'ln-event', 'ah-event')
    + text(603, 42, 'auth.decided', 't-mono t-event')
    + box(680, 32, 180, 64, 'Message bus', { kind: 'event', sub: 'Kafka topics' }));
  b += at(4, arrow([[745, 96], [745, 232]], 'ln-event', 'ah-event')
    + text(735, 164, 'saves AUTHORIZED', 't-sm t-event', 'end')
    + box(680, 236, 180, 64, 'Transactions', { kind: 'bank', sub: 'wallet-txn-service' }));
  b += at(5, arrow([[100, 96], [100, 168], [435, 168], [435, 100]])
    + text(268, 158, 'later: settle $25.00', 't-sm')
    + arrow([[530, 80], [676, 80]], 'ln-event', 'ah-event')
    + text(603, 98, 'txn.cleared', 't-mono t-event'));
  b += at(6, arrow([[795, 96], [795, 232]], 'ln-event', 'ah-event')
    + text(805, 164, 'SETTLED', 't-sm t-event', 'start')
    + arrow([[676, 268], [534, 268]], 'ln-mock', 'ah-mock')
    + text(605, 258, 'alice sees SETTLED', 't-sm t-muted')
    + box(340, 236, 190, 64, 'Transactions screen', { kind: 'plain', sub: 'built from events' }));
  return svg(
    W,
    H,
    'Six steps for a wallet purchase. First, the card network asks Cards to approve $25.00. Second, Cards checks the card, wallet token and available balance, places a $25.00 hold and replies APPROVED. Third, Cards publishes an auth.decided event on Kafka. Fourth, Transactions reads it and saves AUTHORIZED. Fifth, later the card network settles $25.00 with Cards, which turns the hold into a charge and publishes txn.cleared. Sixth, Transactions updates the row to SETTLED for alice’s Transactions screen.',
    b,
  );
}

/** One event travelling from producer through a Kafka topic to a consumer and its inbox or DLQ. */
export function eventWalk() {
  const W = 880, H = 324;
  let b = '';
  b += at(1, box(20, 32, 160, 64, 'Cards', { kind: 'bank', sub: 'producer' })
    + arrow([[180, 64], [336, 64]], 'ln-event', 'ah-event')
    + text(258, 52, 'envelope', 't-sm t-event')
    + text(258, 82, 'key: card_id', 't-mono'));
  b += at(2, box(340, 32, 200, 64, 'card.lifecycle', { kind: 'event', sub: 'topic · 3 partitions' })
    + text(440, 114, 'same key -> same partition', 't-sm t-muted'));
  b += at(3, arrow([[540, 64], [676, 64]], 'ln-event', 'ah-event')
    + text(608, 52, 'at-least-once', 't-sm t-event')
    + box(680, 32, 180, 64, 'Wallet', { kind: 'bank', sub: 'consumer' }));
  b += at(4, arrow([[800, 96], [800, 232]])
    + text(790, 200, 'new ID -> save', 't-sm', 'end')
    + text(790, 216, 'repeat -> skip', 't-sm t-muted', 'end')
    + box(680, 236, 180, 64, 'Wallet DB', { kind: 'plain', sub: 'seen IDs + card copy' }));
  b += at(5, arrow([[720, 96], [720, 158], [440, 158], [440, 232]], 'ln-stop', 'ah-stop')
    + text(580, 148, 'bad schema (3 retries)', 't-sm t-stop')
    + box(340, 236, 200, 64, 'enrollment.dlq', { kind: 'stop', sub: 'dead-letter queue' }));
  return svg(
    W,
    H,
    'Five steps for one event. First, Cards sends a CARD_LOST event envelope keyed by card_id. Second, Kafka puts it into one of three partitions on card.lifecycle so events for the same card stay in order. Third, Wallet consumes the event with at-least-once delivery. Fourth, Wallet checks event_id in its database: a new ID updates its local card copy, a repeat is skipped. Fifth, an unreadable event is sent to enrollment.dlq after three retries.',
    b,
  );
}

/** Five services with five databases on one Postgres server, plus the four copies built from events. */
export function dataCopies() {
  const W = 880, H = 352;
  const services = [
    ['Login', 'auth'],
    ['Cards', 'card'],
    ['Wallet', 'enrollment'],
    ['Transactions', 'wallet_txn'],
    ['Profile', 'profile'],
  ];
  const copies = [
    ['Cards -> Wallet', 'card.lifecycle', 'card facts for rules'],
    ['Profile -> Wallet', 'contact.updated', 'verified email & phone'],
    ['Cards -> Transactions', 'auth.decided · txn.cleared', 'customer purchase list'],
    ['Wallet -> Cards', 'enrollment.changed', 'active wallet tokens'],
  ];
  let b = '';
  b += `<rect class="zone" x="10" y="100" width="860" height="106" rx="14"/>`;
  services.forEach(([svc, db], i) => {
    const x = 18 + i * 172;
    b += box(x, 18, 156, 50, svc, { kind: 'bank', cls: 't-md' });
    b += box(x, 118, 156, 58, db, { kind: 'plain', cls: 't-md', sub: 'database' });
    b += arrow([[x + 78, 68], [x + 78, 114]], 'ln', 'ah', { start: true });
  });
  b += text(440, 196, 'one Postgres server · no service reads another service’s database', 't-sm t-accent');
  b += text(440, 236, 'Copies built from Kafka events', 't-sm t-event');
  copies.forEach(([route, topic, purpose], j) => {
    const x = 18 + j * 214;
    b += `<rect class="box-event" x="${x}" y="250" width="202" height="84" rx="10"/>`;
    b += text(x + 101, 274, route, 't-md');
    b += text(x + 101, 295, topic, 't-mono t-event');
    b += text(x + 101, 318, purpose, 't-sm t-muted');
  });
  return svg(
    W,
    H,
    'Five services above five separate databases on one Postgres server: Login owns auth, Cards owns card, Wallet owns enrollment, Transactions owns wallet_txn and Profile owns profile. No service reads another service’s database. Below, four copies are built from Kafka events: card.lifecycle from Cards to Wallet, contact.updated from Profile to Wallet, auth.decided and txn.cleared from Cards to Transactions, and enrollment.changed from Wallet to Cards.',
    b,
  );
}
