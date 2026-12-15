import { interview, checkYourself, keyIdea, mixUp, terminal } from '../../src/components.mjs';
import { codeWalk, predict, doIt, w } from '../../src/blocks.mjs';

export default {
  minutes: 8,
  lede: 'CardVault’s API tests are written in Python and rely on libraries such as pytest and requests. Before running them, you check Python is installed, create a private workspace for this project’s libraries, and install the exact versions the suite expects.',
  body: `
<h2>Why a virtual environment</h2>
<p>A Python project rarely uses Python alone. CardVault’s API suite installs nine third-party ${w('library', 'libraries')} listed in <code>tests/api/requirements.txt</code>, including ${w('pytest')} and ${w('requests')}.</p>
<p>If you installed those libraries globally for your whole laptop, two projects that need different versions of the same library would clash, and macOS can refuse to let you modify its own system Python. A ${w('virtual environment')} solves that. It is a private folder, usually named <code>.venv</code>, inside the project that holds its own Python and its own libraries. Delete <code>.venv</code> and you start fresh without touching anything else on your machine.</p>

<h2>See it: setting up tests/api</h2>
<p>First check that Python 3 is installed. On macOS, if <code>python3</code> is missing or older than 3.11, install the latest Python 3 from python.org or Homebrew (<code>brew install python</code>). (On Windows, install from python.org and tick “Add python.exe to PATH”; on Linux, install <code>python3</code> and <code>python3-venv</code>.)</p>
<p>Next move into <code>cardvault/tests/api</code>, create <code>.venv</code>, activate it, install the requirements with ${w('pip')}, and check <code>pytest --version</code>. Below is a real run; the <code>pip install</code> output is shortened with <code>…</code> where the middle download lines and supporting packages are omitted.</p>
${terminal([
  ['python3 --version', 'Python 3.14.10'],
  ['cd cardvault/tests/api', ''],
  ['python3 -m venv .venv', ''],
  ['source .venv/bin/activate', ''],
  ['python --version', 'Python 3.14.10'],
  ['pip install -r requirements.txt', 'Collecting pytest==9.2.0 (from -r requirements.txt (line 3))\n  Using cached pytest-9.2.0-py3-none-any.whl.metadata (7.9 kB)\nCollecting requests==2.34.2 (from -r requirements.txt (line 4))\n  Using cached requests-2.34.2-py3-none-any.whl.metadata (4.8 kB)\n…\nInstalling collected packages: urllib3, rpds-py, python-dotenv, …, pytest, …, requests, …, jsonschema\n\nSuccessfully installed MarkupSafe-3.0.4 allure-pytest-2.16.2 … pytest-9.2.0 … requests-2.34.2 … urllib3-2.8.1'],
  ['pytest --version', 'pytest 9.2.0'],
], 'Setting up .venv inside cardvault/tests/api (pip output shortened)')}
<p>Four details to notice in that session:</p>
<ul>
<li><code>python3 -m venv .venv</code> prints nothing when it succeeds. Because <code>.venv</code> starts with a dot, plain <code>ls</code> hides it; run <code>ls -a</code> from <a href="/learn/setup-terminal/">The terminal in ten minutes</a> to see it.</li>
<li><code>source .venv/bin/activate</code> switches this terminal window to use <code>.venv</code>. Your prompt gains <code>(.venv)</code> at the front, and plain <code>python</code>, <code>pip</code> and <code>pytest</code> now point inside <code>.venv</code>. (On Linux it is the same command; on Windows PowerShell run <code>.venv\\Scripts\\Activate.ps1</code>, or <code>source .venv/Scripts/activate</code> in Git Bash.)</li>
<li><code>pip install -r requirements.txt</code> reads every line of <code>requirements.txt</code> and installs the exact pinned versions plus the smaller libraries they depend on.</li>
<li>Type <code>deactivate</code> whenever you want to leave the virtual environment.</li>
</ul>
${predict('You close Terminal, open a new window tomorrow, run `cd cardvault/tests/api`, and type `pytest` without activating `.venv`. What happens?', '<p>Your terminal prints <code>command not found: pytest</code> (or runs a different global copy of pytest that is missing the suite’s libraries). Activation only lasts for that terminal window. Run <code>source .venv/bin/activate</code> again and <code>pytest</code> works straight away.</p>')}

<h2>What requirements.txt asks for</h2>
<p>Here is the real file inside CardVault’s API suite. Every line pins one library and its exact version with <code>==</code>:</p>
${codeWalk({
  title: 'tests/api/requirements.txt',
  lang: 'text',
  src: `
# The libraries this test suite needs. Install them with:
#   pip install -r requirements.txt
pytest==9.2.0          # the test runner: finds tests, runs them, reports results
requests==2.34.2       # sends HTTP requests to the API
pytest-html==4.2.0     # writes an HTML report of a test run
allure-pytest==2.16.2  # writes results for an Allure report (pytest --alluredir=...)
jsonschema==4.26.0     # checks a response against a description of its shape
pytest-xdist==3.8.0    # runs tests in parallel (pytest -n 4)
psycopg[binary]==3.3.9 # reads a service's database, for the database checks
kafka-python==3.0.13   # reads events from Kafka, for the event checks
python-dotenv==1.2.4   # reads the settings file of another environment (envs/stage.env)
`,
  notes: [
    ['pytest==9.2.0', '<p>The test runner. Pinning <code>==9.2.0</code> means your laptop and CI install the same version, never a surprise upgrade.</p>'],
    ['requests==2.34.2', '<p>Sends HTTP requests to CardVault’s services. You will meet both libraries in <a href="/learn/api-first-test/">Your first test</a>.</p>'],
    ['pytest-html==4.2.0', '<p>Extra plugins for reports, schema checks, parallel runs, Postgres and Kafka. Later lessons introduce each one when you need it.</p>'],
  ],
})}

${mixUp('<p>“I should commit <code>.venv</code> to Git so teammates get the libraries.” Never commit <code>.venv</code>: it is large and tied to your operating system. Commit <code>requirements.txt</code> instead, and let everyone build their own <code>.venv</code> from it.</p>')}
${keyIdea('<p>Keep one <code>.venv</code> per project, installed from <code>requirements.txt</code>. Activate it in each new terminal window before running <code>pytest</code>.</p>')}

${checkYourself([
  {
    q: 'Why does CardVault write `pytest==9.2.0` instead of just `pytest` in `requirements.txt`?',
    options: [
      '`pip` refuses to install a library without a version number',
      'So every laptop and CI run installs the exact same version and gets the same behaviour',
      'Pinning makes `pip` skip downloading supporting libraries',
      'macOS requires `==` inside `.venv`',
    ],
    answer: 1,
    why: '<p>Pinning exact versions prevents a new library release from quietly changing test behaviour between your laptop and CI. <code>pip</code> does accept unpinned names, still installs supporting libraries either way, and macOS has no special rule about <code>==</code>.</p>',
  },
  {
    q: 'You run `python3 -m venv .venv` inside `tests/api`, then run `ls` and do not see `.venv`. Why?',
    options: [
      'The command failed silently',
      'Names starting with a dot are hidden by plain `ls`; use `ls -a` to see `.venv`',
      '`pip` removed `.venv` after installing',
      '`.venv` is always created in your home folder `~`',
    ],
    answer: 1,
    why: '<p>Plain <code>ls</code> hides dot-files and dot-folders, so <code>.venv</code> only appears when you run <code>ls -a</code>. Creating <code>.venv</code> succeeded silently inside the current folder, and <code>pip</code> never deletes the virtual environment.</p>',
  },
])}

${doIt({
  task: '<p>In your <code>cardvault/tests/api</code> folder, create the virtual environment with <code>python3 -m venv .venv</code>, activate it with <code>source .venv/bin/activate</code>, run <code>pip install -r requirements.txt</code>, then run <code>pytest --version</code> and <code>ls -a</code>.</p>',
  hint: '<p>Check that <code>(.venv)</code> appears at the start of your prompt before running <code>pip install</code>. On Windows PowerShell, activate with <code>.venv\\Scripts\\Activate.ps1</code>.</p>',
  answer: '<p><code>pytest --version</code> prints <code>pytest 9.2.0</code>, matching <code>requirements.txt</code>. <code>ls -a</code> shows <code>.venv</code> alongside <code>requirements.txt</code>, <code>pytest.ini</code> and <code>tests</code>.</p>',
})}

${interview({
  say: `<p>“In my practice project I always run Python test suites inside a virtual environment created with python3 -m venv .venv and installed from a pinned requirements.txt. That isolates the suite’s library versions from other projects and from the machine’s system Python, so my local runs match CI. Only requirements.txt is committed to Git; .venv stays local and ignored.”</p>`,
  qa: [
    ['Why use a virtual environment instead of installing pytest globally?', '<p>Different projects often need different library versions. A virtual environment isolates each project’s dependencies so upgrading one project cannot break another, and you can recreate it cleanly from <code>requirements.txt</code>.</p>'],
    ['Why pin exact versions in `requirements.txt`?', '<p>To make runs reproducible: every developer and every CI job installs the same versions of pytest and its plugins, so a sudden upstream release does not break the suite overnight.</p>'],
  ],
})}
`,
};
