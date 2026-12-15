// How custom fixtures are built: on demand, once per test, with their own needs.
type Fixture = { needs: string[]; build: () => string };

const fixtures: Record<string, Fixture> = {
  page: { needs: [], build: () => 'a fresh page' },
  api: { needs: [], build: () => 'an API client' },
  loginPage: { needs: ['page'], build: () => 'a LoginPage' },
  customer: { needs: ['api', 'loginPage'], build: () => 'a new customer, signed in' },
};

function runTest(name: string, asks: string[]) {
  console.log(name);
  const built: Record<string, string> = {}; // new for every test
  function get(fixtureName: string): string {
    if (built[fixtureName]) return built[fixtureName]; // once per test
    const fixture = fixtures[fixtureName];
    for (const need of fixture.needs) get(need); // build what it needs first
    built[fixtureName] = fixture.build();
    console.log('  built', fixtureName + ':', built[fixtureName]);
    return built[fixtureName];
  }
  for (const fixtureName of asks) get(fixtureName);
}

runTest('test 1 asks for { customer, loginPage }', ['customer', 'loginPage']);
runTest('test 2 asks for { page }', ['page']);
