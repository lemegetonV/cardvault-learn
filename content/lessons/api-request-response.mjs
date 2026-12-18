import { interview, checkYourself, tryIt, keyIdea, mixUp, code } from '../../src/components.mjs';
import { walk, predict, doIt, w } from '../../src/blocks.mjs';
import { requestResponse } from '../diagrams/api.mjs';

export default {
  minutes: 8,
  lede: 'When alice presses Sign in, the web app sends one message to the Login service and gets one message back. Every API test you will write does the same thing: send a message like that, then check the answer. This page takes one of those messages apart.',
  body: `
<h2>Why this matters</h2>
<p>A screen hides what really happens. When alice signs in, she sees a spinner and then her wallet. Underneath, a program sent a ${w('request')} and a service sent back a ${w('response')}. An API test skips the screen and talks to the service directly, so it is fast, and it can check exactly what came back.</p>
<p>So before writing any test, you need to read these two messages fluently. They always have the same parts.</p>

<h2>One request, one response</h2>
<p>Press <b>Start</b> to build the sign-in request and its answer one part at a time.</p>
${walk({
  id: 'request-response',
  svg: requestResponse(),
  steps: [
    { title: 'Method and address', note: 'The ' + w('method') + ' says what kind of thing you want: `POST` means “do something with what I send”. The address says where: `/v1/auth/login` on the Login service. Together they are one ' + w('endpoint') + '.' },
    { title: 'Headers', note: 'A ' + w('header') + ' is a named line of extra information. `Content-Type: application/json` tells the service the body is JSON.' },
    { title: 'The body', note: 'The data you send, written as ' + w('json') + ': a username and a password. A `GET` request usually has no body.' },
    { title: 'The service decides', note: 'The Login service checks the password against what it stored. It never sends the password back.' },
    { title: 'The status code', note: 'The ' + w('status code') + ' comes first in the answer. `200` means it worked.' },
    { title: 'The response body', note: 'The data that came back, also JSON. Here it holds an ' + w('token', 'access token') + ' that alice’s later requests carry to prove who she is.' },
  ],
  caption: 'A request has a method, an address, headers and sometimes a body. A response has a status code, headers and usually a body.',
})}
<p>The status code is a three-digit number, and its first digit tells you the family:</p>
<ul>
<li><code>2xx</code>: it worked. <code>200</code> OK, <code>201</code> created, <code>204</code> worked with nothing to send back.</li>
<li><code>4xx</code>: <strong>your request</strong> was wrong. <code>401</code> you are not signed in, <code>403</code> signed in but not allowed, <code>404</code> not found, <code>422</code> the data breaks a rule.</li>
<li><code>5xx</code>: <strong>the service</strong> failed. A test should never accept one of these as normal.</li>
</ul>
${mixUp('<p>“A 4xx means the app is broken.” Not at all. When you send a wrong password, <code>401</code> is the <strong>correct</strong> answer, and a test can expect it. A bug is when the answer does not match what the app promises, whatever the number.</p>')}

<h2>Try it on the live app</h2>
<p>These boxes send real requests to CardVault on ${w('stage')}. Send them in order. The first logs alice in, and the page keeps her token as <code>{{token}}</code> for the second. Before you press Send each time, guess the status code.</p>
${tryIt({ requests: [
  { label: 'Log in as alice', note: 'Expect `200` and a body with `access_token`.', method: 'POST', service: 'auth', path: '/v1/auth/login', body: { username: 'alice', password: 'CardVault-Demo-1' } },
  { label: 'List her cards, with the token', note: 'Expect `200` and her four cards in `items`.', method: 'GET', service: 'cards', path: '/v1/cards', headers: { Authorization: 'Bearer {{token}}' } },
  { label: 'The same request with no token', note: 'Expect `401`.', method: 'GET', service: 'cards', path: '/v1/cards' },
] })}
<p>The third request is the same as the second without its <code>Authorization</code> header. Here is the real answer it gets:</p>
${code({ lang: 'text', title: 'Real answer to request 3 (the id shortened)', src: `401
{"error_code":"UNAUTHORIZED","message":"A customer bearer token is required","correlation_id":"5a92c366-…"}` })}
<p>Notice the body even on an error. CardVault always answers with an <code>error_code</code>, a short fixed name that a test can check, and a <code>message</code> written for people.</p>
${predict('You send the login request with an empty username. Which family does the status code come from, and why?', '<p>The <code>4xx</code> family: the request itself is wrong. CardVault answers <code>422</code> with <code>"error_code": "VALIDATION_ERROR"</code> and a <code>details</code> list that names the field (<code>"String should have at least 1 character"</code>). The password is never even checked.</p>')}

${keyIdea('<p>Every API test is the same two moves: send a request with a method, an address, headers and maybe a body, then check the response’s status code and the body.</p>')}

${checkYourself([
  {
    q: 'A test sends a correct login and gets `500`. What does that tell you?',
    options: ['The password was wrong', 'The service failed while handling a valid request', 'The test forgot the token', 'Nothing: 500 is a normal answer'],
    answer: 1,
    why: '<p>A <code>5xx</code> means the service itself failed, so this is worth a bug report. A wrong password gives <code>401</code>, a missing token also gives <code>401</code>, and no <code>5xx</code> is ever a normal answer.</p>',
  },
  {
    q: 'Which part of the request tells the Cards service who is asking?',
    options: ['The method', 'The address', 'The `Authorization` header with the token', 'The status code'],
    answer: 2,
    why: '<p>The token in the <code>Authorization</code> header proves who you are. The method and address say what you want, and the status code is part of the response, not the request.</p>',
  },
])}

${doIt({
  task: '<p>In the Try it box above, change the cards request’s address to <code>/v1/cards/not-a-card</code> and send it with the token. Which status code comes back, and what does its body say?</p>',
  hint: '<p>Log in first, so <code>{{token}}</code> has a value. Read the <code>error_code</code>, not only the number.</p>',
  answer: '<p><code>422</code> with <code>"error_code": "VALIDATION_ERROR"</code>, not <code>404</code>. The Cards service expects a card id in a fixed format, so it refuses <code>not-a-card</code> before looking anything up. A well-formed id that does not exist would get <code>404</code>.</p>',
})}

${interview({
  say: `<p>“In my practice project I explain it simply: an API test sends a request and checks the response. A request has a method, an address, headers and sometimes a JSON body; the response has a status code, headers and a body. I check the status code first, then the fields in the body, and for errors the error code rather than the message text, because the code is a fixed contract and the message is for people.”</p>`,
  qa: [
    ['What is the difference between 401 and 403?', '<p><code>401</code> means the service does not know who you are: no token, or a bad one. <code>403</code> means it knows who you are, but you are not allowed to do this.</p>'],
    ['Why check error_code instead of the message?', '<p>The message is for people and may be reworded or translated. The error code is a fixed name that programs rely on, so a test that checks it does not break when the wording changes.</p>'],
  ],
})}
`,
};
