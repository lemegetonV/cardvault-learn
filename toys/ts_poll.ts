// expect.poll: call a function again and again until its answer is right.
// The purchase reaches the transaction list a moment after it is made,
// so the first two calls still count 0 transactions.
const answers = [0, 0, 1];
let calls = 0;

function countTransactions(): number {
  const count = answers[Math.min(calls, answers.length - 1)];
  calls++;
  console.log('  call', calls, 'counts', count);
  return count;
}

function poll(fn: () => number, expected: number, maxCalls: number): string {
  for (let i = 0; i < maxCalls; i++) {
    if (fn() === expected) return 'passed';
  }
  return 'failed: never got ' + expected;
}

console.log('check once:', countTransactions() === 1 ? 'passed' : 'failed');
calls = 0;
console.log('poll:', poll(countTransactions, 1, 5));
