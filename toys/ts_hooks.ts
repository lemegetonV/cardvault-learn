// A tiny test runner that runs hooks in the same order as Playwright Test.
type Fn = () => void;
const hooks = { beforeAll: [] as Fn[], beforeEach: [] as Fn[], afterEach: [] as Fn[], afterAll: [] as Fn[] };
const tests: { name: string; body: Fn }[] = [];

hooks.beforeAll.push(() => console.log('beforeAll: once, before the first test'));
hooks.beforeEach.push(() => console.log('  beforeEach: sign in'));
hooks.afterEach.push(() => console.log('  afterEach: tidy up'));
hooks.afterAll.push(() => console.log('afterAll: once, after the last test'));
tests.push({ name: 'shows the cards', body: () => console.log('    test: shows the cards') });
tests.push({ name: 'shows the heading', body: () => console.log('    test: shows the heading') });

hooks.beforeAll.forEach((h) => h());
for (const t of tests) {
  hooks.beforeEach.forEach((h) => h());
  t.body();
  hooks.afterEach.forEach((h) => h());
}
hooks.afterAll.forEach((h) => h());
