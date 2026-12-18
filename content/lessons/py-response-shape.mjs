import { code, interview, keyIdea, testerEye, table, checkYourself, mixUp } from '../../src/components.mjs';
import { runPy, predict, doIt } from '../../src/blocks.mjs';

export default {
  minutes: 10,
  lede: 'A test that checks the status code and two fields will still pass if a third field disappears or turns from a number into text. The app that reads that field breaks; the test does not notice. A JSON Schema check looks at the whole response at once.',
  body: `
<h2>Shape versus values</h2>
${table(['Check', 'Catches', 'Misses'], [
  ['Values: `card["status"] == "ACTIVE"`', 'A wrong value in the fields you named', 'Any field you did not name'],
  ['Shape: a JSON Schema', 'A missing field, a wrong type, a value outside the allowed set', 'A right-shaped but wrong value, such as the wrong balance'],
])}
<p>The two work together. Shape checks protect every program that reads the response. Value checks prove the business result.</p>

<h2>Try it small</h2>
<p>A small schema with three fields, one good card and four broken ones. <code>validate</code> does nothing when the data fits, and raises a <code>ValidationError</code> when it does not. <code>try</code> and <code>except</code> catch that error so the loop can print it and carry on; in a test you would let it fail the test instead.</p>
${runPy({
  file: 'schema_toy.py',
  output: `good card: fits the schema
refused: '44177' does not match '^[0-9]{4}$'
refused: 'FROZEN' is not one of ['ACTIVE', 'LOST', 'CLOSED']
refused: '4125.50' is not of type 'integer'
refused: 'available' is a required property`,
  task: '<p>Each broken card has one problem, and each message names the field and the rule it broke. Now add <code>"currency"</code> to the <code>required</code> list and run again: even the good card is refused, because it has no currency.</p>',
})}
${predict('Change the good card’s `available` to `-500` and run. Is it refused?', '<p>No. <code>-500</code> is an integer, and the schema says nothing about the sign. A schema checks the shape; whether -500 is the right balance is a value check. You could add <code>"minimum": 0</code> if the contract says balances are never negative.</p>')}

<h2>See it in CardVault</h2>
<h3>The card schema</h3>
<p>A <strong>JSON Schema</strong> is a description of a JSON document, written as JSON itself. In Python it is just a dictionary. This is the schema for one card:</p>
${code({ title: 'tests/api/data/schemas.py', src: `
CARD_SCHEMA = {
    "type": "object",
    "required": [
        "card_id",
        "product",
        "last4",
        "expiry",
        "status",
        "limit",
        "available",
        "currency",
    ],
    "properties": {
        "card_id": {"type": "string"},
        "product": {"enum": ["CREDIT", "DEBIT", "PREPAID"]},
        "last4": {"type": "string", "pattern": "^[0-9]{4}$"},
        "expiry": {"type": "string", "pattern": "^[0-9]{4}-[0-9]{2}$"},
        "status": {"enum": ["ACTIVE", "LOST", "CLOSED"]},
        "limit": {"type": "integer", "minimum": 0},
        "available": {"type": "integer"},
        "currency": {"type": "string"},
    },
}
` })}
<ul>
<li><code>"type": "object"</code>: the card must be a JSON object, a dictionary.</li>
<li><code>"required"</code>: the fields that must be present.</li>
<li><code>"properties"</code>: a rule for each field. <code>"integer"</code> matters here because money is in whole cents; a decimal would be a bug.</li>
<li><code>"enum"</code>: the value must be one of these.</li>
<li><code>"pattern"</code>: the text must match a <strong>regular expression</strong>, a small pattern language. <code>^[0-9]{4}$</code> means exactly four digits from start (<code>^</code>) to end (<code>$</code>).</li>
</ul>
<p>The rules come from the API documentation, not from a sample response, for the same reason as every other expected value.</p>

<h3>The check</h3>
${code({ title: 'tests/api/tests/test_response_shape.py', src: `
def test_card_list_matches_its_schema(alice_token):
    response = CardsApi(alice_token).list_cards()

    assert response.status_code == 200
    # validate() does nothing when the response fits the schema, and fails the
    # test with the field and the reason when it does not.
    validate(instance=response.json(), schema=CARD_PAGE_SCHEMA)
` })}
<p><code>validate</code> comes from the <strong>jsonschema</strong> library. <code>CARD_PAGE_SCHEMA</code> describes the whole page: a list called <code>items</code> where every item must match <code>CARD_SCHEMA</code>, and a <code>next_cursor</code> that is text or null. One line checks every field of every card.</p>
<p>When a card does not fit, the test fails with the same kind of message you saw in the toy, such as <code>'44177' does not match '^[0-9]{4}$'</code>.</p>

<h3>Every error has the same shape</h3>
<p>Programs that call CardVault rely on errors always looking alike. One test sends three different bad requests and checks each against the error schema:</p>
${code({ title: 'tests/api/tests/test_response_shape.py', src: `
def test_every_error_has_the_same_shape(alice_token):
    errors = [
        CardsApi(token="").list_cards(),  # 401: no token
        CardsApi(alice_token).get_card(UNKNOWN_CARD_ID),  # 404: no such card
        AuthApi().login("", "any-password"),  # 422: the request is invalid
    ]

    for response in errors:
        assert response.status_code >= 400
        validate(instance=response.json(), schema=ERROR_SCHEMA)
` })}

<h2>pydantic, in one paragraph</h2>
<p>Many larger Python suites use <strong>pydantic</strong> instead. You write a class with typed fields, such as <code>last4: str</code> and <code>limit: int</code>, and turn a response into an object of that class; a missing field or wrong type raises an error. It gives the same protection plus auto-complete in the editor, at the cost of a class per response. A schema dictionary is simpler to start with, and the two ideas are the same.</p>

${mixUp('<p>“The schema passed, so the response is correct.” A schema only proves the shape. A card with the right fields and types but the wrong balance fits the schema perfectly; only a value check catches it.</p>')}
${keyIdea('<p>A schema check proves the response has every field, with the right types and allowed values. It does not prove the values are correct, so keep value checks for the business result.</p>')}

${testerEye('<p>Schema checks catch the bugs that break other teams: a renamed field, a number sent as text, a new status nobody was told about. They are the first step towards <a href="/learn/py-mocks-contracts/">contract testing</a>.</p>')}

${checkYourself([
  {
    q: 'The service starts sending `available` as `"4125.50"` (text) instead of `412550`. Which check catches it?',
    options: ['`assert response.status_code == 200`', 'A schema with `"available": {"type": "integer"}`', '`assert card["status"] == "ACTIVE"`', 'None of them'],
    answer: 1,
    why: '<p>The status code is still 200 and the status field is unchanged, so those pass. Only the schema looks at the type of every field.</p>',
  },
  {
    q: 'Where should the schema’s rules come from?',
    options: ['A sample response copied from the app', 'The API contract or documentation', 'The database tables', 'Whatever makes the test pass'],
    answer: 1,
    why: '<p>The contract says what the response must look like. A schema copied from a response would bless whatever the app sends today, including its bugs.</p>',
  },
])}

${doIt({
  task: '<p>Add a fifth broken card to the toy whose <code>last4</code> is a number, <code>4417</code>, not text. Predict the message first.</p>',
  hint: '<p>The schema says <code>last4</code> has <code>"type": "string"</code>.</p>',
  answer: '<p>It prints <code>refused: 4417 is not of type \'string\'</code>. Card numbers are text because a number would drop a leading zero, such as in 0412.</p>',
})}

${interview({
  say: `<p>“In my practice project, besides checking key values, I validate response structure with JSON Schema using the jsonschema library. The schemas follow the API documentation: required fields, types, enums for statuses, and patterns, for example four digits for last4. One test also checks that every error, whatever its status, has the same error_code, message and correlation_id shape. In bigger frameworks I would use pydantic models for the same job.”</p>`,
  qa: [
    ['What is the difference between schema validation and functional assertions?', '<p>Schema validation checks structure: fields present, types, allowed values. Functional assertions check that the values are right for this scenario. You need both.</p>'],
    ['Where do your schemas come from?', '<p>From the API contract, usually the OpenAPI document, the machine-readable description of the API behind its docs pages. Many teams generate them from it, so the tests follow the contract rather than a sample response.</p>'],
    ['JSON Schema or pydantic?', '<p>Both check structure. JSON Schema is a plain data description that any language can use. pydantic gives typed Python objects and editor help. Larger Python suites often prefer pydantic.</p>'],
  ],
})}
`,
};
