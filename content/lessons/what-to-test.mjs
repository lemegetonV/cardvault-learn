import { figure, interview, table, testerEye, checkYourself, mixUp } from '../../src/components.mjs';
import { runPy, predict, doIt } from '../../src/blocks.mjs';
import { pyramid } from '../diagrams/app.mjs';

export default {
  minutes: 10,
  lede: 'You know the app. The last step before writing any code is deciding what to test and where. This page builds a simple test plan for CardVault, the kind of thinking interviewers ask about with “How would you test this?”.',
  body: `
<h2>Start from risk</h2>
<p>You can never test everything, so testers start by asking two questions about each feature: <strong>what could go wrong</strong>, and <strong>how bad would it be</strong>. A wrong available balance costs money. A slightly misaligned button does not. That is <strong>risk-based testing</strong>: spend the most effort where a failure would hurt most.</p>
<p>For CardVault the biggest risks are clear: money (approvals, holds, settlement), security (one customer seeing another’s data), and the wallet rules (letting in a card that should be refused).</p>

<h2>Try it small: a risk ranking</h2>
<p>A quick way to start is to score each feature from 1 to 3 twice: how likely a bug is, and how bad it would be. Multiply the two and sort. This toy does exactly that. The scores are one tester’s judgement, which is the point: the ranking makes the judgement visible, so the team can argue about it.</p>
<p>As with the other toys in this part, you can just press <b>Run</b> and read the output. If you want to peek at the code: <code>f["risk"] = …</code> adds a new key to each dictionary, and <code>features.sort(key=lambda f: f["risk"], reverse=True)</code> sorts the list by that number, biggest first. <code>lambda f: f["risk"]</code> is a one-line function that says what to compare.</p>
${runPy({
  file: 'risk_rank.py',
  output: `9 Wallet rules
6 Purchase approval
6 Sign-in and lockout
4 Profile verification
2 Transactions filters
1 CSV export`,
  task: '<p>Press <b>Edit the code</b>. Suppose finance uses the CSV export for monthly statements and it has broken twice: change its scores to <code>"likely": 3, "impact": 2</code>. Run it: <code>6 CSV export</code> now sits with the money features, above Profile verification.</p>',
})}
${predict('Give “Transactions filters” an impact of 3 instead of 1. Where does it land?', '<p><code>6 Transactions filters</code>, level with Purchase approval and Sign-in. The likelihood stayed 2, so the risk becomes 2 × 3 = 6. Python’s sort keeps equal items in their original order, so it lands after Sign-in and lockout.</p>')}

<h2>Where each test belongs</h2>
${figure({ svg: pyramid(), caption: 'The test pyramid: developers’ unit tests at the base, many fast API tests above them, and fewer, slower UI tests at the top.' })}
<p>Tests can run at different levels. <strong>API tests</strong> call the services directly: they are fast, stable, and can try many cases. <strong>UI tests</strong> drive a real browser through the screens: they are slower and break more easily, but they are the only way to check what the customer actually sees. A healthy suite has many API tests and fewer UI tests, which is why the picture is a pyramid.</p>
<p>The services themselves also have <strong>unit tests</strong>, written by the developers, which test single functions without any network. As an SDET you mostly own the API and UI levels.</p>

<h2>A test plan for CardVault</h2>
${table(['Feature', 'Biggest risks', 'API tests', 'UI tests'], [
  ['Sign-in', 'Strangers get in; real customers get locked out', 'Correct and wrong passwords, lockout, missing or fake tokens', 'Sign in and out, error message, session warning'],
  ['Cards', 'Wrong balance; a lost card still works', 'Report lost, reissue, close, and which changes are not allowed', 'Buttons per card status, confirmation before closing'],
  ['Wallet', 'Ineligible cards get in; the status never updates', 'Each eligibility rule, add, remove, opt out, PENDING to ENROLLED', 'Add a card and see the badge change, reasons shown'],
  ['Purchases', 'Money held or charged wrongly', 'Approve, decline, exact boundaries, settlement, lost card declined', 'None: shoppers never see this screen'],
  ['Transactions', 'Missing or wrong history; disputes break', 'Purchase appears, filters, CSV export, dispute rules', 'Filters, detail page, dispute form and upload'],
  ['Profile', 'Unverified details still allowed', 'Change and verify, effect on the wallet', 'Verify with a code, validation messages'],
  ['Everywhere', 'One customer sees another’s data', 'Every endpoint with another customer’s ID', 'None needed'],
])}

<h2>Kinds of test to mix in</h2>
<ul>
<li><strong>Positive</strong>: the normal path works. A purchase within the limit is approved.</li>
<li><strong>Negative</strong>: bad input is refused cleanly. A dispute with an unknown reason returns <code>422</code>.</li>
<li><strong>Boundary</strong>: just inside and just outside a limit. Exactly the available amount, then one cent more.</li>
<li><strong>State</strong>: what is allowed depends on the current status. A closed card cannot be reported lost.</li>
<li><strong>Cross-service</strong>: an action in one service changes another. A lost card is paused in the wallet.</li>
<li><strong>Security</strong>: no token, a fake token, someone else’s data.</li>
</ul>

<h2>Looking behind the API</h2>
<p>A few checks need more than the API answer. The <strong>database</strong> shows what was really saved: that a password is stored as a hash, a card number is encrypted, and a refused request wrote nothing. The <strong>events</strong> show that the other services were told: reporting a card lost sends a message on the bus, and a purchase sends its decision. Keep these few and targeted, because they depend on the inside of the system and break when it changes. <a href="/learn/app-data/">Where the data lives</a> and <a href="/learn/app-events/">Events: how services tell each other</a> show where both live.</p>
<p>Finally, decide <strong>where</strong> each set runs. Everything runs on a fresh copy in CI, short for continuous integration: a server that runs the tests automatically after every change (<a href="/learn/py-ci/">Running in CI</a> shows one). A smaller set runs against stage to prove the deployed app works. <a href="/learn/run-locally/">CardVault on your laptop</a> and <a href="/learn/stage-environment/">Stage: the shared copy</a> cover the environments.</p>

${mixUp('<p>“More tests at the UI level means better coverage.” Not really. A UI test is slower and breaks more easily, so a rule checked ten times through the browser costs far more than the same rule checked ten times through the API. Put each check at the lowest level that can see the problem.</p>')}

${testerEye('<p>Every row of the plan above becomes real tests in the next two tracks. The API track writes the API column in pytest, and the UI track writes the UI column in Playwright.</p>')}

${checkYourself([
  {
    q: 'Which test belongs at the UI level rather than the API level?',
    options: ['A purchase one cent over the available amount is declined', 'An ineligible card shows its reason and has no Add button', 'A request without a token is refused', 'Each wallet rule refuses the right card'],
    answer: 1,
    why: '<p>Only the screen can show a reason and hide a button. The decline, the token check and the wallet rules are all decisions made by services, so API tests check them faster and more steadily.</p>',
  },
  {
    q: 'A purchase of exactly the available amount, then one of one cent more. What kind of test is that?',
    options: ['Positive only', 'Boundary', 'Security', 'Cross-service'],
    answer: 1,
    why: '<p>Testing just inside and just outside a limit is boundary testing. It catches the classic “less than” versus “less than or equal” mistake.</p>',
  },
])}

${doIt({
  task: '<p>Pick one row of the test plan table, for example Profile, and write three test ideas for it: one positive, one negative and one cross-service.</p>',
  hint: '<p>For a cross-service idea, ask what changes on another screen after this one.</p>',
  answer: '<p>For Profile: positive, verify a new phone with the right code and see VERIFIED; negative, a wrong code is refused and nothing changes; cross-service, change the phone and check that the customer’s cards are taken out of the wallet.</p>',
})}

${interview({
  say: `<p>“In my practice project I started from risk: money, security and the wallet rules. Most tests sit at the API level, because the rules live in the services and API tests are fast and stable, covering positive, negative, boundary, state and cross-service cases. A smaller set of UI tests covers key journeys and what only the screen shows. Everything runs in CI.”</p>`,
  qa: [
    ['How would you test the add-to-wallet feature?', '<p>At API level: one test per eligibility rule plus a passing card, the 202 and PENDING answer, then wait for ENROLLED, plus remove and opt out. Cross-service: report the card lost and check it is paused. At UI level: add a card and see the badge go from PENDING to ENROLLED, and check that an ineligible card shows its reason and has no Add button.</p>'],
    ['Why not test everything through the UI?', '<p>UI tests are slow and fragile: a changed button label can break them even when the feature works. Testing every business rule that way would make the suite slow and unreliable. The API is where the rules are, so that is where most rule tests go.</p>'],
    ['How do you decide what to automate?', '<p>Automate what is run often, is stable, and is high risk: regression checks (tests that prove what worked before still works) for money, security and core flows. Keep exploratory testing, where a person tries the product freely to find surprises, for new features and things that need human judgement, such as layout and wording.</p>'],
  ],
})}
`,
};
