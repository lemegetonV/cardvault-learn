// A pretend browser page: each method takes a moment, so it returns a Promise.
const page = {
  url: '/login',
  goto(path: string): Promise<string> {
    return new Promise((resolve) => {
      setTimeout(() => {
        this.url = path;
        resolve(path);
      }, 100);
    });
  },
  heading(): Promise<string> {
    return new Promise((resolve) => {
      setTimeout(() => {
        const text = this.url === '/wallet' ? 'Checkout wallet' : 'Sign in';
        resolve(text);
      }, 40);
    });
  },
};

function withoutAwait(): void {
  const title = page.heading();
  console.log('without await:', title);
}

async function withAwait(): Promise<void> {
  await page.goto('/wallet');
  const title = await page.heading();
  console.log('with await:   ', title);
}

withoutAwait();
withAwait();
