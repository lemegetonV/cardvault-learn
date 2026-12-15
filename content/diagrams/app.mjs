// Diagrams for the "Know the app" track.
import { svg, box, arrow, text } from '../../src/components.mjs';
import { at } from '../../src/blocks.mjs';

/** Who is involved: the customer, the bank, and the two outside companies. */
export function business() {
  const W = 780, H = 250;
  let b = '';
  b += box(20, 97, 140, 56, 'Customer', { kind: 'plain' });
  b += box(300, 87, 190, 76, 'CardVault Bank', { kind: 'bank', sub: 'the app you test' });
  b += box(610, 20, 150, 56, 'Wallet company', { kind: 'mock' });
  b += box(610, 174, 150, 56, 'Card network', { kind: 'mock' });
  b += arrow([[160, 125], [296, 125]]);
  b += text(228, 115, 'uses the app');
  b += arrow([[490, 108], [540, 108], [540, 48], [606, 48]], 'ln', 'ah', { start: true });
  b += text(532, 40, 'add a card · confirm', 't-sm', 'end');
  b += arrow([[606, 202], [540, 202], [540, 142], [494, 142]]);
  b += text(532, 222, 'approve this purchase?', 't-sm', 'end');
  return svg(W, H, 'The customer uses CardVault Bank. The bank talks to the wallet company and the card network.', b);
}

/** The whole system: browser, web app, six services, database, message bus, partners. */
export function system() {
  const W = 900, H = 490;
  const sx = 400, sw = 240, sh = 48;
  const services = [
    ['Login', 'auth-service'],
    ['Cards', 'card-service'],
    ['Profile', 'profile-service'],
    ['Wallet', 'enrollment-service'],
    ['Transactions', 'wallet-txn-service'],
  ];
  const sy = (i) => 54 + i * 64;
  let b = '';
  // The part under test.
  b += `<rect class="zone" x="176" y="14" width="486" height="462" rx="16"/>`;
  b += text(196, 38, 'CardVault Bank: what you test', 't-sm t-accent', 'start');
  b += box(20, 182, 120, 60, 'Browser', { kind: 'plain', sub: 'the customer' });
  b += box(196, 170, 150, 84, 'Web app', { kind: 'bank', sub: 'screens + BFF' });
  b += arrow([[140, 212], [192, 212]]);
  services.forEach(([label, name], i) => {
    const y = sy(i), cy = y + sh / 2;
    b += box(sx, y, sw, sh, label, { kind: 'bank', sub: name, cls: 't-md' });
    b += arrow([[346, 212], [372, 212], [372, cy], [sx - 4, cy]]);
  });
  // Shared infrastructure under the services.
  const bottom = sy(4) + sh;
  b += `<path class="ln-faint" d="M${sx + 10} ${bottom + 18} H${sx + sw - 10}"/>`;
  b += text(sx + sw / 2, bottom + 13, 'shared by the services', 't-mono');
  b += box(sx, bottom + 30, 112, 52, 'Database', { kind: 'plain', cls: 't-md', sub: 'Postgres' });
  b += box(sx + 128, bottom + 30, 112, 52, 'Message bus', { kind: 'event', cls: 't-md', sub: 'Kafka' });
  // Outside companies.
  const cardsY = sy(1) + sh / 2, walletY = sy(3) + sh / 2;
  b += box(752, cardsY - 28, 140, 56, 'Card network', { kind: 'mock', cls: 't-md', sub: 'outside' });
  b += box(752, walletY - 28, 140, 56, 'Wallet company', { kind: 'mock', cls: 't-md', sub: 'outside' });
  b += arrow([[752, cardsY], [sx + sw + 4, cardsY]]);
  b += text(708, cardsY - 8, 'purchases', 't-sm t-halo');
  b += arrow([[748, walletY], [sx + sw + 4, walletY]], 'ln', 'ah', { start: true });
  b += text(708, walletY - 8, 'enrol cards', 't-sm t-halo');
  return svg(W, H, 'The browser talks to the web app, which calls six backend services. The services share a database server and a message bus. The card network and the wallet company are outside.', b);
}

/** Two ways services talk: a direct call, and an event on the message bus. */
export function twoWays() {
  const W = 760, H = 230;
  let b = '';
  b += text(20, 26, 'A direct call: ask and wait for the answer', 't-md', 'start');
  b += box(20, 44, 150, 52, 'Web app', { kind: 'bank', cls: 't-md' });
  b += box(330, 44, 150, 52, 'Cards', { kind: 'bank', cls: 't-md' });
  b += arrow([[170, 62], [326, 62]]);
  b += text(248, 54, 'GET my cards');
  b += arrow([[326, 82], [174, 82]], 'ln-mock', 'ah-mock');
  b += text(248, 100, 'here they are', 't-sm t-muted');
  b += text(20, 146, 'An event: announce it, whoever cares listens later', 't-md', 'start');
  b += box(20, 162, 150, 52, 'Cards', { kind: 'bank', cls: 't-md' });
  b += box(300, 162, 160, 52, 'Message bus', { kind: 'event', cls: 't-md' });
  b += box(590, 162, 150, 52, 'Transactions', { kind: 'bank', cls: 't-md' });
  b += arrow([[170, 188], [296, 188]], 'ln-event', 'ah-event');
  b += text(233, 180, 'purchase approved', 't-sm t-event');
  b += arrow([[460, 188], [586, 188]], 'ln-event', 'ah-event');
  b += text(523, 180, 'picks it up', 't-sm t-event');
  return svg(W, H, 'A direct call waits for an answer. An event is announced on the message bus and picked up by whoever listens.', b);
}

/** The test pyramid: many API tests, fewer UI tests, unit tests underneath. */
export function pyramid() {
  const W = 640, H = 300, cx = 230;
  const layer = (yTop, yBot, halfTop, halfBot, cls) =>
    `<polygon class="${cls}" points="${cx - halfTop},${yTop} ${cx + halfTop},${yTop} ${cx + halfBot},${yBot} ${cx - halfBot},${yBot}"/>`;
  let b = '';
  b += layer(20, 100, 0, 70, 'box');
  b += layer(106, 196, 73, 151, 'box-bank');
  b += layer(202, 280, 154, 222, 'box-plain');
  b += text(cx, 78, 'UI', 't-lg');
  b += text(cx, 158, 'API', 't-lg');
  b += text(cx, 248, 'Unit', 't-lg');
  b += text(400, 60, 'Fewer, slower: what the customer sees', 't-sm', 'start');
  b += text(400, 78, 'Playwright (TypeScript)', 't-mono', 'start');
  b += text(400, 146, 'Many, fast: the business rules', 't-sm', 'start');
  b += text(400, 164, 'pytest + requests (Python)', 't-mono', 'start');
  b += text(470, 236, 'Developers: single functions', 't-sm', 'start');
  return svg(W, H, 'The test pyramid: unit tests at the bottom, many API tests in the middle, fewer UI tests at the top.', b);
}

/** Who sends each topic and who listens to it. */
export function topicMap() {
  const W = 780, H = 360;
  const rows = [
    ['Cards', 'card.lifecycle', 'card lost, reissued, closed…', 'Wallet'],
    ['Cards', 'auth.decided', 'purchase approved or declined', 'Transactions'],
    ['Cards', 'txn.cleared', 'settled, reversed, refunded', 'Transactions'],
    ['Profile', 'contact.updated', 'email or phone changed', 'Wallet'],
    ['Wallet', 'enrollment.changed', 'wallet status changed', 'Cards'],
  ];
  let b = '';
  b += text(85, 24, 'sends', 't-sm t-muted');
  b += text(390, 24, 'topic', 't-sm t-muted');
  b += text(695, 24, 'listens', 't-sm t-muted');
  rows.forEach(([from, topic, what, to], i) => {
    const y = 40 + i * 64, cy = y + 26;
    b += box(20, y, 130, 52, from, { kind: 'bank', cls: 't-md' });
    b += box(270, y, 240, 52, topic, { kind: 'event', cls: 't-mono', sub: what });
    b += box(630, y, 130, 52, to, { kind: 'bank', cls: 't-md' });
    b += arrow([[150, cy], [266, cy]], 'ln-event', 'ah-event');
    b += arrow([[510, cy], [626, cy]], 'ln-event', 'ah-event');
  });
  return svg(W, H, 'Five topics. Cards sends card.lifecycle to Wallet, and auth.decided and txn.cleared to Transactions. Profile sends contact.updated to Wallet. Wallet sends enrollment.changed to Cards.', b);
}

/** One Postgres server, one database per service, each service reaches only its own. */
export function databases() {
  const W = 800, H = 250;
  const list = [['Login', 'auth'], ['Cards', 'card'], ['Wallet', 'enrollment'], ['Transactions', 'wallet_txn'], ['Profile', 'profile']];
  let b = '';
  b += `<rect class="zone" x="10" y="118" width="780" height="120" rx="16"/>`;
  b += text(772, 142, 'one Postgres server', 't-sm t-accent', 'end');
  list.forEach(([svc, db], i) => {
    const x = 22 + i * 154;
    b += box(x, 20, 140, 52, svc, { kind: 'bank', cls: 't-md' });
    b += box(x, 160, 140, 60, db, { kind: 'plain', cls: 't-md', sub: 'database' });
    b += arrow([[x + 70, 72], [x + 70, 156]], 'ln', 'ah', { start: true });
  });
  return svg(W, H, 'Five services above five databases on one Postgres server. Each service has an arrow only to its own database.', b);
}

/** The stage server: only Caddy faces the internet and passes each address to one part. */
export function stageMap() {
  const W = 820, H = 330;
  const rows = [
    ['cardvault.…', 'Web app', 'bank'],
    ['docs.… and *-docs.…', 'API pages (read only)', 'bank'],
    ['operator.…/help', 'Wallet company help', 'mock'],
    ['Live lab (this site)', 'Lab helper', 'plain'],
  ];
  let b = '';
  b += box(20, 135, 130, 60, 'Internet', { kind: 'plain', sub: 'your browser' });
  b += `<rect class="zone" x="200" y="14" width="600" height="302" rx="16"/>`;
  b += text(218, 38, 'the stage server', 't-sm t-accent', 'start');
  b += box(230, 120, 130, 90, 'Caddy', { kind: 'plain', sub: 'HTTPS, filters' });
  b += arrow([[150, 165], [226, 165]]);
  rows.forEach(([addr, label, kind], i) => {
    const y = 52 + i * 64, cy = y + 24;
    b += box(590, y, 190, 48, label, { kind, cls: 't-md' });
    b += arrow([[360, 165], [380, 165], [380, cy], [586, cy]]);
    b += text(396, cy - 7, addr, 't-mono', 'start');
  });
  b += text(485, 306, 'database, Kafka and test routes: not reachable', 't-sm t-muted');
  return svg(W, H, 'Your browser reaches only Caddy on the stage server. Caddy passes the app, docs, help and lab addresses to their parts. The database, Kafka and test routes cannot be reached.', b);
}

/** The live lab: how a Try it request or a Run button reaches stage, one step at a time. */
export function labWalk() {
  const W = 880, H = 220;
  let b = '';
  b += at(1, box(20, 40, 160, 64, 'Your browser', { kind: 'mock', sub: 'this page' })
    + arrow([[180, 60], [316, 60]])
    + text(248, 50, 'Send or Run', 't-sm')
    + box(320, 40, 170, 64, 'This site', { kind: 'mock', sub: 'adds the lab key' }));
  b += at(2, arrow([[490, 60], [626, 60]])
    + text(558, 50, 'signed in', 't-sm')
    + box(630, 40, 230, 64, 'Lab helper', { kind: 'bank', sub: 'on the stage server' }));
  b += at(3, arrow([[745, 104], [745, 140]])
    + box(630, 144, 230, 56, 'CardVault on stage', { kind: 'bank', sub: 'request or test run' }));
  b += at(4, arrow([[626, 172], [100, 172], [100, 108]], 'ln-mock', 'ah-mock')
    + text(360, 162, 'answer or test output, streamed back', 't-sm t-muted'));
  return svg(W, H, 'Four steps. Your browser sends a request or a Run to this site. This site signs in to a lab helper on the stage server. The helper sends the request to CardVault, or runs the test against it. The answer or the test output comes back to your page.', b);
}

/** The whole system, built up in five steps for walk(): browser, web app, services, shared parts, partners. */
export function systemWalk() {
  const W = 900, H = 556;
  const sx = 400, sw = 240, sh = 48;
  const services = [
    ['Login', 'auth-service'],
    ['Cards', 'card-service'],
    ['Profile', 'profile-service'],
    ['Wallet', 'enrollment-service'],
    ['Transactions', 'wallet-txn-service'],
    ['Support assistant', 'agent-service'],
  ];
  const sy = (i) => 54 + i * 64;
  let b = `<rect class="zone" x="176" y="14" width="486" height="528" rx="16"/>`
    + text(196, 38, 'CardVault Bank: what you test', 't-sm t-accent', 'start');
  b += at(1, box(20, 214, 120, 60, 'Browser', { kind: 'plain', sub: 'the customer' })
    + box(196, 202, 150, 84, 'Web app', { kind: 'bank', sub: 'screens + BFF' })
    + arrow([[140, 244], [192, 244]]));
  b += at(2, services.map(([label, name], i) => {
    const y = sy(i), cy = y + sh / 2;
    return box(sx, y, sw, sh, label, { kind: 'bank', sub: name, cls: 't-md' })
      + arrow([[346, 244], [372, 244], [372, cy], [sx - 4, cy]]);
  }).join(''));
  const bottom = sy(5) + sh;
  b += at(3, `<path class="ln-faint" d="M${sx + 10} ${bottom + 18} H${sx + sw - 10}"/>`
    + text(sx + sw / 2, bottom + 13, 'shared by the services', 't-mono')
    + box(sx, bottom + 30, 112, 52, 'Database', { kind: 'plain', cls: 't-md', sub: 'Postgres' })
    + box(sx + 128, bottom + 30, 112, 52, 'Message bus', { kind: 'event', cls: 't-md', sub: 'Kafka' }));
  const cardsY = sy(1) + sh / 2, walletY = sy(3) + sh / 2;
  b += at(4, box(752, cardsY - 28, 140, 56, 'Card network', { kind: 'mock', cls: 't-md', sub: 'outside' })
    + arrow([[752, cardsY], [sx + sw + 4, cardsY]])
    + text(708, cardsY - 8, 'purchases', 't-sm t-halo')
    + box(752, walletY - 28, 140, 56, 'Wallet company', { kind: 'mock', cls: 't-md', sub: 'outside' })
    + arrow([[748, walletY], [sx + sw + 4, walletY]], 'ln', 'ah', { start: true })
    + text(708, walletY - 8, 'enrol cards', 't-sm t-halo'));
  return svg(W, H, 'The browser talks to the web app, which calls six backend services. The services share a database server and a message bus. The card network and the wallet company are outside the bank.', b);
}

/** Behind one screen: the browser asks the web app, the web app asks one service. */
export function behindWalk() {
  const W = 880, H = 230;
  let b = '';
  b += at(1, box(20, 40, 170, 64, 'Cards screen', { kind: 'plain', sub: 'in the browser' })
    + arrow([[190, 60], [326, 60]])
    + text(258, 50, 'GET /api/cards', 't-mono'));
  b += at(2, box(330, 40, 190, 64, 'Web app (BFF)', { kind: 'bank', sub: 'adds the pass' })
    + arrow([[520, 60], [656, 60]])
    + text(588, 50, 'GET /v1/cards', 't-mono')
    + text(588, 84, 'Bearer token', 't-sm t-muted'));
  b += at(3, box(660, 40, 200, 64, 'Cards', { kind: 'bank', sub: 'card-service' })
    + arrow([[760, 104], [760, 160], [105, 160], [105, 108]], 'ln-mock', 'ah-mock')
    + text(430, 150, '200 + JSON: the cards, passed back unchanged', 't-sm t-muted'));
  b += at(4, box(20, 176, 170, 40, 'Screen draws 4 cards', { kind: 'plain', cls: 't-sm' }));
  return svg(W, H, 'Four steps. The Cards screen asks the web app for /api/cards. The web app adds the customer’s pass and asks the Cards service for /v1/cards. Cards answers 200 with JSON, which the web app passes back unchanged. The screen draws the cards.', b);
}
