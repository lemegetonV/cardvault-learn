import { code, interview, keyIdea, testerEye, sequence, checkYourself, mixUp } from '../../src/components.mjs';
import { runPy, predict, doIt } from '../../src/blocks.mjs';

export default {
  minutes: 11,
  lede: 'Some of the most valuable tests follow one piece of work across several services: a purchase that holds money in one service and appears in another a moment later. These flow tests need one extra skill, waiting for a result that is not there yet. This page shows the waiting idea in a toy, then reads two real flow tests.',
  body: `
<h2>One action, several services</h2>
<p>In <a href="/learn/flow-purchase/">Paying with a wallet card</a> you saw that the Cards service approves a purchase, then announces it as an event. The Transactions service hears the event and adds the purchase to the customer’s history. The customer, and the test, cannot see that second step happen. It simply arrives a moment later.</p>

${sequence({
  id: 'flow-test',
  label: 'What the purchase flow test does',
  actors: [
    { id: 't', label: 'test', kind: 'plain' },
    { id: 'n', label: 'card network', kind: 'mock' },
    { id: 'c', label: 'Cards', kind: 'bank' },
    { id: 'x', label: 'Transactions', kind: 'bank' },
  ],
  steps: [
    { from: 't', to: 'n', label: 'make purchase', note: 'The test asks the card network simulator to pay $25.00 at Northwind Coffee.' },
    { from: 'n', to: 'c', label: 'approve?', note: 'The network asks the bank, as a real one would.' },
    { from: 'c', to: 'n', label: 'APPROVED', kind: 'reply', note: 'Cards approves and holds the money.' },
    { from: 'c', to: 'x', label: 'event', kind: 'event', note: 'Cards announces the decision. Transactions picks it up a moment later, on its own schedule.' },
    { from: 't', to: 'x', label: 'list (again...)', note: 'The test asks for the transactions list every half second until the purchase is there.' },
    { from: 'x', to: 't', label: '1 transaction', kind: 'reply', note: 'Then it checks the merchant, amount, status and card.' },
  ],
  caption: 'The event between the two services is invisible to the test, so the test asks again until the result appears.',
})}

<h2>Try it small: waiting for a result</h2>
<p>This toy pretends the purchase reaches the Transactions service 1.2 seconds after it happens. A pretend clock stands in for real time, so the page does not have to wait.</p>
${runPy({
  file: 'wait_toy.py',
  output: `check once: []
at 0.0 seconds: 0 found
at 0.5 seconds: 0 found
at 1.0 seconds: 0 found
at 1.5 seconds: 1 found
poll: ['Northwind Coffee 25.00']`,
  task: '<p>Make the event never arrive in time: set <code>ARRIVES_AT = 30</code> and run. The loop asks twenty times, then stops with <code>AssertionError: Found 0 transactions, expected 1 within 10s</code>. A clear message after a firm deadline, instead of a test that hangs.</p>',
})}
<ul>
<li>Checking once, straight away, finds nothing. A test written that way fails even though the app works.</li>
<li><code>while</code> repeats its block as long as the condition is true; here, until the deadline.</li>
<li><code>return</code> hands the items back as soon as they are there, so the wait is only as long as it needs to be.</li>
<li><code>raise</code> stops with an error. An <code>AssertionError</code> makes pytest report a normal test failure with this message.</li>
</ul>
<p>This is called <strong>polling</strong>. Compare it with a fixed <code>time.sleep(5)</code>: that wastes five seconds when the result takes 0.2, and still fails on a slow day when it takes 6.</p>
${predict('With `ARRIVES_AT = 1.2`, what would a test that does `time.sleep(1)` and then checks once see?', '<p>An empty list, so it fails: after one second the event has not arrived. It would pass with <code>time.sleep(2)</code>, until one day the event takes 2.1 seconds. Polling has no such guess in it.</p>')}

<h2>See it in CardVault</h2>
<h3>The purchase flow test</h3>
${code({ title: 'tests/api/tests/test_transactions.py', src: `
@pytest.mark.smoke
def test_a_purchase_appears_in_the_transactions_list(customer):
    card = customer["wallet_card"]
    CardNetworkApi().make_purchase(card["token_ref"], amount=2500, merchant_name="Northwind Coffee")

    # The purchase arrives through an event, so wait for it instead of checking once.
    transactions = wait_for_transactions(TransactionsApi(customer["token"]), count=1)

    newest = transactions[0]
    assert newest["merchant_name"] == "Northwind Coffee"
    assert newest["amount"] == 2500
    assert newest["status"] == "AUTHORIZED"
    assert newest["card_id"] == card["card_id"]
` })}
<p>Each check ties the transaction back to what the test did: the merchant name it chose, the amount it paid, the card it used. <code>AUTHORIZED</code> means approved but not yet final.</p>

<h3>The real wait helper</h3>
<p>The helper in <code>helpers.py</code> is the toy with a real clock: <code>time.time()</code> is the current time in seconds, and <code>time.sleep(0.5)</code> really pauses.</p>
${code({ title: 'tests/api/helpers.py', src: `
def wait_for_transactions(transactions_api, count, status=None, timeout=10):
...
    deadline = time.time() + timeout
    items = []
    while time.time() < deadline:
        items = transactions_api.list_transactions(status=status).json()["items"]
        if len(items) >= count:
            return items
        time.sleep(0.5)
    raise AssertionError(f"Found {len(items)} transactions, expected {count} within {timeout}s")
` })}

<h3>A longer flow: settle, then check</h3>
${code({ title: 'tests/api/tests/test_transactions.py', src: `
def test_a_settled_purchase_shows_as_settled(customer):
    card = customer["wallet_card"]
    network = CardNetworkApi()
    purchase = network.make_purchase(card["token_ref"], amount=1200).json()
    network.settle(purchase["trace_id"])

    settled = wait_for_transactions(TransactionsApi(customer["token"]), count=1, status="SETTLED")

    assert len(settled) == 1
    assert settled[0]["cleared_amount"] == 1200
` })}
<p>Two steps of real business happen before the check: the purchase, then settlement, when the shop is paid. The <code>trace_id</code> from the first answer links them. The wait asks only for <code>SETTLED</code> transactions, so it keeps polling until the second event has arrived too.</p>

<h2>Other flows in the suite</h2>
<ul>
<li>Reporting a card lost in Cards pauses it in the Wallet: the test waits for <code>SUSPENDED</code>.</li>
<li>Changing an email in Profile takes the customer’s cards out of the Wallet: the test waits for <code>REMOVED</code>.</li>
<li>Adding a card to the wallet returns <code>PENDING</code>, and the test waits for <code>ENROLLED</code>, when the wallet company confirms.</li>
</ul>

${mixUp('<p>“If a flow test is flaky, add a longer sleep.” That hides the timing problem and slows every run. Poll for the result with a deadline; if it still fails, the deadline’s message tells you the event never arrived, which may be a real bug.</p>')}
${keyIdea('<p>A flow test follows one piece of work across services. Where a result arrives later, poll for it with a deadline. Never sleep for a fixed time.</p>')}

${testerEye('<p>Flow tests find the bugs that single-service tests miss: a lost event, a wrong field mapped between services, a status that never updates. Keep a few for the most important journeys, because they are slower and have more reasons to fail.</p>')}

${checkYourself([
  {
    q: 'Why does the purchase flow test not check the transactions list straight after the purchase?',
    options: ['The list needs a new token', 'The purchase reaches Transactions through an event a moment later', 'Transactions only updates once a minute', 'The network simulator is slow'],
    answer: 1,
    why: '<p>Cards announces the purchase as an event, and Transactions adds it on its own schedule, usually well under a second later. There is no fixed delay to wait for, which is why the test polls.</p>',
  },
  {
    q: 'A polling wait gives up after its deadline. What should happen then?',
    options: ['Return an empty list and let the test carry on', 'Fail with a message that says what was expected and what was found', 'Retry the whole test', 'Wait again with a longer deadline'],
    answer: 1,
    why: '<p>Returning quietly would let a later assert fail with a confusing message. A clear failure at the wait says exactly what never arrived. Retries and longer deadlines only hide the problem.</p>',
  },
])}

${doIt({
  task: '<p>In the toy, make the wait ask every 0.25 seconds instead of 0.5. How many times does it ask before it finds the purchase?</p>',
  hint: '<p>Change <code>now + 0.5</code>. The event arrives at 1.2 seconds.</p>',
  answer: '<p>Six times: at 0.0, 0.25, 0.5, 0.75, 1.0 and 1.25 seconds, where it finds it. Asking more often finds it a little sooner but sends more requests; half a second is a sensible balance.</p>',
})}

${interview({
  say: `<p>“In my practice project, besides single-endpoint tests, I have flow tests across services. For example a purchase is approved by the card service and appears in the transactions service through an event, so the test polls the transactions list with a ten-second deadline instead of sleeping. Another flow reports a card lost and waits for the wallet to suspend it.”</p>`,
  qa: [
    ['How do you test something asynchronous?', '<p>Trigger it, then poll the place where the result shows up, with a short interval and a firm deadline, and fail with a clear message if it never arrives.</p>'],
    ['Why not just use time.sleep?', '<p>A fixed sleep is either too long, which slows every run, or too short on a slow day, which makes the test flaky. Polling returns as soon as the result is there.</p>'],
    ['What would you check in an end-to-end API flow?', '<p>That each step’s output feeds the next, that the data matches what the test created, and the final business state, such as the settled amount.</p>'],
  ],
})}
`,
};
