// A pretend set of environment variables. In a real run this is process.env.
const env: Record<string, string | undefined> = {};

// "??" means: if the left side is missing, use the value on the right.
let BASE_URL = env.BASE_URL ?? 'http://localhost:3000';
console.log('no BASE_URL set:', BASE_URL);

// Now someone starts the run with BASE_URL=https://cardvault.example.com
env.BASE_URL = 'https://cardvault.example.com';
BASE_URL = env.BASE_URL ?? 'http://localhost:3000';
console.log('BASE_URL set:   ', BASE_URL);
