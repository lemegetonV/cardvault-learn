// How a screenshot comparison works, with a picture five pixels wide.
type Picture = string[];

function compare(expected: Picture, actual: Picture, mask: number[] = []): string {
  let different = 0;
  for (let i = 0; i < expected.length; i++) {
    if (mask.includes(i)) continue; // masked pixels are covered in both pictures
    if (expected[i] !== actual[i]) different++;
  }
  return different === 0 ? 'pass' : `fail: ${different} pixel(s) different`;
}

// The baseline: white page, a blue button (pixels 1 and 2), a date (pixel 4).
const baseline = ['white', 'blue', 'blue', 'white', '1 May'];

console.log('same page:    ', compare(baseline, ['white', 'blue', 'blue', 'white', '1 May']));
console.log('red button:   ', compare(baseline, ['white', 'red', 'red', 'white', '1 May']));
console.log('new date:     ', compare(baseline, ['white', 'blue', 'blue', 'white', '2 May']));
console.log('date, masked: ', compare(baseline, ['white', 'blue', 'blue', 'white', '2 May'], [4]));
