import { code, interview, keyIdea, testerEye, table, tryIt, checkYourself, mixUp } from '../../src/components.mjs';
import { runPy, predict, doIt } from '../../src/blocks.mjs';

export default {
  minutes: 10,
  lede: 'Most real APIs share four behaviours: long lists come back in pages, a request can be repeated safely, an update cannot silently overwrite someone else’s change, and callers who ask too often are slowed down. CardVault has all four, and each needs its own kind of test. This page tests the first two; <a href="/learn/py-api-limits/">Versions, limits and methods</a> tests the other two.',
  body: `
<h2>Four behaviours at a glance</h2>
${table(['Behaviour', 'The problem', 'CardVault’s answer', 'Status when refused'], [
  ['Pagination', 'A list of 10,000 items is too big for one answer', 'Pages of up to 100, with a cursor for the next page', '`422` for a page size over 100'],
  ['Idempotency', 'A timeout leaves the caller unsure; repeating might act twice', 'An `Idempotency-Key` header: the same key replays the first answer', '`422` for a key reused on a different request'],
  ['Version checks', 'Two people edit at once; the second save wipes the first', 'An `If-Match` header with the version you read', '`412 Precondition Failed`'],
  ['Rate limits', 'One caller floods a service, or spams codes', 'At most one verification code every 30 seconds', '`429 Too Many Requests`'],
])}

<h2>Pagination</h2>
<p>The card list answers with <code>items</code> and a <code>next_cursor</code>. A <strong>cursor</strong> is an opaque marker for “where you got to”. Send it back to get the next page; when it is <code>null</code> there are no more.</p>
${code({ title: 'tests/api/tests/test_api_behaviours.py', src: `
def test_pages_of_two_cards_cover_all_of_alices_cards(alice_token):
    cards_api = CardsApi(alice_token)

    first_page = cards_api.list_cards(limit=2).json()
    second_page = cards_api.list_cards(limit=2, cursor=first_page["next_cursor"]).json()

    assert len(first_page["items"]) == 2
    assert len(second_page["items"]) == 2
    # No more pages after the last one.
    assert second_page["next_cursor"] is None
    # Together the pages hold each card exactly once.
    last4s = [card["last4"] for card in first_page["items"] + second_page["items"]]
    assert sorted(last4s) == sorted(ALICE["cards"])
` })}
<p>The last two lines are the important ones: no card is lost or repeated between pages. The square brackets build a list from a loop, a <strong>list comprehension</strong>: “the last4 of every card in both pages”. <code>sorted(ALICE["cards"])</code> sorts the keys of the dictionary, the four last4s.</p>
<p>You can walk the same pages on the live app. Request 2 saves the <code>next_cursor</code> it gets back as <code>{{cursor}}</code>, and request 3 sends it back.</p>
${tryIt({ requests: [
  { label: 'Log in as alice', method: 'POST', service: 'auth', path: '/v1/auth/login', body: { username: 'alice', password: 'CardVault-Demo-1' } },
  { label: 'The first page of two cards', note: 'Two cards in `items`, and a `next_cursor` that is not null.', method: 'GET', service: 'cards', path: '/v1/cards?limit=2', headers: { Authorization: 'Bearer {{token}}' }, save: { cursor: 'next_cursor' } },
  { label: 'The next page', note: 'The other two cards, and `next_cursor` is `null`: this was the last page.', method: 'GET', service: 'cards', path: '/v1/cards?limit=2&cursor={{cursor}}', headers: { Authorization: 'Bearer {{token}}' } },
  { label: 'A page size above the maximum', note: 'The most one page may hold is 100, so this gets `422` with `VALIDATION_ERROR`.', method: 'GET', service: 'cards', path: '/v1/cards?limit=101', headers: { Authorization: 'Bearer {{token}}' } },
] })}

<h2>Idempotency keys</h2>
<p>An action is <strong>idempotent</strong> when doing it twice has the same effect as doing it once. A network timeout leaves a caller unsure whether its request arrived. With a unique key in a header, the caller can simply send it again:</p>
${code({ title: 'tests/api/tests/test_api_behaviours.py', src: `
def test_repeating_a_request_with_the_same_key_replays_the_first_answer(customer):
    cards_api = CardsApi(customer["token"])
    card_id = customer["wallet_card"]["card_id"]
    key = str(uuid.uuid4())  # a new random key, so no other test uses it

    first = cards_api.report_lost(card_id, idempotency_key=key)
    second = cards_api.report_lost(card_id, idempotency_key=key)

    assert first.status_code == 200
    assert second.status_code == 200
    assert second.json() == first.json()
    # This header shows the service replayed its answer instead of acting again.
    assert second.headers["Idempotent-Replayed"] == "true"
` })}
<h3>Try it small</h3>
<p>This pretend Cards service remembers each key it has seen, with the request and the answer. A repeat with the same key gets the stored answer back; the work is not done again.</p>
${runPy({
  file: 'idempotency_toy.py',
  output: `(200, 'card-1 is LOST')
(200, 'card-1 is LOST (replayed)')
(422, 'IDEMPOTENCY_KEY_REUSED')
times the work was done: 1`,
  task: '<p>Three calls, one piece of work. Now give the retry a new key, <code>"k-222"</code>, as a careless client might. Run it: the work is done twice (<code>times the work was done: 2</code>). For reporting a card lost that is harmless, but for a payment it would charge twice.</p>',
})}
${predict('Why does the third call, same key for a different card, get 422 instead of a replay?', '<p>Replaying card-1’s answer for a card-2 request would tell the caller card-2 was handled when it was not. One key must mean one request, so a mismatch is refused.</p>')}

<p>In CardVault, a second test reuses the same key for a different card and expects <code>422 IDEMPOTENCY_KEY_REUSED</code>, because one key must mean one request.</p>

${mixUp('<p>“Idempotent means the second request is refused.” It means the second request has the same effect as the first: the service answers as before, here with the replayed 200, and does no extra work.</p>')}
${keyIdea('<p>Pagination: no item lost or repeated across pages, and a size limit. Idempotency: the same key replays the first answer, and a reused key on a different request fails.</p>')}

${testerEye('<p>For each behaviour, test both sides: the allowed case and the refused one, and check that a refusal changed nothing.</p>')}

${checkYourself([
  {
    q: 'A page-walking test gets 2 + 2 cards for alice. What else must it check to prove pagination works?',
    options: ['That each page took under a second', 'That the four cards are all different and are exactly her four', 'That the cursor is a number', 'Nothing more'],
    answer: 1,
    why: '<p>A bug could return the same two cards twice, which still makes four. Comparing the sorted last4s with her known cards proves none was lost or repeated.</p>',
  },
  {
    q: 'A payment request times out. The client is not sure it arrived. What makes a retry safe?',
    options: ['Waiting longer before retrying', 'Sending the retry with the same Idempotency-Key', 'Sending it with a new key', 'Using GET instead'],
    answer: 1,
    why: '<p>With the same key, the service replays the first answer if the payment already happened, or does it now if it did not. A new key looks like a new payment.</p>',
  },
])}

${doIt({
  task: '<p>In the toy, add a fourth call: the original <code>card-1</code> request again with key <code>"k-111"</code>, after the 422. Predict the answer and the work count.</p>',
  hint: '<p>The 422 call did not change what is stored for <code>k-111</code>.</p>',
  answer: '<p><code>(200, \'card-1 is LOST (replayed)\')</code>, and the work count stays 1. The refused call stored nothing, so the key still belongs to the first request.</p>',
})}

${interview({
  say: `<p>“In my practice project, beyond CRUD, I test the cross-cutting behaviours. For cursor pagination I walk all pages and check nothing is lost or duplicated, plus the page-size limit. For idempotency I send the same Idempotency-Key twice and check the replayed answer, and that a key reused on a different request is rejected.”</p>`,
  qa: [
    ['Cursor or offset pagination?', '<p>Offset (page 3 of 20) is simple but can skip or repeat items when data changes between requests. A cursor marks the last item seen, so pages stay consistent. CardVault uses cursors.</p>'],
    ['Which HTTP methods are idempotent?', '<p>By definition GET, HEAD, OPTIONS, PUT and DELETE are; POST is not, and PATCH is not guaranteed to be. That is why APIs add idempotency keys to POST actions such as payments.</p>'],
  ],
})}
`,
};
