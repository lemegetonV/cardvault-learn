// How page.route works: a rule stands between the page and the server.
type Answer = { status: number; rows: number };

// The real server: the first page of alice's list has 20 rows.
function server(url: string): Answer {
  return { status: 200, rows: 20 };
}

// The rules the test has set up, by address.
const routes: Record<string, () => Answer> = {};

function route(url: string, handler: () => Answer) {
  routes[url] = handler;
}

function unroute(url: string) {
  delete routes[url];
}

// Every request from the page goes through here first.
function pageFetch(url: string): Answer {
  const handler = routes[url];
  if (handler) {
    return handler(); // a rule matches: the test answers
  }
  return server(url); // no rule: the request reaches the server
}

const LIST = '/api/wallet/transactions';

function show(label: string) {
  const answer = pageFetch(LIST);
  console.log(label, answer.status, 'with', answer.rows, 'rows');
}

show('no rule:');

route(LIST, () => ({ status: 200, rows: 0 }));
show('empty:');

route(LIST, () => ({ status: 503, rows: 0 }));
show('failure:');

unroute(LIST);
show('unroute:');
