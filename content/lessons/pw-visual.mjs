import { code, terminal, interview, table, keyIdea, shot, testerEye, checkYourself, mixUp } from '../../src/components.mjs';
import { runTs, predict, doIt } from '../../src/blocks.mjs';

export default {
  minutes: 11,
  lede: 'Every check so far looks at text, counts and states. None of them would notice a button that turned the wrong colour or a layout that slid out of place. Visual comparison does: it takes a screenshot and compares it with an approved picture, pixel by pixel. This page shows how it works, how to deal with parts that change, and why the pictures belong to one kind of machine.',
  body: `
<h2>Comparing pictures</h2>
<p><code>expect(page).toHaveScreenshot(name)</code> takes a screenshot and compares it with a saved picture called the <strong>baseline</strong>. If any pixel differs by more than a small colour threshold, the test fails; <code>maxDiffPixels</code> can allow a few differing pixels, but by default none are allowed. The first time, there is no baseline: Playwright saves the screenshot as the baseline and fails the test, so that a person looks at the picture before it becomes the truth.</p>
${code({ lang: 'typescript', title: 'tests/ui/visual/visual.spec.ts', src: `
test('the sign-in page looks as it did', async ({ page }) => {
  await page.goto('/login');
  await expect(page).toHaveScreenshot('sign-in.png');
});
` })}
${terminal([['npm run visual', `    Error: A snapshot doesn't exist at /work/visual/visual.spec.ts-snapshots/sign-in-visual-linux.png, writing actual.`]], 'Real output of the first run, shortened. Why the command is npm run visual comes at the end.')}
<p>The baseline is saved next to the test, in a folder named after the file. The name ends with the project and the operating system: <code>sign-in-visual-linux.png</code>. The next run compares against it and passes. Before comparing, Playwright waits until two screenshots in a row are identical and turns off animations, so a page still settling does not fail the test.</p>

<h3>Try it small: pixels and a mask</h3>
<p>A screenshot is a grid of coloured pixels, and a comparison counts the pixels that differ. This toy uses a picture five pixels wide: a blue button and a date. Playwright’s real comparison also allows a small colour difference per pixel; the toy leaves that out.</p>
${runTs({
  file: 'ts_pixels.ts',
  output: `same page:     pass
red button:    fail: 2 pixel(s) different
new date:      fail: 1 pixel(s) different
date, masked:  pass`,
  task: '<p>Add a mask of <code>[1, 2]</code> to the red button line, so it reads <code>compare(baseline, [...], [1, 2])</code>, and run it. Now the red button passes too: the mask hid the bug. Mask only the parts that change by themselves.</p>',
})}

<h2>When something changes</h2>
<p>Here is a failure. With the Sign in button’s colour changed to red, the same test says:</p>
${terminal([['npm run visual', `    Error: expect(page).toHaveScreenshot(expected) failed

      11843 pixels (ratio 0.02 of all image pixels) are different.

      Snapshot: sign-in.png`]], 'Real output, shortened')}
${shot({ src: 'pw-visual-diff.png', alt: 'Three pictures of the sign-in form side by side: the expected one with a blue Sign in button, the received one with a red button, and a diff where only the button is highlighted in red.', caption: 'The report shows the baseline, this run’s screenshot and a diff that highlights the changed pixels. Here, only the button.' })}
<p>The HTML report shows the three pictures side by side, with a slider to compare them. If the change was intended, a new design for instance, you approve it by updating the baseline with the <code>--update-snapshots</code> option (in CardVault, <code>npm run visual:update</code>, for the reason below), which overwrites the saved pictures with the new screenshots, and the change is reviewed like code.</p>

<h2>One element, with a mask</h2>
${code({ lang: 'typescript', title: 'tests/ui/visual/visual.spec.ts', src: `
  const card = page.getByRole('listitem').filter({ hasText: '4417' });

  // A picture of one element. "Last used" changes from day to day, so mask
  // hides it behind a coloured box before comparing.
  await expect(card).toHaveScreenshot('credit-card-4417.png', {
    mask: [card.getByTestId('card-last-used')],
  });
` })}
<p>A screenshot of a single element, here alice’s credit card, is smaller and steadier than a whole page. Some content changes on its own, such as a date or a time, and would fail every comparison. <code>mask</code> takes a list of locators and covers each one with a solid pink box in both pictures, so only the rest is compared. The available balance and limit stay visible, because the demo data keeps them the same.</p>

${mixUp('<p>“Visual tests can replace the other checks.” A picture says something looks different, not what is wrong or whether the data is right. A changed amount in the same font could pass if it is masked, and a harmless font update fails. Keep visual checks few, next to ordinary assertions.</p>')}
${keyIdea('<p><code>toHaveScreenshot</code> compares with an approved baseline and fails on visible change. Approve intended changes with <code>--update-snapshots</code>. Prefer single elements, and mask parts that change on their own.</p>')}

<h2>Why the pictures belong to one machine</h2>
<p>The same page renders slightly differently on another operating system, browser build or set of fonts: text a pixel wider, edges smoothed differently. In CardVault’s suite, baselines made on one Linux machine failed on the CI machine, also Linux:</p>
${terminal([['(CI, the test step)', `    Error: expect(page).toHaveScreenshot(expected) failed

      1363 pixels (ratio 0.01 of all image pixels) are different.`]], 'Real output from CI, shortened')}
<p>Nothing in the app had changed; the fonts had. The usual answer is to take and compare every screenshot on the same machine image. Playwright publishes a <strong>Docker image</strong>, a ready-made Linux system with the browsers and fonts installed, for each version. CardVault runs its visual tests inside it, locally and on CI, so the baselines and the comparisons come from identical machines.</p>
${code({ lang: 'typescript', title: 'tests/ui/visual.config.ts', src: `
export default defineConfig({
  testDir: './visual',
  outputDir: 'visual-results',
` })}
<p>The visual tests have their own folder and a second config file, so the everyday <code>npx playwright test</code> leaves them out. <code>npm run visual</code> starts the Docker image and runs <code>npx playwright test --config visual.config.ts</code> inside it; <code>--config</code> picks a settings file other than the default. To approve new pictures, <code>npm run visual:update</code> does the same with <code>--update-snapshots</code>.</p>

${table(['Option', 'What it does'], [
  ['`mask: [locator]`', 'Covers changing parts before comparing'],
  ['`maxDiffPixels: 100`', 'Allows up to this many different pixels'],
  ['`maxDiffPixelRatio: 0.01`', 'Allows this share of pixels to differ'],
  ['`fullPage: true`', 'Captures the whole scrollable page'],
  ['`animations: \'disabled\'`', 'Stops animations (already the default for `toHaveScreenshot`)'],
  ['`--update-snapshots`', 'Saves new baselines from this run'],
])}

${testerEye('<p>Visual tests catch what nothing else does: a broken style sheet, overlapping text, a missing icon. They also fail on harmless changes, so keep them few and focused on screens where looks matter, such as a sign-in page or a payment card. Check new baselines by eye; an approved picture of a bug is a test that guards the bug.</p>')}

${predict('A visual test of alice’s credit card passed yesterday. Today the “Last used” date has changed and the test has no mask. What happens?', '<p>It fails, because the pixels of the date differ from the baseline. That is why the real test masks <code>card-last-used</code>.</p>')}

${checkYourself([
  {
    q: 'A designer changed the button colour on purpose. What do you do with the failing visual test?',
    options: ['Delete it', 'Check the new picture by eye, then run with `--update-snapshots`', 'Add `maxDiffPixels: 100000`', 'Mask the button'],
    answer: 1,
    why: '<p>Updating the baseline records the new look as correct. Raising the limit or masking the button would hide future mistakes too.</p>',
  },
  {
    q: 'Why does CardVault run its visual tests inside Playwright’s Docker image?',
    options: ['It is faster', 'So baselines and comparisons come from identical machines, with the same fonts', 'Docker is required for screenshots', 'To avoid the config'],
    answer: 1,
    why: '<p>The same page renders a little differently with other fonts or browser builds. One machine image for everyone removes that difference.</p>',
  },
])}

${doIt({
  task: '<p>Write a visual check of the sign-in form only, with a mask over an element with the test id <code>clock</code>.</p>',
  hint: '<p>Call <code>toHaveScreenshot</code> on a locator, and pass <code>mask</code> a list of locators.</p>',
  answer: '<p><code>await expect(form).toHaveScreenshot(\'sign-in-form.png\', { mask: [page.getByTestId(\'clock\')] });</code>, where <code>form</code> is a locator for the form.</p>',
})}

${interview({
  say: `<p>“In my practice project, Playwright’s toHaveScreenshot compares against a committed baseline, with a diff image in the report on failure. I keep visual checks to a few key screens, prefer element screenshots, mask dynamic content such as dates, and set a small tolerance if needed. Baselines depend on OS, browser and fonts, so we take and compare them inside Playwright’s Docker image, locally and on CI, and intended changes are approved with --update-snapshots and reviewed in the pull request.”</p>`,
  qa: [
    ['How does visual testing work in Playwright?', '<p><code>toHaveScreenshot</code> takes a screenshot, waits until it is stable, and compares it with a saved baseline. The first run saves the baseline. Later runs fail when pixels differ beyond the tolerance, and the report shows expected, actual and diff.</p>'],
    ['How do you handle dynamic content in screenshots?', '<p>Mask it with the <code>mask</code> option, control it (fake clock, mocked data), or screenshot a smaller element that does not contain it. A small <code>maxDiffPixels</code> tolerance can absorb tiny rendering noise.</p>'],
    ['Why might visual tests pass locally and fail on CI?', '<p>Rendering differs between operating systems, browser builds and installed fonts. Baselines should be generated in the same environment that compares them, often a fixed Docker image, and Playwright names baselines per platform for this reason.</p>'],
  ],
})}
`,
};
