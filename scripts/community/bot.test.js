// Tests for bot.js with a fake GitHub client. Run: node --test scripts/community/bot.test.js
'use strict';
const test = require('node:test');
const assert = require('node:assert/strict');
const bot = require('./bot.js');

const context = (payload = {}) => ({ repo: { owner: 'owner', repo: 'open-megarocket' }, payload });

function fakeGithub({ issues = {}, files = [], pulls = [], comments = {}, collaborators = {}, searchCount = 1 } = {}) {
  const calls = [];
  const rec = (name) => async (args) => { calls.push([name, args]); return { data: {} }; };
  const github = {
    calls,
    rest: {
      issues: {
        createComment: rec('comment'),
        addAssignees: rec('assign'),
        removeAssignees: rec('unassign'),
        addLabels: rec('label'),
        removeLabel: rec('unlabel'),
        get: async ({ issue_number }) => {
          if (!issues[issue_number]) throw new Error('404');
          return { data: issues[issue_number] };
        },
        listForRepo: 'listForRepo',
        listComments: 'listComments',
      },
      pulls: { listFiles: 'listFiles', list: 'list' },
      repos: {
        getCollaboratorPermissionLevel: async ({ username }) => {
          if (!collaborators[username]) throw new Error('404');
          return { data: { permission: collaborators[username] } };
        },
      },
      search: { issuesAndPullRequests: async () => ({ data: { total_count: searchCount } }) },
    },
    paginate: async (method, args) => {
      if (method === 'listFiles') return files.map((filename) => ({ filename }));
      if (method === 'list') return pulls;
      if (method === 'listForRepo') return Object.values(issues).filter((i) => (i.labels || []).some((l) => l.name === bot.CLAIM_LABEL));
      if (method === 'listComments') return comments[args.issue_number] || [];
      return [];
    },
  };
  return github;
}

const names = (calls, name) => calls.filter(([n]) => n === name);

test('parses commands', () => {
  assert.equal(bot.parseCommand('/claim'), 'claim');
  assert.equal(bot.parseCommand('  /claim please'), 'claim');
  assert.equal(bot.parseCommand('/unclaim'), 'unclaim');
  assert.equal(bot.parseCommand('I will /claim this'), null);
  assert.equal(bot.parseCommand('/claimed'), null);
});

test('finds issues a pull request references', () => {
  assert.deepEqual(bot.referencedIssues('Grid fin size (#3)', 'Closes #4, fixes #9 and see #12'), [3, 4, 9]);
  assert.deepEqual(bot.referencedIssues('Tower', 'Related to #5'), []);
  assert.deepEqual(bot.referencedIssues('x', 'Resolves: #7'), [7]);
});

test('labels pull requests from paths', () => {
  assert.deepEqual(bot.labelsForPaths(['reference/dimensions.toml', 'cad/ground/tower/tower.json']), ['dimension', 'subsystem: ground']);
  assert.deepEqual(bot.labelsForPaths(['docs/ROADMAP.md', 'site/index.html', '.github/workflows/x.yml']), ['area: tooling', 'documentation', 'website']);
  assert.deepEqual(bot.labelsForPaths(['README.md']), ['documentation']);
});

test('/claim assigns, labels and comments', async () => {
  const gh = fakeGithub();
  const issue = { number: 3, state: 'open', labels: [], assignees: [] };
  const r = await bot.handleComment({ github: gh, context: context({ issue, comment: { body: '/claim', user: { login: 'ada', type: 'User' } } }) });
  assert.equal(r, 'claimed');
  assert.deepEqual(names(gh.calls, 'assign')[0][1].assignees, ['ada']);
  assert.deepEqual(names(gh.calls, 'label')[0][1].labels, ['in progress']);
  assert.match(names(gh.calls, 'comment')[0][1].body, /Claimed by @ada/);
});

test('/claim on a taken or tracking issue is refused', async () => {
  let gh = fakeGithub();
  let issue = { number: 3, state: 'open', labels: [], assignees: [{ login: 'bob' }] };
  assert.equal(await bot.handleComment({ github: gh, context: context({ issue, comment: { body: '/claim', user: { login: 'ada', type: 'User' } } }) }), 'taken');
  assert.equal(names(gh.calls, 'assign').length, 0);
  gh = fakeGithub();
  issue = { number: 57, state: 'open', labels: [{ name: 'tracking' }], assignees: [] };
  assert.equal(await bot.handleComment({ github: gh, context: context({ issue, comment: { body: '/claim', user: { login: 'ada', type: 'User' } } }) }), 'tracking');
});

test('/unclaim only by the claimant or a maintainer', async () => {
  const issue = { number: 3, state: 'open', labels: [{ name: 'in progress' }], assignees: [{ login: 'bob' }] };
  let gh = fakeGithub();
  assert.equal(await bot.handleComment({ github: gh, context: context({ issue, comment: { body: '/unclaim', user: { login: 'eve', type: 'User' } } }) }), 'refused');
  gh = fakeGithub();
  assert.equal(await bot.handleComment({ github: gh, context: context({ issue, comment: { body: '/unclaim', user: { login: 'bob', type: 'User' } } }) }), 'unclaimed');
  assert.deepEqual(names(gh.calls, 'unassign')[0][1].assignees, ['bob']);
  gh = fakeGithub({ collaborators: { mae: 'write' } });
  assert.equal(await bot.handleComment({ github: gh, context: context({ issue, comment: { body: '/unclaim', user: { login: 'mae', type: 'User' } } }) }), 'unclaimed');
});

test('comments on pull requests and from bots are ignored', async () => {
  const gh = fakeGithub();
  assert.equal(await bot.handleComment({ github: gh, context: context({ issue: { number: 1, pull_request: {} }, comment: { body: '/claim', user: { login: 'a', type: 'User' } } }) }), null);
  assert.equal(await bot.handleComment({ github: gh, context: context({ issue: { number: 1 }, comment: { body: '/claim', user: { login: 'x', type: 'Bot' } } }) }), null);
  assert.equal(gh.calls.length, 0);
});

test('a pull request claims its issues, gets labels and welcomes a first-timer', async () => {
  const gh = fakeGithub({
    issues: { 3: { number: 3, state: 'open', labels: [], assignees: [] }, 5: { number: 5, state: 'open', labels: [], assignees: [{ login: 'bob' }] } },
    files: ['reference/dimensions.toml', 'docs/x.md'],
  });
  const pr = { number: 60, title: 'Grid fin size (#3)', body: 'Closes #5', user: { login: 'ada' }, author_association: 'FIRST_TIME_CONTRIBUTOR', labels: [{ name: 'documentation' }] };
  const r = await bot.handlePull({ github: gh, context: context({ pull_request: pr }) });
  assert.deepEqual(r, { claimed: [3], labels: ['dimension'], welcomed: true });
  assert.match(names(gh.calls, 'comment').at(-1)[1].body, /Welcome, @ada/);
  // issue 5 is held by bob: no "already claimed" comment from a pull request
  assert.equal(names(gh.calls, 'comment').filter(([, a]) => a.issue_number === 5).length, 0);
});

test('running again on the same pull request posts nothing new', async () => {
  const gh = fakeGithub({
    issues: { 3: { number: 3, state: 'open', labels: [{ name: 'in progress' }], assignees: [] } },
    files: ['reference/dimensions.toml'],
    comments: { 60: [{ body: `${bot.WELCOME} Welcome`, created_at: '2026-12-11T00:00:00Z' }] },
  });
  const pr = { number: 60, title: 'Grid fin size (#3)', body: '', user: { login: 'ada' }, author_association: 'FIRST_TIME_CONTRIBUTOR', labels: [{ name: 'dimension' }] };
  assert.deepEqual(await bot.handlePull({ github: gh, context: context(), pr }), { claimed: [], labels: [], welcomed: false });
  assert.equal(gh.calls.length, 0);
});

test('the scheduled run handles open pull requests and sweeps', async () => {
  const gh = fakeGithub({ pulls: [{ number: 61, title: 'Docs', body: '', user: { login: 'ada' }, author_association: 'OWNER', labels: [] }], files: ['site/index.html'] });
  const r = await bot.scheduled({ github: gh, context: context() });
  assert.deepEqual(r, { handled: { 61: { claimed: [], labels: ['website'], welcomed: false } }, freed: [] });
});

test('first issue gets a welcome, later ones do not', async () => {
  const issue = { number: 70, user: { login: 'ada', type: 'User' }, author_association: 'NONE' };
  assert.equal(await bot.handleIssue({ github: fakeGithub({ searchCount: 1 }), context: context({ issue }) }), true);
  assert.equal(await bot.handleIssue({ github: fakeGithub({ searchCount: 4 }), context: context({ issue }) }), false);
  assert.equal(await bot.handleIssue({ github: fakeGithub(), context: context({ issue: { ...issue, author_association: 'OWNER' } }) }), false);
});

test('sweep frees stale claims without a pull request only', async () => {
  const now = Date.parse('2026-12-20T00:00:00Z');
  const label = [{ name: 'in progress' }];
  const gh = fakeGithub({
    issues: {
      1: { number: 1, labels: label, assignees: [{ login: 'a' }], updated_at: '2026-12-01T00:00:00Z' },
      2: { number: 2, labels: label, assignees: [{ login: 'b' }], updated_at: '2026-12-01T00:00:00Z' },
      3: { number: 3, labels: label, assignees: [{ login: 'c' }], updated_at: '2026-12-01T00:00:00Z' },
    },
    pulls: [{ title: 'Tower (#2)', body: '' }],
    comments: {
      1: [{ body: `${bot.MARK} Claimed`, created_at: '2026-12-02T00:00:00Z' }],
      3: [{ body: `${bot.MARK} Claimed`, created_at: '2026-12-18T00:00:00Z' }],
    },
  });
  assert.deepEqual(await bot.sweep({ github: gh, context: context(), now }), [1]);
});
