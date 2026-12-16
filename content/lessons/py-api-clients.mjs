import { interview, keyIdea, testerEye, watchIt, checkYourself } from '../../src/components.mjs';
import { codeWalk, predict, doIt } from '../../src/blocks.mjs';

export default {
  minutes: 8,
  lede: 'Each CardVault service gets one small class in the api/ folder. A test asks the class to make a call, and the class builds the address, headers and body. This page reads the Cards client one line at a time, using the class ideas from Python: classes in ten minutes.',
  body: `
<h2>Why a client class</h2>
<p>Without one, every test that lists cards would build the address, add the token header and set a timeout itself. Fifty tests later, the Cards path changes, and fifty tests break. The client class keeps each call in exactly one place, so tests say <em>what</em> they do, such as <code>CardsApi(token).close(card_id)</code>, and never <em>how</em>.</p>

<h2>See it in CardVault</h2>
<p>Click the numbers to step through the real Cards client.</p>
${codeWalk({
  title: 'tests/api/api/cards_api.py',
  src: `
import config
from api.client import http


class CardsApi:
    def __init__(self, token):
        self.base_url = config.CARD_URL
        self.headers = {"Authorization": f"Bearer {token}"}

    def list_cards(self, limit=None, cursor=None):
        """One page of cards. limit is the page size; cursor asks for the next page.

        requests leaves out any query parameter whose value is None.
        """
        params = {"limit": limit, "cursor": cursor}
        return http.get(
            f"{self.base_url}/v1/cards",
            params=params,
            headers=self.headers,
            timeout=config.TIMEOUT,
        )
`,
  notes: [
    ['from api.client import http', '<p><code>http</code> is a <code>requests.Session</code> from <code>api/client.py</code>. It sends requests exactly like <code>requests.get</code>, but every class shares it, so the suite can log every call in one place. <a href="/learn/py-logging/">Logging every request and response</a> shows how.</p>'],
    ['def __init__(self, token)', '<p>The client is made for one customer: you hand over their token once.</p>'],
    ['self.base_url = config.CARD_URL', '<p>The address comes from <a href="/learn/py-config/">config.py</a>, never from the test.</p>'],
    ['self.headers =', '<p>The token header is built once and stored on the object, so no method repeats it.</p>'],
    ['def list_cards(self, limit=None, cursor=None)', '<p><code>limit=None</code> gives the parameter a <strong>default</strong>: you can call <code>list_cards()</code> with nothing, or <code>list_cards(limit=2)</code>.</p>'],
    ['params = {', '<p><code>params</code> become the part after the <code>?</code> in the address, such as <code>?limit=2</code>. requests leaves out the ones that are <code>None</code>.</p>'],
    ['return http.get(', '<p>The method sends one request and <strong>returns the whole response</strong>. It checks nothing: that is the test’s job.</p>'],
    ['timeout=config.TIMEOUT', '<p>Every call gives up after 10 seconds, so a service that never answers fails the test instead of hanging the run.</p>'],
  ],
})}
<p>Here is a test that uses it, as it appears in <code>tests/test_cards.py</code>: <code>CardsApi(alice_token).list_cards()</code>, then checks on the answer. Run it on the live app and look at the request in the panel: the client built the address and the token header.</p>
${watchIt({ title: 'Run a test that uses CardsApi', intro: 'Runs <code>test_alice_has_her_four_cards</code> on the live lab.', runs: [{ api: 'tests/test_cards.py::test_alice_has_her_four_cards', label: 'Run it' }] })}
${predict('A new test expects `CardsApi(token).get_card("not-a-card")` to fail with 422. Does the client need changing for a test that expects a refusal?', '<p>No. The client returns whatever the service answered, 422 included, without checking it. The test then asserts <code>response.status_code == 422</code>. If the client asserted 200 itself, no negative test could use it.</p>')}

${keyIdea('<p>One class per service, one method per call. The class knows the address, headers and body format. The method returns the raw response. The test decides what to check.</p>')}

${testerEye('<p>This pattern is often called the <strong>API object</strong> or <strong>service object</strong> pattern. It is the API version of the page object pattern you will meet in the Playwright track.</p>')}

${checkYourself([
  {
    q: 'Which line would change if the Cards service moved its list of cards from `/v1/cards` to `/v2/cards`?',
    options: ['Every test that lists cards', 'One line in `api/cards_api.py`', '`conftest.py`', '`pytest.ini`'],
    answer: 1,
    why: '<p>The path is written once, in the client method. Tests only call <code>list_cards()</code>, so none of them change.</p>',
  },
  {
    q: 'Why does `list_cards` return the response instead of `response.json()["items"]`?',
    options: ['It is shorter', 'So a test can check the status code, headers and body, including on a refusal', 'requests requires it', 'JSON is slow'],
    answer: 1,
    why: '<p>Returning the whole response leaves every decision to the test. A test of a refusal needs the status code and the error body, which would be lost if the client picked out the items.</p>',
  },
])}

${doIt({
  task: '<p>Open <code>api/wallet_api.py</code> in <a href="/suite/">the code explorer</a> and find the method that adds a card to the wallet. What does it send in the body?</p>',
  hint: '<p>Look for <code>json=</code> in the method that posts to <code>/v1/wallet/cards/…</code>.</p>',
  answer: '<p>It posts to <code>/v1/wallet/cards/{card_id}</code> with a JSON body holding <code>terms_version</code>: the version of the wallet company’s terms the customer accepted, as the Adding a card page showed.</p>',
})}

${interview({
  say: `<p>“In my practice project each microservice has a client class. Its constructor takes the token and reads the base URL from config, and each method wraps one endpoint with requests and returns the raw response. Keeping assertions out of the clients means a test can check a 404 or a 422 as easily as a 200.”</p>`,
  qa: [
    ['Why not put asserts inside the client methods?', '<p>Because the same call is expected to succeed in one test and fail in another. If the client asserted 200, negative tests could not use it. The client sends; the test judges.</p>'],
  ],
})}
`,
};
