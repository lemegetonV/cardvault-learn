// Why more workers make a run shorter, and where it stops helping.
// How long each test takes, in seconds.
const durations = [4, 3, 3, 2, 2, 2, 1, 1];

function runTime(workers: number): number {
  // Each worker is free from a certain second. A test goes to the worker free first.
  const freeAt: number[] = [];
  for (let w = 0; w < workers; w++) freeAt.push(0);
  for (const seconds of durations) {
    const first = freeAt.indexOf(Math.min(...freeAt));
    freeAt[first] = freeAt[first] + seconds;
  }
  return Math.max(...freeAt); // the run ends when the last worker finishes
}

for (const workers of [1, 2, 4, 8]) {
  console.log(workers, 'worker(s):', runTime(workers), 'seconds');
}
