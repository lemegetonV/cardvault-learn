import { page } from '../../src/layout.mjs';
import { esc } from '../../src/components.mjs';
import { tracks, lessonUrl } from '../site.mjs';

// The four characters every lesson uses. Colours keep their meaning: green is the bank, slate is outside it.
const cast = [
  ['customer', 'alice', 'A CardVault customer with four cards. Her account is the demo data most tests read.', 'plain'],
  ['bank', 'The bank', 'CardVault: a web app in front of five small services. This is what you test.', 'bank'],
  ['you', 'You, the tester', 'You join the test team, learn the product, then build its API and UI tests.', 'plain'],
  ['tests', 'Your tests', 'pytest for the API and Playwright for the web app. They run on your laptop, in CI and on the live lab.', 'mock'],
];

const icon = {
  customer: '<circle cx="16" cy="11" r="5"/><path d="M6 27c1.5-5.5 5.5-8 10-8s8.5 2.5 10 8"/>',
  bank: '<path d="M5 13 16 6l11 7M8 13v10M13 13v10M19 13v10M24 13v10M5 26h22"/>',
  you: '<circle cx="13" cy="13" r="6"/><path d="M17.5 17.5 26 26"/>',
  tests: '<rect x="5" y="6" width="22" height="20" rx="3"/><path d="M10 13l2.5 2.5L17 11M10 21h12"/>',
};

export function homePage() {
  const t = tracks[0];
  const firstReady = (m) => m.lessons.find(([, , ok]) => ok);
  const parts = t.parts.map((p, pi) => {
    const mods = p.modules.map((m) => {
      const first = firstReady(m);
      const pages = `${m.lessons.length} page${m.lessons.length === 1 ? '' : 's'}`;
      const fresh = m.canNow ? '<span class="soon-tag">new</span>' : '';
      const inner = `<span class="mm-title">${esc(m.title)}</span><span class="mm-blurb">${esc(m.blurb)}</span><span class="mm-foot">${pages}${fresh}</span>`;
      return first ? `<a class="map-mod" href="${lessonUrl(first[0])}">${inner}</a>` : `<div class="map-mod later">${inner}</div>`;
    }).join('');
    return `<li class="map-part"><div class="mp-head"><span class="mp-n">${pi + 1}</span><div><h3>${esc(p.title)}</h3><p>${esc(p.blurb)}</p></div></div><div class="mp-mods">${mods}</div></li>`;
  }).join('');

  const castCards = cast.map(([k, name, job, kind]) => `<div class="cast-card ${kind}"><svg viewBox="0 0 32 32" aria-hidden="true">${icon[k]}</svg><div><b>${esc(name)}</b><p>${esc(job)}</p></div></div>`).join('');

  const body = `<div class="frame">
<section class="hero">
<p class="eyebrow"><span class="chip">Interview prep for QA and SDET roles</span></p>
<h1>Learn a real app, then learn to test it.</h1>
<p class="lede">You join the test team of CardVault Bank. First you get to know the product the way you would know one you worked on. Then you build its API tests in Python and its UI tests in TypeScript, one small step at a time, and run every piece yourself. Each page ends with how to say it in an interview.</p>
<div class="cta"><a class="btn primary" href="${lessonUrl('what-is-cardvault')}">Start with the app</a><a class="btn" href="${lessonUrl('api-request-response')}">Go to your first API test</a></div>
</section>

<h2 class="section-title">Who is who</h2>
<div class="cast">${castCards}</div>

<h2 class="section-title" id="course">The course map</h2>
<p class="map-intro">Five parts, in order. Parts 1 and 2 need nothing installed. Pages marked new have been rebuilt in the new step-by-step style; the rest follow soon.</p>
<ol class="course-map">${parts}</ol>

<p class="how-note">Two places to go beyond the lessons: <a href="/suite/">The code</a> shows every file of both test suites, and the <a href="/lab/">Live lab</a> runs real requests and tests against the stage copy of CardVault. The <a href="/drill/">Interview drill</a> collects every interview question in one place.</p>
</div>`;
  return page({ title: 'CardVault Learn', active: 'home', body });
}
