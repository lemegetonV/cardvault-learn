// A pretend Sign in button that is disabled while the page is still loading.
const button = { enabled: false };
setTimeout(() => { button.enabled = true; }, 300); // ready after 300 ms

const sleep = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms));

// Click at once: fails if the button is not ready yet.
function clickNow(): string {
  return button.enabled ? 'clicked' : 'failed: the button is disabled';
}

// Auto-waiting: check again and again until it is ready, up to a timeout.
async function clickWhenReady(timeout: number): Promise<string> {
  const start = Date.now();
  while (Date.now() - start < timeout) {
    if (button.enabled) return 'clicked after waiting';
    await sleep(50);
  }
  return `failed: still disabled after ${timeout} ms`;
}

async function main() {
  console.log('click now:', clickNow());
  console.log('auto-wait:', await clickWhenReady(5000));
}
main();
