import { code, interview, keyIdea, table, watchIt, checkYourself, mixUp } from '../../src/components.mjs';
import { runPy, predict, doIt } from '../../src/blocks.mjs';

export default {
  minutes: 9,
  lede: 'Most CardVault calls send and receive JSON. Two do not: opening a dispute sends a form with a receipt picture, and the transactions export sends back a CSV file. This page shows how requests handles both, and what to do when an answer is not the JSON you expected.',
  body: `
<h2>What a request can carry</h2>
<p>The clients use every common way of sending data with requests. Each is one keyword argument:</p>
${table(['Keyword', 'What it sends', 'Where the suite uses it'], [
  ['`params=`', 'Query parameters after the `?`', 'Filtering transactions by status; a page size for cards'],
  ['`headers=`', 'Headers', 'The token on every call; an idempotency key'],
  ['`json=`', 'A JSON body, from a dictionary', 'Login, adding a card, profile changes'],
  ['`data=`', 'A form, like a web page form', 'Opening a dispute'],
  ['`files=`', 'A file upload, sent with the form. A form that carries files is called a multipart form', 'A receipt picture with a dispute'],
])}

<h2>Sending a form and a file</h2>
<p>A dispute is the one call that is not JSON. The customer fills in a form and may attach a receipt, so the client sends both:</p>
${code({ title: 'tests/api/api/transactions_api.py', src: `
    def open_dispute(self, txn_id, reason, note=None, receipt_file=None):
...
        form = {"reason": reason}
        if note:
            form["note"] = note
        files = {}
        if receipt_file:
            files["receipt"] = receipt_file
        return http.post(
            f"{self.base_url}/v1/wallet/transactions/{txn_id}/disputes",
            data=form,
            files=files,
            headers=self.headers,
            timeout=config.TIMEOUT,
        )
` })}
<p><code>note=None</code> and <code>receipt_file=None</code> make both optional. The test opens the file and passes it in:</p>
${code({ title: 'tests/api/tests/test_transactions.py', src: `
    # "with" opens the file and closes it again when the block ends. "rb" means read bytes.
    with open(FILES_FOLDER / "receipt.png", "rb") as receipt:
        response = transactions_api.open_dispute(
            txn_id, reason="WRONG_AMOUNT", receipt_file=receipt
        )
` })}

<h2>Downloading a file</h2>
<p>The CSV export answers with plain text, not JSON, so a test reads <code>response.text</code> instead of <code>response.json()</code> and cuts it into lines. This toy holds two real lines of alice’s export and does the same cutting.</p>
${runPy({
  file: 'csv_toy.py',
  output: `3
True
Northwind Coffee 14.50
checks passed`,
  task: '<p>Press <b>Edit the code</b> and remove <code>.strip()</code> from the line that makes <code>lines</code>. Run it: the first line becomes <code>4</code>. The text ends with a line break, so splitting without <code>strip()</code> leaves an empty string as a fourth “line”.</p>',
})}
<p><code>split(",")</code> cuts one line into columns, so <code>fields[3]</code> is the merchant and <code>fields[7]</code> the amount. The amount is <code>14.50</code> dollars here, while the JSON answers give cents: a good thing for a test to check. The real test looks like this:</p>
${code({ title: 'tests/api/tests/test_transactions.py', src: `
    assert response.headers["Content-Type"].startswith("text/csv")
    lines = response.text.strip().split("\\n")
    assert lines[0].startswith("txn_id,")  # the header row
` })}
<p>The first check makes sure the service really sent a CSV file before the test reads it as one.</p>

<h2>When the answer is not JSON</h2>
<p>If a body is not JSON, for example an error page from a proxy, <code>response.json()</code> raises an error and the test stops with a confusing message. Python’s <code>try</code> and <code>except</code> let you catch an error and say something clearer:</p>
${code({ title: 'Example · try and except', src: `
try:
    body = response.json()
except ValueError:
    raise AssertionError(f"Expected JSON, got: {response.text[:200]}")
` })}
<p>The code under <code>try</code> runs. If it raises a <code>ValueError</code>, Python jumps to the <code>except</code> block instead of stopping. The suite does not need this today, because every CardVault call it reads with <code>.json()</code> answers with JSON, but it is a common question.</p>

${predict('A test calls `response.json()` on the CSV export. What happens?', '<p>It stops with an error, because the text <code>txn_id,occurred_at_utc,…</code> is not JSON. With requests it is a <code>JSONDecodeError</code>, a kind of <code>ValueError</code>, which is why the example above catches <code>ValueError</code>. Read a CSV with <code>response.text</code>.</p>')}
${mixUp('<p>“<code>data=</code> and <code>json=</code> do the same thing.” They do not. <code>json=</code> turns a dictionary into a JSON body; <code>data=</code> sends it as a web form, like a page’s form would. A service that expects one rejects the other, so the client must match what the service documents.</p>')}
${watchIt({ title: 'Run the tests on the live app', intro: 'Both tests make a fresh customer with one purchase first.', runs: [
  { api: 'tests/test_transactions.py::test_open_a_dispute_with_a_receipt', label: 'Dispute with a receipt' },
  { api: 'tests/test_transactions.py::test_the_csv_export_lists_the_purchase', label: 'CSV export' },
] })}
${keyIdea('<p>Pick the keyword that matches what the service expects: <code>json=</code> for JSON, <code>data=</code> and <code>files=</code> for a form with a file. Read the answer as <code>response.json()</code> only when it is JSON; otherwise use <code>response.text</code>.</p>')}

${checkYourself([
  {
    q: 'Which requests keyword sends `?status=SETTLED` after the address?',
    options: ['`json=`', '`data=`', '`params=`', '`headers=`'],
    answer: 2,
    why: '<p><code>params=</code> builds the query string after the <code>?</code>. <code>json=</code> and <code>data=</code> go in the body, and <code>headers=</code> adds header lines.</p>',
  },
  {
    q: 'Why does the dispute test open the receipt with `"rb"`?',
    options: ['It is faster', 'A picture is bytes, not text, so it must be read as bytes', 'requests needs a file name', 'To lock the file'],
    answer: 1,
    why: '<p><code>"r"</code> means read and <code>"b"</code> means bytes. A picture is not text, and reading it as text would damage it or fail.</p>',
  },
])}

${doIt({
  task: '<p>In the CSV toy, print the second purchase’s status and its settled time. Predict both before you run.</p>',
  hint: '<p>Split <code>lines[2]</code> by commas, then count the columns in the header line from 0.</p>',
  answer: '<p><code>fields = lines[2].split(",")</code>, then <code>print(fields[5], fields[12])</code> prints <code>SETTLED 2026-12-13T12:58:23Z</code>. <code>status</code> is column 5 and <code>settled_at_utc</code> is column 12.</p>',
})}

${interview({
  say: `<p>“In my practice project most calls are JSON with requests’ json= keyword, but disputes post a multipart form with data= and files=, opening the receipt in binary mode, and the transactions export returns a CSV that the test reads from response.text and splits into lines. I check the Content-Type first, so a wrong kind of answer fails clearly.”</p>`,
  qa: [
    ['How do you upload a file with requests?', '<p>Open the file in binary mode and pass it in <code>files=</code>, for example <code>files={"receipt": receipt}</code>, usually with form fields in <code>data=</code>. requests builds the multipart request.</p>'],
    ['How would you test a file download?', '<p>Check the status code and the Content-Type, then read the body as text or bytes and check its content: the header row, the number of lines, and a known value such as an amount.</p>'],
  ],
})}
`,
};
