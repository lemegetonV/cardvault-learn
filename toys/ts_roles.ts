// A pretend page: each element has its HTML tag and the text a person sees.
interface Element {
  tag: string;
  text: string;
}

const page: Element[] = [
  { tag: 'h1', text: 'Cards' },
  { tag: 'a', text: 'Transactions' },
  { tag: 'button', text: 'Report lost' },
  { tag: 'button', text: 'Reissue' },
  { tag: 'button', text: 'Close card' },
];

// Every tag has a role: what kind of thing it is for a screen reader or a test.
const ROLES: Record<string, string> = { h1: 'heading', a: 'link', button: 'button' };

function getByRole(role: string, name?: string): Element[] {
  return page.filter((el) => ROLES[el.tag] === role && (name === undefined || el.text === name));
}

console.log('buttons:', getByRole('button').length);
console.log('the Reissue button:', getByRole('button', 'Reissue'));
console.log('a heading called Cards:', getByRole('heading', 'Cards').length);
