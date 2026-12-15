import { code, interview, keyIdea, testerEye, table, checkYourself, mixUp } from '../../src/components.mjs';
import { runPy, predict, doIt } from '../../src/blocks.mjs';

export default {
  minutes: 10,
  lede: 'Two techniques come up in almost every API testing interview, even though this suite uses neither directly: mocking a dependency, and contract testing. This page explains what each is for, when a team uses it, how the two fit together, and how they relate to CardVault.',
  body: `
<h2>Two tools, two questions</h2>
${table(['Technique', 'Question it answers', 'Typical use'], [
  ['Mock or stub', 'How does my code behave when a dependency says X?', 'A partner is slow, costly, or cannot be made to fail on demand'],
  ['Contract test', 'Do two services still agree on the shape of their messages?', 'Many teams, each changing their own service'],
])}

<h2>Try it small: a fake partner</h2>
<p>Python’s <code>unittest.mock</code> module makes stand-ins. <code>Mock(return_value=0.79)</code> is a function that always answers 0.79; <code>Mock(side_effect=ConnectionError)</code> always fails as if the network were down. Our code takes the partner as a parameter, so a test can hand it the fake.</p>
${runPy({
  file: 'test_mock_toy.py',
  pytest: '-v --no-header test_mock_toy.py',
  output: `============================= test session starts ==============================
collecting ... collected 2 items

test_mock_toy.py::test_shows_the_rate PASSED                             [ 50%]
test_mock_toy.py::test_shows_a_friendly_message_when_the_partner_is_down PASSED [100%]

============================== 2 passed in 0.05s ===============================`,
  task: '<p>The second test checks a case that is hard to make happen for real: the partner being down. Now break our code: change <code>fetch_rate(currency)</code> to <code>fetch_rate(currency.upper())</code>. The first test fails with <code>Expected: mock(\'usd\')</code> and <code>Actual: mock(\'USD\')</code>: the mock recorded how it was called.</p>',
})}
${predict('Change the first fake to `Mock(return_value=0.80)` without changing anything else. Does the test catch a real partner whose rate changed?', '<p>The test fails, because the expected text says 0.79. But that is the fake changing, not the real partner. If the real rates service changed its answer format tomorrow, these tests would keep passing against the fake. That gap is what contract tests close.</p>')}

<h2>Mocks and stubs</h2>
<p>A <strong>stub</strong> is a stand-in that returns canned answers. A <strong>mock</strong> is a stand-in that also records how it was called, so a test can check it was called correctly. People often use “mock” for both.</p>
<p>CardVault already relies on the idea at the level of whole systems. In its test environment the card network and the wallet company are <strong>simulators</strong>: small services that behave like the real partners. That is how a test can make a purchase whenever it wants: the card network simulator plays the shop.</p>
<p>Inside Python code, mocks replace a function, as in the toy, or an HTTP call. For code that uses requests, the <code>responses</code> library intercepts calls and returns what you set:</p>
${code({ title: 'Example · faking a partner with the responses library', src: `
import responses
import requests


@responses.activate
def test_shows_a_friendly_message_when_the_rates_service_is_down():
    responses.get("https://rates.example.com/usd", status=503)

    result = get_exchange_rate("usd")     # our code, which calls the URL above

    assert result == "Rates are unavailable right now"
` })}
<p>The cost: a mock only behaves the way you told it to. If the real partner changes, tests against the mock keep passing. That gap is what contract tests close.</p>

<p>Checking the database directly is another favourite interview topic, with its own lesson: <a href="/learn/py-database-checks/">Database checks in API tests</a>.</p>

<h2>Contract tests</h2>
<p>A <strong>contract</strong> is the agreement between a service and its callers: the endpoints, fields, types and status codes. Every CardVault service publishes its contract as an <strong>OpenAPI</strong> document, a standard machine-readable description of an API, at <code>/openapi.json</code>, with a readable version at <code>/docs</code>.</p>
<p>There are two common styles of contract testing:</p>
<ul>
<li><strong>Provider checks against the published contract.</strong> Validate real responses against the OpenAPI document. The <a href="/learn/py-response-shape/">schema checks</a> you saw are a hand-written version of this.</li>
<li><strong>Consumer-driven contracts</strong>, usually with a tool called <strong>Pact</strong>. Each calling team records the requests it makes and the answers it relies on. The providing team runs those recordings against its service before every release, so it learns at once if a change would break a caller.</li>
</ul>

${mixUp('<p>“If every test passes against the mocks, the integration works.” The mocks only do what you told them. The real partner can change its fields or status codes and the mocked tests stay green. Contract tests and a few real end-to-end tests cover that gap.</p>')}
${keyIdea('<p>Mock a dependency to control it, and use contract tests so services and their callers find out about breaking changes before release.</p>')}

${testerEye('<p>The three fit together: mocks make tests fast and controllable, contract tests keep the mocks honest, and a few end-to-end tests, like the flow tests, prove the real pieces work together.</p>')}

${checkYourself([
  {
    q: 'You need to test what your code does when a partner times out, which the real partner almost never does. What do you use?',
    options: ['A contract test', 'A stub or mock that raises a timeout', 'A longer timeout', 'A database check'],
    answer: 1,
    why: '<p>A stand-in can be told to fail on demand. A contract test checks the shape of messages, not your code’s behaviour when the partner fails.</p>',
  },
  {
    q: 'The partner team renames a field. Which kind of test tells your team before release?',
    options: ['Tests against a mock of the partner', 'A consumer-driven contract test run in the partner’s pipeline', 'A unit test', 'A performance test'],
    answer: 1,
    why: '<p>Your mocks still return the old field, so those tests pass. A consumer contract records the field you rely on, and the partner’s pipeline fails when it disappears.</p>',
  },
])}

${doIt({
  task: '<p>Add a third test to the toy: when the partner answers <code>1.0</code> for <code>"eur"</code>, the text is <code>"1 EUR = 1.0 GBP"</code>, and the partner was asked once with <code>"eur"</code>.</p>',
  hint: '<p>Copy the first test and change the value and the currency.</p>',
  answer: '<p><code>fake_partner = Mock(return_value=1.0)</code>, then <code>assert get_exchange_rate("eur", fake_partner) == "1 EUR = 1.0 GBP"</code> and <code>fake_partner.assert_called_once_with("eur")</code>. The run ends <code>3 passed</code>.</p>',
})}

${interview({
  say: `<p>“In my practice project the external partners, the card network and the wallet company, are simulators, which lets tests trigger purchases and partner answers. In unit-level Python tests I would mock HTTP with a library like responses. For contracts, each service publishes OpenAPI, so responses can be validated against it, and with many teams I would add consumer-driven contracts with Pact.”</p>`,
  qa: [
    ['What is the difference between a mock and a stub?', '<p>A stub returns canned answers. A mock also records how it was called so the test can verify the interaction. In practice people use “mock” for both.</p>'],
    ['What is consumer-driven contract testing?', '<p>Callers publish the interactions they depend on, and the provider verifies them in its own pipeline, usually with Pact, so a breaking change is caught before release instead of in a shared environment.</p>'],
  ],
})}
`,
};
