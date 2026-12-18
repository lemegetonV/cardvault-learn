import { interview, checkYourself, keyIdea, table, terminal, tree, mixUp } from '../../src/components.mjs';
import { predict, doIt, w } from '../../src/blocks.mjs';

export default {
  minutes: 8,
  lede: 'Every developer tool you will use from here on, Git, Python, pytest and Docker, starts with a short line typed into a terminal. You do not need to memorise dozens of commands. Four, plus one key, are enough to move around your laptop with confidence.',
  body: `
<h2>Why a terminal</h2>
<p>Finder lets you click into folders one window at a time. A ${w('terminal')} works on the exact same folders and files, except you type short commands and read text answers back. Testers use it because running a test suite, installing a library or starting CardVault takes one typed line that works the same way every time.</p>
<p>On macOS, open it by pressing <strong>Command + Space</strong>, typing <strong>Terminal</strong>, and pressing <strong>Return</strong>. (On Windows, open <strong>PowerShell</strong> or <strong>Git Bash</strong>; on Linux, open your desktop’s Terminal app.)</p>
<p>When the window opens, it shows a short line of text ending in <code>%</code> or <code>$</code>, followed by a cursor. That text is the <strong>prompt</strong>: the computer waiting for your next command. Examples on this site show <code>$</code> at the start of each line. Never type the <code>$</code> yourself; type only the command after it and press <strong>Return</strong>.</p>

<h2>Paths and ~</h2>
<p>Your files live in folders inside folders. A ${w('path')} is the address of one folder or file, with each name separated by <code>/</code> (Windows uses <code>\\</code>).</p>
<ul>
<li>An <strong>absolute path</strong> starts with <code>/</code>, from the very top of your disk, such as <code>/tmp/cv-setup/practice</code>. It means the same folder no matter where you are.</li>
<li>A <strong>relative path</strong> has no leading <code>/</code>, such as <code>practice</code> or <code>notes</code>. It starts from the folder you are currently standing in.</li>
</ul>
${table(['Shortcut', 'What it means'], [
  ['`~`', 'Your home folder (`/Users/<yourname>` on macOS). This site writes `~` so paths stay short and private.'],
  ['`.`', 'The folder you are in right now.'],
  ['`..`', 'The parent folder, one level up.'],
])}

<h2>See it: four commands in action</h2>
<p>These four commands cover almost every move you make in a terminal:</p>
${table(['Command', 'Stands for', 'What it does'], [
  ['`pwd`', 'print working directory', 'Prints the full path of the folder you are in.'],
  ['`ls`', 'list', 'Lists the files and folders here. `ls -a` also shows hidden names that start with a dot, such as `.git` and `.venv`.'],
  ['`cd <folder>`', 'change directory', 'Moves into `<folder>`. Use `cd ..` to go up one level and `cd ~` to jump home.'],
  ['`mkdir <name>`', 'make directory', 'Creates a new empty folder with that name.'],
])}
<p>Here is a real terminal session that creates two folders, moves between them, visits home and lists hidden entries. Where <code>pwd</code> printed the real home path after <code>cd ~</code>, it is trimmed to <code>~</code>.</p>
${terminal([
  ['pwd', '/tmp/cv-setup'],
  ['mkdir practice', ''],
  ['ls', 'practice'],
  ['cd practice', ''],
  ['pwd', '/tmp/cv-setup/practice'],
  ['mkdir notes', ''],
  ['ls', 'notes'],
  ['cd ..', ''],
  ['pwd', '/tmp/cv-setup'],
  ['cd ~', ''],
  ['pwd', '~'],
  ['ls -d Desktop', 'Desktop'],
  ['cd /tmp/cv-setup/practice', ''],
  ['ls -a', '.\n..\nnotes'],
], 'A real terminal session')}
<p>Notice two small details. First, commands like <code>mkdir</code> and <code>cd</code> print nothing when they succeed: silence means it worked. Second, <code>ls -d Desktop</code> checks that one named folder exists without listing everything inside it. That session built this tiny tree:</p>
${tree([
  ['/tmp/cv-setup/', 0, 'where the session started'],
  ['practice/', 1, 'created with mkdir practice'],
  ['notes/', 2, 'created inside practice with mkdir notes'],
], 'The folders from the session above')}
${predict('Suppose `pwd` prints `/tmp/cv-setup/practice/notes`. You run `cd ..` twice, then `pwd`. What does `pwd` print?', '<p><code>/tmp/cv-setup</code>. The first <code>cd ..</code> steps up from <code>notes</code> into <code>practice</code>. The second steps up from <code>practice</code> into <code>/tmp/cv-setup</code>.</p>')}

<h2>Read before you paste</h2>
<p>A terminal assumes you mean what you type. It does not ask “Are you sure?” and files deleted from a terminal do not go to the Bin. Keep three habits:</p>
<ul>
<li><strong>Read every line before pressing Return</strong>, especially commands copied from a web page or chat answer.</li>
<li><strong>Pause on <code>rm</code> and <code>sudo</code>.</strong> <code>rm</code> deletes files permanently, and <code>sudo</code> runs a command with administrator rights. Never paste a line that downloads a script and pipes it straight into a shell unless you trust the source.</li>
<li><strong>Press Control + C to stop.</strong> If a command hangs or keeps printing logs, <strong>Control + C</strong> cancels it safely and gives your prompt back.</li>
</ul>

${mixUp('<p>“The terminal is for experts; real testers use the IDE’s buttons.” (An IDE is a code editor with buttons for running things, such as VS Code.) Every test runner, every CI log (the record of an automatic test run on a server) and every interview screen share ends up in a terminal. A handful of commands, <code>pwd</code>, <code>ls</code>, <code>cd</code> and Control + C, covers most of a tester’s day.</p>')}
${keyIdea('<p>The terminal shows the same folders as Finder, one typed command at a time. Whenever you feel lost, run <code>pwd</code> to see where you are and <code>ls</code> to see what is in front of you.</p>')}

${checkYourself([
  {
    q: 'You run `pwd` and see `~/projects/cardvault`. You want to move into `~/projects`. Which command?',
    options: ['`cd ~`', '`cd ..`', '`mkdir ..`', '`ls ..`'],
    answer: 1,
    why: '<p><code>cd ..</code> moves up one parent folder, from <code>cardvault</code> to <code>projects</code>. <code>cd ~</code> jumps all the way back to your home folder, <code>mkdir</code> tries to create a folder, and <code>ls ..</code> only lists the parent folder without moving into it.</p>',
  },
  {
    q: 'Why did `ls -a` show `.` and `..` when plain `ls` did not?',
    options: [
      'Plain `ls` skips folders on macOS',
      'Names starting with a dot are hidden until you pass `-a`',
      '`-a` sorts entries alphabetically',
      'Only empty folders appear with `-a`',
    ],
    answer: 1,
    why: '<p>On macOS and Linux, any file or folder whose name starts with a dot is hidden from plain <code>ls</code>. Passing <code>-a</code> (all) shows them, including <code>.</code>, <code>..</code>, <code>.git</code> and <code>.venv</code>. Plain <code>ls</code> already lists folders and sorts alphabetically.</p>',
  },
])}

${doIt({
  task: '<p>Open Terminal on your laptop. Run <code>cd ~</code>, then <code>mkdir cv-practice</code>, then <code>cd cv-practice</code>, then <code>pwd</code> and <code>ls -a</code>. Check what <code>pwd</code> ends with and what <code>ls -a</code> prints.</p>',
  hint: '<p>Type one command at a time and press Return after each. Leave out the <code>$</code> prompt.</p>',
  answer: '<p><code>pwd</code> ends in <code>/cv-practice</code> (on macOS, <code>/Users/&lt;yourname&gt;/cv-practice</code>). <code>ls -a</code> prints <code>.</code> and <code>..</code> on two lines, because the new folder is empty apart from itself and its parent. You can move <code>cv-practice</code> to the Bin in Finder afterwards.</p>',
})}

${interview({
  say: `<p>“In my practice project I work from the terminal every day: I use pwd and ls to see where I am, cd straight into the API or UI test folder before running pytest or Playwright, ls -a when checking hidden files like .env or .venv, and Control + C to stop a long-running command or log stream.”</p>`,
  qa: [
    ['How do you check which folder you are in and see hidden files like `.venv` or `.env`?', '<p><code>pwd</code> prints the current folder path, and <code>ls -a</code> lists every file and folder in it, including dot-files that plain <code>ls</code> hides.</p>'],
    ['What do you press if a terminal command keeps running and will not give the prompt back?', '<p><strong>Control + C</strong>. It sends an interrupt signal that stops the current command and returns you to the prompt.</p>'],
  ],
})}
`,
};
