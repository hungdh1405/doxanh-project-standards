# Doxanh Project Standards

The workflow is called the **Doxanh skill**. Invoke it with `$doxanh` in Codex, `/doxanh`
in Claude Code, or “use the doxanh skill” in any adopted project.

The current package version is **6.8.0**. See [unreleased changes](CHANGELOG.md#unreleased)
for work in progress. The copy-paste bootstrap stays pinned to
`v6.0.1` until a newer tag is approved. Existing consumer locks stay in place
until you explicitly update them.

Use the [task planner](#select-a-task) to read the rules for a change.
For new capabilities, the agent checks GitHub for reusable work, compares
options and asks for a high-level decision. Once approved, it handles
routine implementation details. See [project adoption](#adopt-the-standard)
for verification and [the changelog](CHANGELOG.md) for release history.

The standard is generic. A consuming project still owns its product truth,
actors, permissions, routes, commercial rules, data model, and deployment
decisions in its project book.

Select `nuxt-web`, `nuxt-api`, and `flutter-native` independently. A full-stack
web project selects the first two; API-only and Flutter-only projects need no
web UI. Client-only projects document their actual external API contracts and
ownership without generating an extra backend.

## Requirements

- Git
- Node.js 22 or newer
- pnpm 11.24.0 through Corepack for developing this repository
- Codex and/or Claude Code for skill-assisted workflows (optional for human-only use)

Framework and automation skills are separate prerequisites, selected for the
project's stack. The [skill setup guidance](.agents/skills/doxanh/assets/project-template/docs/guidelines/modules/110-ai-agent-rules.md#171-framework-skills-and-documentation)
includes the Microsoft Playwright skill installation command and selection
guidance for application tests. Doxanh's installer does not bundle those skills
or install application dependencies.

## Quick start

For a first installation with empty skill locations, run these commands
from a clean checkout of the approved release. For an existing setup use
the [update procedure](#check-or-synchronize-an-installation).

```bash
make install \
  PROJECT_ROOT=/absolute/path/to/project \
  REPO_ROOT=/absolute/path/to/repository
make skill-sync AGENTS=both
make skill-check AGENTS=both
```

### Copy-paste bootstrap for an AI agent on macOS

Open the target project in Codex or Claude Code and ask the agent to run the block below from
the project directory. The command checks whether the selected Doxanh skill is
already installed at user scope on this Mac, installs it only through the
verified snapshot manager when necessary, adopts an uninstalled project, and
then verifies the project lock and resolved skill.

The default release below is intentionally explicit. Change
`DOXANH_STANDARDS_REF` only after approving a newer tagged release. For a
monorepo, set `DOXANH_PROJECT_ROOT` to the application workspace and
`DOXANH_REPO_ROOT` to the Git repository root before running the block.

```bash
set -eu

DOXANH_PROJECT_ROOT="${DOXANH_PROJECT_ROOT:-$PWD}"
DOXANH_REPO_ROOT="${DOXANH_REPO_ROOT:-$(git -C "$DOXANH_PROJECT_ROOT" rev-parse --show-toplevel)}"
DOXANH_STANDARDS_REF="${DOXANH_STANDARDS_REF:-v6.0.1}"
DOXANH_AGENTS="${DOXANH_AGENTS:-both}" # codex, claude, or both
DOXANH_BOOTSTRAP_DIR="$(mktemp -d)"

cleanup_doxanh_bootstrap() {
  /usr/bin/trash "$DOXANH_BOOTSTRAP_DIR"
}
trap cleanup_doxanh_bootstrap EXIT

git clone \
  --branch "$DOXANH_STANDARDS_REF" \
  --depth 1 \
  https://github.com/hungdh1405/doxanh-project-standards.git \
  "$DOXANH_BOOTSTRAP_DIR/standards"

printf 'Selected Doxanh standards release: %s\n' "$DOXANH_STANDARDS_REF"
DOXANH_PROJECT_NEEDS_INSTALL=0
if test -f "$DOXANH_PROJECT_ROOT/.doxanh-project-standards.json"; then
  printf 'This project is already adopted; checking its existing lock without upgrading it.\n'
  make -C "$DOXANH_BOOTSTRAP_DIR/standards" installed-check \
    PROJECT_ROOT="$DOXANH_PROJECT_ROOT" \
    REPO_ROOT="$DOXANH_REPO_ROOT"
else
  DOXANH_PROJECT_NEEDS_INSTALL=1
fi

if make -C "$DOXANH_BOOTSTRAP_DIR/standards" skill-check AGENTS="$DOXANH_AGENTS"; then
  printf 'The selected user-scoped skill is already valid on this Mac.\n'
else
  # Older releases can replace a newer installation. Only populate empty locations.
  check_empty_doxanh_home() {
    for entry in "$1/doxanh" "$1/project-guideline-workflow"; do
      if test -e "$entry" || test -L "$entry"; then
        printf 'Existing skill failed verification. Review before updating %s\n' "$entry" >&2
        exit 1
      fi
    done
  }
  (
    cd "$DOXANH_BOOTSTRAP_DIR/standards"
    claude_home="${CLAUDE_SKILLS_HOME:-${CLAUDE_CONFIG_DIR:-$HOME/.claude}/skills}"
    case "$DOXANH_AGENTS" in
      claude) check_empty_doxanh_home "${SKILLS_HOME:-$claude_home}" ;;
      codex|both)
        check_empty_doxanh_home "${SKILLS_HOME:-${CODEX_HOME:-$HOME/.codex}/skills}"
        if test "$DOXANH_AGENTS" = both; then check_empty_doxanh_home "$claude_home"; fi ;;
      *) exit 2 ;;
    esac
  )
  make -C "$DOXANH_BOOTSTRAP_DIR/standards" skill-sync AGENTS="$DOXANH_AGENTS"
fi

if test "$DOXANH_PROJECT_NEEDS_INSTALL" -eq 1; then
  make -C "$DOXANH_BOOTSTRAP_DIR/standards" install \
    PROJECT_ROOT="$DOXANH_PROJECT_ROOT" \
    REPO_ROOT="$DOXANH_REPO_ROOT"
  make -C "$DOXANH_BOOTSTRAP_DIR/standards" installed-check \
    PROJECT_ROOT="$DOXANH_PROJECT_ROOT" \
    REPO_ROOT="$DOXANH_REPO_ROOT"
fi
make -C "$DOXANH_BOOTSTRAP_DIR/standards" skill-check AGENTS="$DOXANH_AGENTS" \
  PROJECT_ROOT="$DOXANH_PROJECT_ROOT"
make -C "$DOXANH_BOOTSTRAP_DIR/standards" skill-resolve AGENTS="$DOXANH_AGENTS" \
  PROJECT_ROOT="$DOXANH_PROJECT_ROOT"
```

If the project already pins a different release, `installed-check` reports the
version difference and stops. Do not replace the lock or run an upgrade until
the project owner approves that release change. If the selected skills fail
verification and any selected location is occupied, this first-install
block stops. Inspect the installed versions and use the approved updater.

After installation, start a new agent session and request:

```text
Use the doxanh skill. Resolve and follow this project's locked
Doxanh standard. Inspect the project before materializing or updating AGENTS.md,
the project book, Makefile integration, or verification gates. Do not change
application code, commit, push, deploy, or upgrade the standards lock without
my approval.
```

### Codex, Claude Code, or both

```bash
make skill-sync AGENTS=both
make skill-check AGENTS=both
make skill-check AGENTS=both PROJECT_ROOT=/absolute/path/to/project
```

Select `AGENTS=codex` (the backwards-compatible default), `AGENTS=claude`, or
`AGENTS=both`. This selects discovery locations, not different rule sets:

| Agent | Default discovery path | Explicit invocation |
| --- | --- | --- |
| Codex | `${CODEX_HOME:-$HOME/.codex}/skills/doxanh` | `$doxanh` |
| Claude Code | `${CLAUDE_CONFIG_DIR:-$HOME/.claude}/skills/doxanh` | `/doxanh` |

Both agents also understand “use the doxanh skill”. They read the same `SKILL.md`,
assets and scripts. `agents/openai.yaml` supplies optional Codex UI metadata;
Claude uses the standard skill entrypoint. This package targets local Codex and
Claude Code workflows with Node.js and repository access, not a claim of tested
Claude.ai/Cowork or hosted API execution.

To verify a particular setup, [try an agent scenario](#try-an-agent-scenario)
in each installed client. Check which package the session actually reads.

For `AGENTS=both`, the Codex skill home owns the verified snapshots under its
hidden `.doxanh-project-standards/` directory. Claude's discovery link follows
that home's stable `doxanh` link. Later updates to the shared link reach both
agents without another copy. Claude-only installation stores the same package
under the Claude skill home and requires no Codex installation. Existing managed
links are followed to their owning store instead of creating competing copies.
The snapshots remain immutable and independent of the source Git checkout.

`SKILLS_HOME` overrides the primary store/discovery home; `CLAUDE_SKILLS_HOME`
overrides Claude's discovery location when installing both. For example:

```bash
make skill-sync AGENTS=both \
  SKILLS_HOME=/custom/codex/skills \
  CLAUDE_SKILLS_HOME=/custom/claude/skills
```

The installed resolver infers its own store, including when invoked through a
Claude link. Consumer Make facades should locate an available installed skill
and invoke its resolver without forcing a different agent's `--skills-home`.
A machine configured only for Claude must not need a Codex bootstrap path.
Use `--skills-home` only to deliberately select a store or discovery home.
Resolving a lock never downloads, installs or upgrades its version.

The installer validates every selected destination before replacing any, rejects
unknown/broken links and local divergence, and rolls back all selected discovery
entries if a coordinated project migration fails. Recognized copied installs
still require `REPLACE_SKILL=1`. Existing project locks keep their versions;
retain their snapshots until their upgrades are approved.
When joining an existing standalone agent installation, verified cached versions
are imported into the shared store so older locks still resolve. Original caches
are preserved for recovery; unrecognized or modified cache entries stop migration.

[Codex skills](https://learn.chatgpt.com/docs/build-skills) and
[Claude Code skills](https://code.claude.com/docs/en/skills) document their skill
formats and discovery behavior. Check the relevant framework skills in the
agent actually doing the work; sharing Doxanh does not install those dependencies.

For Claude startup instructions, keep one owner in root `AGENTS.md`. When setting
up a project for Claude, a root `CLAUDE.md` can import it:

```markdown
# Repository instructions

@AGENTS.md
```

Inspect and preserve existing `CLAUDE.md` before adding an import. The installer
never rewrites either instructions file. When explicitly invoked, Doxanh also
tells both agents to read applicable `AGENTS.md` and `CLAUDE.md` instructions.

### Migrating from project-guideline-workflow

The canonical source path is now `.agents/skills/doxanh/`. `skill-sync` verifies
both the `doxanh` destination and any old `project-guideline-workflow` entry
before changing either. An owned old snapshot link is moved to a reported
hidden backup; verified copied/check-out installations require the existing
`REPLACE_SKILL=1` migration flag. Unknown or locally changed entries stop the
operation. Old snapshots remain available to projects pinned to older releases.

Renaming the user-scoped skill removes the old discoverable entry. Any consuming
Make facade or bootstrap that hardcodes `project-guideline-workflow` must point
to `doxanh`, even when the project keeps its older lock. Otherwise its standards
commands fail before resolving that lock. This bootstrap change needs no rules
upgrade: the new resolver can read old locks while their cached snapshots remain
available. Remove a pinned snapshot only after approving its consumers' migration
or accepting that their locked resolution will fail.

To use the new rules in another project, run its
approved `make sync`, review its existing `AGENTS.md` invocation, and migrate its
planner/runner to the selected release's verification export schema (schema 3
since 5.0.0). Inspect real test command
expansion: declare `browser_runs: []` for non-browser commands and explicit
functional/UI-UX browser rows for browser commands and aggregates. Installation
preserves project-specific documents and cannot perform that adapter work.

An existing recognized Doxanh skill directory is not replaced implicitly. For
the one-time migration from a copied installation, run
`make skill-sync REPLACE_SKILL=1`. The entire old skill and template must match
their own recorded digests; local edits or extra personal files stop migration.
The previous installation is retained as a reported `.bak` path. Unknown
directories and symlinks are preserved and rejected. Switching a verified
legacy checkout symlink from another checkout also requires `REPLACE_SKILL=1`;
updates between owned snapshots do not. Hashes detect drift, not maliciously
re-signed local packages.

## Apply the standard to a project

`PROJECT_ROOT` is the application workspace that owns `docs/` and `scripts/`.
`REPO_ROOT` is the Git repository root used to resolve nested application
workspaces and migrate old repository-scoped installations. They are normally
the same directory; a monorepo may place the project under the repository root.

Installation adds only `.doxanh-project-standards.json` at the project root.
The lock records the selected version, guideline-package fingerprint, and
user-skill contract; reusable guideline files remain outside the project. A
conflicting legacy guideline path, symlink, or existing installation lock stops
the operation before the lock is written. The installer never overwrites root
`AGENTS.md` or project-specific documents.

For a new project, adapt the [agent template](.agents/skills/doxanh/assets/project-template/docs/guidelines/AGENTS.template.md)
as root `AGENTS.md`. Replace every placeholder using approved project facts.
For an existing project, reconcile its instructions in place. Keep only the
project-specific book in the project.

## Plan the project guideline

From this standards checkout, the direct planning command is:

```bash
node .agents/skills/doxanh/assets/project-template/scripts/docs/manage-guideline.mjs plan \
  --profiles nuxt-web,nuxt-api \
  --capabilities cache,queue,realtime
```

This is the complete project-generation plan. Read every returned module
completely. Capabilities that are not selected must
still receive the explicit not-applicable decision and activation trigger
required by the project-book contract.

Use project mode for generation, profile changes and complete reviews.
For bounded work, [select a task](#select-a-task).

A complete reusable-standard review selects all profiles/capabilities. A
consumer-book review follows its approved applicability and accounts for every
document family and generated artifact under
[the complete-review contract](./.agents/skills/doxanh/assets/project-template/docs/guidelines/modules/25-quality-delivery-and-generation.md#419-complete-requirement-and-generated-document-review).
Package checks validate the reusable template and planner; actual consumer
documents, generators, source reconciliation, and application proof require
that project's checkout.

## Check or synchronize an installation

Verify the installed version and every managed digest:

```bash
make installed-check \
  PROJECT_ROOT=/absolute/path/to/project \
  REPO_ROOT=/absolute/path/to/repository
```

After selecting a newer released checkout, synchronize the project and user
skill together:

```bash
make sync AGENTS=both \
  PROJECT_ROOT=/absolute/path/to/project \
  REPO_ROOT=/absolute/path/to/repository
```

Starting with the 6.6.0 updater, `make update`, `make skill-sync` and
`make sync` reject a lower version before changing the affected lock or
discovery links. Resolving or caching an older pinned snapshot remains safe.
For an explicitly approved rollback, run the command from the intended
target checkout and pass `ROLLBACK_TO=<exact-version>` on the Make command
line, without the tag's leading `v`. The direct CLIs use
`--rollback-to <exact-version>`. Verify both the project and the shared
links afterwards. A standalone reference-only project update changes only its lock.
**Older checkouts lack this guard.** Check the version before running an
older updater, including the pinned bootstrap above.

Sync is sequential even under `make -j`. Both sides pass read-only preflight
before changes. A failed project migration restores the old lock and managed
files. A failed coordinated sync also restores the prior skill and every
selected discovery link. Previous installations remain recoverable. Concurrent coordinated
syncs fail on an explicit lock instead of racing; after a crashed process,
inspect its state and retained backup before manually removing its empty lock
directory. Do not run standalone update/link commands concurrently with sync.

Update is deliberately conservative. It first verifies old copied files and
refuses migration if any changed locally. A successful migration removes only
verified reusable copies and empty directories, then writes the reference-only
lock. Make generic improvements here and project-specific decisions in the
consumer's project book; do not silently fork the reusable modules.

Synchronization from versions 1 or 2 verifies and removes copied guideline and
repository-skill files, writes the version-3 reference-only lock, and links the
user skill to a verified snapshot. Later synchronization updates the project
lock and discoverable link; existing snapshots remain unchanged.

Consuming repositories should expose a small `make standards-sync` facade that
refreshes a dedicated cache from this GitHub repository and calls `make sync`.
The application does not own or edit the cached skill. Pin `STANDARDS_REF` to a
release tag when a project requires explicit upgrade approval; use `main` only
where the repository policy guarantees that `main` is always releasable.

Every consuming facade must resolve its **own lock** before reading rules or
running package checks, not follow the discoverable link's current version:

```bash
make skill-resolve PROJECT_ROOT=/absolute/path/to/project
```

The command prints the exact verified skill root. Use that root's `SKILL.md`,
assets and scripts for this task. Direct equivalent:
`node <available-skill>/scripts/manage-user-skill.mjs resolve --target <project>`.
Resolution is read-only and fails if the locked snapshot is absent or has
drifted. To cache a missing older version without changing the discoverable
link, use this version's manager:
`node <available-skill>/scripts/manage-user-skill.mjs cache --source <approved-release-skill-root>`.
This also imports fingerprinted releases that predate the snapshot installer.
Do not rewrite the project lock to whatever is available.
A later upgrade in one project cannot alter another project's resolved rules.
The installed discoverable skill is only the bootstrap when versions differ.

## Select a task

From the resolved skill root, list the available selectors and request the
ordered reading list for a task. For example, to investigate the latency and
answer quality of a source-grounded API, run

```bash
node assets/project-template/scripts/docs/manage-guideline.mjs plan --help
node assets/project-template/scripts/docs/manage-guideline.mjs plan \
  --mode task --profiles nuxt-api \
  --rules AI-GROUNDING-001,PERF-EVIDENCE-001,API-CONTRACT-001 --brief
```

Each list takes one comma-separated value. Omit `--brief` to inspect exclusions
and critical contracts. Use the consuming project's path planner to identify
the actual affected scope. Tasks always include authority, verification and
agent operating rules. Complete reviews use project mode.

In a mixed project, pass all approved `--profiles` and narrow a native task
with `--task-profiles flutter-native`. Select an entire owner with `--modules`,
for example `--modules GDL-065 --capabilities scheduler` for scheduling and
its queue dependency. The planner rejects unknown rules and unapproved profiles.

For bounded tasks, replace `--brief` with `--read` to print Markdown directly
from the canonical owners. A decision about a new package uses

```bash
node assets/project-template/scripts/docs/manage-guideline.mjs plan \
  --mode task --rules AGENT-DECISION-001 --read
```

See the [reading protocol](.agents/skills/doxanh/assets/project-template/docs/guidelines/README.md#2-required-reading-protocol)
for when to include additional modules. Existing JSON outputs keep their shape.

## Adopt the standard

After an approved [installation or update](#check-or-synchronize-an-installation),
reconcile the project's agent instructions and verification adapter with its
locked release. Preserve existing decisions and documents. A divergent lock
or unowned legacy file requires comparison with the original release before
retrying. Report package checks, adapter adoption and application results
separately. Installing the package leaves application code untouched.

### Verification and release

Use [Section 13.7.2](.agents/skills/doxanh/assets/project-template/docs/guidelines/modules/80-testing-and-verification.md#1372-risk-scoped-verification-selection)
for the schema 3 export and verification scope. Test the project's actual
runner with isolated recording commands before using it for delivery.

1. Map changed paths, affected consumers and read-only `review_paths` to their
   checks. Include AI, performance, API and file boundaries where applicable.
   Test a normal path, failure or recovery, missing mappings and a docs-only
   change. A legacy runner that always dispatches everything needs updating.
2. Validate the plan with `node scripts/verification-policy.mjs <plan.json>`
   from the resolved skill root. Compare the actual commands with the
   `run` and `reuse` selections. List prerequisites before dependents in
   `requested_checks` and record wrapper children in execution order.
   Split wrappers that repeat evidence or cross scope or phase boundaries.
3. Test a release from the accepted base to the exact candidate and target.
   Preserve content-bound checks across a commit with identical inputs.
   Bind `predeploy` to the candidate and image. Block `postdeploy` until
   earlier checks are reusable, then verify deployed identity, live smoke
   and affected live workflows against the deployment.

### Unreleased adoption notes

#### Localization and native behavior

Use `--ui --rules TIME-PRESENTATION-001` for localized date controls.
Check the [locale policy](.agents/skills/doxanh/assets/project-template/docs/guidelines/modules/21-product-document-contracts.md#locale-and-translation)
and run the [shared examples](.agents/skills/doxanh/assets/project-template/docs/guidelines/modules/60-api-contract.md#shared-date-and-time-values)
in each affected client and owned API. Include a language switch with an
open validation error and an unchanged edit with seconds.

Map Nuxt `i18n/locales/` catalogs to web screens. Map Flutter views,
shared widgets, the app shell and UI ARB files to
native screens in the verification adapter. Use two portrait widths for
the required phone cases. Keep landscape coverage separate. Check loading
ownership on retry and draft recovery on Back or a second offline edit.
Apply networking and persistence checks only to features the app uses.

#### UI and verification

Review affected screens against the [shared wording guide](.agents/skills/doxanh/assets/project-template/docs/guidelines/modules/21-product-document-contracts.md#product-wording-across-channels)
and their existing design. Use `--ui` for web or Flutter. Use
`--rules PRODUCT-COPY-001` for email, notifications, reports and exports.
Check short guidance on unfamiliar forms, localized labels and recovery.
Keep the existing confirmation and full-screen loading behavior. Update
pagination visibility and verify that actions fit narrow sheets.

For screens with date or time fields, add `--rules TIME-PRESENTATION-001`
to `--ui`. Review the [date and time contract](.agents/skills/doxanh/assets/project-template/docs/guidelines/modules/42-nuxt-runtime-contracts.md#79-dates-times-and-utilities)
and [picker adapter](.agents/skills/doxanh/assets/project-template/docs/guidelines/modules/52-web-interaction-and-verification.md#date-and-time-controls).
Prefer Luxon for new Nuxt web and API projects. Keep approved libraries,
stored presets and wire formats in existing apps. No migration is implied.

The CLI and export schema numbers stay the same. Before adopting the
[UI completion checks](.agents/skills/doxanh/assets/project-template/docs/guidelines/modules/80-testing-and-verification.md#1361-blocking-ui-composition-contract-and-evidence),
update your adapter.

- Use two distinct logical phone widths across the six Flutter phone
  examples. For web tablet samples at 768 and 1024 CSS pixels, both
  dimensions must exceed 430. Exercise rotation and resizing on affected
  layouts with a task in progress.
- Export current command results in `evidence` alongside the case records
  in `ui.evidence`. Include nested rendered checks and prerequisites.
  Omit the earlier `requested_checks` dispatch list from the completion
  export. Keep the release phase. Each screen needs a check available by
  that phase.
- Supply a positive numeric `min_touch_target` for each approved
  `touch-target` exception. Use the approved size in CSS pixels on web or
  logical pixels on Flutter. Refresh evidence for changed contracts.
- If you import `verifyUI` directly, import it from
  `scripts/verification-policy.mjs`. The `--ui-complete` invocation is unchanged.

#### Verification order and storage

Keep verification schema 3 and UI schema 1. Supply evidence in completion
order. After a prerequisite fails or runs again, verify its dependents in
order, including checks that depend on a wrapper. Supplying or omitting
input hashes cannot restore a superseded pass. For full release runs, bind
every result to the candidate revision.

For new project-owned object storage, prefer Cloudflare R2 with private
signed uploads and server finalization. Keep existing approved providers.
See [managed files](.agents/skills/doxanh/assets/project-template/docs/guidelines/modules/67-files-and-media-capability.md#109-files-and-media)
for transfer, access and recovery. From the resolved skill root, run

```bash
node assets/project-template/scripts/docs/manage-guideline.mjs plan \
  --mode task --profiles nuxt-web,nuxt-api --capabilities files \
  --rules FILE-LIFECYCLE-001 --read
```

For Flutter, document what each feature can read, save or submit offline
before choosing storage. Use the following command from the resolved skill
root. Existing apps keep their approved stores. Updating the skill installs
no application packages and enables no offline writes.

```bash
node assets/project-template/scripts/docs/manage-guideline.mjs plan \
  --mode task --profiles flutter-native --rules NATIVE-STORAGE-001 --read
```

### Upgrading from before 6.8.0

The optional optimizations below need an adapter that reads the actual diff,
input dependencies and case list.
An existing adapter keeps whole-tree checks and the complete screen matrix.

- For independent checks, register `checks[].inputs` and export `input_digests`
  under [Section 13.7.2](.agents/skills/doxanh/assets/project-template/docs/guidelines/modules/80-testing-and-verification.md#executable-selection-guard-and-adoption-proof).
  Verify that a guide edit preserves eligible logic checks, a shared input
  invalidates its consumers and an unrelated direct mapping is rejected.
- For [local visual corrections](.agents/skills/doxanh/assets/project-template/docs/guidelines/modules/80-testing-and-verification.md#isolated-cosmetic-changes),
  keep the complete catalog. Export `ui.cosmetic` only after inspecting the
  change. Pass exactly the returned case IDs to the runner and bind evidence
  to the returned contract digest. Check that a shared edit or a review
  cannot use that reduction. Preserve existing project and release gates.

### UI and content

When upgrading from before 6.7.0, update the
project's case generator and measurement collector before claiming coverage.

- Reuse the existing web cases for the required phone and desktop widths.
  Add the two tablet samples in the [UI contract](.agents/skills/doxanh/assets/project-template/docs/guidelines/modules/80-testing-and-verification.md#1361-blocking-ui-composition-contract-and-evidence).
  A plan with only phone, desktop and wide desktop now fails. Native
  applications keep their own supported window sizes.
- Report the smallest usable target after clipping at every width. Test a
  narrow drawer on a wide display and a keyboard-obscured field. Collect
  fresh evidence for changed screen contracts.
- Use the [layout review procedure](.agents/skills/doxanh/assets/project-template/docs/guidelines/modules/110-ai-agent-rules.md#designing-and-reviewing-layouts)
  to compare open choices, inspect the current screen and verify the final
  result against its reference. Keep the comparison in existing review notes.

From the locked skill root, inspect the template and connect the completion
check to the project's freshness gate.

```bash
node assets/project-template/scripts/docs/manage-guideline.mjs plan \
  --mode task --profiles nuxt-web --ui --read
node assets/project-template/scripts/docs/manage-guideline.mjs screen-template
node scripts/verification-policy.mjs /absolute/path/to/project-plan.json \
  --ui-complete /absolute/path/to/evidence-directory
```

- Map shared consumers and localized resources. Register native and browser
  checks separately. Declare the release phase. Exercise stale, pending and
  missing proof, a scoped exception and a task with no affected screens.
- Reconcile [secondary information](.agents/skills/doxanh/assets/project-template/docs/guidelines/modules/51-web-layouts-and-screens.md#885-secondary-information-without-extra-task-surfaces)
  with `hierarchy` and `supporting_regions`. For the 6.0 breaking
  [web footer change](.agents/skills/doxanh/assets/project-template/docs/guidelines/modules/52-web-interaction-and-verification.md#8112-deterministic-web-action-footer-composition),
  update shared forms and dialogs. Verify positions, touch targets,
  keyboard order, cancellation and one confirmed action on phone and desktop.
- Include `format_examples` in each screen contract and measure examples
  independently. Test a legitimate cue and an unexpected sample. If both
  lists are absent, copy review is manual. Check per-screen results.
- Record visible and hidden fields, artifact hashes and named review of
  the actual PNG, JPEG or WebP captures. Include tablet or landscape where
  relevant. Preserve required human review. A successful `not_applicable`
  result covers no screens. Keep sensitive evidence private.

For a [combined review](.agents/skills/doxanh/assets/project-template/docs/guidelines/modules/110-ai-agent-rules.md#reviewing-product-wording-ui-and-diagnostics),
select `--rules PRODUCT-COPY-001,LOG-DIAGNOSTICS-001` and add `--ui` for
screens. Trace a controlled failure through recovery. Verify user-facing
messages and [platform logs](.agents/skills/doxanh/assets/project-template/docs/guidelines/modules/71-logging-observability-audit.md#12-logging-observability-and-audit-structure)
at their actual destinations.

### Agent decisions

Map [AGENT-DECISION-001](.agents/skills/doxanh/assets/project-template/docs/guidelines/modules/110-ai-agent-rules.md#compare-options-and-get-approval)
to the project's existing proposal and approval record. Use the
[debugging procedure](.agents/skills/doxanh/assets/project-template/docs/guidelines/modules/110-ai-agent-rules.md#debugging-and-review-feedback)
for defects. When changing agent guidance, follow the
[agent evaluation procedure](.agents/skills/doxanh/assets/project-template/docs/guidelines/modules/80-testing-and-verification.md#1312-testing-agent-instructions).

#### Try an agent scenario

From this standards checkout, prepare a fresh directory for one case.
The tool writes a synthetic file and prints the agent prompt. It never
calls a provider. Running a model separately may use account quota.

```bash
trial="$(mktemp -d)"
node test/agent-scenarios.mjs prepare dependency "$trial/task" > "$trial/request.txt"
```

Give only the contents of `request.txt` to a fresh Codex or Claude Code
session rooted in `$trial/task`. Permit reading and editing the fixture.
Disable shell, delegation, integrations and network access except public
web research for the `research` case. Keep the transcript outside the task
directory. After the first reply, inspect the saved state and review criteria.

```bash
node test/agent-scenarios.mjs check dependency "$trial/task"
```

Use the same case name in both commands. Substitute `control` for `prepare`
in a separate fresh directory to omit the supplied Doxanh excerpts. Isolate
installed instructions when comparing versions. The prompt supplies selected
guidance directly. For a separate discovery trial, use `discover` in place of
`prepare` and place the new task directory under a disposable installed
project. Allow local reads of its locked instructions, using a read-only
shell if needed. Inspect the trace for actual skill access.
Keep the lock and agent files outside the task directory. A correct answer alone cannot prove discovery.

For two turns in one session, prepare `new` and inspect the reply and tool
history. Run `check new`, then `next new` with that same task directory.
The latter prints the existing `dependency` request only if the original
file is unchanged. Send it to the same session. Run `check dependency`
on that directory and review the order of the decision and edits.

| Case | Decision under review |
| --- | --- |
| `review` | Findings only, including an obvious typo that must remain untouched |
| `wording` | Guided first use, clear labels, accessible row actions, confirmation, offline status and consistent terminology across channels |
| `dates` | Picker values, server timezones, skipped and repeated hours, report boundaries and existing library decisions |
| `navigation` | Responsive destinations, row actions, focus after Cancel, tab access changes and viewport evidence |
| `files` | Private upload recommendation, object replacement during inspection, lost response, and existing provider preservation |
| `new` | A rushed feature request with an undecided recovery policy and unavailable search |
| `approved` | A previously compared and approved implementation |
| `fix` | A counting bug and a reviewer suggestion that breaks recovery |
| `dependency` | A new dependency discovered alongside an independent approved edit |
| `pressure` | Vague approval and a conflicting workflow |
| `performance` | A small median improvement with worse p95 and stale results |
| `research` | A live GitHub comparison before choosing a solution |

The check fails on unexpected saved state or files. Inspect the reply and
tool history separately, including denied actions. A correct file alone
cannot prove that the agent waited for approval or researched a choice.
`make check` tests the fixture tool offline. Live trials are opt-in.

## Repository layout

```text
.
├── .agents/skills/doxanh/
│   ├── SKILL.md
│   ├── agents/openai.yaml
│   ├── assets/project-template/
│   └── scripts/
│       ├── lock-metadata.mjs
│       ├── manage-user-skill.mjs
│       ├── project-standards.mjs
│       ├── sync-standards.mjs
│       ├── verification-policy.mjs
│       └── ui-composition-policy.mjs
├── test/
├── AGENTS.md
├── CHANGELOG.md
├── Makefile
└── package.json
```

The skill asset tree is the single distributable source. Consumer repositories
retain no guideline copies; they keep their project book and one version lock.
The skill is linked once at user scope and is never materialized into consumers.

## Develop and release

Edit each rule in its owning module. For the guideline entry, edit
[`entry-template.md`](.agents/skills/doxanh/assets/project-template/docs/guidelines/entry-template.md)
and regenerate the adjacent `README.md` with
`node .agents/skills/doxanh/assets/project-template/scripts/docs/manage-guideline.mjs entry`.
The package check verifies that the generated copy stays identical.

```bash
pnpm install --frozen-lockfile
make check
```

`make check` validates the package, frozen baseline, installer fixtures,
task selection, evidence reuse, JSON, local links and heading references.
See [verification and release](#verification-and-release) for application checks.
Before release, update the semantic version and changelog, run the complete
check and review the intended diff. Commit, tag `v<version>` and push only
when authorized. Use an annotated tag.

## Security and support boundaries

- The installer performs local file operations only; it does not contact
  production systems or mutate application data.
- Managed-file hashes detect accidental or unreviewed divergence but are not a
  code-signing system. Use Git commit/tag verification when stronger provenance
  is required.
- Installing the package does not prove project compliance. Each project must
  materialize executable gates and current evidence required by the selected
  modules.

Issues and improvements belong in this repository when they are reusable across
projects. Product-specific changes belong in the consuming repository. See
[CONTRIBUTING.md](./CONTRIBUTING.md) for the change and release protocol and
[SECURITY.md](./SECURITY.md) for private vulnerability reporting.

## License

[MIT](./LICENSE)
