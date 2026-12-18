import { code, interview, keyIdea, testerEye, table, sequence, tryIt, checkYourself, mixUp } from '../../src/components.mjs';
import { runPy, predict, doIt } from '../../src/blocks.mjs';

export default {
  minutes: 11,
  lede: 'Two questions guard every API call: who are you, and are you allowed to do this? They sound alike, interviewers love to ask about the difference, and they fail in different ways. This page covers both, with CardVault’s tokens as the example; <a href="/learn/py-auth-more/">Cookies, OAuth and API keys</a> covers the other ways you will hear about.',
  body: `
<h2>Two different questions</h2>
${table(['', 'Authentication', 'Authorisation'], [
  ['Question', 'Who are you?', 'What may you do?'],
  ['In CardVault', 'Logging in proves you are alice and gives you a token', 'alice may read and change her own cards, and nobody else’s'],
  ['When it fails', '`401 Unauthorized` (despite the name, it means not authenticated)', '`403 Forbidden`, or `404` when the app hides that the thing exists'],
])}

<h2>Access and refresh tokens</h2>
<p>You met these tokens in <a href="/learn/flow-login/">Logging in</a>; this page tests them. Logging in returns two tokens. The <strong>access token</strong> goes in the <code>Authorization</code> header of every call and lasts 15 minutes. The <strong>refresh token</strong> is used only to get a new access token, and lasts 7 days. A short-lived access token limits the damage if one leaks; the refresh token saves the customer from typing their password every 15 minutes.</p>
<p>CardVault’s access token is a <strong>JWT</strong> (JSON Web Token): three parts separated by dots. The first two are readable JSON, saying who the token is for and when it expires. The third is a <strong>signature</strong> that only the Login service can make, so no one can change the first two parts without being caught.</p>

<h3>Try it small: what is inside a JWT</h3>
<p>This toy makes a tiny JWT, reads it, and then forges one. You do not need to follow <code>encode</code>, <code>decode</code> and <code>sign</code> line by line; they are the standard building blocks. Watch what each <code>print</code> shows. The toy signs with a shared secret (HS256) to stay short; CardVault’s Login service signs with a private key (RS256), and the idea is the same.</p>
${runPy({
  file: 'jwt_toy.py',
  output: `token: eyJhbGciOiAiSFMyNTYiLCAidHlwIjogIkpXVCJ9...
payload: {'sub': 'alice', 'exp': 1765800000}
genuine: True
forged genuine: False`,
  task: '<p>Two lessons in four lines. The payload is readable by anyone who has the token, so a token must never carry secrets. And changing the payload to <code>bob</code> breaks the signature, so a forged token is refused. Try forging the expiry instead: change only <code>exp</code> in <code>forged_body</code> to a later number. Still <code>False</code>.</p>',
})}
${predict('A tester copies a real access token, changes the `"sub"` field (the customer ID) in the middle part to another customer’s ID, and calls the API with it. What should CardVault answer?', '<p><code>401</code>: the signature no longer matches, so the token is not genuine and the caller is not authenticated. The suite’s security tests send exactly this kind of faked token.</p>')}

${sequence({
  id: 'refresh',
  label: 'Refreshing, and a stolen refresh token',
  actors: [
    { id: 'c', label: 'customer', kind: 'plain' },
    { id: 'a', label: 'Login service', kind: 'bank' },
  ],
  steps: [
    { from: 'c', to: 'a', label: 'refresh with R1', note: 'The access token is about to expire, so the web app sends refresh token R1.' },
    { from: 'a', to: 'c', label: 'new access + R2', kind: 'reply', note: 'The service answers with a new access token and a new refresh token, R2. R1 is now used up. This is called rotation.' },
    { from: 'c', to: 'a', label: 'refresh with R1 again', note: 'Someone presents R1 a second time. Only a thief or a bug would do that.' },
    { from: 'a', to: 'c', label: '401 REFRESH_TOKEN_REUSED', kind: 'reply', note: 'The service refuses, and also cancels R2 and every token from that login, to be safe.' },
  ],
  caption: 'Each refresh token works once. Reusing one ends the whole session.',
})}

<h2>Testing authentication</h2>
${code({ title: 'tests/api/tests/test_login.py', src: `
def test_refresh_gives_new_tokens_and_the_old_refresh_token_stops_working():
    someone = create_logged_in_customer(cards=[])
    login = AuthApi().login(someone["username"], someone["password"]).json()

    refreshed = AuthApi().refresh(login["refresh_token"])

    assert refreshed.status_code == 200
    # The new access token works.
    assert AuthApi().me(refreshed.json()["access_token"]).status_code == 200
    # The old refresh token was used once, so using it again is refused.
    reused = AuthApi().refresh(login["refresh_token"])
    assert reused.status_code == 401
    assert reused.json()["error_code"] == "REFRESH_TOKEN_REUSED"
` })}
<p>The rest of the authentication tests are in the same file: the right password works, a wrong one and an unknown username get the same error, a missing or made-up token is refused, and five wrong passwords lock the account.</p>
<p>The same refresh story, on the live app. The login saves alice’s first refresh token as <code>{{first_refresh}}</code>, so requests 2 and 3 can both send it.</p>
${tryIt({ requests: [
  { label: 'Log in as alice', method: 'POST', service: 'auth', path: '/v1/auth/login', body: { username: 'alice', password: 'CardVault-Demo-1' }, save: { first_refresh: 'refresh_token' } },
  { label: 'Swap the refresh token for new tokens', note: 'Expect `200` with a new `access_token` and a new `refresh_token`.', method: 'POST', service: 'auth', path: '/v1/auth/refresh', body: { refresh_token: '{{first_refresh}}' } },
  { label: 'Use the same refresh token again', note: 'It was already used once, so expect `401` with `REFRESH_TOKEN_REUSED`.', method: 'POST', service: 'auth', path: '/v1/auth/refresh', body: { refresh_token: '{{first_refresh}}' } },
] })}

<h2>Testing authorisation</h2>
<p>The key authorisation test uses two real customers. Both are properly logged in, so authentication passes. The question is only whether one may touch the other’s card:</p>
${code({ title: 'tests/api/tests/test_security.py', src: `
def test_customer_cannot_change_another_customers_card():
    owner, intruder = make_owner_and_intruder()
    card_id = owner["cards"][0]["card_id"]

    response = CardsApi(intruder["token"]).report_lost(card_id)

    assert response.status_code == 404
    # The real proof: the owner's card is unchanged.
    assert CardsApi(owner["token"]).get_card(card_id).json()["status"] == "ACTIVE"
` })}
<p><code>make_owner_and_intruder()</code> is a small function at the top of the file that creates both customers and returns them as a pair; <code>owner, intruder = ...</code> unpacks the pair into two names. CardVault answers 404 rather than 403, so an intruder cannot even learn that the card ID exists. The last line matters most: it checks with the owner’s token that nothing changed.</p>

${mixUp('<p>“A JWT is encrypted, so it can hold private data.” A standard JWT is only encoded: anyone can read the payload, as the toy shows. The signature stops changes; it does not hide anything.</p>')}
${keyIdea('<p>Authentication proves who you are; authorisation decides what you may do. Test authentication with good, bad, missing, forged and expired credentials. Test authorisation with two valid users, one trying to reach the other’s data.</p>')}

${testerEye('<p>Authorisation bugs are the most common serious API flaw, because every endpoint must check ownership on its own. One test per endpoint that takes an ID is a good habit.</p>')}

${checkYourself([
  {
    q: 'alice is logged in and asks for bob’s card by its ID. Which status does CardVault return, and which question failed?',
    options: ['401, authentication', '404, authorisation', '403, authentication', '200, neither'],
    answer: 1,
    why: '<p>alice is authenticated, so it is not 401. She is not allowed bob’s card, which is authorisation, and CardVault answers 404 so she cannot even learn the card exists.</p>',
  },
  {
    q: 'Why does the authorisation test check the owner’s card afterwards with the owner’s token?',
    options: ['To log the owner in', 'Because a 404 alone does not prove nothing changed; reading the card back does', 'To test the refresh token', 'It is not needed'],
    answer: 1,
    why: '<p>An app could answer 404 and still have changed the card. Reading it back as the owner proves the business result: the card is still ACTIVE.</p>',
  },
])}

${doIt({
  task: '<p>In the toy, add a check that the token is not expired: write <code>is_expired(token, now)</code> that reads <code>exp</code> from the payload and returns <code>True</code> when <code>now</code> is past it. Try <code>now = 1765800001</code>.</p>',
  hint: '<p>Read the payload as the toy already does, then compare <code>payload["exp"] &lt; now</code>.</p>',
  answer: '<p><code>payload = json.loads(decode(token.split(".")[1]))</code>, then <code>return payload["exp"] &lt; now</code>. It prints <code>True</code> one second after expiry. A real service checks both: genuine signature and not expired.</p>',
})}

${interview({
  say: `<p>“In my practice project I keep two questions apart: authentication is who you are, authorisation is what you may do. CardVault issues a 15-minute JWT access token and a 7-day refresh token that rotates on every use, and reusing an old refresh token revokes the whole session, which I test. For authorisation I create two customers and check that one gets 404 on the other’s card, and that the owner’s data is unchanged afterwards.”</p>`,
  qa: [
    ['401 or 403?', '<p>401 means the caller is not authenticated: no token or a bad one. 403 means authenticated but not allowed. Some APIs return 404 for other people’s resources to hide that they exist.</p>'],
    ['Why have refresh tokens at all?', '<p>So access tokens can be short-lived, limiting the damage if one leaks, while the user stays logged in. Rotation means a stolen refresh token is detected the moment both parties use it.</p>'],
  ],
})}
`,
};
