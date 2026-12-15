import { shot, interview, table, testerEye, checkYourself } from '../../src/components.mjs';
import { predict, doIt, w } from '../../src/blocks.mjs';

export default {
  minutes: 8,
  lede: 'Before you test an app, use it. This page and the next walk through every screen as alice, the main demo customer. Here: signing in, the Cards screen and the checkout wallet.',
  body: `
<h2>Why use it first</h2>
<p>A test checks that the app does what it promises. You cannot write that check until you know what the screen promises: which buttons there are, what each one changes, and what the customer sees when something is not allowed. So open the app on ${w('stage')} in another tab and follow along: <a href="https://cardvault.140-245-206-220.sslip.io" target="_blank" rel="noopener">cardvault.140-245-206-220.sslip.io</a>.</p>

<h2>Signing in</h2>
${shot({ src: 'login.png', alt: 'The CardVault sign-in page with username and password fields.', caption: 'Sign in with <code>alice</code> and <code>CardVault-Demo-1</code>.' })}
<p>Everything starts here: a username, a password and a <b>Sign in</b> button. Wrong details show an error message. After five wrong passwords in a row the account is locked for 15 minutes, which stops someone from guessing a customer’s password.</p>
<p>Once you are in, a menu at the top leads to the four main screens, <b>Wallet</b>, <b>Transactions</b>, <b>Cards</b> and <b>Profile</b>, plus <b>Sign out</b>. A sign-in lasts a limited time, and the app warns you before it runs out.</p>

<h2>Cards</h2>
${shot({ src: 'cards.png', alt: 'The Cards screen listing alice’s cards with expiry, available amount, limit and last used date.', caption: 'Each card shows its type, the last four digits, its status and three actions.' })}
<p>Each card shows its type (credit, debit or prepaid), the last four digits of its number, its status, expiry date, limit, how much is still <b>available</b> to spend, and when it was last used. Three buttons change the card:</p>
${table(['Button', 'What happens'], [
  ['**Report lost**', 'The card becomes LOST. If it was in the wallet, its place there is paused, so nobody can pay with it.'],
  ['**Reissue**', 'The card gets a new number and expiry date and becomes ACTIVE again. It works on an active or a lost card.'],
  ['**Close card**', 'The card is closed for good. The browser asks you to confirm first.'],
])}

<h2>The checkout wallet</h2>
${shot({ src: 'wallet.png', alt: 'The Checkout wallet screen: two cards enrolled, two cards not added with a reason.', caption: 'Two of alice’s cards are in the wallet. The other two may not join, and each says why.' })}
<p>The wallet screen lists every card with its wallet status:</p>
<ul>
<li><b>ENROLLED</b>: the card is in the wallet and can pay at checkout.</li>
<li><b>NOT ADDED</b> with an <b>Add to wallet</b> button: the card may join.</li>
<li><b>NOT ADDED</b> with a reason, such as <b>Not eligible: Not recently used</b>: the card may not join, and the app says why.</li>
</ul>
<p>Adding a card opens a short window where the customer accepts the wallet company’s terms. The card then shows <b>PENDING</b> for a moment, until the wallet company confirms, and then <b>ENROLLED</b>. The customer can also remove a card, or <b>Opt out</b> of the wallet completely, which takes every card out.</p>
${predict('alice reports card 4417 lost on the Cards screen, then opens the wallet. What do you expect next to 4417?', '<p>It is no longer ENROLLED: its place in the wallet is paused, and the wallet shows <b>SUSPENDED</b>. That is what the Cards screen promised (“nobody can pay with it”). It is also a good test idea, because one action on one screen changes another screen. Do not try this on alice on stage: she is shared by everyone. Tests use a fresh customer for changes like this.</p>')}

${testerEye('<p>Write down every promise a screen makes, in plain words: “a lost card cannot pay”, “a prepaid card says why it cannot join”. Each promise is a test. The links between screens, such as Cards changing Wallet, are where bugs like to hide.</p>')}

${checkYourself([
  {
    q: 'A customer types the wrong password five times in a row, then the right one. What happens?',
    options: ['They are signed in', 'They see the same wrong-password error', 'The account is locked for 15 minutes, so even the right password is refused', 'The password is reset'],
    answer: 2,
    why: '<p>Five wrong passwords in a row lock the account for 15 minutes, and during that time the right password is refused too. That is the point of a lock: it must not let a guesser in on attempt six.</p>',
  },
  {
    q: 'One of alice’s cards shows NOT ADDED with no button, only a reason. What does that tell you?',
    options: ['The wallet is broken', 'The card fails one of the bank’s wallet rules', 'alice has opted out', 'The card is PENDING'],
    answer: 1,
    why: '<p>A card that may not join shows the reason it fails, such as being prepaid or not used recently. An opted-out customer sees an opt-in prompt instead, and PENDING is its own status.</p>',
  },
])}

${doIt({
  task: '<p>On stage, sign in as <code>bob</code> and open the wallet, then the Cards screen. Note one thing that connects the two screens.</p>',
  hint: '<p>Find bob’s card ending 8836 on both screens.</p>',
  answer: '<p>Card 8836 is <b>LOST</b> on the Cards screen, and on the wallet its place is <b>SUSPENDED</b>, with the line <b>Not eligible: Card not active</b>. The lost status on one screen explains the paused wallet place on the other.</p>',
})}

${interview({
  say: `<p>“In my practice project the web app opens on a sign-in page that locks an account after five wrong passwords. The Cards screen lets a customer report a card lost, reissue it or close it. The Wallet screen shows each card’s wallet status, explains why a card may not join, and lets the customer add or remove cards or opt out. A lost card’s wallet place is paused.”</p>`,
  qa: [
    ['Which screen would you test first, and why?', '<p>Sign-in, because every other screen depends on it. Then the wallet, because it is the core feature and depends on several others: card status, card type, recent use and verified contact details.</p>'],
    ['Give an example of a test that crosses two screens.', '<p>Report a card lost on Cards, then check that its wallet place shows as suspended on Wallet, using a fresh test customer so shared data is not changed.</p>'],
  ],
})}
`,
};
