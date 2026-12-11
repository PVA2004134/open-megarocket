#!/usr/bin/env bash
# One-time setup of the GitHub repository's community features.
# Run after the repository exists on GitHub:  scripts/setup_github.sh OWNER/REPO
# Needs the GitHub CLI (gh), logged in with admin rights on the repository.
set -euo pipefail
REPO="${1:?usage: scripts/setup_github.sh OWNER/REPO}"

echo "Enabling Discussions, Issues and topics on $REPO"
gh repo edit "$REPO" --enable-discussions --enable-issues --enable-wiki=false \
  --add-topic open-hardware --add-topic cad --add-topic scale-model \
  --add-topic 3d-printing --add-topic rocket --add-topic community

label() { gh label create "$1" --repo "$REPO" --color "$2" --description "$3" --force; }

echo "Creating labels"
label "good first part"  "7057ff" "A small, well-defined part for newcomers"
label "new part"         "0e8a16" "A part to model"
label "dimension"        "fbca04" "Add, verify or correct a reference dimension"
label "needs source"     "d93f0b" "Needs a public source before it can be merged"
label "needs triage"     "ededed" "Not reviewed by a maintainer yet"
label "print report"     "1d76db" "A community build of a kit"
label "proposal"         "5319e7" "Change to conventions, formats or the master model"
label "subsystem: booster" "c5def5" "Super Heavy booster"
label "subsystem: ship"    "c5def5" "Ship"
label "subsystem: engines" "c5def5" "Engine outer shapes"
label "subsystem: ground"  "c5def5" "Launch tower and mount"
label "subsystem: stack"   "c5def5" "Full stack and interfaces"
label "subsystem: site"    "c5def5" "Factories, test sites, transport and launch-site buildings"
label "area: tooling"      "bfdadc" "CI, scripts and build tooling"
label "tracking"           "0052cc" "Milestone tracking issue"
label "in progress"        "fbca04" "Claimed with /claim: someone is working on this"
label "website"            "c5def5" "The project website in site/"
label "help wanted"        "008672" "Open for anyone to take"
label "good first issue"   "7057ff" "A small, well-described task for a first contribution"

echo "Done. Discussion categories (Ideas, Q&A, Show and tell…) are set in the repository's Discussions settings."
