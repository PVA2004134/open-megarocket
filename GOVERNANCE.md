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

Contributors with several merged pull requests in a subsystem can be invited — or can ask — to become its maintainer. Core maintainers decide.

## Releases

A release is tagged per vehicle version and milestone (e.g. `v2-display-1.0`) with the generated print kits attached.
