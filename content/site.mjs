// The shape of the site: one course in five parts, plus facts the pages share.

export const site = {
  name: 'CardVault Learn',
  description: 'Interview prep for QA and SDET roles: understand the CardVault app, then learn to test it with pytest and Playwright.',
  cardvaultCommit: '687d52f',
  cardvaultRepo: 'https://github.com/lemegetonV/cardvault',
};

// The course in five parts. A lesson with `ready: false` shows as "soon" and is not built yet.
// canNow: what you can do after the module, shown on its last page (rebuilt modules only).
const parts = [
  {
    title: 'Meet CardVault',
    short: 'The app',
    blurb: 'The product as a customer sees it, and the stage copy this site talks to. Nothing to install.',
    modules: [
      {
        title: 'The product',
        blurb: 'What CardVault does for its customers, and what each screen is for.',
        canNow: 'You can describe CardVault in two minutes, use every screen, and say which demo customer shows which situation.',
        lessons: [
          ['what-is-cardvault', 'What CardVault is', true],
          ['tour-cards-wallet', 'Tour: signing in, cards and the wallet', true],
          ['tour-transactions-profile', 'Tour: transactions, profile and help', true],
        ],
      },
      {
        title: 'Where it runs',
        blurb: 'The shared stage server and the live lab, which run real requests and tests for you.',
        canNow: 'You can explain why a team has a shared stage, what is public on it, and how this site’s Send and Run buttons reach it safely.',
        lessons: [
          ['stage-environment', 'Stage: the shared copy', true],
          ['live-lab', 'The live lab', true],
        ],
      },
    ],
  },
  {
    title: 'How it works',
    short: 'How it works',
    blurb: 'The parts behind the screens, three journeys through them, the events they share and where the data lives.',
    modules: [
      {
        title: 'The system',
        blurb: 'The services behind the screens, how they talk, and the calls behind each screen.',
        canNow: 'You can draw CardVault’s system from memory, say what each service owns, and find the call behind any screen.',
        lessons: [
          ['system-at-a-glance', 'The system at a glance', true],
          ['behind-the-screens', 'Behind the screens', true],
        ],
      },
      {
        title: 'Three journeys',
        blurb: 'Logging in, adding a card to the wallet and paying, one step at a time.',
        lessons: [
          ['flow-login', 'Logging in', true],
          ['flow-add-to-wallet', 'Adding a card to the wallet', true],
          ['flow-purchase', 'Paying with a wallet card', true],
        ],
      },
      {
        title: 'Events and data',
        blurb: 'The messages services send each other, and where each one keeps its data.',
        lessons: [
          ['app-events', 'Events: how services tell each other', true],
          ['app-data', 'Where the data lives', true],
        ],
      },
      {
        title: 'Talking about it',
        blurb: 'Explaining the architecture out loud, and deciding what to test.',
        canNow: 'You can rank CardVault’s features by risk, say which tests go at API and UI level, and explain the architecture in two minutes.',
        lessons: [
          ['explain-the-architecture', 'Explaining the architecture in an interview', true],
          ['what-to-test', 'What I would test, and why', true],
        ],
      },
    ],
  },
  {
    title: 'API testing with pytest',
    short: 'API testing',
    blurb: 'From your first test to a small, clean API test framework for CardVault, with reports and a load test.',
    modules: [
      {
        title: 'Setting up your laptop',
        blurb: 'The terminal, Git, Python and your own local copy of CardVault.',
        canNow: 'You can move around in a terminal, clone CardVault with Git, set up a Python virtual environment with pytest, and start or reset CardVault locally.',
        lessons: [
          ['setup-terminal', 'The terminal in ten minutes', true],
          ['setup-git', 'Git: getting the code', true],
          ['setup-python', 'Python and a virtual environment', true],
          ['run-locally', 'CardVault on your laptop', true],
        ],
      },
      {
        title: 'Python basics',
        blurb: 'The small part of Python an API test needs, in three short pages that run in the browser.',
        canNow: 'You can read values, lists and dictionaries, follow an if, a for loop and a function, and say what assert does.',
        lessons: [
          ['py-values', 'Values and variables', true],
          ['py-lists-dicts', 'Lists and dictionaries', true],
          ['py-decisions-functions', 'Decisions, loops and functions', true],
        ],
      },
      {
        title: 'Your first API test',
        blurb: 'A request and its answer, a first pytest test, a failure, a negative test and choosing what runs.',
        canNow: 'You can send a request, write a pytest test that checks the answer, read a failure, test a refusal and run just the tests you want.',
        lessons: [
          ['api-request-response', 'A request and its answer', true],
          ['api-first-test', 'Your first test', true],
          ['api-reading-failure', 'When a test fails', true],
          ['api-negative-test', 'Testing a refusal', true],
          ['api-running-tests', 'Choosing which tests run', true],
        ],
      },
      {
        title: 'The framework',
        blurb: 'The folder map first, then each file and why it exists.',
        lessons: [
          ['py-framework-map', 'The framework map', true],
          ['py-classes', 'Python: classes in ten minutes', true],
          ['py-config', 'Config: where addresses and settings live', true],
          ['py-api-clients', 'API client classes', true],
          ['py-request-extras', 'Forms, files and downloads', true],
          ['py-logging', 'Logging every request and response', true],
          ['py-fixtures', 'Fixtures and conftest.py', true],
          ['py-fixture-scope', 'Fixture scope and clean-up', true],
          ['py-test-data', 'Test data', true],
        ],
      },
      {
        title: 'Writing good tests',
        blurb: 'Choosing cases, negative tests, many cases at once, shapes and whole flows.',
        lessons: [
          ['py-test-design', 'Test design techniques', true],
          ['py-negative-tests', 'Positive and negative tests', true],
          ['py-parametrize', 'Many cases with parametrize', true],
          ['py-response-shape', 'Checking the shape of a response', true],
          ['py-flow-test', 'A flow test', true],
        ],
      },
      {
        title: 'Behind the API',
        blurb: 'Looking past the responses: the database, the events, and the services you do not own.',
        lessons: [
          ['py-database-checks', 'Database checks in API tests', true],
          ['py-kafka-events', 'Testing Kafka and event flows', true],
          ['py-mocks-contracts', 'Mocks and contract tests', true],
        ],
      },
      {
        title: 'Running and reporting',
        blurb: 'Choosing what to run, reports, debugging a failure, flaky tests and CI.',
        lessons: [
          ['py-markers', 'Markers and running a subset', true],
          ['py-reports', 'Reports: pytest-html and JUnit', true],
          ['py-allure', 'Allure reports', true],
          ['py-debugging', 'Debugging a failed API test', true],
          ['py-flaky-and-parallel', 'Flaky tests, waits and parallel runs', true],
          ['py-ci', 'Running in CI', true],
        ],
      },
      {
        title: 'Performance testing with Locust',
        blurb: 'How fast is fast enough: load tests, the numbers that matter, and a pass or fail check.',
        lessons: [
          ['py-perf-basics', 'Performance testing basics', true],
          ['py-perf-locustfile', 'Your first locustfile', true],
          ['py-perf-running', 'Running Locust and reading the results', true],
          ['py-perf-pass-fail', 'Pass or fail: budgets and CI', true],
        ],
      },
      {
        title: 'Interview topics',
        blurb: 'What interviewers ask beyond the basics, each shown on CardVault.',
        lessons: [
          ['py-auth', 'Authentication and authorisation', true],
          ['py-auth-more', 'Cookies, OAuth and API keys', true],
          ['py-security', 'API security basics', true],
          ['py-api-behaviours', 'Pages and safe retries', true],
          ['py-api-limits', 'Versions, limits and methods', true],
        ],
      },
    ],
  },
  {
    title: 'UI testing with Playwright',
    short: 'UI testing',
    blurb: 'Playwright from the ground up, every idea shown on the CardVault web app, then a clean framework and CI.',
    modules: [
      {
        title: 'Getting started',
        blurb: 'What Playwright is, the TypeScript you need, and a first browser test.',
        lessons: [
          ['pw-what-is-playwright', 'What Playwright is', true],
          ['pw-typescript-basics', 'The TypeScript you need, part 1', true],
          ['pw-typescript-functions', 'Functions, loops and imports', true],
          ['pw-async-await', 'Waiting in TypeScript: async and await', true],
          ['pw-project', 'A Playwright project', true],
          ['pw-first-test', 'Your first Playwright test', true],
          ['pw-reading-failures', 'Reading a failure', true],
          ['pw-html-primer', 'How a web page is built', true],
        ],
      },
      {
        title: 'Finding things and acting on them',
        blurb: 'Locators, actions, assertions that wait, and forms.',
        lessons: [
          ['pw-locators', 'Locators: finding things on the page', true],
          ['pw-narrowing', 'Narrowing a match', true],
          ['pw-actions', 'Actions and auto-waiting', true],
          ['pw-assertions', 'Web-first assertions', true],
          ['pw-waiting', 'Waiting the right way', true],
          ['pw-forms', 'Forms and uploads', true],
        ],
      },
      {
        title: 'The test runner',
        blurb: 'Hooks, isolation, built-in fixtures, the config file and the command line.',
        lessons: [
          ['pw-hooks-isolation', 'Hooks and test isolation', true],
          ['pw-builtin-fixtures', 'Built-in fixtures', true],
          ['pw-config', 'The config file and projects', true],
          ['pw-running-tests', 'Running what you want', true],
        ],
      },
      {
        title: 'Beyond one page',
        blurb: 'Frames, tabs, dialogs, downloads, the network, time, devices, API calls and saved logins.',
        lessons: [
          ['pw-frames', 'Frames', true],
          ['pw-tabs-dialogs-downloads', 'Tabs, dialogs and downloads', true],
          ['pw-network-mocking', 'Mocking the network', true],
          ['pw-time-devices', 'Time, places and devices', true],
          ['pw-api-requests', 'API requests in Playwright', true],
          ['pw-saved-login', 'Logging in once', true],
        ],
      },
      {
        title: 'Seeing what happened',
        blurb: 'Debugging, reports, flaky tests, screenshots that compare, and parallel runs.',
        lessons: [
          ['pw-debugging', 'Debugging: trace viewer and UI mode', true],
          ['pw-reports', 'Reports and evidence', true],
          ['pw-flaky-tests', 'Flaky tests', true],
          ['pw-visual', 'Visual comparisons', true],
          ['pw-parallel', 'Parallel runs and sharding', true],
        ],
      },
      {
        title: 'The CardVault framework',
        blurb: 'The folder map first, then each part and why it exists.',
        lessons: [
          ['pw-framework-map', 'The framework map', true],
          ['pw-page-objects', 'Page objects', true],
          ['pw-custom-fixtures', 'Custom fixtures', true],
          ['pw-api-setup', 'API set-up for UI tests', true],
          ['pw-test-data', 'Test data and config', true],
        ],
      },
      {
        title: 'Real tests',
        blurb: 'Whole customer journeys, on desktop and phone.',
        lessons: [
          ['pw-journey-wallet', 'Journey: add a card to the wallet', true],
          ['pw-journey-disputes', 'Journey: transactions and disputes', true],
          ['pw-phones-browsers', 'Phones and other browsers', true],
        ],
      },
      {
        title: 'Running in CI',
        blurb: 'The suite on every pull request.',
        lessons: [
          ['pw-ci', 'Running in CI', true],
        ],
      },
    ],
  },
  {
    title: 'Interview',
    short: 'Interview',
    blurb: 'Saying it out loud and writing it on the spot.',
    modules: [
      {
        title: 'API interview practice',
        blurb: 'Your API framework in two minutes, and live coding.',
        lessons: [
          ['py-practice-framework', 'Tell me about your API framework', true],
          ['py-practice-endpoint', 'Live coding: tests for an endpoint', true],
          ['py-practice-data', 'Live coding: working with response data', true],
          ['py-practice-fixtures', 'Live coding: fixtures, parametrize and a red CI log', true],
        ],
      },
      {
        title: 'UI interview practice',
        blurb: 'Your UI framework in two minutes, live coding and common questions.',
        lessons: [
          ['pw-practice-framework', 'Tell me about your UI framework', true],
          ['pw-practice-live-coding', 'Live coding', true],
          ['pw-interview-questions', 'Playwright interview questions', true],
        ],
      },
    ],
  },
];

export const tracks = [
  {
    id: 'course',
    title: 'From the app to an SDET interview',
    short: 'The course',
    blurb: 'Learn CardVault as a product, then test it with pytest and Playwright, then explain it all in an interview.',
    parts,
    modules: parts.flatMap((p, pi) => p.modules.map((m) => ({ ...m, part: pi + 1, partTitle: p.title }))),
  },
];

/** Flat list of every lesson with its place in the course. */
export function allLessons() {
  const out = [];
  for (const t of tracks) {
    let n = 0;
    t.modules.forEach((m, mi) => {
      for (const [id, title, ready] of m.lessons) {
        n += 1;
        out.push({ id, title, ready: !!ready, n, module: m.title, moduleNo: mi + 1, part: m.part, partTitle: m.partTitle, canNow: m.canNow, pageNo: m.lessons.findIndex(([x]) => x === id) + 1, pages: m.lessons.length, moduleLessons: m.lessons, track: t.id, trackTitle: t.title });
      }
    });
  }
  return out;
}

export const lessonUrl = (id) => `/learn/${id}/`;
