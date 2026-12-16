import { interview, checkYourself, keyIdea, shot, table, terminal, testerEye, mixUp } from '../../src/components.mjs';
import { predict, doIt, w } from '../../src/blocks.mjs';

export default {
  minutes: 8,
  lede: 'CardVault’s web app, six services, two partner simulators, Postgres and Kafka can all run on your own laptop. This page shows how Docker Desktop, make up and make seed start your private copy, where every address lives, and how to reset or stop it.',
  body: `
<h2>Why run it locally</h2>
<p>You can run single requests and tests against ${w('stage')} through the ${w('lab')}, with nothing installed. A local copy gives you something stage cannot: an environment only you touch, and direct access to every service’s logs, database and Kafka events.</p>
<p>CardVault runs in <strong>Docker</strong>. Docker puts each part of the app in its own ${w('container')}: a small, sealed box with the program and everything it needs inside. On macOS, install <strong>Docker Desktop</strong> (give it at least 4 GB of memory in Settings, as the whole stack is about a dozen containers); <strong>Docker Compose</strong> comes built in and starts every container together from one file, <code>docker-compose.yml</code>. (On Linux install Docker Engine with Compose v2 and <code>make</code>; on Windows install Docker Desktop with WSL 2, or run the underlying <code>docker compose</code> commands directly.)</p>

<h2>See it: starting and seeding CardVault</h2>
<p>Open Docker Desktop so it is running in the menu bar, then open Terminal in the <code>cardvault</code> folder you cloned in <a href="/learn/setup-git/">Git: getting the code</a>. CardVault’s <code>Makefile</code> wraps the long Docker commands into short <code>make</code> targets (on macOS, <code>make</code> comes with Apple’s Command Line Tools).</p>
${terminal([
  ['cd cardvault', ''],
  ['make up', 'builds the images, starts every container and waits until each one reports healthy'],
  ['make seed', 'seeded auth\n…\nseeded wallet-operator-mock'],
], 'Starting and seeding CardVault locally')}
<p>In the block above, <code>make up</code>’s long Docker build and health-check lines are summarised in one line, and <code>make seed</code>’s middle service lines are shortened with <code>…</code>. Behind the scenes, <code>make up</code> copies <code>.env.example</code> to <code>.env</code> (your local settings) and runs <code>docker compose up -d --build --wait</code>. The first run takes a few minutes while images build; later runs finish in seconds. <code>make seed</code> loads the ${w('demo data')} customers <code>alice</code>, <code>bob</code>, <code>charlie</code> and <code>dana</code> with their cards, wallets and purchases.</p>

<h2>Where everything is</h2>
<p>Once <code>make seed</code> finishes, every part of CardVault is reachable on <code>localhost</code>, which is the name of your own computer. The number after the colon is the <strong>port</strong>: each program listens on its own numbered door, so <code>localhost:3000</code> is the web app and <code>localhost:8001</code> is Login.</p>
${table(['Address', 'What you get'], [
  ['`http://localhost:3000`', 'The web app. Sign in as `alice` with `CardVault-Demo-1`.'],
  ['`http://localhost:8001/docs` to `8006/docs`', 'Interactive API pages for Login, Cards, Wallet, Transactions, Profile and Support assistant, in that order.'],
  ['`http://localhost:8101/docs`, `8102/docs`', 'The wallet company and card network simulators.'],
  ['`http://localhost:8080`', 'Redpanda Console: every Kafka topic and event.'],
  ['`localhost:19092`', 'Kafka (Redpanda), for test code.'],
  ['`localhost:5432`', 'Postgres, with the read-only logins listed in `.env.example`.'],
])}
${shot({ src: 'swagger-wallet.png', alt: 'Swagger UI for the CardVault enrollment-service, listing GET /v1/wallet, GET, POST and DELETE /v1/wallet/cards/{card_id}, and POST opt-out and opt-in.', caption: 'The Wallet service’s interactive API page at localhost:8003/docs. Each endpoint opens to show its inputs, responses and error codes.' })}
<p>The API pages are generated straight from the service code, so they never drift out of date. Press <strong>Authorize</strong>, paste an access token from Login, and <strong>Try it out</strong> sends real requests to your local copy.</p>

<h2>Everyday commands</h2>
${table(['Command', 'What it does'], [
  ['`make reset`', 'Puts every service back to the starting demo data. Run it before a test session you want to trust.'],
  ['`make down`', 'Stops the containers and frees memory, while keeping the saved data volumes (the folders on disk where containers keep their data).'],
  ['`make clean`', 'Stops the containers and deletes the data volumes too.'],
  ['`make logs`', 'Streams logs from every container; stop with Control + C.'],
  ['`docker compose ps`', 'Lists every container and whether it is healthy.'],
])}
${predict('You finish for the day, run `make down`, and run `make up` again tomorrow morning. Is your seeded data still there?', '<p>Yes. <code>make down</code> stops and removes the running containers but keeps their data volumes on disk, so starting up again keeps the same database state. Use <code>make reset</code> to put the starting demo data back, or <code>make clean</code> to wipe the volumes completely.</p>')}

<p>CardVault’s API suite points at <code>localhost</code> by default, so once your local copy is up and your <a href="/learn/setup-python/">Python virtual environment</a> is active in <code>cardvault/tests/api</code>, running <code>pytest</code> tests your laptop copy with no extra settings.</p>

${mixUp('<p>“A local copy is the same as stage, so a local pass means stage will pass.” It runs the same code, but not the same data, settings, load or other users. If the same test passes locally and fails on stage, the test code is probably fine, so look at what differs between the two environments.</p>')}
${keyIdea('<p>Your local copy runs the same services as stage, but only you use it. When a test fails locally, the test or your change is the first suspect.</p>')}
${testerEye(`<ul>
<li>Run <code>make reset</code> before a test run you want to trust, so every customer and card starts in the expected state.</li>
<li>If a container fails its health check, run <code>docker compose logs &lt;service&gt;</code> to see why. Another program already using the same port is the most common cause.</li>
<li>When a test fails on stage, reproduce the same steps locally where logs, Postgres and Redpanda Console are all one tab away.</li>
</ul>`)}

${checkYourself([
  {
    q: 'A test run left alice’s wallet changed and you want the starting demo data back without deleting and rebuilding everything. Which command?',
    options: ['`make clean`', '`make reset`', '`make down`', '`git pull`'],
    answer: 1,
    why: '<p><code>make reset</code> resets every service and reloads the starting demo data while the containers stay up. <code>make clean</code> stops the stack and wipes the volumes, <code>make down</code> only stops the containers while keeping the changed data, and <code>git pull</code> updates code from GitHub without touching the databases.</p>',
  },
  {
    q: 'After `make up` and `make seed`, which address opens CardVault’s web app in your browser?',
    options: ['`http://localhost:8001/docs`', '`http://localhost:8080`', '`http://localhost:3000`', '`localhost:5432`'],
    answer: 2,
    why: '<p><code>http://localhost:3000</code> is the web app where you sign in as <code>alice</code>. Port <code>8001/docs</code> is Login’s API page, <code>8080</code> is Redpanda Console for Kafka events, and <code>5432</code> is Postgres rather than a web page.</p>',
  },
])}

${doIt({
  task: '<p>When Docker Desktop is running on your laptop, open Terminal in <code>cardvault</code>, run <code>make up</code> then <code>make seed</code>, open <code>http://localhost:3000</code>, and sign in as <code>alice</code> with <code>CardVault-Demo-1</code>. Afterwards run <code>make down</code> to stop the containers.</p>',
  hint: '<p>If <code>http://localhost:3000</code> does not load straight away, run <code>docker compose ps</code> and check every container shows <code>healthy</code>. You can skip starting Docker for now if you prefer to keep using the live lab on stage first.</p>',
  answer: '<p><code>http://localhost:3000</code> loads the CardVault Sign in screen, and signing in as <code>alice</code> opens her Wallet screen with her cards ending in <code>4417</code>, <code>2045</code>, <code>7380</code> and <code>5521</code>. Opening <code>http://localhost:8003/docs</code> shows the Wallet API page. After <code>make down</code>, <code>http://localhost:3000</code> stops answering until you run <code>make up</code> again.</p>',
})}

${interview({
  say: `<p>“In my practice project, the whole CardVault system runs locally with Docker Compose: the Next.js web app, five banking services plus the support assistant, two partner simulators, Postgres and Redpanda for Kafka. One make up command builds and starts every container and waits for health checks, make seed loads deterministic demo data, and make reset puts it back between test runs. CI starts the same stack, so local and CI runs test the same environment.”</p>`,
  qa: [
    ['Why use Docker Compose for a local test environment?', '<p>Every developer and every CI run gets the same versions of every service, database and broker, started with one command. Nothing depends on what is installed on the laptop, and the environment can be reset or rebuilt cleanly.</p>'],
    ['A test passes locally and fails on stage. What do you check?', '<p>The differences between the two environments: whether stage’s shared data was reset, configuration such as URLs and settings, and timing on a slower server. Then reproduce the failing steps locally with service logs open.</p>'],
  ],
})}
`,
};
