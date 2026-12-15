import { code, terminal, interview, table, keyIdea, testerEye, checkYourself, mixUp } from '../../src/components.mjs';
import { predict, doIt } from '../../src/blocks.mjs';

export default {
  minutes: 10,
  lede: 'A full run is right before a merge. While you write or fix a test, you want one file, one test, or the handful that cover a feature. This page shows how to choose what runs: by file, by name, by tag and by project, and how to skip or focus tests from inside the code.',
  body: `
<h2>From the command line</h2>
<p>Everything starts with <code>npx playwright test</code>, run in <code>tests/ui</code>. Words after it narrow the run. A plain word is matched against file paths:</p>
${table(['Command', 'Runs'], [
  ['`npx playwright test`', 'Every test in every project'],
  ['`npx playwright test learn/running.spec.ts`', 'One file'],
  ['`npx playwright test running`', 'Every file whose path contains “running”'],
  ['`npx playwright test learn/running.spec.ts:9`', 'The test that starts on line 9'],
])}
<p>To choose by the test’s name instead, use <code>-g</code>, short for <code>--grep</code>. It matches the full name, including any <code>describe</code> group:</p>
${terminal([['npx playwright test -g "wrong password"', `Running 3 tests using 2 workers

  ✓  1 [setup] › learn/saved-login.setup.ts:5:1 › sign in as alice and save the login (472ms)
  ✓  2 [framework] › tests/sign-in.spec.ts:13:1 › a wrong password is refused (527ms)
  ✓  3 [learn] › learn/running.spec.ts:9:1 › a wrong password is refused @smoke (502ms)

  3 passed (2.1s)`]], 'Real output')}
<p>Two tests have “wrong password” in their names: this page’s test, and the framework’s version, which you meet later. The <code>[setup]</code> step runs as well, every time, because the other projects depend on it. Add <code>--no-deps</code> to skip it when a test does not need alice’s saved login.</p>

<h2>Tags</h2>
<p>A <strong>tag</strong> is a label that starts with <code>@</code>. You give it to a test in an options object between the name and the function:</p>
${code({ lang: 'typescript', title: 'tests/ui/learn/running.spec.ts', src: `
// Tags are labels you can choose tests by: npx playwright test --grep @smoke
test('the sign-in page opens', { tag: '@smoke' }, async ({ page }) => {
  await page.goto('/login');
  await expect(page.getByRole('button', { name: 'Sign in' })).toBeVisible();
});
` })}
<p>A <strong>smoke test</strong> is a quick check that the most important things work at all, run first so a broken build is spotted in seconds. Tags appear at the end of the test’s name, so <code>--grep @smoke</code> finds them, and <code>--grep-invert</code> runs everything else:</p>
${terminal([
  ['npx playwright test --grep @smoke', `Running 3 tests using 1 worker

  ✓  1 [setup] › learn/saved-login.setup.ts:5:1 › sign in as alice and save the login (504ms)
  ✓  2 [learn] › learn/running.spec.ts:4:1 › the sign-in page opens @smoke (337ms)
  ✓  3 [learn] › learn/running.spec.ts:9:1 › a wrong password is refused @smoke (418ms)

  3 passed (2.3s)`],
  ['npx playwright test --grep-invert @smoke learn/running.spec.ts', `Running 3 tests using 1 worker

  ✓  1 [setup] › learn/saved-login.setup.ts:5:1 › sign in as alice and save the login (520ms)
  ✓  2 [learn] › learn/running.spec.ts:21:1 › the sign-in page has a title in the browser tab (239ms)
  ✓  3 [learn] › learn/running.spec.ts:26:1 › the username field can be typed into (258ms)

  3 passed (2.0s)`],
], 'Real output')}
<p>Before running anything, <code>--list</code> shows which tests a command would pick:</p>
${terminal([['npx playwright test --list learn/running.spec.ts', `Listing tests:
  [setup] › learn/saved-login.setup.ts:5:1 › sign in as alice and save the login
  [learn] › learn/running.spec.ts:4:1 › the sign-in page opens
  [learn] › learn/running.spec.ts:9:1 › a wrong password is refused
  [learn] › learn/running.spec.ts:21:1 › the sign-in page has a title in the browser tab
  [learn] › learn/running.spec.ts:26:1 › the username field can be typed into
Total: 5 tests in 2 files`]], 'Real output')}

<h2>A test that must work every time</h2>
${code({ lang: 'typescript', title: 'tests/ui/learn/running.spec.ts', src: `
test('a wrong password is refused', { tag: '@smoke' }, async ({ page }) => {
  // A new made-up username on every run. CardVault locks a username after a
  // few wrong passwords, so reusing one name would lock it after a few runs.
  await page.goto('/login');
  await page.getByLabel('Username').fill(\`nobody-\${Date.now()}\`);
  await page.getByLabel('Password').fill('not-the-password');
  await page.getByRole('button', { name: 'Sign in' }).click();

  await expect(page.getByTestId('login-error')).toHaveText('Wrong username or password.');
  await expect(page).toHaveURL('/login');
});
` })}
<p>This test once used the same made-up name every time. Run a few times in a row, it began to fail with “Too many attempts. The account is locked for a while.”, because the app was doing its job. <code>Date.now()</code> is the current time in milliseconds, so each run types a name nobody has used. A test that runs often must not wear down the state it depends on.</p>

<h2>Skipping and focusing in the code</h2>
${code({ lang: 'typescript', title: 'tests/ui/learn/running.spec.ts', src: `
test('the username field can be typed into', async ({ page, browserName }) => {
  // test.skip with a condition skips this test only where the condition is true.
  // browserName is a fixture: 'chromium', 'firefox' or 'webkit'.
  test.skip(browserName === 'webkit', 'An example of skipping one browser');

  await page.goto('/login');
  await expect(page.getByLabel('Username')).toBeEditable();
});
` })}
<p>Here the condition is never true, because the suite runs in Chromium, so the test runs. In a real suite, a condition skip records a known gap, such as a feature one browser does not support, with the reason in the report. The other markers:</p>
${table(['Marker', 'Effect'], [
  ['`test.only(...)`', 'Run only this test (or the tests marked only). For your own computer; never commit it'],
  ['`test.skip(...)`', 'Do not run it; reported as skipped'],
  ['`test.fixme(...)`', 'Skip it because it is broken and needs fixing; reported as skipped'],
  ['`test.fail(...)`', 'The test is expected to fail; it is reported as an error if it passes'],
  ['`test.slow()`', 'Triple the time limit for this test'],
])}
<p>A forgotten <code>test.only</code> would quietly turn a full CI run into a run of one test. Many projects add <code>forbidOnly: !!process.env.CI</code> to the config, which makes a CI run fail if one is left in.</p>

${mixUp('<p>“<code>test.only</code> is a handy way to run one test.” It works, but if it is committed by mistake, CI runs only that one test and the rest silently stop running. Choose tests from the command line instead, and let <code>forbidOnly</code> in the config fail a CI run that finds a <code>.only</code>.</p>')}
${keyIdea('<p>Narrow a run by file, line, name (<code>-g</code>), tag (<code>--grep @tag</code>) or project. Check with <code>--list</code> first. In the code, <code>skip</code>, <code>fixme</code> and <code>fail</code> record known gaps with a reason; <code>only</code> is for your own computer.</p>')}

<h2>More useful flags</h2>
${table(['Flag', 'What it does'], [
  ['`--project=learn`', 'Run one project (its dependencies run first)'],
  ['`--headed`', 'Show the browser window'],
  ['`--ui`', 'UI mode: pick tests, watch them and step through each action'],
  ['`--debug`', 'Open a visible browser and the inspector, paused at the start, so you can step through each action'],
  ['`--no-deps`', 'Skip the projects this one depends on, such as setup'],
  ['`--last-failed`', 'Run only the tests that failed last time'],
  ['`--repeat-each=5`', 'Run each test five times, to catch tests that fail only sometimes'],
  ['`--workers=1`', 'Run one test at a time'],
])}
<p>The <code>scripts</code> in <code>package.json</code> give the common ones short names: <code>npm test</code>, <code>npm run learn</code> and <code>npm run report</code>.</p>

${testerEye('<p>Tags work best when they describe purpose, not people or dates: <code>@smoke</code> for the quick gate, perhaps <code>@slow</code> or a feature name. Then a pipeline can run <code>--grep @smoke</code> on every push and the full suite before a release.</p>')}

${predict('You run `npx playwright test --grep @smoke`. Which of these runs: a test named “cards load @smoke”, the setup project, a test named “wallet opens”?', '<p>The smoke test and the setup project. The setup project runs because the other projects depend on it; add <code>--no-deps</code> to leave it out. “wallet opens” has no tag, so it is not picked.</p>')}

${checkYourself([
  {
    q: 'Which command runs only the test that starts on line 9 of `learn/running.spec.ts`?',
    options: ['`npx playwright test learn/running.spec.ts -g 9`', '`npx playwright test learn/running.spec.ts:9`', '`npx playwright test --line 9`', '`npx playwright test running 9`'],
    answer: 1,
    why: '<p>A colon and a line number after the file picks the test at that line. <code>-g</code> matches names, not lines.</p>',
  },
  {
    q: 'How do you check which tests a command would run without running them?',
    options: ['Add `--list`', 'Add `--no-deps`', 'Add `--debug`', 'Add `test.skip`'],
    answer: 0,
    why: '<p><code>--list</code> prints the tests the command would pick and stops.</p>',
  },
])}

${doIt({
  task: '<p>Write the command that runs every test except the smoke tests.</p>',
  hint: '<p>There is an option that turns a grep round.</p>',
  answer: '<p><code>npx playwright test --grep-invert @smoke</code></p>',
})}

${interview({
  say: `<p>“In my practice project, day to day I run a single file or line, or filter by name with -g. We tag a few fast, critical tests @smoke and run them with --grep, and --list confirms what a filter picks. In code, I use test.skip with a condition and a reason for known gaps, fixme for broken tests, and never commit test.only; on a team I would add forbidOnly so CI catches it. To hunt a flaky test I use --repeat-each.”</p>`,
  qa: [
    ['How do you run only smoke tests?', '<p>Tag them, for example <code>{ tag: \'@smoke\' }</code>, and run <code>npx playwright test --grep @smoke</code>. <code>--grep-invert @smoke</code> runs the rest.</p>'],
    ['What is the difference between test.skip and test.fixme?', '<p>Both stop the test running and show it as skipped. <code>fixme</code> says the test is broken and should be fixed; <code>skip</code>, often with a condition, says the test does not apply in that situation. Both take a reason that appears in the report.</p>'],
    ['How do you stop test.only reaching CI?', '<p>Set <code>forbidOnly: !!process.env.CI</code> in the config. On CI, a run that finds <code>test.only</code> fails straight away instead of silently running one test.</p>'],
  ],
})}
`,
};
