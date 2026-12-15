function dollars(cents: number): string {
  return `$${(cents / 100).toFixed(2)}`;
}
console.log('available:', dollars(412550));

// The same function, written as an arrow function.
const dollarsArrow = (cents: number): string => `$${(cents / 100).toFixed(2)}`;
console.log('limit:', dollarsArrow(500000));

const lastFours: string[] = ['4417', '2045', '7380', '5521'];
for (const last4 of lastFours) {
  if (last4 === '4417') {
    console.log(last4, 'is the main credit card');
  } else {
    console.log(last4);
  }
}
