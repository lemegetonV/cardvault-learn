import { figure, interview, keyIdea, realWorld, shot, table, testerEye, checkYourself } from '../../src/components.mjs';
import { predict, doIt, w } from '../../src/blocks.mjs';
import { stageMap } from '../diagrams/app.mjs';

export default {
  minutes: 7,
  lede: 'The CardVault you used in the tour was not on your computer. It runs on a shared server on the internet called stage. This page shows what stage is, why teams have one, and which parts of it are public.',
  body: `
<h2>Why teams have a stage</h2>
<p>Testing only on your own laptop has a gap: your laptop is not where customers will use the app. So teams also put the app on a shared server that looks like the real one but holds only test data. It goes by many names: ${w('stage')}, staging, QA or pre-production. Everyone tests the same version there, and it is the last stop before real customers.</p>
<p>CardVault’s stage is one server that runs the same programs as a local copy. A web server called <strong>Caddy</strong> sits in front of them. A server in that position is called a <strong>reverse proxy</strong>: every visitor talks to it, and it passes each request on to the right program behind it. It gives every address a secure <code>https://</code> link and lets through only the parts that are meant to be public.</p>
${figure({ svg: stageMap(), caption: 'Only Caddy can be reached from the internet. It passes each address on to one part of CardVault and refuses everything else.' })}

<h2>The public addresses</h2>
${table(['Address', 'What it is'], [
  ['[cardvault.140-245-206-220.sslip.io](https://cardvault.140-245-206-220.sslip.io)', 'The web app you toured. Sign in as any demo customer with `CardVault-Demo-1`.'],
  ['[docs.140-245-206-220.sslip.io](https://docs.140-245-206-220.sslip.io)', 'Reference pages for every part of the bank: what you can ask it and what it answers. You will use them in the API part.'],
  ['[operator.140-245-206-220.sslip.io/help](https://operator.140-245-206-220.sslip.io/help)', 'The wallet company’s help page, which the app links to from the wallet screen.'],
])}
${shot({ src: 'stage-docs-hub.png', alt: 'The CardVault API docs page listing auth, card, enrollment, wallet-txn, profile, wallet-operator-mock and network-mock, each with Swagger UI, ReDoc and openapi.json links.', caption: 'The docs page on stage. Each row is one part of the bank, or one of the two simulators.' })}
<p>The odd-looking addresses come from <strong>sslip.io</strong>, a free service that turns any name ending in <code>140-245-206-220.sslip.io</code> into the server’s address. It saves buying a domain name for a test server.</p>

<h2>What is not public</h2>
<p>A server on the internet must be locked down. Only the addresses above answer. The programs’ own doors, the databases and the message system behind the app cannot be reached from outside, and the tools that reset data or control the simulators are refused on the public addresses. The people who look after stage reach those through a password-protected page.</p>
${keyIdea('<p>Stage runs the same version as a local copy, but it is <strong>shared</strong>: anything you change there, everyone else sees.</p>')}
${predict('You sign in on stage as alice and press Opt out on the wallet. Five minutes later another learner signs in as alice. What do they see?', '<p>alice opted out. Stage is one shared copy, so your change is their starting point. That is why this course only reads alice’s data and uses a fresh, made-up customer for anything that changes data.</p>')}

<h2>Stage and your own copy</h2>
${table(['', 'Your own copy (later in the course)', 'Stage'], [
  ['Who uses it', 'Only you', 'Everyone, including this site'],
  ['Data', 'Reset whenever you like', 'Shared; reset when a demo has changed it'],
  ['Looking inside', 'Logs, databases and messages all open to you', 'Locked down; only the public pages'],
  ['Speed', 'Your computer', 'A small cloud server, so answers can be slower'],
  ['Known bugs', 'Never switched on', 'Can be switched on, so tests have real bugs to find'],
])}

${testerEye(`<ul>
<li>Do not assume shared data is at its starting state. Create or reset what your test needs.</li>
<li>Waits that pass on a fast laptop may be too short on a slower server: wait for something to happen, never for a fixed time.</li>
<li>When a test fails on stage, check whether it is already known before reporting it, then try to reproduce it on your own copy.</li>
</ul>`)}
${realWorld('<p>A bank usually has several environments, such as development, test, stage and production, each with its own data and access rules. Stage is kept as close to production as possible, with invented or masked data, never real customers’ details.</p>')}

${checkYourself([
  {
    q: 'Why are the tools that reset data refused on stage’s public addresses?',
    options: ['They are too slow', 'Anyone on the internet could wipe or fake the data', 'Caddy cannot handle them', 'They only work on a laptop'],
    answer: 1,
    why: '<p>Stage is on the internet. A public reset button would let anyone wipe the environment for everyone. Speed and Caddy have nothing to do with it, and those tools do work on stage, just not publicly.</p>',
  },
  {
    q: 'A test passes on your laptop and fails on stage because the wallet badge had not turned ENROLLED after one second. What is the most likely fix?',
    options: ['Wait five seconds instead', 'Wait until the badge shows ENROLLED, with a time limit', 'Only run it on the laptop', 'Report a bug at once'],
    answer: 1,
    why: '<p>Stage is slower, so a fixed wait that is enough on a laptop is too short there. Waiting for the badge itself, with a time limit, works on both. Five seconds would only move the problem.</p>',
  },
])}

${doIt({
  task: '<p>Open the <a href="https://docs.140-245-206-220.sslip.io" target="_blank" rel="noopener">docs page</a> and count the rows. Which two are not part of the bank?</p>',
  hint: '<p>Look for the word “mock” in the names.</p>',
  answer: '<p>Seven rows. <code>wallet-operator-mock</code> and <code>network-mock</code> are the simulators of the wallet company and the card network. The other five are parts of the bank itself. The bank’s sixth service, the support assistant, has no page there.</p>',
})}

${interview({
  say: `<p>“In my practice project the app ran on a shared stage server behind a reverse proxy that exposed only the web app and read-only API docs. Databases, messaging and test-only tools were not public. Because stage was shared, our tests read the demo data but created their own fresh customer for anything that changed data, and they waited for conditions rather than fixed times.”</p>`,
  qa: [
    ['What is the difference between stage and production?', '<p>Stage runs the same version with test data and simulated partners, and it is for testers, not customers. It is where a release is checked before it reaches production.</p>'],
    ['How do your tests know which environment to use?', '<p>Through settings: one setting chooses the addresses, and passwords and keys are given to the tests when they start, never written in the code. The same tests run against a local copy or stage.</p>'],
  ],
})}
`,
};
