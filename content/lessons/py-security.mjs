import { code, interview, keyIdea, testerEye, table, realWorld, checkYourself, mixUp } from '../../src/components.mjs';
import { runPy, predict, doIt } from '../../src/blocks.mjs';

export default {
  minutes: 13,
  lede: 'Security testing sounds like a specialist job, and deep penetration testing is. But a handful of security checks belong in every API suite, because they are cheap to write and catch the most common serious flaws. This page maps the industry’s top ten list to tests you can write in pytest.',
  body: `
<h2>The OWASP API Security Top 10</h2>
<p><strong>OWASP</strong> (the Open Worldwide Application Security Project) is a non-profit that publishes widely used security guidance. Its API Security Top 10, last updated in 2023, lists the most common serious API flaws. In plain words:</p>
${table(['#', 'Name', 'In plain words'], [
  ['1', 'Broken object level authorisation', 'I can reach someone else’s record by changing an ID'],
  ['2', 'Broken authentication', 'Logging in or tokens can be faked, guessed or reused'],
  ['3', 'Broken object property level authorisation', 'I can read or set fields I should not, such as “verified”'],
  ['4', 'Unrestricted resource consumption', 'Nothing stops me sending huge or endless requests'],
  ['5', 'Broken function level authorisation', 'An ordinary user can call admin actions'],
  ['6', 'Unrestricted access to sensitive business flows', 'A flow can be automated and abused, such as buying all the tickets'],
  ['7', 'Server-side request forgery', 'I can make the server fetch a URL of my choosing'],
  ['8', 'Security misconfiguration', 'Debug pages, missing headers, default settings left on'],
  ['9', 'Improper inventory management', 'Old or forgotten API versions are still running'],
  ['10', 'Unsafe consumption of APIs', 'The API trusts data from other services without checking it'],
])}
<p>Numbers 1 to 4 are the ones an API test suite can check directly. The CardVault suite has a test for each.</p>

<h2>1. Someone else’s record</h2>
<p>This flaw is also called <strong>BOLA</strong> or <strong>IDOR</strong> (insecure direct object reference). It is number one because every endpoint that takes an ID must check ownership itself. <a href="/learn/py-auth/">Authentication and authorisation</a> showed the test: two real customers, one trying to change the other’s card, and a check that nothing changed. The suite repeats it for reading a card and for the wallet.</p>

<h2>2. Faked tokens</h2>
${code({ title: 'tests/api/tests/test_security.py', src: `
def test_a_token_with_a_changed_signature_is_refused(alice_token):
    # The last part of a token is its signature. Changing one character there
    # must make the token worthless, or anyone could forge one.
    if alice_token.endswith("A"):
        tampered = alice_token[:-1] + "B"
    else:
        tampered = alice_token[:-1] + "A"

    response = CardsApi(tampered).list_cards()

    assert response.status_code == 401
` })}
<p><code>alice_token[:-1]</code> is the token without its last character, a <strong>slice</strong>. The <code>if</code> makes sure the new last character really is different. Other authentication tests in the suite: no token, a made-up token, a reused refresh token, a lockout after five wrong passwords, and the same error for an unknown username as for a wrong password, so that nobody can find out which usernames exist.</p>

<h2>3. Setting a field you should not</h2>
${code({ title: 'tests/api/tests/test_security.py', src: `
def test_customer_cannot_mark_their_own_email_as_verified():
    # Sending a field the customer may not set, hoping the service saves it,
    # is called mass assignment. The service must ignore it.
    someone = create_logged_in_customer(cards=[], email_verified=False)
    profile_api = ProfileApi(someone["token"])

    response = profile_api.update_profile({"email_verified": True})

    assert response.status_code == 200
    assert profile_api.get_profile().json()["email_verified"] is False
` })}
<p>If this worked, a customer could skip email verification and get past a wallet rule. The test reads the profile back to prove the flag did not change.</p>

<h3>Try it small: mass assignment</h3>
<p>The fix for this flaw is a list of fields a customer may change, and the service ignores anything else. This toy has that list and two tests.</p>
${runPy({
  file: 'test_mass_assignment_toy.py',
  pytest: '-v --no-header test_mass_assignment_toy.py',
  output: `============================= test session starts ==============================
collecting ... collected 2 items

test_mass_assignment_toy.py::test_a_customer_can_change_their_phone PASSED [ 50%]
test_mass_assignment_toy.py::test_a_customer_cannot_mark_their_email_as_verified PASSED [100%]

============================== 2 passed in 0.01s ===============================`,
  task: '<p>Introduce the flaw: in <code>update_profile</code>, delete the <code>if field in CHANGEABLE:</code> line and unindent the line under it, so every field sent is saved. Run it: the second test fails (<code>1 failed, 1 passed</code>), while the service still answered 200. Only reading the profile back caught it.</p>',
})}
${predict('If the second test checked only `status == 200`, would it catch the flaw?', '<p>No. The flawed service also answers 200. A security test must check the effect, here that the flag is still False, not just that the request was accepted.</p>')}

<h2>4. Limits on what one caller can ask for</h2>
<p>Two tests check limits. Asking for a page of 101 cards is refused, because the documented maximum is 100. Asking for a second verification code within 30 seconds gets <code>429 Too Many Requests</code>. Both are in <a href="/learn/py-api-behaviours/">Pages and safe retries</a> and <a href="/learn/py-api-limits/">Versions, limits and methods</a>.</p>

<h2>CORS, from a tester’s point of view</h2>
<p>Browsers have a safety rule called the <strong>same-origin policy</strong>: a page loaded from one site may send requests to another site, but may not read the answers unless that other site agrees. <strong>CORS</strong> (cross-origin resource sharing) is how a server agrees: it answers with an <code>Access-Control-Allow-Origin</code> header naming the sites whose pages may read its responses.</p>
<p>CardVault’s services send no such header, so a page on another website cannot read card data through a customer’s browser. The CardVault web app does not need CORS at all, because its pages only talk to the web app’s own address, and its server calls the services. A test can check the services stay that way:</p>
${code({ title: 'Example · a CORS check', src: `
def test_another_website_is_not_allowed_to_read_the_cards(alice_token):
    response = http.get(
        f"{config.CARD_URL}/v1/cards",
        headers={"Authorization": f"Bearer {alice_token}", "Origin": "https://another-site.example"},
        timeout=config.TIMEOUT,
    )

    assert response.status_code == 200
    assert "Access-Control-Allow-Origin" not in response.headers
` })}
<p>It calls the shared <code>http</code> session from <code>api/client.py</code> directly, because no client method sets an <code>Origin</code> header. The <code>Origin</code> header is what a browser adds to say which site the page came from. This test passes against CardVault running locally. Two points are worth saying in an interview:</p>
<ul>
<li><strong>CORS is enforced only by browsers.</strong> requests, curl and Postman ignore it, which is why the request above still gets 200. CORS protects users’ browsers; it never replaces the token and ownership checks above.</li>
<li><strong>What to look for</strong> when an API does allow other sites: the list of allowed origins should be exact, and an answer that echoes back any <code>Origin</code> it is sent, or uses <code>*</code> together with cookies, is a finding.</li>
</ul>

<h2>What else a security-minded tester tries</h2>
<ul>
<li><strong>Injection</strong>: text such as <code>' OR 1=1 --</code> or <code>&lt;script&gt;</code> in every text field, checking it is stored and shown as plain text and never run.</li>
<li><strong>Error leaks</strong>: errors must not reveal stack traces, SQL or internal hostnames. CardVault errors carry only a code, a message, a correlation ID and sometimes a few safe details, such as how long to wait.</li>
<li><strong>Sensitive data</strong>: card numbers appear only as the last four digits in every response.</li>
</ul>

${mixUp('<p>“Security testing is for specialists, not the API suite.” Deep penetration testing is, but the most common serious flaws, such as reaching another customer’s record or setting a forbidden field, are a few lines of pytest each, and they belong in every suite.</p>')}
${keyIdea('<p>Every API suite should check four things: one user cannot reach another’s data, forged or reused credentials fail, protected fields cannot be set, and there are limits on what one caller can ask for.</p>')}

${realWorld('<p>Banks add specialist testing on top: penetration tests by outside experts, automated scanners such as OWASP ZAP in the pipeline, and code reviews focused on security. Functional security tests in the suite catch regressions between those reviews.</p>')}

${testerEye('<p>Write security tests the same way as any other: one clear claim, a known starting state, and a check of the result. The difference is only the point of view: you are the attacker.</p>')}

${checkYourself([
  {
    q: 'A customer changes the card ID in a URL from their own card to another customer’s and gets the card back. Which OWASP item is that?',
    options: ['Security misconfiguration', 'Broken object level authorisation (BOLA)', 'Unrestricted resource consumption', 'Server-side request forgery'],
    answer: 1,
    why: '<p>Reaching someone else’s record by changing an ID is BOLA, number one on the list, because every endpoint that takes an ID must check ownership itself.</p>',
  },
  {
    q: 'Why does the faked-token test change the last character of the token?',
    options: ['The last part is the expiry', 'The last part is the signature, and any change must make the token worthless', 'To make it shorter', 'It is random'],
    answer: 1,
    why: '<p>The signature is the third part. If the service accepted a token with a changed signature, anyone could forge tokens.</p>',
  },
])}

${doIt({
  task: '<p>Add a third test to the toy: a customer sends <code>{"phone": "+447700900999", "email_verified": True}</code> together. The phone should change and the flag should not.</p>',
  hint: '<p>Assert two things after the call: the new phone, and <code>email_verified is False</code>.</p>',
  answer: '<p>Both asserts pass and the run ends <code>3 passed</code>: the service saved the allowed field and quietly ignored the other. Mixing a forbidden field into a normal request is how attackers usually try it.</p>',
})}

${interview({
  say: `<p>“In my practice project I map the OWASP API Top 10 to functional tests. For object-level authorisation I use two real customers and check that one gets 404 on the other’s card and that nothing changed. For authentication, tampered, missing and reused tokens and account lockout. For property-level authorisation, a mass-assignment test that tries to set email_verified. And for resource limits, a maximum page size and a rate limit. Deeper testing like scanning and pen tests sits on top.”</p>`,
  qa: [
    ['What is BOLA or IDOR, and how do you test it?', '<p>Reaching another user’s object by changing its ID in the request. Log in as two users, have one request the other’s resource, and check for 403 or 404 and that nothing changed.</p>'],
    ['What is mass assignment?', '<p>Sending extra fields the user may not set, such as a role or a verified flag, hoping the server saves them. The test sends one and reads the record back to confirm it was ignored.</p>'],
    ['Does CORS protect an API?', '<p>Only from pages in a browser. CORS decides which other sites’ pages may read a response; tools such as curl or requests ignore it completely. Real protection still comes from authentication and authorisation on every request.</p>'],
    ['Why should an unknown username get the same error as a wrong password?', '<p>Different errors would let an attacker find out which usernames exist, which makes guessing passwords much easier.</p>'],
  ],
})}
`,
};
