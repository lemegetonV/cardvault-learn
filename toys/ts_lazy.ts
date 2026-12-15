// A pretend page whose content changes over time.
const page = { headings: ['Loading cards'] };

// A locator is a description, not a result: it searches each time it is used.
const heading = () => page.headings[0];

// A plain value is a snapshot, taken once.
const snapshot = page.headings[0];

page.headings = ['Cards']; // the data has loaded and the page has changed

console.log('locator now finds:', heading());
console.log('snapshot still says:', snapshot);
