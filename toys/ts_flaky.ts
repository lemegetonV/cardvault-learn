// Why a check-once test is flaky: the data arrives at a different time on each run.
// One number per run: how many milliseconds the cards took to appear.
const arrivalTimes = [120, 80, 950, 60, 300, 1400, 90, 200, 70, 110];

// Checks once, 100 ms after the page opened.
function checkOnce(arrivesAt: number): boolean {
  const checkAt = 100;
  return arrivesAt <= checkAt;
}

// Keeps checking until the cards appear or the time limit runs out.
function webFirst(arrivesAt: number): boolean {
  const timeout = 5000;
  return arrivesAt <= timeout;
}

let oncePassed = 0;
let webFirstPassed = 0;
for (const arrivesAt of arrivalTimes) {
  if (checkOnce(arrivesAt)) oncePassed++;
  if (webFirst(arrivesAt)) webFirstPassed++;
}
console.log('check once:', oncePassed, 'of', arrivalTimes.length, 'runs passed');
console.log('web-first: ', webFirstPassed, 'of', arrivalTimes.length, 'runs passed');
