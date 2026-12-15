// alice's Cards page: four cards, each with its own Reissue button.
const buttons = [
  { name: 'Reissue', card: '4417' },
  { name: 'Reissue', card: '2045' },
  { name: 'Reissue', card: '7380' },
  { name: 'Reissue', card: '5521' },
];

// Like Playwright, refuse to act when a description matches more than one thing.
function clickOne(matches: { name: string; card: string }[]): string {
  if (matches.length !== 1) {
    throw new Error(`strict mode violation: resolved to ${matches.length} elements`);
  }
  return 'clicked Reissue on ' + matches[0].card;
}

try {
  console.log(clickOne(buttons.filter((b) => b.name === 'Reissue')));
} catch (error) {
  console.log((error as Error).message);
}

// Narrow first: only the button inside the card ending 4417.
console.log(clickOne(buttons.filter((b) => b.name === 'Reissue' && b.card === '4417')));
