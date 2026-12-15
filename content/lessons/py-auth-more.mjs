import { interview, keyIdea, testerEye, table, sequence, checkYourself, mixUp } from '../../src/components.mjs';
import { predict, doIt } from '../../src/blocks.mjs';

export default {
  minutes: 9,
  lede: 'CardVault’s API tests send a token in a header. That is one way of proving who you are, and interviewers ask about the others: cookies in a browser, OAuth 2.0 when one app acts for a user at another, roles, API keys and Basic auth. This page puts each next to what you already know from <a href="/learn/py-auth/">Authentication and authorisation</a>.',
  body: `
<h2>Tokens in a browser: cookies</h2>
<p>The suite sends the access token itself, in the <code>Authorization</code> header. A web page could do the same, but then the token would sit where the page’s JavaScript can read it, and any script injected into the page could steal it. CardVault’s web app avoids that. When a customer logs in, the web app’s own server keeps the tokens in <strong>cookies</strong>: small values the browser stores and sends back automatically with every request to the same site. The cookies are marked <code>HttpOnly</code>, which means page scripts cannot read them. Every call from the page goes to the web app’s server, which adds the token and passes the call on to the right service.</p>
${table(['', 'Token in a header', 'Token in an HttpOnly cookie'], [
  ['Who sends it', 'The caller’s code, on every request', 'The browser, automatically'],
  ['Readable by page scripts', 'Yes, if the page stores it', 'No'],
  ['Typical user', 'Programs, mobile apps, API tests', 'Web pages'],
  ['Extra risk to test', 'Leaks in logs or storage', 'Forged requests from other sites, so state-changing calls need an anti-forgery check'],
])}
<p>For an API tester the difference is mostly where the token comes from: an API test logs in and sets the header, while a UI test logs in through the page and the browser handles the cookie.</p>

<h2>OAuth 2.0 in one picture</h2>
<p>CardVault has its own login, but interviewers often ask about <strong>OAuth 2.0</strong>, the standard way to let one application act for a user at another without ever seeing the user’s password. “Sign in with” buttons and bank data-sharing apps use it. The most common form, the <strong>authorization code flow</strong>, goes like this:</p>
${sequence({
  id: 'oauth-code',
  label: 'The OAuth 2.0 authorization code flow (general, not CardVault)',
  actors: [
    { id: 'u', label: 'user’s browser', kind: 'plain' },
    { id: 'app', label: 'the app', kind: 'plain' },
    { id: 'as', label: 'authorization server', kind: 'plain' },
    { id: 'api', label: 'the API', kind: 'plain' },
  ],
  steps: [
    { from: 'u', to: 'app', label: 'Sign in with…', note: 'The user wants the app to use their data held somewhere else.' },
    { from: 'app', to: 'u', label: 'go to the login page', kind: 'reply', note: 'The app sends the browser to the authorization server, saying which app it is and what access it wants (the scopes).' },
    { from: 'u', to: 'as', label: 'log in, approve', note: 'The user types their password at the authorization server only, never into the app, and approves the access.' },
    { from: 'as', to: 'u', label: 'back to the app with a code', kind: 'reply', note: 'The browser returns to the app carrying a one-time code.' },
    { from: 'app', to: 'as', label: 'swap code for tokens', note: 'The app’s server exchanges the code, plus its own secret, for an access token and usually a refresh token.' },
    { from: 'app', to: 'api', label: 'call with Bearer token', note: 'From here it looks like CardVault: the access token goes in the Authorization header.' },
  ],
  caption: 'The user’s password goes only to the authorization server. The app ends up with a token limited to the access the user approved.',
})}
<p>Things a tester checks in an OAuth set-up: a code works only once and expires quickly, a token is refused for a scope it was not given, and an expired or revoked token gets 401. Once the token exists, API tests use it exactly as the CardVault suite uses its access token.</p>

<h2>Roles, API keys and Basic auth</h2>
<p>CardVault’s customers all have the same rights, so its rule is ownership. Many systems also have <strong>roles</strong>, such as customer, support agent and admin, and need tests that each role can do only its own actions. Two other ways of authenticating come up often. An <strong>API key</strong> is a long secret string sent in a header, common for program-to-program calls. <strong>Basic auth</strong> sends a username and password in the <code>Authorization</code> header on every request, encoded but not encrypted, so it is only safe over HTTPS. requests supports it with <code>auth=("user", "password")</code>.</p>

${predict('An OAuth app asked only for permission to read a user’s cards. It calls the API to report a card lost with that token. What should happen, and what kind of failure is it?', '<p>A refusal, usually <code>403</code>: the token is genuine, so authentication passes, but it was not given the scope for changing cards. That is authorisation, and it is exactly the kind of case a tester checks in an OAuth set-up.</p>')}

${mixUp('<p>“OAuth is a way to log in.” OAuth is about permission: letting an app act for a user with limited access. Logging in, proving who the user is, happens at the authorization server along the way; standards such as OpenID Connect build sign-in on top of OAuth.</p>')}
${keyIdea('<p>A token in a header suits programs and tests; an HttpOnly cookie suits web pages, because scripts cannot read it. OAuth 2.0 gives an app a limited token without the user’s password. Roles, API keys and Basic auth are other ways to answer the same two questions.</p>')}
${testerEye('<p>Whatever the mechanism, the tests have the same shape: valid, missing, wrong, expired and out-of-scope credentials for authentication, and two users or two roles for authorisation.</p>')}

${checkYourself([
  {
    q: 'Why does CardVault’s web app keep tokens in HttpOnly cookies?',
    options: ['Cookies are faster', 'Scripts in the page cannot read them, so an injected script cannot steal the token', 'Headers do not work in browsers', 'To avoid logging in'],
    answer: 1,
    why: '<p>HttpOnly cookies are sent by the browser but hidden from page scripts. The cost is that state-changing calls need an anti-forgery check, because the browser sends cookies automatically.</p>',
  },
  {
    q: 'In the OAuth authorization code flow, who sees the user’s password?',
    options: ['The app', 'The API', 'Only the authorization server', 'Everyone in the flow'],
    answer: 2,
    why: '<p>The user types the password at the authorization server only. The app receives a one-time code and swaps it for a token.</p>',
  },
])}

${doIt({
  task: '<p>A system has three roles: customer, support agent and admin, and three actions: view own cards, view any customer’s cards, delete a customer. Sketch the table of tests: which cells are allowed?</p>',
  hint: '<p>One row per role, one column per action, and a test for every cell, allowed or refused.</p>',
  answer: '<p>Customer: own cards only. Support agent: own and any customer’s cards, no delete. Admin: all three, if the requirement says so. That is nine tests: six allowed cells and three refusals (the customer’s two and the support agent’s delete). The refusals matter as much as the allowed cells.</p>',
})}

${interview({
  say: `<p>“In my practice project the API tests send a bearer token in the Authorization header, while the web app keeps tokens in HttpOnly cookies so page scripts cannot read them. I can explain OAuth 2.0’s authorization code flow: the user logs in at the authorization server, the app gets a one-time code and swaps it for a token limited to the approved scopes. Testing is the same either way: good, bad, expired and out-of-scope tokens.”</p>`,
  qa: [
    ['What is OAuth 2.0 for?', '<p>Letting one application act for a user at another service without seeing the user’s password. The user logs in at the authorization server, the app receives a code and swaps it for a token limited to the approved scopes, then calls the API with that token.</p>'],
    ['How would you test role-based access?', '<p>A table of roles against actions, with a test per cell: each role is allowed exactly its own actions and refused the rest, including the data of other users with the same role.</p>'],
  ],
})}
`,
};
