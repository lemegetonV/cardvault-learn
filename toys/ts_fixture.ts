// How a Playwright fixture works: set up, hand the value to the test with use(), clean up.
async function pageFixture(use: (page: string) => Promise<void>) {
  console.log('fixture: open a new context and page');
  await use('a fresh page');
  console.log('fixture: close the context');
}

async function myTest(page: string) {
  console.log('  test runs with', page);
}

async function main() {
  await pageFixture(myTest);
}
main();
