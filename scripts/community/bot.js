// The community bot, run by .github/workflows/community.yml through actions/github-script.
// It never checks out or runs code from a pull request: it only reads titles, bodies, authors
// and the list of changed paths through the GitHub API.
//
//   /claim on an issue    assigns you and adds the "in progress" label
//   /unclaim              frees it again (the claimant or a maintainer)
//   a pull request that says "Closes #N" or ends its title with "(#N)" claims issue N
//   a run every 15 minutes handles pull requests from forks (GitHub blocks pull_request_target
//   on public repositories by default) and frees claims with no pull request after CLAIM_DAYS days
//   first-time issue and pull request authors get a short welcome
//   pull requests are labelled from the paths they change (PATH_LABELS)
//
// Every function takes the github-script `github` client and `context`, so the tests
// (bot.test.js, run in CI) can pass fakes.
'use strict';

const CLAIM_LABEL = 'in progress';
const CLAIM_DAYS = 7;
const MARK = '<!-- open-megarocket:claim -->';
const DAY = 24 * 3600 * 1000;

// First match wins per label; a pull request can get several labels.
const PATH_LABELS = [
  [/^reference\//, 'dimension'],
  [/^cad\/booster\//, 'subsystem: booster'],
  [/^cad\/ship\//, 'subsystem: ship'],
  [/^cad\/engines\//, 'subsystem: engines'],
  [/^cad\/ground\//, 'subsystem: ground'],
  [/^cad\/stack\//, 'subsystem: stack'],
  [/^cad\/site\//, 'subsystem: site'],
  [/^site\//, 'website'],
  [/^(scripts\/|\.github\/|\.devcontainer\/)/, 'area: tooling'],
  [/(^docs\/|\.md$)/, 'documentation'],
];

const repo = (context) => ({ owner: context.repo.owner, repo: context.repo.repo });

function parseCommand(body) {
  const text = String(body || '').trimStart();
  if (/^\/claim(\s|$)/i.test(text)) return 'claim';
  if (/^\/unclaim(\s|$)/i.test(text)) return 'unclaim';
  return null;
}

// Issue numbers a pull request claims: "Closes/Fixes/Resolves #N" anywhere, or "(#N)" in the title.
function referencedIssues(title, body) {
  const found = new Set();
  const text = `${title || ''}\n${body || ''}`;
  for (const m of text.matchAll(/\b(?:close[sd]?|fix(?:e[sd])?|resolve[sd]?)\s*:?\s+#(\d+)/gi)) found.add(Number(m[1]));
  for (const m of String(title || '').matchAll(/\(#(\d+)\)/g)) found.add(Number(m[1]));
  return [...found].sort((a, b) => a - b);
}

function labelsForPaths(paths) {
  const labels = new Set();
  for (const p of paths) for (const [re, label] of PATH_LABELS) if (re.test(p)) labels.add(label);
  return [...labels].sort();
}

async function isMaintainer(github, context, login) {
  if (login === context.repo.owner) return true;
  try {
    const { data } = await github.rest.repos.getCollaboratorPermissionLevel({ ...repo(context), username: login });
    return ['admin', 'maintain', 'write'].includes(data.permission);
  } catch {
    return false;
  }
}

async function comment(github, context, number, body) {
  await github.rest.issues.createComment({ ...repo(context), issue_number: number, body });
}

async function claimIssue(github, context, issue, login, via) {
  const labels = (issue.labels || []).map((l) => (typeof l === 'string' ? l : l.name));
  if (labels.includes('tracking')) {
    await comment(github, context, issue.number, `@${login} this is a tracking issue, so it can't be claimed. Pick one of the issues in its checklist instead.`);
    return 'tracking';
  }
  if (issue.state === 'closed') return 'closed';
  const others = (issue.assignees || []).map((a) => a.login).filter((a) => a !== login);
  if (others.length) {
    await comment(github, context, issue.number, `@${login} this is already claimed by @${others.join(', @')}. Ask them here if they'd like help, or pick another issue.`);
    return 'taken';
  }
  await github.rest.issues.addAssignees({ ...repo(context), issue_number: issue.number, assignees: [login] });
  await github.rest.issues.addLabels({ ...repo(context), issue_number: issue.number, labels: [CLAIM_LABEL] });
  const until = new Date(Date.now() + CLAIM_DAYS * DAY).toISOString().slice(0, 10);
  const how = via ? ` through #${via}` : '';
  await comment(
    github, context, issue.number,
    `${MARK}\nClaimed by @${login}${how}. Thanks! The claim is freed on ${until} if no pull request is open by then; ` +
      'comment `/claim` again to keep it, or `/unclaim` to let it go. Stuck? Ask here or in Discussions.',
  );
  return 'claimed';
}

async function handleComment({ github, context }) {
  const { issue, comment: c } = context.payload;
  if (issue.pull_request || c.user.type === 'Bot') return null;
  const cmd = parseCommand(c.body);
  if (!cmd) return null;
  const login = c.user.login;
  if (cmd === 'claim') return claimIssue(github, context, issue, login, null);
  const holders = (issue.assignees || []).map((a) => a.login);
  if (!holders.includes(login) && !(await isMaintainer(github, context, login))) {
    await comment(github, context, issue.number, `@${login} only the person who claimed this, or a maintainer, can unclaim it.`);
    return 'refused';
  }
  await release(github, context, issue, `Unclaimed by @${login}. This issue is open for anyone again.`);
  return 'unclaimed';
}

async function release(github, context, issue, message) {
  const holders = (issue.assignees || []).map((a) => a.login);
  if (holders.length) await github.rest.issues.removeAssignees({ ...repo(context), issue_number: issue.number, assignees: holders });
  try {
    await github.rest.issues.removeLabel({ ...repo(context), issue_number: issue.number, name: CLAIM_LABEL });
  } catch {
    /* label already gone */
  }
  await comment(github, context, issue.number, message);
}

const WELCOME = '<!-- open-megarocket:welcome -->';

// Handles one pull request. Safe to run again and again on the same pull request (the scheduled
// run does exactly that): it adds only missing labels, welcomes once, and claims an issue only
// while nobody holds it, so a repeat run posts nothing new.
async function handlePull({ github, context, pr = context.payload.pull_request }) {
  const login = pr.user.login;
  const done = { claimed: [], labels: [], welcomed: false };

  for (const number of referencedIssues(pr.title, pr.body)) {
    try {
      const { data: issue } = await github.rest.issues.get({ ...repo(context), issue_number: number });
      if (issue.pull_request || issue.state === 'closed') continue;
      const labels = (issue.labels || []).map((l) => (typeof l === 'string' ? l : l.name));
      // Already claimed (by this author, by someone else, or by an earlier run that could not
      // assign an outside author): leave it alone.
      if (labels.includes(CLAIM_LABEL) || labels.includes('tracking') || (issue.assignees || []).length) continue;
      if ((await claimIssue(github, context, issue, login, pr.number)) === 'claimed') done.claimed.push(number);
    } catch {
      /* no such issue */
    }
  }

  const have = new Set((pr.labels || []).map((l) => (typeof l === 'string' ? l : l.name)));
  const files = await github.paginate(github.rest.pulls.listFiles, { ...repo(context), pull_number: pr.number, per_page: 100 });
  done.labels = labelsForPaths(files.map((f) => f.filename)).filter((l) => !have.has(l));
  if (done.labels.length) await github.rest.issues.addLabels({ ...repo(context), issue_number: pr.number, labels: done.labels });

  if (['FIRST_TIME_CONTRIBUTOR', 'FIRST_TIMER'].includes(pr.author_association)) {
    const comments = await github.paginate(github.rest.issues.listComments, { ...repo(context), issue_number: pr.number, per_page: 100 });
    if (!comments.some((c) => String(c.body).includes(WELCOME))) {
      await comment(
        github, context, pr.number,
        `${WELCOME}\nWelcome, @${login}, and thanks for your first pull request to Open Megarocket! 🚀\n\n` +
          'A maintainer will review it soon. Meanwhile, the **Checks** below run automatically ' +
          '(a maintainer may need to approve them once for a first pull request). If one fails, its log says what to fix.\n\n' +
          'Model changes: please add a render or screenshot and the public source of every new size. ' +
          `Guide: [CONTRIBUTING.md](https://github.com/${context.repo.owner}/${context.repo.repo}/blob/main/CONTRIBUTING.md).`,
      );
      done.welcomed = true;
    }
  }
  return done;
}

// The scheduled run: every open pull request (forks included, which the pull_request event
// can't write to), then the stale-claim sweep.
async function scheduled({ github, context, now = Date.now() }) {
  const pulls = await github.paginate(github.rest.pulls.list, { ...repo(context), state: 'open', per_page: 100 });
  const handled = {};
  for (const pr of pulls) handled[pr.number] = await handlePull({ github, context, pr });
  const freed = await sweep({ github, context, now });
  return { handled, freed };
}

async function handleIssue({ github, context }) {
  const issue = context.payload.issue;
  if (issue.user.type === 'Bot' || !['NONE', 'FIRST_TIME_CONTRIBUTOR', 'FIRST_TIMER'].includes(issue.author_association)) return false;
  const { data } = await github.rest.search.issuesAndPullRequests({
    q: `repo:${context.repo.owner}/${context.repo.repo} author:${issue.user.login}`,
    per_page: 2,
  });
  if (data.total_count > 1) return false;
  await comment(
    github, context, issue.number,
    `Thanks for opening your first issue, @${issue.user.login}! A maintainer will look at it soon. ` +
      'Want to work on something yourself? Comment `/claim` on any open issue to take it.',
  );
  return true;
}

// Frees claims older than CLAIM_DAYS whose issue has no open pull request referencing it.
async function sweep({ github, context, now = Date.now() }) {
  const issues = await github.paginate(github.rest.issues.listForRepo, { ...repo(context), state: 'open', labels: CLAIM_LABEL, per_page: 100 });
  const pulls = await github.paginate(github.rest.pulls.list, { ...repo(context), state: 'open', per_page: 100 });
  const covered = new Set(pulls.flatMap((p) => referencedIssues(p.title, p.body)));
  const freed = [];
  for (const issue of issues) {
    if (issue.pull_request || covered.has(issue.number)) continue;
    const comments = await github.paginate(github.rest.issues.listComments, { ...repo(context), issue_number: issue.number, per_page: 100 });
    const claims = comments.filter((c) => String(c.body).includes(MARK));
    const last = claims.length ? Date.parse(claims[claims.length - 1].created_at) : Date.parse(issue.updated_at);
    if (now - last < CLAIM_DAYS * DAY) continue;
    await release(github, context, issue, `This claim had no pull request after ${CLAIM_DAYS} days, so the issue is open for anyone again. ` +
      'Still working on it? Just comment `/claim`.');
    freed.push(issue.number);
  }
  return freed;
}

module.exports = { parseCommand, referencedIssues, labelsForPaths, handleComment, handlePull, handleIssue, sweep, scheduled, WELCOME, CLAIM_LABEL, CLAIM_DAYS, MARK };
