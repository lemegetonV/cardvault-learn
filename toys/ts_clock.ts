// A fake clock: the test decides what time it is.
let now = 0; // milliseconds since the page opened

function fastForward(ms: number) {
  now = now + ms;
}

// The page's rule: warn after 14 minutes, sign out after 15.
function sessionState(): string {
  const minutes = now / 60_000;
  if (minutes >= 15) return 'signed out';
  if (minutes >= 14) return 'warning shown';
  return 'signed in';
}

console.log('start:        ', sessionState());
fastForward(13 * 60_000);
console.log('after 13 min: ', sessionState());
fastForward(1 * 60_000);
console.log('after 14 min: ', sessionState());
fastForward(1 * 60_000);
console.log('after 15 min: ', sessionState());
