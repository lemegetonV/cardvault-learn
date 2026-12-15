// A pretend status badge: it says PENDING, then the wallet confirms the card.
const badge = { text: 'PENDING' };
setTimeout(() => { badge.text = 'ENROLLED'; }, 400);

const sleep = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms));

// A plain check: looks once.
function checkOnce(expected: string): string {
  return badge.text === expected ? 'passed' : `failed: got ${badge.text}`;
}

// A web-first check: looks again until it matches or the timeout runs out.
async function toHaveText(expected: string, timeout = 5000): Promise<string> {
  const start = Date.now();
  while (Date.now() - start < timeout) {
    if (badge.text === expected) return 'passed';
    await sleep(100);
  }
  return `failed after ${timeout} ms: got ${badge.text}`;
}

async function main() {
  console.log('check once:', checkOnce('ENROLLED'));
  console.log('web-first: ', await toHaveText('ENROLLED'));
}
main();
