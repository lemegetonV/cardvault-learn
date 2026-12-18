import { code, terminal, interview, keyIdea, testerEye, sequence, checkYourself, mixUp } from '../../src/components.mjs';
import { runPy, predict, doIt } from '../../src/blocks.mjs';

export default {
  minutes: 10,
  lede: 'An assertion tells you what was wrong: a status code was 422 instead of 200. It does not tell you why. For that you need the request the test sent and the answer it got. This page adds one small file that writes every call to the log, so a failing test always comes with its own evidence.',
  body: `
<h2>The problem: a failure with no story</h2>
<p>Here is a test that sends a new phone number, and the result of running it:</p>
${code({ title: 'Example · a test that fails', src: `
def test_a_new_phone_number_is_saved():
    someone = create_logged_in_customer(cards=[])
    profile_api = ProfileApi(someone["token"])

    response = profile_api.update_profile({"phone": "+44 7700 900123"})

    assert response.status_code == 200
` })}
${terminal([['pytest tests/test_fail_demo.py --tb=short', `tests/test_fail_demo.py:11: in test_a_new_phone_number_is_saved
    assert response.status_code == 200
E   assert 422 == 200`]], 'Terminal, without logging')}
<p>422 means the service refused the request as invalid. But which field, and what did it say? Without more, you would add a <code>print</code>, run the test again and hope it fails the same way. In CI at night, there is no second chance: the run is over and the evidence is gone.</p>

<h2>Try it small: a hook</h2>
<p>A <strong>hook</strong> is a function a library promises to call at a certain moment. This toy is a pretend session that keeps a list of hook functions and calls each one after every answer. Nothing is sent over the network; it only shows the idea.</p>
${runPy({
  file: 'hook_toy.py',
  output: `POST /v1/auth/login -> 200
  sent: {"username": "alice", "password": "<hidden>"}
PATCH /v1/profile -> 422
  sent: {"phone": "+44 7700 900123"}`,
  task: '<p>Three calls are sent, but only two are logged. Find out why, then move <code>hooks.append(log_call)</code> to the line above the first <code>send</code> and run again: the <code>GET /v1/cards</code> call appears too.</p>',
})}
<p>The test code, the three <code>send</code> lines, never mentions logging. Adding one function to the list was enough to log every later call. The real suite does exactly this with a <code>requests.Session</code>.</p>
${predict('Delete `hide_secrets(` and its closing bracket in `log_call`, so it prints `answer["sent"]` as it is. What appears in the log, and why is that a problem?', '<p>The second line shows <code>"password": "CardVault-Demo-1"</code>. Logs are copied into CI artifacts and bug reports, so anyone who reads them could sign in. Here it is a public demo password; in a real project it would be a leaked secret.</p>')}

<h2>See it in CardVault: one place that sees every call</h2>
<p>In <a href="/learn/py-api-clients/">API client classes</a> you saw that every client sends through <code>http</code>, imported from <code>api/client.py</code>. Because every call in the suite goes through that one object, one function attached to it can record all of them.</p>
${sequence({
  id: 'logging-hook',
  label: 'A call through the shared session',
  actors: [
    { id: 't', label: 'test', kind: 'plain' },
    { id: 'h', label: 'http session', kind: 'plain' },
    { id: 's', label: 'Profile', kind: 'bank' },
    { id: 'l', label: 'log', kind: 'plain' },
  ],
  steps: [
    { from: 't', to: 'h', label: 'update_profile', note: 'The test calls the Profile client, which calls http.patch(...).' },
    { from: 'h', to: 's', label: 'PATCH /v1/profile', note: 'The session sends the request, exactly as requests.patch would.' },
    { from: 's', to: 'h', label: '422 + body', kind: 'reply', note: 'The service answers.' },
    { from: 'h', to: 'l', label: 'log_call(response)', note: 'Before handing the response back, the session runs the hook, which writes the call to the log.' },
    { from: 'h', to: 't', label: 'response', kind: 'reply', note: 'The test gets the same response object as before. Logging changed nothing about it.' },
  ],
  caption: 'The hook runs after every response, for every test, without any test asking for it.',
})}

<h2>The file</h2>
${code({ title: 'tests/api/api/client.py', src: `
import logging
import re

import allure
import requests

log = logging.getLogger("api")
...
def log_call(response, *args, **kwargs):
    """requests calls this after every response (it is a "hook")."""
    request = response.request
    milliseconds = round(response.elapsed.total_seconds() * 1000)
    title = f"{request.method} {request.url} -> {response.status_code} in {milliseconds} ms"
    sent = describe_body(request)
    got = hide_secrets(response.text) if "json" in response.headers.get("Content-Type", "") else ""

    log.info(title)
    if sent:
        log.info(f"  sent: {sent[:500]}")
    if got:
        log.info(f"  got:  {got[:500]}")
...
http = requests.Session()
http.hooks["response"].append(log_call)
` })}
<ul>
<li><strong>logging</strong> is Python’s built-in module for log messages. <code>logging.getLogger("api")</code> gets a named logger, and <code>log.info(...)</code> writes one message at the INFO level. Unlike <code>print</code>, pytest collects log messages per test and shows them only when they help, under a failure.</li>
<li><code>requests.Session()</code> makes a <strong>session</strong>: an object with the same <code>get</code>, <code>post</code> and <code>patch</code> methods as requests itself. It also keeps the connection to each service open between calls, which makes a run faster.</li>
<li><code>http.hooks["response"]</code> is the session’s list of functions to call after each response, and <code>.append(log_call)</code> adds ours to it.</li>
<li><code>response.request</code> is the request that produced this response, so the hook can show both. <code>response.elapsed</code> is how long the service took to answer.</li>
<li><code>[:500]</code> keeps the first 500 characters. A long list of transactions would otherwise flood the log.</li>
<li><code>*args, **kwargs</code> collect any extra values requests passes in. The hook does not need them, but it must accept them.</li>
</ul>
<p>The lines marked <code>...</code> hold two small helpers, and the Allure lines that <a href="/learn/py-allure/">Allure reports</a> covers.</p>

<h2>Turning it on</h2>
<p>pytest only keeps log messages at the level it is told to. Three lines in <code>pytest.ini</code> do that:</p>
${code({ title: 'tests/api/pytest.ini', lang: 'ini', src: `
log_level = INFO
log_format = %(asctime)s %(message)s
log_date_format = %H:%M:%S
` })}
<p>Now the same failure tells its own story:</p>
${terminal([['pytest tests/test_fail_demo.py --tb=short', `E   assert 422 == 200
------------------------------ Captured log call -------------------------------
05:59:29 POST http://localhost:8003/test/customers -> 201 in 90 ms
05:59:29 POST http://localhost:8001/v1/auth/login -> 200 in 53 ms
05:59:29   sent: {"username": "cust-5536f4f73a", "password": "<hidden>"}
05:59:29   got:  {"access_token":"<token hidden>","token_type":"Bearer",...}
05:59:29 PATCH http://localhost:8005/v1/profile -> 422 in 3 ms
05:59:29   sent: {"phone": "+44 7700 900123"}
05:59:29   got:  {"error_code":"VALIDATION_ERROR","message":"Request validation failed",
           "correlation_id":"5373e472-...","details":[{"loc":["body","phone"],
           "msg":"Value error, phone must be E.164, e.g. +15550100101",...}]}`]], 'Terminal, with logging (shortened)')}
<p>Reading from the bottom: the phone number was refused because it has spaces. The service wants the compact international form, <code>+447700900123</code>. So the test data is wrong, not the app. One run, no guessing. The same lines appear in the HTML report, under the failed test, as <a href="/learn/py-reports/">Reports</a> shows later.</p>

<h2>Never log a secret</h2>
<p>Logs are copied into CI artifacts, shared in bug reports and kept for weeks. A token in a log works for anyone who reads it. So the hook passes every body through <code>hide_secrets</code>:</p>
${code({ title: 'tests/api/api/client.py', src: `
# A token or password in a log is a secret anyone with the log could use, so hide them.
TOKENS = re.compile(r"eyJ[\\w-]+\\.[\\w-]+\\.[\\w-]+|rt_[\\w-]{10,}")
PASSWORDS = re.compile(r'("password"\\s*:\\s*")[^"]*')


def hide_secrets(text):
    text = TOKENS.sub("<token hidden>", text)
    return PASSWORDS.sub(r"\\1<hidden>", text)
` })}
<p><strong>re</strong> is Python’s module for regular expressions: patterns that match text. You do not need to read these two patterns closely. The first matches the shape of CardVault’s access and refresh tokens; the second matches the value after <code>"password":</code>. <code>.sub</code> replaces each match.</p>

${mixUp('<p>“Logging makes the tests slower and noisier, so turn it off.” pytest keeps the log quietly per test and shows it only under a failure, and the cost of writing a few lines is tiny next to the network call. Without it, the only evidence of a night-time CI failure is gone.</p>')}
${keyIdea('<p>Send every call through one session with a response hook, and every failing test arrives with the requests it sent and the answers it got, with secrets hidden.</p>')}

${testerEye('<p>Look for the <code>correlation_id</code> in a logged error. It is the ID the service wrote in its own log for that request, so a developer can find the server side of your failure in seconds.</p>')}

${checkYourself([
  {
    q: 'Why can one hook log every call in the suite?',
    options: ['pytest calls it before each test', 'Every API client sends through the same `http` session, and the hook is attached to that session', 'Each test calls log_call itself', 'requests logs everything by default'],
    answer: 1,
    why: '<p>The hook belongs to the shared session, so any call through it is logged. pytest does not call it, tests never mention it, and plain requests logs nothing on its own.</p>',
  },
  {
    q: 'A test fails with `assert 422 == 200`. Where do you look first?',
    options: ['Rerun the test with print lines', 'The captured log under the failure: the body that was sent and the error the service returned', 'The service source code', 'Increase the timeout'],
    answer: 1,
    why: '<p>The log already holds the request and the error body, which usually names the field at fault. Rerunning may not reproduce it, and a timeout has nothing to do with a 422.</p>',
  },
])}

${doIt({
  task: '<p>In the toy, make <code>log_call</code> also print a warning line <code>  FAILED</code> when the status is 400 or above.</p>',
  hint: '<p>Add <code>if answer["status"] >= 400:</code> with a print under it, at the end of <code>log_call</code>.</p>',
  answer: '<p>After the PATCH lines the log shows <code>  FAILED</code>; the login call, with 200, does not. A hook can decide what to write from the response, which is how the real one skips bodies that are not JSON.</p>',
})}

${interview({
  say: `<p>“In my practice project every API call goes through one requests Session, and a response hook logs the method, URL, status, time, and the request and response bodies with tokens and passwords masked. pytest shows that log under any failing test and in the HTML report, so a failure in CI comes with the exact calls and the correlation ID, and I rarely need to rerun to understand it.”</p>`,
  qa: [
    ['Why use a requests Session instead of requests.get?', '<p>It reuses connections, which is faster, and gives one place to add shared behaviour: default headers, retries, or a hook that logs every call.</p>'],
    ['A test failed in CI overnight. How do you find out why?', '<p>Open the report, read the assertion, then the captured log under it: the request the test sent and the response it got, including the error body and correlation ID. With the correlation ID I can find the request in the service logs if I need the server side.</p>'],
    ['What must you never put in test logs?', '<p>Secrets: passwords, tokens, API keys, and real personal or card data. Logs travel further than code, so the logging code masks them before writing.</p>'],
  ],
})}
`,
};
