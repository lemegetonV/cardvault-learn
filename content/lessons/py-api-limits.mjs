import { code, interview, keyIdea, testerEye, table, checkYourself, mixUp } from '../../src/components.mjs';
import { runPy, predict, doIt } from '../../src/blocks.mjs';

export default {
  minutes: 10,
  lede: 'Two more behaviours that most real APIs share: an update must not silently overwrite someone else’s change, and a caller who asks too often is slowed down. This page tests both on CardVault, then answers a favourite interview question about HTTP methods. It follows <a href="/learn/py-api-behaviours/">Pages and safe retries</a>.',
  body: `
<h2>Try it small: two tabs, one profile</h2>
<p>A customer opens their profile in two browser tabs. Both read version 1. Without a version check, the second save would silently wipe the first. With one, it is refused:</p>
${runPy({
  file: 'version_toy.py',
  output: `tab A saves: (200, 2)
tab B saves: (412, 'VERSION_MISMATCH')
profile: {'email': 'a@example.com', 'version': 2}`,
  task: '<p>Tab B is told it is out of date, and tab A’s change is kept. Now let tab B read again before saving: set <code>tab_b_version = profile["version"]</code> on the line before its save. Run it: both saves succeed, the profile ends at version 3 with tab B’s email, and nothing was lost by accident.</p>',
})}
${predict('Remove the `if if_match != ...` check and its `return`, and run. What is the final email, and who noticed?', '<p><code>b@example.com</code>, version 3. Tab A’s change was overwritten and nobody was told. That silent loss is exactly what the version check prevents, and why the test reads the profile back.</p>')}

<h2>See it in CardVault</h2>
<h3>Version checks with If-Match</h3>
<p>The profile carries a <code>version</code> number that goes up with each change. A client sends the version it last read in the <code>If-Match</code> header, and the service refuses the update if the profile has changed since:</p>
${code({ title: 'tests/api/tests/test_api_behaviours.py', src: `
def test_an_update_based_on_an_old_version_is_refused():
    someone = create_logged_in_customer(cards=[])
    profile_api = ProfileApi(someone["token"])
    old_version = profile_api.get_profile().json()["version"]
    # Someone else changes the profile first (for example in another browser tab).
    profile_api.update_profile({"email": "first-change@example.com"})

    response = profile_api.update_profile(
        {"email": "second-change@example.com"}, version=old_version
    )

    assert response.status_code == 412
    assert response.json()["error_code"] == "VERSION_MISMATCH"
    assert profile_api.get_profile().json()["email"] == "first-change@example.com"
` })}
<p>This is called <strong>optimistic locking</strong>: nobody is blocked while editing, and a conflict is caught at save time. The profile also sends the version as an <code>ETag</code> header, the standard HTTP name for “a tag for this version of the resource”. A partner test sends the current version and expects success and <code>version + 1</code>.</p>

<h3>Rate limits</h3>
${code({ title: 'tests/api/tests/test_api_behaviours.py', src: `
def test_asking_for_a_second_code_too_soon_is_refused():
    someone = create_logged_in_customer(cards=[], email_verified=False)
    profile_api = ProfileApi(someone["token"])
    profile_api.send_code("EMAIL")

    response = profile_api.send_code("EMAIL")

    # 429 Too Many Requests. The body says how long to wait before asking again.
    assert response.status_code == 429
    assert response.json()["error_code"] == "OTP_COOLDOWN"
    assert response.json()["details"]["retry_after_seconds"] > 0
` })}
<p>A well-behaved client waits the number of seconds the error gives, then tries again. Testing what happens after the wait would need a 30-second pause, so the suite does not; that is a deliberate gap.</p>

<h2>One more: the method itself</h2>
<p>Interviewers often ask about HTTP methods beyond GET and POST. Four come up most:</p>
${table(['Method', 'What it means', 'Idempotent'], [
  ['`PUT`', 'Replace the whole resource with the body sent. A field left out is cleared or reset', 'Yes'],
  ['`PATCH`', 'Change only the fields sent; everything else stays as it is', 'Not by definition; depends on the API'],
  ['`HEAD`', 'Like GET, but the answer has only the headers, no body. Used to check that something exists or has changed', 'Yes'],
  ['`OPTIONS`', 'Ask which methods a resource supports. Browsers send it before some cross-site requests (see CORS in [API security basics](/learn/py-security/))', 'Yes'],
])}
<p>CardVault’s profile is changed with <code>PATCH</code>: <code>ProfileApi.update_profile({"email": ...})</code> sends only the email, and the phone number stays as it was. It has no <code>PUT</code>, so a whole-profile replace cannot wipe a field by accident. A test can check that an unsupported method is refused cleanly:</p>
${code({ title: 'Example · an unsupported method', src: `
def test_put_is_not_allowed_on_the_profile(alice_token):
    response = http.put(
        f"{config.PROFILE_URL}/v1/profile",
        json={},
        headers={"Authorization": f"Bearer {alice_token}"},
        timeout=config.TIMEOUT,
    )

    assert response.status_code == 405
    assert response.json()["error_code"] == "METHOD_NOT_ALLOWED"
` })}
<p><code>405 Method Not Allowed</code> is the right answer; a 500 would mean the server did not expect the request at all. The HTTP standard also says a 405 answer must carry an <code>Allow</code> header listing the methods the resource supports. CardVault’s says <code>Allow: GET</code>, although <code>PATCH</code> works too, which is the kind of small mismatch with a standard a careful tester notes. <code>HEAD</code> and <code>OPTIONS</code> also get 405 from CardVault’s services, which is allowed: not every API supports them.</p>

${mixUp('<p>“PUT and PATCH both update, so they are the same.” PUT replaces the whole resource, so a field left out is reset; PATCH changes only the fields sent. Testing PATCH means changing one field and checking the others did not move.</p>')}
${keyIdea('<p>Version checks: a stale version gets 412 and changes nothing. Rate limits: too soon gets 429 with a time to wait. An unsupported method gets 405, never a 500.</p>')}
${testerEye('<p>Limits are easy to test badly: one request that happens to land under the limit proves nothing. Test just under the limit, at it and just over it, and check that the refused request did not count or change anything.</p>')}

${checkYourself([
  {
    q: 'An update is sent with `If-Match` holding an old version. What should CardVault answer, and what must the test check besides the status?',
    options: ['200, and the new email', '412, and that the stored email is unchanged', '409, and nothing else', '429, and the wait time'],
    answer: 1,
    why: '<p>A stale version gets <code>412 VERSION_MISMATCH</code>. Reading the profile back proves the refused update wrote nothing, which is the point of the check.</p>',
  },
  {
    q: 'A test asks for two verification codes in a row and gets 429. What does a well-behaved client do next?',
    options: ['Retry immediately', 'Wait the number of seconds the error gives, then try again', 'Give up for good', 'Log in again'],
    answer: 1,
    why: '<p>The 429 body carries <code>retry_after_seconds</code>. Retrying at once only gets another 429.</p>',
  },
])}

${doIt({
  task: '<p>In the toy, add a third tab that reads the profile after tab A’s save and then saves <code>c@example.com</code>. Predict its answer.</p>',
  hint: '<p>After tab A, the profile is at version 2.</p>',
  answer: '<p><code>(200, 3)</code>: it read version 2, the current one, so its save is allowed and the version moves to 3. Tab B, still holding version 1, is the only one refused.</p>',
})}

${interview({
  say: `<p>“In my practice project I test concurrency with version checks: an update sent with an old If-Match version must get 412 and change nothing, which I prove by reading the record back. Rate limits get a test that a second verification code too soon gets 429 with a wait time. And I can explain PUT versus PATCH: CardVault changes the profile with PATCH, so only the fields sent change.”</p>`,
  qa: [
    ['What is the difference between PUT and PATCH?', '<p>PUT replaces the whole resource with the body, so a field left out is reset. PATCH changes only the fields sent. To test PATCH, change one field and read the record back to check the others did not move.</p>'],
    ['What is optimistic locking?', '<p>Each record carries a version. An update must send the version it was based on, and the server rejects it with 412 or 409 if the record changed since, instead of overwriting.</p>'],
    ['How do you test a rate limit?', '<p>Make requests until the limit is reached and check the next one gets 429 with a retry time. Then, if the test can afford the wait, check that a request after that time works again.</p>'],
  ],
})}
`,
};
