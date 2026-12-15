const username: string = 'alice';
const limitInCents: number = 500000; // $5,000.00: money is kept in cents
const inWallet: boolean = true;
let attempts = 0; // TypeScript works out the type (number) by itself
attempts = attempts + 1;

console.log(`${username} has signed in ${attempts} time(s)`);
console.log('limit in cents:', limitInCents, '| in the wallet?', inWallet);

const lastFours: string[] = ['4417', '2045', '7380', '5521'];
console.log('first card:', lastFours[0], '| cards:', lastFours.length);

interface Card {
  last4: string;
  product: string;
  available: number;
}
const card: Card = { last4: '4417', product: 'CREDIT', available: 500000 };
console.log('product:', card.product);
