// A pretend browser. Each context is like a new private window
// with its own cookies; nothing is shared between contexts.
class Context {
  cookies: Record<string, string> = {};

  signIn(user: string): void {
    this.cookies['session'] = 'signed-in-as-' + user;
  }
}

class Browser {
  newContext(): Context {
    return new Context();
  }
}

const browser = new Browser(); // started once: the slow part

// Test 1 gets its own context and signs in as alice.
const test1 = browser.newContext();
test1.signIn('alice');
console.log('test 1 cookies:', test1.cookies);

// Test 2 gets a fresh context: alice's sign-in is not there.
const test2 = browser.newContext();
console.log('test 2 cookies:', test2.cookies);
