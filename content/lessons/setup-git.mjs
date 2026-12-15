import { interview, checkYourself, keyIdea, mixUp, table, terminal } from '../../src/components.mjs';
import { predict, doIt, w } from '../../src/blocks.mjs';

export default {
  minutes: 7,
  lede: 'CardVault’s code and both test suites live on GitHub. Before you can run tests on your laptop, you need your own copy of that folder. Git downloads it in one command and keeps it up to date as the project changes.',
  body: `
<h2>Why Git and GitHub</h2>
<p>People often say “Git” and “GitHub” as if they were the same thing, so separate them first:</p>
<ul>
<li><strong>Git</strong> is a program on your laptop. It tracks a project folder, called a ${w('repository')}, as a timeline of saved snapshots called ${w('commit', 'commits')}.</li>
<li><strong>GitHub</strong> is a website that hosts copies of Git repositories online, so a whole team can download the same code and share changes.</li>
</ul>
<p>You do not need branching or pull requests to get started. To bring CardVault onto your laptop and keep it current, you only need three commands: <code>git clone</code>, <code>git status</code> and <code>git pull</code>.</p>
<p>On macOS, typing <code>git</code> in Terminal for the first time pops up a window offering to install Apple’s Command Line Tools; click <strong>Install</strong> and wait a minute. (On Windows, install <strong>Git for Windows</strong>; on Linux, install <code>git</code> through your package manager.)</p>

<h2>See it: cloning CardVault</h2>
<p>Running <code>git clone</code> makes a ${w('clone')} of the repository on your laptop in a new folder named <code>cardvault</code>. Because CardVault is a public repository, cloning it over <code>https://</code> needs <strong>no GitHub account and no password</strong>.</p>
<p>Move into the folder where you want to keep projects, then run these commands. This is real output from cloning CardVault (with the destination path shown as <code>cardvault</code>, the way it prints when you clone into your current folder):</p>
${terminal([
  ['git clone https://github.com/lemegetonV/cardvault', "Cloning into 'cardvault'...\nremote: Enumerating objects: 1343, done.\nremote: Counting objects: 100% (425/425), done.\nremote: Compressing objects: 100% (307/307), done.\nremote: Total 1343 (delta 248), reused 256 (delta 105), pack-reused 918 (from 1)\nReceiving objects: 100% (1343/1343), 1.00 MiB | 6.58 MiB/s, done.\nResolving deltas: 100% (653/653), done."],
  ['cd cardvault', ''],
  ['ls', 'ARCHITECTURE.md         SPEC.md                 docs\nCLAUDE.md               app                     evals\nMakefile                docker-compose.ci.yml   scripts\nREADME.md               docker-compose.yml      tests'],
  ['git status', "On branch main\nYour branch is up to date with 'origin/main'.\n\nnothing to commit, working tree clean"],
], 'Cloning CardVault and checking its status')}
<p>Look at what each command told you:</p>
<ul>
<li><code>ls</code> shows the top of the project: <code>app</code> holds CardVault’s services, <code>tests</code> holds the API and UI test suites, and <code>Makefile</code> holds the short commands that start the app locally.</li>
<li><code>git status</code> confirms you are on branch <code>main</code> (the main line of work) and that your folder matches the downloaded commit with no unsaved edits (<code>working tree clean</code>).</li>
</ul>
<p>Later, when new commits land on GitHub, run <code>git pull</code> inside <code>cardvault</code> to fetch them. You can also check which commit your laptop is on with <code>git log --oneline -1</code>:</p>
${terminal([
  ['git pull', 'Already up to date.'],
  ['git log --oneline -1', '687d52f (HEAD -> main, origin/main, origin/HEAD) STAGING.md: smoke stage with the agent on the fake model (#27)'],
], 'Checking for updates and the latest commit')}
<p>That seven-character code at the start (<code>687d52f</code>) is the commit ID, followed by the commit message explaining what changed. When you run it later, the ID may be newer if new commits have been added.</p>
${predict('Suppose you open a test file inside `cardvault`, change one line, save it, and run `git status`. Will it still say `nothing to commit, working tree clean`?', '<p>No. Git compares your files against the last saved commit, so it lists that file as modified under <code>Changes not staged for commit</code>. Running <code>git status</code> never changes any files; it only tells you what changed.</p>')}

<h2>Three commands to remember</h2>
${table(['Command', 'When you use it'], [
  ['`git clone <url>`', 'Once, to download a repository into a new folder on your laptop.'],
  ['`git status`', 'Any time you want to check which branch you are on and whether any files are edited.'],
  ['`git pull`', 'Inside the cloned folder, whenever you want to download new commits from GitHub.'],
])}
${mixUp('<p>“I need to run <code>git clone</code> every day to get the latest code.” You do not. Clone once to create the folder, then <code>cd</code> into it and run <code>git pull</code> whenever you want updates.</p>')}
${keyIdea('<p>Git is the tool on your laptop; GitHub hosts the shared copy. Clone a public repository once with no login, check <code>git status</code> to see where you stand, and run <code>git pull</code> to stay up to date.</p>')}

${checkYourself([
  {
    q: 'Do you need a GitHub login to run `git clone https://github.com/lemegetonV/cardvault`?',
    options: [
      'Yes, GitHub blocks every clone until you sign in',
      'No, cloning a public repository over HTTPS needs no login',
      'Only on macOS',
      'Yes, unless you add `--public`',
    ],
    answer: 1,
    why: '<p>Anyone can clone a public repository over <code>https://</code> without signing in. You only need an account and permission when you want to push changes back to GitHub. macOS does not differ here, and <code>--public</code> is not a <code>git clone</code> option.</p>',
  },
  {
    q: 'You cloned CardVault last week. Today a colleague added two tests on GitHub. Which command brings them into your `cardvault` folder?',
    options: [
      '`git clone https://github.com/lemegetonV/cardvault`',
      '`git status`',
      '`git pull`',
      '`git log --oneline -1`',
    ],
    answer: 2,
    why: '<p><code>git pull</code> fetches new commits from GitHub into your existing clone. Running <code>git clone</code> again creates a second copy or fails because the folder already exists. <code>git status</code> and <code>git log</code> only read what is already on your laptop.</p>',
  },
])}

${doIt({
  task: '<p>In Terminal, move to the folder where you want to keep projects (for example <code>cd ~</code>), run <code>git clone https://github.com/lemegetonV/cardvault</code>, then <code>cd cardvault</code>, <code>git status</code> and <code>git log --oneline -1</code>.</p>',
  hint: '<p>If macOS pops up a prompt for Command Line Tools, click Install, wait for it to finish, and run the <code>git clone</code> command again.</p>',
  answer: '<p><code>git status</code> prints <code>On branch main</code> and <code>nothing to commit, working tree clean</code>. <code>git log --oneline -1</code> prints a single line starting with a seven-character commit ID and the latest commit message.</p>',
})}

${interview({
  say: `<p>“In my practice project, Git is the version-control tool on my laptop that tracks every change to the app and its tests as commits, and GitHub hosts the team’s shared repository. When I set up a new machine I clone the repository once, check git status to confirm my working tree is clean, and run git pull whenever I want the latest changes before running or writing tests.”</p>`,
  qa: [
    ['What is the difference between Git and GitHub?', '<p>Git is the local tool that tracks files and commit history on your computer. GitHub is the website that hosts shared Git repositories online for a team.</p>'],
    ['What is the difference between `git clone` and `git pull`?', '<p><code>git clone</code> downloads a repository for the first time into a new folder. <code>git pull</code> updates an existing local clone with new commits from the remote repository.</p>'],
  ],
})}
`,
};
