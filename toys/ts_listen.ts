// A pretend page that tells its listeners when a server answer arrives.
const listeners: ((url: string) => void)[] = [];
function serverAnswers(url: string) {
  listeners.forEach((listen) => listen(url));
}

// Like page.waitForResponse: a promise that resolves on the next answer, or gives up.
function waitForResponse(timeout: number): Promise<string> {
  return new Promise((resolve) => {
    listeners.push((url) => resolve('got ' + url));
    setTimeout(() => resolve(`no answer within ${timeout} ms`), timeout);
  });
}

// Clicking "Load more" makes the server answer almost at once.
function clickLoadMore() {
  serverAnswers('/api/wallet/transactions?cursor=abc');
}

async function main() {
  // Right: start listening, click, then await.
  const answer = waitForResponse(500);
  clickLoadMore();
  console.log('listen first:', await answer);

  // Wrong: click first, then start listening. The answer has already gone by.
  clickLoadMore();
  console.log('listen late: ', await waitForResponse(500));
}
main();
