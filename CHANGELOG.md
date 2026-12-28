# Changelog

All notable changes to this project are documented here. Versions follow
[Semantic Versioning](https://semver.org/).

## [7.0.0] - 2026-12-28

### Breaking adoption changes

- Hide pagination when neither direction is available. Keep the result
  count or empty message. Stack web actions in source order when a tablet
  or desktop container is too narrow for a row.
- UI completion now requires current passing command evidence as well as
  case artifacts and review. This covers nested checks, prerequisites and
  release phases. Import `verifyUI` from `scripts/verification-policy.mjs`.
- Approved touch exceptions require a numeric `min_touch_target` for the
  exact case. Measurements below that limit fail.
- Flutter phone evidence requires two distinct widths across the six
  existing examples. Required web tablet samples at 768 and 1024 CSS pixels
  must have a short edge greater than 430.

### Changed

- Share labels, brief explanations for unfamiliar tasks and accurate
  outcomes across web, Flutter, notifications, emails, reports and exports.
  Retain confirmation for every user-initiated mutation and the full-screen
  loading default with its 500 ms hold.
- Align native search and field error recovery with web. Keep keyboard
  focus visible after navigation and distinguish pending work from success.
- Include the component map and shared control guide in web and Flutter
  tasks. Cover adaptive navigation, tabs, menu actions, icon labels,
  permission changes and draft recovery.
- Prefer Luxon for new Nuxt web and API projects. Keep shadcn-vue calendar
  types inside the picker adapter. Preserve approved libraries, presets
  and local inputs. Check daylight-saving transitions and report ranges.
  API date tasks skip the web shell.
- Share locale selection, date and time examples across Nuxt, Flutter and
  the API. Verify language changes, translated controls, accessible errors,
  clock precision, invalid dates and daylight-saving transitions.
- Scope Flutter dependencies to active features. Protect drafts on exit
  and when a second edit follows a pending offline command.
- Prefer Cloudflare R2 and direct signed uploads for new project-owned
  object storage. Keep approved stores. Require server validation of the
  exact bytes attached, safe retries, withdrawal and restore checks.
- Simplified Flutter feature folders and added `NATIVE-STORAGE-001` for
  device storage, migration and offline recovery. Use Drift over SQLite
  for new structured offline data when needed.
- Scoped project setup to owned services and moved scaffold checks to the
  first stage that can run them. Shortened native and performance reading.

### Fixed

- Keep a single foreground loading owner through retries and release it
  after a local queue commit. Preserve confirmation and the 500 ms hold.
- Check Nuxt translation catalogs against web screens. Require native
  screen evidence for recognized Flutter views, widgets,
  shells and UI translations. Reject landscape or square samples labelled
  as baseline Flutter phones.
- Kept sensitive filters out of URLs, clarified cursor pagination and
  shared security notification rules across API and client profiles.
- Routed file redaction and request handling to the affected clients.
  Shared audience and command verification now reach Flutter and Nuxt.
- Distinguished separate queue effects, retained job failures and recovery
  after missed realtime updates.
- Invalidated dependent evidence after failed or repeated prerequisites,
  including nested commands. Switching input hashes on or off can no longer
  restore a superseded pass. Bound full release evidence to the candidate.

## [6.8.0] - 2026-12-17

### Changed

- Routed both agents through the owning project lock and narrowed bounded
  task reading. Kept complete project reviews and explicit modules available.
- Classified verification by impact. Adapters can register independent
  check inputs to reject unrelated commands and reuse unchanged results
  when another file changes. Final reports still bind the complete tree.
- Added optional focused visual evidence for isolated cosmetic changes.
  Validate the full screen catalog first. Preserve normal coverage for
  shared changes, reviews and releases. Bind UI commands to their screen
  contracts and environment. Existing export versions remain valid.

## [6.7.0] - 2026-12-17

### Changed

- Shared the layout brainstorming and visual review procedure across web
  and Flutter. Screen contracts now identify references, narrow parent
  layouts, keyboard recovery and the before/after comparison.
- Enforced the existing web width checklist across the case set. The
  minimum now includes two tablet samples. Native windows retain their
  own coverage. Verified target size at every width, including desktop.
  A size exception cannot excuse an inaccessible zero-sized target.
- Kept UI schema 1 and verification schema 3. Existing adapters that omit
  required widths or desktop measurements need updating.

## [6.6.0] - 2026-12-17

### Changed

- Consolidated task instructions in the locked skill and guideline owners.
  Task planning can print focused source sections with `--read`. Project
  reviews continue to use the full selected modules.
- Distinguished review, delegated choices, new capabilities and approved
  implementation details. Added review-only, installed and continuing
  conversation trials with strict saved-state checks.
- Protected project updates and skill discovery from unintended downgrades.
  Explicit rollback requires the exact target release. The pinned setup
  example stops when an existing installation fails verification.
- Combined version-by-version setup notes into one project adoption guide.
- Rejected out-of-order test dispatch across individual commands and wrappers.

## [6.5.0] - 2026-12-17

### Added

- A debugging and review procedure for testing one explanation at a time,
  checking proposed fixes against approved behavior and proving the
  regression alongside a working case.
- Seven opt-in Codex and Claude Code scenarios with separate guidance and
  control prompts, saved file checks and manual review criteria. The package
  tests exercise the fixture tool offline.

### Changed

- Focus approval requests on the outstanding decision. Include GitHub
  research or its limits in new solution proposals. Proceed independently
  with approved work and reject optimizations that break required behavior.

## [6.4.0] - 2026-12-17

### Added

- `AGENT-DECISION-001` asks Codex and Claude Code to compare GitHub open-source
  options with existing tools and custom work, recommend an approach and wait
  for user approval of new high-level decisions. Routine implementation within
  the approved scope proceeds independently.

## [6.3.0] - 2026-12-13

### Added

- A combined UI, wording and diagnostic review workflow for Codex and Claude
  Code. Follow each issue through the affected task, channels and recovery.
- Report per-screen counts for measured and manual-only form example checks.
  Distinguish an empty UI scope with `not_applicable` and a reason.

### Fixed

- Identify each failing UI case once and name the failed criteria. Keep
  malformed JSON excerpts and local file paths out of verifier errors.
- Follow mapped translation files and their shared consumers even when a
  documentation label would have skipped the screen.
- Check screenshot bytes for PNG, JPEG or WebP structure. Reject measurement
  JSON and text presented as screenshot evidence.
- Share the format guidance across web and native planning. Match success,
  validation and uncertain-write responses to distinct application events
  by request ID.

## [6.2.0] - 2026-12-13

### Added

- Route product wording and operational diagnostics independently. Cover
  user-facing text across channels, including accessible output and missing
  data. Distinguish system events, application results and durable activity.
- Compare form examples collected at runtime with the approved field and
  localization key. Reject repeated, hidden-field and disappearing examples
  when using the new measurement contract.

### Fixed

- Remove the implied requirement to supply example text for every form field.
- Keep uncertain writes out of automatic retry guidance. Align API messages
  and diagnostic examples with the evidence available after a lost response.

## [6.1.0] - 2026-12-13

### Added

- A shorter Doxanh skill for Codex and Claude Code with task selection,
  evidence-based review, interrupted write recovery and four completion gates.
- Task rules for source-grounded AI, performance comparisons, API contracts
  and files. The planner offers `plan --help` and compact `--brief` output.
- Supplemental tablet and landscape UI cases with touch-target checks.

### Fixed

- Run the verification command through both agent discovery links. Previously
  a symlinked invocation could exit successfully without validating its input.
- Reject ambiguous planner options, missing documentation contracts,
  cross-phase wrappers, duplicate dispatch and replay of reusable child checks.
  Bind every live check to its deployment and require an explicit phase for
  release UI completion.
- Reject browser runs as native UI proof, contradictory field measurements
  and reviews dated before the captured evidence.
- Protect project-owned files during legacy migration and reject divergent
  same-version locks. Share reference validation with snapshot resolution.
- Keep screen placeholders visible in rendered Markdown. Reconcile project-book
  navigation and chapter ownership, native data and
  device documentation, realtime transport scope and multi-step confirmations.

## [6.0.2] - 2026-09-16

### Fixed

- Made commit/push review explicit: re-inspect repository status and the
  intended source/staged diff without treating that review as a test trigger.
- Required a concrete uncertainty, changed boundary, or hook/generator edit
  before reopening evidence, and limited any resulting rerun to the smallest
  focused check that resolves it.
- Kept content-identical evidence reusable after source review; subjective
  doubt, elapsed time, and confidence-seeking cannot dispatch tests.

## [6.0.1] - 2026-09-16

### Fixed

- Made release dispatch explicitly phase-bound. A release command request must
  identify `predeploy` or `postdeploy`; ambiguous all-phase dispatch is rejected.
- Made postdeployment dispatch fail when any selected changed-scope or
  predeployment proof is missing, rather than allowing earlier commands to be
  replayed after deployment.
- Clarified the mandatory no-repeat sequence: reuse content-identical evidence
  across commit/push, run only missing candidate-bound checks before deployment,
  then run only deployed identity, live smoke, and affected live workflows.
- Added behavioral fixtures for valid phase promotion, blocked missing proof,
  forbidden earlier-phase requests, and missing release phase metadata.
- Required aggregate runners to declare their real child checks. Focused
  selection now rejects a wrapper that would execute any unrelated or
  independently unselected child, with cycle and self-expansion protection.

## [6.0.0] - 2026-09-16

### Breaking adoption change

- Corrected the shared web action-footer contract. Safe dismissal remains
  before commit in source, DOM, and keyboard order; the primary action is now
  visually above Cancel on phones and at the logical inline end on desktop.
  Only the registered shared footer may own the phone-only reversal.

### Changed

- Required source checks plus component and rendered geometry evidence for the
  responsive footer contract, preventing individual screens from recreating or
  contradicting its ordering.
- Clarified that a long single-task form may remain continuous when splitting
  it would hide context or add navigation work. Authors must first remove
  redundant copy and spacing, group related fields, and prove bounded scrolling
  and reachable actions.
- Added a fixed manifest contract and behavioral regression coverage so these
  decisions fail closed during planning and package verification.

## [5.2.0] - 2026-09-15

### Changed

- Required the official shadcn-vue Sidebar family for web sidebars, with
  task-based child navigation, authorized groups, active-child revelation,
  and keyboard/touch access in collapsed and phone modes. Added the reviewed
  `npx skills add unovue/shadcn-vue` setup guidance without automatic reinstalls.
- Extended `UI-RESP-001` and `UI-DENSITY-001` in their existing layout owner:
  secondary facts must be omitted, integrated, disclosed accessibly, or placed
  in a separate panel justified by a distinct user task or comparison.
- Kept consequential state and required actions in the task flow. Added source
  meaning for counts, update times, and versions, without inventing history or
  timestamp capabilities and without imposing a universal card limit.
- Extended the generated screen contract and the existing named visual-review
  criteria. Verification exports remain schema 3 with UI schema 1; applications
  need contract/review adoption, not another evidence format migration.
- Added planner tampering and completion fixtures for missing region decisions,
  failed/pending metadata reviews, stale placement evidence, and legitimate
  integrated summaries and comparison panels. These validate the gate, not
  subjective design quality or any consuming application's UI.
- Updated release and adoption guidance. Includes the reviewed 5.1.0 changes
  below; consumer locks, application code, and deployments are unchanged.

## [5.1.0] - 2026-09-15

### Changed

- Made `UI-COLLECTION-001` part of every applicable UI plan and required
  ordinary healthy states to remain implicit unless comparison, audit, or
  ambiguity makes them useful.
- Required the first phone viewport to prioritize the primary task after
  necessary scope and safety context, without repeated default status or
  low-priority explanation displacing the work.
- Required entity-scoped workspaces to preserve an obvious hub, authorized
  sibling tasks, and explicit parent exit across child routes and responsive
  modes.
- Strengthened realtime recovery and authorization: labels must match the
  implemented recovery operation, and every active subscription consumer needs
  actor/channel/resource allow-and-deny proof.
- Added behavioral policy coverage and a fixed operational-composition contract
  so these requirements fail closed instead of remaining optional review advice.

## [5.0.1] - 2026-09-14

### Fixed

- Enforce optional shared-region scope in the canonical UI guard. A dialog-only
  contract cannot approve its parent page, another dependency, a mixed task, or
  full review without complete affected-screen coverage.
- Add behavioral fixtures for bounded source coverage, transitive consumers,
  malformed declarations, and complete-screen alternatives. Existing complete
  contracts remain compatible; consumers keep their own source-discovery maps.

## [5.0.0] - 2026-09-14

### Breaking adoption change

- Verification exports now require schema 3 with source-backed UI applicability,
  explicit review paths and the composition contract. Schema 1/2 exports fail
  with a migration message. Existing project locks remain unchanged until an
  approved update; installing the package does not rewrite consumer gates.

### Added

- Automatic composition-rule selection for UI work and reviews; transitive
  shared-consumer selection, per-field width budgets, state/fixture and
  phone/desktop/wide-desktop theme coverage, and a separate blocking completion
  guard for rendered measurements and named visual review.
- Behavior fixtures reject oversized numeric controls, stretched content,
  unreadable values, unresolved composition/copy/action findings and stale or
  missing evidence. Legitimate wide fields and exact approved layout exceptions
  remain supported. These are policy fixtures, not consumer UX certification.
- A read-only screen-template generator draws directly from the canonical
  screen/form contract. Detailed rules retain their existing module owners.

### Changed

- Retain the previously unreleased 4.1.1 documentation improvements below.
- Clarify human-facing document readability and intended author/audience voice
  in the existing GDL-020 Section 4.5 documentation guidance, with a short
  before/after example and renderer-aware table formatting.
- Route standalone proposals, plans, specifications and reports to that same
  canonical guidance. Preserve meaning, ownership, assumptions and approval
  status; keep related explanations together without forcing one sentence per
  paragraph or duplicating rules in the skill entry point.

## [4.1.0] - 2026-09-08

### Added

- Share one verified Doxanh snapshot between Codex and Claude Code discovery
  links with `AGENTS=both`; support isolated `AGENTS=claude` installation without
  Codex. Existing `AGENTS=codex` installation remains the default.
- Resolve the owning snapshot store from installed helpers or managed agent
  links, including custom skill homes and older project locks.
- Preflight every selected agent entry and roll back their links together if
  installation or a coordinated project update fails. Preserve conflicting
  skills, local edits, project instructions and project-specific documents.
- Document `$doxanh` and `/doxanh`, per-agent framework skill discovery, and a
  thin `CLAUDE.md` import of shared `AGENTS.md` instructions.

### Verification

- Package checks and a real Codex invocation passed. Claude Code skill and
  `/doxanh` discovery passed; its end-to-end invocation is still pending because
  no authenticated Claude account is available for testing yet. Compatibility
  is expected, but authenticated Claude execution has not been verified.

## [4.0.0] - 2026-09-08

### Changed

- Rename the discoverable skill and canonical package path to `doxanh`. Invoke
  it with `$doxanh` or “doxanh skill”; consumer locks now name that skill.
- Select web, API and Flutter profiles independently, with explicit ownership
  and profile-aware task routing. API-only/native-only projects do not generate
  an unrelated web UI or backend.
- Reconcile every document family, template and platform requirement; clarify
  inactive collections/runbooks, external API ownership, transport selection,
  native temporal/testing contracts, and version-compatible form integration.
- Align CI, Make and readiness checklists with focused verification; preserve
  clean-commit change discovery and capture failure traces without retries.
- Verification exports use schema 2 with explicit browser runs for each command.
  Chrome/Chromium owns functional coverage; secondary browsers and mobile
  profiles default to focused UI/UX checks even during full regression.
- Replace the repetitive AI checklist with task routing, framework-skill
  compatibility guidance and authorized commit/push follow-through.
- Review affected UI against the approved design and existing shared patterns.
  Green/sidebar choices are fallbacks; already-approved project design wins.
  Card descriptions are optional; remove implementation narration and redundant
  helper cards. Copy review follows changed scope and reuses accepted coverage.
- Use Nuxt's actual documentation index/full feed and the upstream shadcn-vue
  skill. Route all reviewed Flutter/Dart skill families by task, with explicit
  architecture, localization, serialization and SDK compatibility boundaries.

### Added

- Playwright automation skill discovery and `npx skills add microsoft/playwright`
  setup guidance, with application/contributor skill selection and official
  test-structure references that preserve focused verification.
- Complete-review coverage matrix and clarification protocol for every
  requirement and generated output, plus explicit file/media and external
  integration lifecycle contracts.
- Executable rejection of unjustified secondary-browser functional runs,
  including aggregate commands; explicit browser-risk exceptions remain scoped.
- Drift-safe migration of the old discoverable skill with recoverable backups,
  preserved old snapshots/locks, and coordinated rollback fixtures.

### Migration

- Update consumer bootstrap paths/invocations and planner exports when adopting
  4.0.0. Schema-1 verification exports require migration, not an automatic full run.
- Existing full-stack consumers explicitly select `nuxt-web,nuxt-api`; project
  plans no longer silently enable Nuxt web. Mixed projects can target a task
  with `--task-profiles` without changing their approved project profiles.
- Root `AGENTS.md`, project books and consumer test runners remain project-owned;
  package installation does not rewrite them or prove runtime compliance.

## [3.7.0] - 2026-09-07

### Changed

- Put essential task/test-scope reminders first in the skill. Detailed
  requirements stay mandatory in their canonical owners; task mode loads only
  selected owners and dependencies instead of the entire generation profile.
- Require an explicit test-dispatch checkpoint and stopping condition. Reuse
  current content-bound proof after commit; add only missing evidence.
- Separate installed-package integrity, consumer planner/runner adoption and
  application verification. A changed version lock cannot prove gate adoption.

### Added

- Read-only executable verification-policy guard with behavioral fixtures for
  documentation, mixed/module-local changes, dependencies, full-regression
  decisions, phase-aware releases, evidence freshness and proposed dispatch.
- Content-addressed external skill snapshots and per-project lock resolution,
  preserving distinct versions without repository-local skill copies.

### Fixed

- Scheduler selection includes its queue/Redis dependency, including task mode.
- Copied-skill migration validates instruction and template hashes, rejects
  local divergence and extra files, and retains a recoverable previous copy.
- Coordinated synchronization preflights both sides and runs sequentially even
  under parallel Make; migration failures restore managed files and the lock,
  and coordinated failures restore the prior user skill.

## [3.6.0] - 2026-09-07

### Changed

- Release verification now compares the accepted/deployed base revision with
  the exact candidate, runs a phase-aware universal release baseline before and
  after deployment, and adds only the union of affected verification slices and
  target-environment proof.
- A release label, protected branch, commit, push, or deployment no longer
  triggers full-system regression by itself. Full regression remains mandatory
  for explicit requests, initial releases or missing trusted baselines,
  demonstrated cross-cutting impact, systemic focused failures, or unbounded
  impact.
- Content-identical verification is promoted across a commit-only transition;
  release execution runs only missing revision-, image-, deployment-, target-,
  and affected-live gates instead of repeating unrelated suites.

### Added

- Generated projects now require a `release:plan` contract with exact base,
  candidate, target environment, complete diff, universal baseline, justified
  exclusions, and an explicit full-regression decision.
- Package validation fixtures reject release contracts that omit risk-scoped
  release selection or allow local-only evidence to satisfy production claims.

## [3.5.3] - 2026-09-01

### Clarified

- Application source changes use a dependency-closed, risk-scoped test slice:
  the changed module, its changed boundaries, and demonstrably affected direct
  consumers. Source code does not automatically trigger full regression.
- Multi-module changes use the union of those focused slices. Unrelated actors,
  modules, browsers, infrastructure, and production flows remain excluded with
  recorded reasons.
- Full regression remains limited to explicit requests, release candidates,
  demonstrated cross-cutting impact, systemic focused failures, or impact that
  cannot be bounded after dependency analysis.

## [3.5.2] - 2026-09-01

### Fixed

- Changed-scope verification is bound to the complete maintained-content
  fingerprint. Committing exactly the verified content must not make that
  evidence stale or trigger an unrelated rerun merely because `HEAD` changed.
- Full release evidence remains strictly bound to the exact Git revision,
  content fingerprint, and immutable candidate image.
- Verification planners must test commit-only carry-forward, actual-content
  invalidation, documentation-only selection, and mixed-worktree selection.

## [3.5.1] - 2026-09-01

### Fixed

- Mixed documentation-and-runtime worktrees must build verification as the
  union of per-path evidence. Documentation paths cannot select unrelated UI,
  API, database-runtime, actor-flow, or production commands simply because a
  shared rule also owns related prose.
- Planner fixtures must cover both documentation-only and mixed-worktree
  selection behavior.

## [3.5.0] - 2026-09-01

### Added

- `DOC-BOOK-001` and `DATA-DOC-001` are now reserved blocking reusable
  contracts.
- Stateful workflow documentation must cover every state and transition rather
  than expanding only one exceptional status.
- Database chapters must explain every table and field in task language,
  including operational and security tables, and reconcile them with the
  canonical schema through `docs:data:check`.
- Documentation-only and reusable-standard work is explicitly bounded to
  documentation/package/contract evidence; unmatched paths block planning and
  cannot silently trigger unrelated application or production suites.

## [3.4.0] - 2026-08-29

### Added

- `UI-AUDIENCE-001` now requires one server-authorized actor, scope,
  capability, relationship, and record-state projection for the complete
  observable surface, including records, controls, option/facet catalogs,
  counts, exports, and drill-downs.
- Cross-boundary accountability may expose only a bounded actor category when
  its action affected an authorized scope; identity and unrelated activity are
  redacted unless a separate permission explicitly allows them.
- `UI-COPY-001` now requires glossary-owned canonical actor, scope, entity,
  state, and action labels across every UI surface and locale, with executable
  rejection of competing synonyms and raw or humanized technical keys.
- `VERIFY-CLAIM-001` now requires an unambiguous yes/no answer for completion,
  all-cases, production-readiness, and `100%` questions. A positive claim is
  limited to a finite declared scope with current candidate-bound evidence and
  no failed, skipped, stale, pending, not-tested, or open boundary.

## [3.3.0] - 2026-08-29

### Added

- `TIME-PRESENTATION-001` is now a reserved blocking generated-project rule
  requiring one authoritative scope/system presentation context, shared
  formatter boundaries, localized invalid output, and executable rejection of
  browser/local formatting and raw temporal display fallbacks.
- `UI-ACTION-001` now requires a shared content-led actionable-feedback
  composition for notifications, alert cards, banners, inbox items, and
  pop-ups, with a separate responsive action region and long-localization proof.

## [3.2.2] - 2026-08-28

### Fixed

- Referenced-record confirmation dialogs now require concise recovery guidance
  when no suitable replacement exists, without auto-creating, auto-selecting,
  or opening a second confirmation dialog.

## [3.2.1] - 2026-08-28

### Fixed

- Referenced-record impact may load before a confirmation opens or within its
  initial pending state; replacement resolution must disable commit until valid
  and does not require a redundant second modal.

## [3.2.0] - 2026-08-28

### Added

- `DATA-REFERENCE-001` requires an explicit lifecycle policy for every inbound
  durable reference, an authorized impact preflight, replacement resolution
  before confirmation, atomic server revalidation, preserved history,
  winning-only effects, and focused API/UI/concurrency proof.

## [3.1.0] - 2026-08-28

### Added

- `VERIFY-SCOPE-001` requires risk-scoped verification, explicit inclusion and
  exclusion reasons, and objective full-regression triggers.
- Unknown-path safe fallbacks are unresolved review states and cannot
  mechanically launch unrelated broad suites.

### Changed

- The skill workflow and generated `AGENTS.md` template now require impact
  classification before tests and evidence-driven expansion of test scope.

## [3.0.0] - 2026-08-27

### Changed

- Consuming repositories now keep only a reference lock and their
  project-specific documents; reusable guideline modules stay in this skill.
- Version-1 and version-2 updates verify copied files before removing them and
  refuse migration when local divergence would be lost.
- Profile planning, package checking, and `AGENTS.md` materialization resolve
  from the selected external standards checkout.

## [2.0.1] - 2026-08-27

### Fixed

- Repeated synchronization of an already-current project leaves its lock and
  worktree unchanged.

## [2.0.0] - 2026-08-27

### Added

- User-level skill synchronization and verification through Make targets.
- Offline project-lock verification without a repository-scoped skill copy.
- One-command project and user-skill synchronization for consuming projects.

### Changed

- New installations use a version-2 project-only lock.
- Updates verify and remove the version-1 repository skill before switching to
  the single user-scoped skill source.

## [1.0.0] - 2026-08-27

### Added

- Modular generic project standard with Nuxt web and optional Flutter profiles.
- Capability planning for commercial access, shareable entry, payments,
  printing, cache, queue, scheduler, realtime, and files.
- Fixed five-field API response contract and executable UI/UX rule baseline.
- Repository and personal Codex skill distribution.
- Drift-safe local install, update, and integrity-check commands.
- Node test fixtures for clean installation, adoption, conflict protection,
  local-drift rejection, nested project roots, and guideline equivalence.
