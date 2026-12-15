// Words defined once. A lesson writes w('status code') and the reader taps the word for this meaning.
// lesson: the page that teaches the word properly ("More" links there). Keep each definition to one or two sentences.

export const glossary = {
  api: { word: 'API', def: 'A set of web addresses a program can call to read or change data. CardVault’s services answer in JSON.', lesson: 'api-request-response' },
  request: { word: 'request', def: 'What a program sends to a service: a method, an address, some headers and sometimes a body.', lesson: 'api-request-response' },
  response: { word: 'response', def: 'What the service sends back: a status code, some headers and usually a JSON body.', lesson: 'api-request-response' },
  method: { word: 'method', def: 'The verb at the start of a request. GET reads, POST creates or acts, PATCH changes part of something, DELETE removes.', lesson: 'api-request-response' },
  endpoint: { word: 'endpoint', def: 'One method plus one address that a service answers, such as `POST /v1/auth/login`.', lesson: 'api-request-response' },
  'status code': { word: 'status code', def: 'The three-digit number at the top of a response. 2xx means it worked, 4xx means the request was wrong, 5xx means the service failed.', lesson: 'api-request-response' },
  header: { word: 'header', def: 'A named line of extra information on a request or response, such as `Content-Type: application/json`.', lesson: 'api-request-response' },
  body: { word: 'body', def: 'The data part of a request or response. Here it is almost always JSON.', lesson: 'api-request-response' },
  json: { word: 'JSON', def: 'A way to write data as text: `{"name": "alice"}` for named values and `[1, 2]` for lists. Python reads it into dictionaries and lists.', lesson: 'api-request-response' },
  token: { word: 'access token', def: 'A long string the Login service gives you when you sign in. You send it in the `Authorization` header to prove who you are.', lesson: 'api-request-response' },
  stage: { word: 'stage', def: 'A shared copy of CardVault on a server, used for trying things out. This site’s Try it boxes and Run buttons talk to it.', lesson: 'stage-environment' },
  lab: { word: 'live lab', def: 'The part of this site that runs real requests and real tests against stage for you, with nothing to install.', lesson: 'stage-environment' },
  library: { word: 'library', def: 'Code other people wrote that you install and `import`, such as requests or pytest.', lesson: 'api-first-test' },
  requests: { word: 'requests', def: 'The Python library that sends HTTP requests and hands you back the response. It knows nothing about testing.', lesson: 'api-first-test' },
  pytest: { word: 'pytest', def: 'The test runner: it finds your test functions, runs them and reports which passed and which failed. It knows nothing about HTTP.', lesson: 'api-first-test' },
  'test function': { word: 'test function', def: 'A Python function whose name starts with `test_`, in a file whose name starts with `test_`. pytest runs each one as a test.', lesson: 'api-first-test' },
  assert: { word: 'assert', def: 'A Python statement that checks something is true. If it is false, the test stops there and fails.', lesson: 'api-first-test' },
  'demo data': { word: 'demo data', def: 'Customers, cards and purchases that are loaded into CardVault every time it is reset, so their values are known in advance. alice is one.', lesson: 'api-first-test' },
  traceback: { word: 'traceback', def: 'The lines pytest prints when a test fails: which file and line stopped, and the values involved.', lesson: 'api-reading-failure' },
  'negative test': { word: 'negative test', def: 'A test that sends something wrong on purpose and checks the app refuses it in the right way.', lesson: 'api-negative-test' },
  'error code': { word: 'error code', def: 'A short name in an error response’s body, such as `INVALID_CREDENTIALS`. More precise than the status code alone.', lesson: 'api-negative-test' },
  'node id': { word: 'node id', def: 'pytest’s name for one test: the file, two colons, and the function, such as `test_login.py::test_alice_can_log_in`.', lesson: 'api-running-tests' },
  marker: { word: 'marker', def: 'A label on a test, written `@pytest.mark.smoke`, so you can run only the tests with that label.', lesson: 'api-running-tests' },
};
