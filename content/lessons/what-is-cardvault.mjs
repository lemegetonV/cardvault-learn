import { figure, interview, keyIdea, table, checkYourself, mixUp } from '../../src/components.mjs';
import { predict, doIt, w } from '../../src/blocks.mjs';
import { business } from '../diagrams/app.mjs';

export default {
  minutes: 7,
  lede: 'Imagine your first day on a test team. Before anyone shows you a test, someone shows you the product: what it does, who uses it and who it works with. This page is that first conversation, for CardVault.',
  body: `
<h2>The product</h2>
<p>CardVault is the online card app of a made-up bank, CardVault Bank. Think of the app your own bank gives you: you sign in, you see your cards and what you can still spend, and you can report a card lost.</p>
<p>CardVault adds one thing on top: a <strong>checkout wallet</strong>. A checkout wallet keeps your cards ready at online shops, so you pay with one tap instead of typing a card number. The bank decides which of its cards may go into the wallet, and it approves or declines every purchase made with them.</p>
<p>A customer can do four things in the app:</p>
${table(['Feature', 'What the customer does there'], [
  ['**Cards**', 'Sees each card and what is left to spend; reports a card lost, reissues it or closes it.'],
  ['**Checkout wallet**', 'Adds a card to the wallet, removes it, or opts out of the wallet altogether. A card that may not join says why.'],
  ['**Transactions**', 'Lists wallet purchases with filters, opens one to see its details, downloads the list, and disputes a charge.'],
  ['**Profile**', 'Keeps an email and a phone number, each of which must be verified before cards can join the wallet.'],
])}
<p>There is also a <strong>Help centre</strong> with short articles, and a <strong>support assistant</strong>: a chat window that answers questions about your cards and can do a few things for you once you confirm. The next two pages walk through every screen.</p>

<h2>Who else is involved</h2>
<p>A bank never works alone. Two outside companies matter here, and the picture shows where they sit.</p>
${figure({ svg: business(), caption: 'CardVault Bank sits in the middle and is what you test. The wallet company and the card network are other companies the bank works with.' })}
<ul>
<li><strong>The wallet company</strong> runs the checkout wallet. When a customer adds a card, the bank asks the wallet company to put it in, and the wallet company confirms a moment later.</li>
<li><strong>The card network</strong> sits between shops and banks. When the customer pays, the network asks the bank to approve the purchase. Later it tells the bank the final amount, which is called <strong>settling</strong> the purchase.</li>
</ul>
<p>In the test environment both companies are <strong>simulators</strong>: small programs that behave like the real companies. Real projects do the same, because you cannot run tests against another company’s live system.</p>
${keyIdea('<p>Only the bank is the system under test. When a test finds a problem, it is a problem in CardVault Bank, not in the simulators around it.</p>')}
${mixUp('<p>“The wallet company is part of CardVault.” It is not. The bank asks it to add a card and waits for its answer. In tests it is a simulator you can make slow or unhappy, so you can check that the bank copes.</p>')}

<h2>The demo customers</h2>
<p>The app comes with four ${w('demo data', 'demo customers')}. They share the password <code>CardVault-Demo-1</code>, and each shows a different situation, which makes them ready-made starting points for tests.</p>
${table(['Customer', 'What is special about them'], [
  ['alice', 'The main demo account: four cards, two of them in the wallet, and a long list of purchases.'],
  ['bob', 'One card in the wallet and one card reported lost, so its place in the wallet is paused.'],
  ['charlie', 'Has opted out of the wallet.'],
  ['dana', 'Has not verified her phone number, so neither of her cards may join the wallet.'],
])}
${predict('Sign in as dana and open the wallet. What do you expect to see next to her two cards?', '<p>Each card shows <b>NOT ADDED</b> and the line <b>Not eligible: Phone not verified</b>. Both cards are active, recently used credit and debit cards, so the only rule they fail is the verified phone. Fix the phone on Profile and both could join.</p>')}

<h2>Where it runs</h2>
<p>CardVault is a set of programs that run in Docker, a tool that packages each program with everything it needs. One copy runs on a server on the internet, called ${w('stage')}, and this site talks to it for you, so you need nothing installed until the API testing part of the course. Later you will also run your own copy on your laptop.</p>

${checkYourself([
  {
    q: 'A test fails because the simulated card network sent a strange answer and CardVault approved the purchase anyway. Whose bug is it?',
    options: ['The card network’s', 'CardVault Bank’s', 'Nobody’s, simulators are not real', 'The test’s'],
    answer: 1,
    why: '<p>The bank is the system under test, and it should cope with a strange answer from a partner. The simulator only played the part of the network. The test did its job by catching it.</p>',
  },
  {
    q: 'Which demo customer would you pick to check what the wallet screen shows for a lost card?',
    options: ['alice', 'bob', 'charlie', 'dana'],
    answer: 1,
    why: '<p>bob has a card reported lost whose wallet place is paused. alice’s cards are all active, charlie has opted out, and dana’s problem is an unverified phone.</p>',
  },
])}

${doIt({
  task: '<p>Open the app on stage (<a href="https://cardvault.140-245-206-220.sslip.io" target="_blank" rel="noopener">cardvault.140-245-206-220.sslip.io</a>), sign in as <code>charlie</code> and open the wallet. Write one sentence a tester would note about what you see.</p>',
  hint: '<p>Look at the top of the wallet screen, above the cards.</p>',
  answer: '<p>The wallet says <b>You have opted out of the wallet.</b> with an <b>Opt in</b> button, so none of charlie’s cards can be added until he opts back in. A good note: “Opted-out customer sees an opt-in prompt instead of add buttons.”</p>',
})}

${interview({
  say: `<p>“In my practice project I tested CardVault, the card app of a made-up bank. Customers see their cards, add them to a checkout wallet for one-tap online payments, review and dispute purchases, and keep a verified email and phone. The bank works with a wallet company and a card network, which are simulated in test environments, so only the bank itself is under test.”</p>`,
  qa: [
    ['Why would a bank decide which cards can go in a wallet?', '<p>Risk. The bank only wants active, unexpired, recently used credit and debit cards in the wallet, and only for customers with a verified email and phone who have not opted out. Anything else is refused, and the app shows the reason.</p>'],
    ['How do you test against outside companies you do not control?', '<p>Through simulators of the wallet company and the card network. They behave like the real companies, and tests can make them slow or return errors to check that the bank copes.</p>'],
  ],
})}
`,
};
