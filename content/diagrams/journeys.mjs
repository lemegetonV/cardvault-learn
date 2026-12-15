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
