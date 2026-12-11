# Governance

## Roles

| Role | Who | Can |
|---|---|---|
| **Contributor** | Anyone who opens an issue or pull request | Propose changes |
| **Subsystem maintainer** | Listed in `.github/CODEOWNERS` for a folder | Review and merge pull requests in that subsystem |
| **Core maintainer** | Listed below | Everything above, plus releases, licences, conventions and moderation |

### Core maintainers

- @Williiib (founder)

## How decisions are made

1. **Small changes** (a part, a dimension with a good source): one subsystem maintainer approves and merges.
2. **Shared changes** (conventions, the reference frame, file formats, the master assembly): open a Discussion tagged `proposal`, leave it at least 7 days, then core maintainers decide and record the reason in [docs/decisions/](docs/decisions/).
3. **Disputes** about a dimension are settled by sources: the better-documented public source wins; ties go to the subsystem maintainer.

## Becoming a maintainer

Open Megarocket wants as many people as possible to have a real say, so the path is short and written down:

| Step | When | You get |
|---|---|---|
| Contributor | Your first merged pull request | Your name in the contributors list |
| Triager | 3 merged pull requests, or steady help in issues and Discussions | GitHub **Triage** role: label, assign and close issues |
| Subsystem maintainer | 5 merged pull requests in one area (booster, ship, ground, site, website…) | GitHub **Write** role and a line in `.github/CODEOWNERS`: review and merge that area |
| Core maintainer | Sustained work across areas, agreed by the core maintainers | Releases, conventions, moderation |

Ask in Discussions or on any pull request when you meet a step; you don't have to wait to be invited. Core maintainers answer within a week. Maintainers who are inactive for six months move back to contributor, and can come back the same way.

Everyone still goes through pull requests: `main` is protected, needs the checks to pass, and can't be force-pushed or deleted.

## Releases

A release is tagged per vehicle version and milestone (e.g. `v2-display-1.0`) with the generated print kits attached.
