// Diagrams for Part 3, API testing with pytest. Each returns an SVG string.
import { arrow, box, text, svg } from '../../src/components.mjs';
import { at } from '../../src/blocks.mjs';

const card = (x, y, w, h, title) => `<rect class="box-plain" x="${x}" y="${y}" width="${w}" height="${h}" rx="12"/>`
  + text(x + 16, y + 26, title, 't-lg', 'start');
const mono = (x, y, s) => text(x, y, s, 't-mono', 'start');

/** One request to the Login service and its response, built up part by part. */
export function requestResponse() {
  const W = 880, H = 300;
  let b = '';
  b += card(20, 20, 330, 250, 'The request');
  b += card(530, 20, 330, 250, 'The response');
  b += at(1, mono(36, 66, 'POST /v1/auth/login') + text(36, 86, 'method and address', 't-sm', 'start'));
  b += at(2, mono(36, 122, 'Content-Type: application/json') + text(36, 142, 'a header', 't-sm', 'start'));
  b += at(3, mono(36, 178, '{"username": "alice",') + mono(36, 196, ' "password": "CardVault-Demo-1"}') + text(36, 216, 'the body, in JSON', 't-sm', 'start'));
  b += at(4, arrow([[350, 110], [384, 110]]) + box(388, 80, 104, 140, 'Login', { kind: 'bank', sub: 'service' })
    + arrow([[492, 190], [526, 190]]));
  b += at(5, mono(546, 66, '200 OK') + text(546, 86, 'the status code', 't-sm', 'start'));
  b += at(6, mono(546, 122, '{"access_token": "eyJhbGci…",') + mono(546, 140, ' "token_type": "Bearer",') + mono(546, 158, ' "expires_in": 900, …}')
    + text(546, 178, 'the body: the token', 't-sm', 'start'));
  return svg(W, H, 'A request on the left: method and address POST /v1/auth/login, a Content-Type header, and a JSON body with alice’s username and password. It goes to the Login service, which sends back a response on the right: status 200 OK and a JSON body with an access token of type Bearer that expires in 900 seconds.', b);
}

/** What happens when you type pytest: find, run, check, report. */
export function pytestRun() {
  const W = 880, H = 250;
  let b = '';
  b += at(1, box(20, 90, 150, 70, 'pytest', { kind: 'plain', sub: 'you type it' }));
  b += at(2, arrow([[170, 125], [212, 125]]) + box(216, 90, 170, 70, 'Find the tests', { kind: 'plain', sub: 'test_*.py · test_*()' }));
  b += at(3, arrow([[386, 125], [428, 125]]) + box(432, 90, 170, 70, 'Run each one', { kind: 'bank', sub: 'request · answer' }));
  b += at(4, arrow([[602, 110], [652, 60]]) + box(656, 26, 200, 64, 'Every assert true', { kind: 'bank', sub: 'PASSED' })
    + arrow([[602, 140], [652, 190]], 'ln-stop') + box(656, 160, 200, 64, 'An assert false', { kind: 'stop', sub: 'FAILED, with the values' }));
  return svg(W, H, 'pytest finds every file named test_ something and every function in it named test_ something, runs each one, and reports PASSED when every assert is true or FAILED, with the values involved, at the first assert that is false.', b);
}
