---
name: doxanh
description: Use for UI/UX, product wording and log reviews, debugging, implementation, verification and project-book work in Doxanh projects, or to install, audit or upgrade the shared Doxanh standard. Resolve the project's pinned rules in Codex ($doxanh) or Claude Code (/doxanh).
---

# Doxanh

## Start from the request

1. Read applicable `AGENTS.md` and `CLAUDE.md`. Inspect status, preserve unrelated
   work and identify the requested outcome. A review alone authorizes findings.
   For “review and improve”, fix verified issues within scope. Keep existing
   authorization for Git or external actions and never infer it from an edit.
2. In an adopted project, resolve the lock from the available skill directory.
   Use the printed root for **all** further skill files and commands, including
   its `SKILL.md` if different. Resolution is read-only. A missing snapshot
   needs the approved version, never an automatic lock upgrade.

   ```sh
   node scripts/manage-user-skill.mjs resolve --target "$PROJECT_ROOT"
   ```

   In the standards repository itself use the source skill. For initial setup
   or a requested upgrade, follow [Installation](#installation).
3. Read the [entry](assets/project-template/docs/guidelines/README.md), its
   [manifest](assets/project-template/docs/guidelines/guideline-manifest.json),
   approved project book and actual source and tests. Establish the actor,
   intended result and failure or recovery case. Separate current behavior,
   requested behavior and proposed decisions. Ask only about material unknowns
   after checking available evidence. Continue independent work.

## Select the owners

Run the project's `rules:plan` for anticipated paths, then use the locked
planner from the resolved skill root. Pass approved profiles and capabilities.
Example for an existing project with a native-only change to file handling

```sh
node assets/project-template/scripts/docs/manage-guideline.mjs plan --mode task \
  --profiles nuxt-web,flutter-native --task-profiles flutter-native \
  --capabilities files --ui --rules FILE-LIFECYCLE-001 --brief
```

Read every selected module in order and turn its rules into acceptance
criteria. Task profiles narrow an approved selection. Capabilities make owners
available. Select the rules or modules for the actual work, including affected
dependencies. Use `plan --help` for selectors. A package plan cannot discover
the application's changed paths.

| Work | Select with `--rules` or `--modules` |
| --- | --- |
| Review, diagnosis, implementation | GDL-110 covers task decisions and uncertain writes. GDL-080 owns `VERIFY-SCOPE-001` and `VERIFY-CLAIM-001`. Both load automatically. |
| Product wording in any channel | `PRODUCT-COPY-001` for audience, verified outcome, next action and locale. Include email, push, activity, reports and exports. Add `--ui` for screens. |
| System and application logs | `LOG-DIAGNOSTICS-001` for platform evidence, operation, stage, impact, correlation and redaction. Verify durable activity separately. |
| Web or Flutter UI | Use `--ui` even for read-only reviews. Includes `UI-COPY-001` for canonical actor and product terms, `UI-CONTROL-001` for choices and `UI-ACTION-001` for forms and actionable feedback. |
| Actor-dependent records, filters, counts, exports | Add `UI-AUDIENCE-001` for the full visible surface. Prove server enforcement through direct requests where owned. |
| Dates and times | `TIME-PRESENTATION-001` routes to Day.js on web/server and native formatting on Flutter. Preserve calendar dates and authoritative zones. |
| API, session and permissions | `API-CONTRACT-001`, `AUTH-SESSION-001`. The five-field JSON envelope governs owned application JSON endpoints. Respect external provider contracts. |
| Writes and data dependencies | `DATA-CONCURRENCY-001`, `DATA-REFERENCE-001`. Verify one durable effect, preserved drafts, conflicts and recovery at the owned boundary. |
| Source-grounded AI answers, extraction or retrieval | `AI-GROUNDING-001` for approved sources, access, semantic decisions, citations and model evaluation. |
| Performance or capacity | `PERF-EVIDENCE-001` for matched measurements, endpoint p95, errors and regressions. |
| Conditional capabilities | `ENTRY-SHARE-001`, `COMMERCIAL-001`, `FILE-LIFECYCLE-001`. Select GDL-062 for payments/printing, GDL-064 for cache, GDL-065 for jobs/scheduling and GDL-066 for realtime. |
| Project book | `DOC-BOOK-001` plus the affected content owner. Add GDL-023 for UI, GDL-024 for system contracts, GDL-053 for native detail and `DATA-DOC-001` for schema reconciliation. |
| Release | GDL-090 and GDL-100 plus affected owners. Identify the base, candidate, target and dispatch phase. |

For a combined wording and log review, select both rules above and add
`--ui` for screens. Follow [the review workflow](assets/project-template/docs/guidelines/modules/110-ai-agent-rules.md#reviewing-product-wording-ui-and-diagnostics).
Rank findings by user impact. Give exact wording changes, trace a failure
across the available records and state what remains unverified.

For framework work, use [GDL-110 Section 17.1](assets/project-template/docs/guidelines/modules/110-ai-agent-rules.md#171-framework-skills-and-documentation).
Read the relevant installed skills and official documentation for the pinned
versions. Report missing guidance and follow the setup rules there. For
human-facing drafts apply [GDL-020 Section 4.5](assets/project-template/docs/guidelines/modules/20-project-book-system.md#45-documentation-quality-rules).

For UI, read the approved design and a comparable shipped screen. Preserve
the shared shell, components, density, navigation, responsive action order and
task-focused copy. Start with labels and actions. Omit example values,
repeated subtitles and instructions by default. Keep a single format cue
only for real ambiguity. Preserve critical warnings and accessible recovery.
Apply GDL-080 Section 13.6.1 automatically, including
shared consumers, field sizing, measured states and personal visual inspection.
A scoped dialog review cannot certify the whole page. Use native runners for
native UI. Chrome/Chromium owns browser functionality. Other browsers default
to focused UI/UX checks unless a specific risk, failure or request expands them.

## Complete reviews and generation

Use `--mode project` for initial generation, profile changes or complete
reviews. Select every registered implementation profile and capability for
a reusable-standard audit. For a consumer, use its approved selection and
account for inactive decisions. Never create an unrequested app or service.

Use [GDL-025 Section 4.19](assets/project-template/docs/guidelines/modules/25-quality-delivery-and-generation.md#419-complete-requirement-and-generated-document-review)
to account for every module, requirement, output family, collection, template,
manifest, generator and check. Compare with source and evidence. Distinguish
a package audit from a generated consumer book review. Keep one canonical
owner per decision. Preserve authored content and prove generation idempotent.

## Verify and finish

- Before tests, state the change, affected risks, selected and excluded checks
  and why. Start with the smallest complete risk-scoped evidence set.
  Build mixed-worktree verification as the union of per-path evidence.
  Do not select every suite merely because at least one source file changed.
  A safe full-rule fallback is an unresolved mapping state. Resolve it first.
- After final edits run the actual-worktree plan. Validate the project's export
  with `node scripts/verification-policy.mjs <plan.json>` before dispatch.
  Check real wrapper expansion. Report a missing adapter and inspect actual
  commands. Run required gates and missing affected proof, then check freshness
  and aggregate results. Reopen only for changed inputs, a relevant failure,
  missing proof or a demonstrated wider risk.
- After selected checks pass, continue to the authorized outcome. Before
  commit/push recheck status, intended source and staged changes, including hook
  or generator edits. Never rerun a changed-scope suite solely because verified files were committed.
  Confirm complete content and relevant context still match. When requested,
  commit, push and verify the remote result without asking again.
- A release label alone is not a full-regression trigger. Reuse matching proof
  in `predeploy`. In `postdeploy` require earlier proof and run only deployed
  identity, smoke and affected live workflows. Local-only evidence cannot
  establish production behavior.
- Report Tests, Runtime, Visual and Confidence for the final candidate under
  GDL-110 Section 17.3. For completion/readiness questions lead with an
  unambiguous Yes or No. A Yes requires current proof for the finite declared scope
  with no open boundaries. It never guarantees zero defects.

## Installation

Follow the approved source release's README. Use `make install` for a new
reference lock and `make sync` for an authorized upgrade. Set `PROJECT_ROOT`,
`REPO_ROOT` and the intended `AGENTS=codex`, `claude` or `both`. For discovery
use `make skill-sync` and `make skill-check`. Preserve existing instructions
and project documents. Materialize the [agent template](assets/project-template/docs/guidelines/AGENTS.template.md)
only at first setup. Keep the reusable standard outside consumer repositories.
Report installation, adapter adoption and application verification separately.
