import { interview, checkYourself, table, keyIdea, shot, testerEye, mixUp, tryIt, watchIt } from '../../src/components.mjs';
import { walk, runPy, predict, doIt, w } from '../../src/blocks.mjs';
import { loginWalk } from '../diagrams/journeys.mjs';

export default {
  minutes: 9,
  lede: 'Every other feature depends on knowing who the customer is. This page follows one sign-in from the browser to the first screen of cards, explains how access and refresh tokens work, and lets you test token expiry in Python.',
  body: `
<h2>Why sign-in uses tokens</h2>
<p>The Cards service must only ever show alice her own cards. Backend services never see the sign-in form; each ${w('request')} just arrives over HTTP. So every call must carry proof of who sent it.</p>
<p>That proof is an ${w('token')}: a signed ${w('jwt')} that the Login service hands out after a correct password. Think of a wristband at an event. You show your ticket once at the gate, get a wristband, and every stall checks it without calling the gate again.</p>

${shot({ src: 'login.png', alt: 'The CardVault sign-in page with username and password fields.', caption: 'Where the journey starts: the sign-in screen in the web app.' })}

<h2>Six steps from the form to your cards</h2>
<p>Press <b>Start</b> to follow alice from typing her password to seeing her cards. Watch how the ${w('bff')} keeps both tokens out of browser scripts inside an ${w('httponly cookie')}.</p>
${walk({
  id: 'login-walk',
  svg: loginWalk(),
  steps: [
    {
      title: 'Browser sends the form to the BFF',
      note: 'alice types her username and password and clicks **Sign in**. The browser posts them to the web app’s server part (the BFF at `POST /api/auth/login`), never straight to a backend service.',
    },
    {
      title: 'BFF asks the Login service',
      note: 'The BFF forwards the username and password to `POST /v1/auth/login` on `auth-service`. A wrong password or unknown username both return `401 INVALID_CREDENTIALS`; five failures in a row lock that username for 15 minutes (`423 ACCOUNT_LOCKED`).',
    },
    {
      title: 'Login returns two tokens',
      note: 'A correct password returns `200` with an **access token** (`expires_in: 900`, 15 minutes), a **refresh token** (`refresh_expires_in: 604800`, 7 days), `token_type: "Bearer"` and `customer_id`.',
    },
    {
      title: 'BFF stores them in HttpOnly cookies',
      note: 'The BFF saves the access token in `cv_access` (900 s) and the refresh token in `cv_refresh` (604800 s), both marked `HttpOnly`. Page JavaScript cannot read them, and the browser only receives `customer_id` and `session_expires_in`.',
    },
    {
      title: 'Browser opens Cards; BFF adds Bearer',
      note: 'When alice opens Cards, her browser sends the cookie automatically. The BFF reads `cv_access` and forwards `GET /v1/cards` with an `Authorization: Bearer ...` header to `card-service`.',
    },
    {
      title: 'Cards checks the signature locally',
      note: 'Login signs every token with a **private key** that only Login has. It publishes the matching **public key** at `/.well-known/jwks.json`: that key can check a signature but cannot make one. Cards keeps a copy and checks the token’s signature and expiry itself, with no extra call to Login. It reads `customer_id` from the token and returns `200` with only alice’s cards.',
    },
  ],
  caption: 'Green is CardVault Bank; plain boxes are the customer’s browser. Dashed arrows are replies or cached public keys.',
})}

<h2>What each request returns</h2>
<p>As a tester, these are the answers you check first. The codes are the ones from <a href="/learn/behind-the-screens/#status-codes">Status codes you will see</a>, plus <code>423</code>, Locked:</p>
${table(['Situation', 'Status', 'Error code'], [
  ['Correct username and password on `POST /v1/auth/login`', '`200`', 'Returns `access_token` (`900` s) and `refresh_token` (`604800` s)'],
  ['Wrong password or unknown username', '`401`', '`INVALID_CREDENTIALS`'],
  ['Sixth attempt while locked (after 5 failures)', '`423`', '`ACCOUNT_LOCKED`'],
  ['Another customer’s card on `GET /v1/cards/{card_id}`', '`404`', '`CARD_NOT_FOUND`'],
])}
<p>Missing, made-up, expired and reused tokens each have their own answer too. <a href="/learn/py-auth/">Authentication and authorisation</a> tests them one by one.</p>
<p>A ${w('refresh token')} lasts 604800 seconds (7 days) and rotates on every use. At 14 minutes (60 seconds left), the web app warns alice and offers <strong>Stay signed in</strong>, which calls the BFF’s <code>/api/auth/refresh</code>, passed on as <code>POST /v1/auth/refresh</code>. Each new refresh token belongs to the same sign-in, and Login treats every token from that sign-in as one group, a token family. Reusing an old refresh token cancels the whole family, so the customer must sign in again. Logging out goes the same way to <code>POST /v1/auth/logout</code>, which returns <code>204</code>, No Content: it worked, with nothing to send back.</p>
${mixUp('<p>“Asking for bob’s card with alice’s token returns <code>403 Forbidden</code>.” In CardVault it returns <code>404 CARD_NOT_FOUND</code>, the same answer as a card that does not exist, so nobody can probe card IDs.</p>')}

<h2>Try it small: the token clock</h2>
<p>This plain-Python script uses CardVault’s real lifetimes: <code>900</code> seconds for an access token, <code>604800</code> seconds for a refresh token, and a UI warning with <code>60</code> seconds left. Press <b>Run</b> to see what happens as time passes.</p>
${runPy({
  file: 'token_clock.py',
  output: `Just signed in  (     0 s) -> access: OK (900 s left) | refresh: OK (604800 s left)
At 14 minutes   (   840 s) -> access: OK (60 s left, show warning) | refresh: OK (603960 s left)
At 15 minutes   (   900 s) -> access: 401 TOKEN_EXPIRED | refresh: OK (603900 s left)
At 1 day        ( 86400 s) -> access: 401 TOKEN_EXPIRED | refresh: OK (518400 s left)
At 7 days       (604800 s) -> access: 401 TOKEN_EXPIRED | refresh: 401 REFRESH_TOKEN_EXPIRED`,
  task: '<p>Press <b>Edit the code</b> and change <code>("At 15 minutes", 900)</code> to <code>("At 15 minutes", 899)</code>. Run it again: <code>access: OK (1 s left, show warning)</code>. At <code>899</code> seconds the token still works; at <code>900</code> seconds it returns <code>401 TOKEN_EXPIRED</code>.</p>',
})}
${predict('In the toy, change `("At 7 days", 604800)` to `("At 7 days", 604799)`. What prints for `access` and `refresh`?', '<p><code>access: 401 TOKEN_EXPIRED | refresh: OK (1 s left)</code>. The access token expired days earlier, but the refresh token is still valid for one last second, so calling <code>/v1/auth/refresh</code> succeeds.</p>')}

<h2>See it on the live app</h2>
<p>Send these calls in order against the ${w('stage')} server to see the same responses the BFF gets.</p>
${tryIt({ title: 'Try it: sign in, then show the token', requests: [
  { label: 'Sign alice in', note: 'Expect `200` with `access_token`, `refresh_token`, `expires_in: 900`, `refresh_expires_in: 604800` and her `customer_id`. The panel saves the access token as `{{token}}`.', method: 'POST', service: 'auth', path: '/v1/auth/login', body: { username: 'alice', password: 'CardVault-Demo-1' } },
  { label: 'Ask Login who the token belongs to', note: 'Expect `200` with alice’s `customer_id`, `username` and `display_name`.', method: 'GET', service: 'auth', path: '/v1/auth/me', headers: { Authorization: 'Bearer {{token}}' } },
  { label: 'Ask Cards with the token', note: 'Expect `200` and only alice’s cards in `items`.', method: 'GET', service: 'cards', path: '/v1/cards', headers: { Authorization: 'Bearer {{token}}' } },
  { label: 'Ask Cards with no token', note: 'Expect `401` with `UNAUTHORIZED`: no Bearer token was sent.', method: 'GET', service: 'cards', path: '/v1/cards' },
  { label: 'Ask Cards with a made-up token', note: 'Expect `401` with `TOKEN_INVALID`: the signature check fails.', method: 'GET', service: 'cards', path: '/v1/cards', headers: { Authorization: 'Bearer not-a-real-token' } },
  { label: 'Ask for one of bob’s cards with alice’s token', note: 'Expect `404` with `CARD_NOT_FOUND`. CardVault does not reveal that the card exists.', method: 'GET', service: 'cards', path: '/v1/cards/ca4d0000-b0b0-4000-8000-000000000001', headers: { Authorization: 'Bearer {{token}}' } },
] })}
${watchIt({ intro: 'These buttons run the real sign-in and refresh tests on the live lab, using a fresh customer where needed so alice’s account is never locked.', runs: [
  { api: 'tests/test_login.py::test_login_with_correct_password_returns_a_token', label: 'API: sign in and get a token' },
  { api: 'tests/test_login.py::test_refresh_gives_new_tokens_and_the_old_refresh_token_stops_working', label: 'API: refresh the session' },
  { ui: 'tests/sign-in.spec.ts:4', label: 'Browser: alice signs in', title: 'alice signs in and sees her wallet' },
] })}

${keyIdea('<p>Sign in once to get a 900-second access token and a 604800-second refresh token. The BFF hides both in HttpOnly cookies, adds the Bearer header on backend calls, and each service checks the token locally.</p>')}
${testerEye('<p>Always test unknown usernames against wrong passwords (both must give <code>401 INVALID_CREDENTIALS</code>), lockout on the sixth try (<code>423 ACCOUNT_LOCKED</code>), missing or forged tokens (<code>401</code>), refresh-token reuse (<code>401 REFRESH_TOKEN_REUSED</code>), and cross-customer reads (<code>404 CARD_NOT_FOUND</code>).</p>')}

${checkYourself([
  {
    q: 'Why does Cards not call the Login service on every `GET /v1/cards` request?',
    options: [
      'Cards trusts the customer ID sent by the browser',
      'Cards verifies the JWT signature and expiry locally using Login’s cached public key',
      'The BFF already checked the password on that request',
      'Cards stores every customer’s password hash',
    ],
    answer: 1,
    why: '<p>Login signs each access token with its private key and publishes the public key at <code>/.well-known/jwks.json</code>. Cards caches that key and checks every token itself. It never trusts a raw browser ID or holds passwords.</p>',
  },
  {
    q: 'What happens if a refresh token is sent to `POST /v1/auth/refresh` a second time after it was already used?',
    options: [
      'It returns the same access token again',
      'It returns `204` and signs out only that tab',
      'It returns `401 REFRESH_TOKEN_REUSED` and revokes the whole session’s token family',
      'It locks the customer’s password for 15 minutes',
    ],
    answer: 2,
    why: '<p>Refresh tokens rotate on every use. Presenting an already-used token is treated as possible theft, so Login revokes the whole family and returns <code>401 REFRESH_TOKEN_REUSED</code>. Password lockout is separate and happens on login failures.</p>',
  },
  {
    q: 'Why does the BFF keep tokens in HttpOnly cookies instead of handing them to browser JavaScript?',
    options: [
      'Cookies can hold more text than JSON responses',
      'Backend services only accept cookies',
      'Page JavaScript cannot read HttpOnly cookies, so a malicious script cannot steal the tokens',
      'HttpOnly cookies never expire',
    ],
    answer: 2,
    why: '<p>HttpOnly stops scripts on the page from reading the token values. Backend services expect an <code>Authorization: Bearer</code> header, which the BFF adds from the cookie, and the cookies still expire after 900 s and 604800 s.</p>',
  },
])}

${doIt({
  task: '<p>In <code>token_clock.py</code>, add <code>("At 10 minutes", 600)</code> to <code>CHECKPOINTS</code> and change <code>("At 15 minutes", 900)</code> to <code>("At 15 minutes", 899)</code>. Predict which rows show the warning, then press <b>Run</b>.</p>',
  hint: '<p>The warning appears only when <code>access_left</code> is between <code>1</code> and <code>60</code> seconds inclusive.</p>',
  answer: `<pre><code>At 10 minutes   (   600 s) -&gt; access: OK (300 s left) | refresh: OK (604200 s left)
At 14 minutes   (   840 s) -&gt; access: OK (60 s left, show warning) | refresh: OK (603960 s left)
At 15 minutes   (   899 s) -&gt; access: OK (1 s left, show warning) | refresh: OK (603901 s left)</code></pre><p>At 10 minutes (300 s left) there is no warning. Both <code>840 s</code> (60 s left) and <code>899 s</code> (1 s left) fall inside the 60-second warning window.</p>`,
})}

${interview({
  say: `<p>“In my practice project, signing in works like this: the browser sends credentials to the web app’s BFF, which calls the auth service. Auth returns a 900-second JWT access token and a 7-day rotating refresh token. The BFF stores both in HttpOnly cookies and sends the access token as a Bearer header to backend services. Each service verifies the signature locally with auth’s public key. Five wrong passwords lock the username for 15 minutes.”</p>`,
  qa: [
    ['What is the difference between 401 and 403, and why does CardVault return 404 for another customer’s card?', '<p><code>401</code> means unauthenticated (no token, invalid or expired). <code>403</code> means authenticated but not allowed. For another customer’s card, CardVault returns <code>404 CARD_NOT_FOUND</code> so callers cannot tell whether an ID exists.</p>'],
    ['How do you test refresh-token rotation?', '<p>Log in, call <code>POST /v1/auth/refresh</code> once and check <code>200</code> with a working new access token, then send the old refresh token again and assert <code>401 REFRESH_TOKEN_REUSED</code>.</p>'],
    ['Why must an unknown username return the same error as a wrong password?', '<p>If unknown usernames returned a different status or error code, an attacker could discover which accounts exist. CardVault returns <code>401 INVALID_CREDENTIALS</code> for both and even counts failed attempts on unknown usernames.</p>'],
  ],
})}
`,
};
