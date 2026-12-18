import { shot, interview, table, testerEye, checkYourself, mixUp } from '../../src/components.mjs';
import { predict, doIt } from '../../src/blocks.mjs';

export default {
  minutes: 8,
  lede: 'The second half of the tour: what alice spent, how she disputes a charge, the profile that quietly controls the wallet, and where she gets help.',
  body: `
<h2>Transactions</h2>
${shot({ src: 'transactions.png', alt: 'The Wallet transactions screen with card, status and date filters and a list of purchases.', caption: 'The list filtered to one card. Each purchase shows the shop, date, card, amount and status.' })}
<p>This screen lists every purchase made with a wallet card, newest first. Filters narrow it by card, status and dates, and <b>Export CSV</b> downloads the same list as a spreadsheet file.</p>
<p>The coloured badge tells the story of each purchase. A purchase happens in two stages: the bank approves it straight away and holds the money, and the shop is paid later. These are the badges you will meet most:</p>
${table(['Status', 'What it means'], [
  ['AUTHORIZED', 'The bank approved it and is holding the money, but the shop has not been paid yet.'],
  ['SETTLED', 'The final amount has been charged.'],
  ['DECLINED', 'The bank refused it, for example because there was not enough available.'],
  ['REVERSED', 'The shop cancelled it before it was charged, so the held money came back.'],
  ['REFUNDED', 'Charged first, then given back. **PARTIALLY REFUNDED** (or **PARTIALLY REVERSED**) means only part of it. Behind the screen, the data writes these with an underscore, `PARTIALLY_REFUNDED`.'],
])}
${mixUp('<p>“DECLINED means the app failed.” It does not. A decline is the bank doing its job: saying no to a purchase it should not allow. A tester checks that declines happen when they should, and only then.</p>')}

<h2>A purchase and its dispute</h2>
${shot({ src: 'dispute.png', alt: 'A transaction detail page for Fabrikam Fuel with the dispute form open below it.', caption: 'The detail page with the dispute form open.' })}
<p>Clicking a purchase opens its detail page: the amounts (authorised, settled, reversed, refunded), the dates and a reference. If the customer does not recognise a charge, <b>Dispute</b> opens a form with a reason, an optional note and an optional receipt upload. After it is sent, the purchase shows a <b>DISPUTE OPEN</b> badge. A purchase can only have one open dispute at a time, and a declined purchase cannot be disputed, because no money was taken.</p>
${predict('A customer opens a DECLINED purchase. What should the detail page offer?', '<p>No way to dispute it. A declined purchase took no money, so there is nothing to dispute. A good test checks both sides: the Dispute button is there for a settled purchase and missing for a declined one.</p>')}

<h2>Profile</h2>
${shot({ src: 'profile.png', alt: 'The Profile screen with email and phone fields, both marked verified.', caption: 'Both of alice’s contact details are verified.' })}
<p>The profile holds the customer’s email and phone number, each with a <b>VERIFIED</b> badge or a way to verify it with a one-time code. It looks like the smallest screen, but it matters most to the wallet: an unverified email or phone stops every card from joining. Changing a contact detail makes it unverified again, and the bank takes the customer’s cards out of the wallet. Once the detail is verified again, the customer can add them back.</p>

<h2>Help and the support assistant</h2>
<p>A <b>Help centre</b> link at the bottom of every page opens short articles about cards, the wallet and payments. A <b>Help</b> button in the corner opens the <b>support assistant</b>, a chat window. Ask it something like “which of my cards are in the wallet?” and it answers from your real data, with links to the articles it used.</p>
<p>The assistant can also do three things for you: report a card lost, remove a card from the wallet, or opt you out of the wallet. It never does them straight away. It shows what it is about to do with <b>Cancel</b> and <b>Confirm</b> buttons, and nothing changes until you press Confirm. On stage each customer can send it a limited number of messages a day.</p>

${testerEye('<p>The Profile screen is a good example of a feature whose biggest effect is somewhere else. The assistant is another: it changes the same cards as the Cards and Wallet screens, so after a confirmed action, those screens must show the change too.</p>')}

${checkYourself([
  {
    q: 'A customer changes their phone number on Profile. What happens to their cards in the wallet?',
    options: ['Nothing', 'The bank takes them out of the wallet', 'They are closed', 'They show DISPUTE OPEN'],
    answer: 1,
    why: '<p>Changing a contact detail makes it unverified, and the wallet needs a verified email and phone. The cards are not closed: the customer can add them back once the number is verified.</p>',
  },
  {
    q: 'You ask the support assistant to report your card lost. What should happen next?',
    options: ['The card is LOST at once', 'The assistant shows the action with Cancel and Confirm, and nothing changes until you confirm', 'It opens the Cards screen', 'It refuses: only the Cards screen can do that'],
    answer: 1,
    why: '<p>Actions that change something always wait for the customer to press Confirm. That makes “nothing changed after Cancel” and “the change shows on Cards after Confirm” two clear test ideas.</p>',
  },
])}

${doIt({
  task: '<p>On stage, sign in as <code>alice</code>, open Transactions and filter the status to <b>DECLINED</b>. Open one declined purchase and note what is different from a settled one.</p>',
  hint: '<p>Compare the buttons near the bottom of the detail page.</p>',
  answer: '<p>A declined purchase has no <b>Dispute</b> button, and it has an extra <b>Declined</b> line that gives the reason the bank refused it. A settled purchase has a Dispute button instead.</p>',
})}

${interview({
  say: `<p>“In my practice project the Transactions screen lists wallet purchases with filters, a CSV export, a detail page and disputes, one open dispute at a time and none for a declined purchase. Profile holds the email and phone, which must stay verified for cards to stay in the wallet. There is also a help centre and a support assistant that only changes things after the customer confirms.”</p>`,
  qa: [
    ['What would you check on the transactions list?', '<p>That each filter narrows the list correctly, that filters combine, that the CSV export matches what the screen shows, and that each status badge matches the purchase’s amounts on its detail page.</p>'],
    ['Why test a screen that changes something on another screen?', '<p>Because each screen can look right on its own while the link between them is broken. Changing a phone number and then checking the wallet tests the rule that actually protects the customer.</p>'],
  ],
})}
`,
};
