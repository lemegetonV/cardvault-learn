// Saving a login: sign in once, write the cookies down, load them later.
type Context = { cookies: Record<string, string> };

function newContext(saved?: string): Context {
  // A new context is empty, unless it starts from saved state.
  return { cookies: saved ? JSON.parse(saved) : {} };
}

function signIn(context: Context) {
  console.log('  signing in through the form (slow)');
  context.cookies['cv_access'] = 'token-for-alice';
}

function isSignedIn(context: Context): boolean {
  return 'cv_access' in context.cookies;
}

// The setup project: sign in once and save.
const setupContext = newContext();
signIn(setupContext);
const file = JSON.stringify(setupContext.cookies); // like storageState({ path })
console.log('saved:', file);

// Each test: a fresh context that starts from the saved file.
for (const name of ['test 1', 'test 2']) {
  const context = newContext(file);
  console.log(name, 'signed in?', isSignedIn(context));
}
console.log('empty context signed in?', isSignedIn(newContext()));
