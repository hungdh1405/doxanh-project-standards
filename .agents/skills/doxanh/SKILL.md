---
name: doxanh
description: Use for UI/UX, product wording and log reviews, debugging, implementation, verification and project-book work in Doxanh projects, or to install, audit or upgrade the shared Doxanh standard. Resolve the project's pinned rules in Codex ($doxanh) or Claude Code (/doxanh).
---

# Doxanh

## Start from the request

1. Read applicable `AGENTS.md` and `CLAUDE.md`. Inspect status, preserve unrelated
   work and identify the authorized scope under GDL-110 before any edit.
   Keep reviews and requests without a concrete scope read-only. Preserve
   existing Git permissions and never infer external authority from edits.
2. Locate the owning root, even from a nested folder. In the standards
   repository use the source skill directly. For setup or an approved
   upgrade follow [Installation](#installation). For an adopted project
   resolve its lock from the available skill directory with `PROJECT_ROOT`
   set to that owning root.
   Use the printed root for **all** further skill files and commands, including
   its `SKILL.md` if different. Resolution is read-only. A missing snapshot
   needs the approved version, never an automatic lock upgrade.

   ```sh
   node scripts/manage-user-skill.mjs resolve --target "$PROJECT_ROOT"
   ```

3. Read the [entry](assets/project-template/docs/guidelines/README.md), its
   [manifest](assets/project-template/docs/guidelines/guideline-manifest.json)
   and the affected project book, source and tests.
4. Follow [`AGENT-DECISION-001`](assets/project-template/docs/guidelines/modules/110-ai-agent-rules.md#compare-options-and-get-approval)
   for comparison and approval. For every new capability or proposed dependency,
   include a **GitHub research** line in the reply even when search is unavailable.
   Ask for the open decision itself (for example, which roles may approve).
   Never ask whether to wait for required approval.
   Implement approved details without asking again. For a review paired
   with improvements, fix demonstrated gaps within the agreed outcome and
   separate any new policy choice for the owner.

## Select the owners

Run the project's `rules:plan` for anticipated paths, then use the locked
planner from the resolved skill root. Pass approved profiles and capabilities.
For example, a native file change in a project with two clients uses

```sh
node assets/project-template/scripts/docs/manage-guideline.mjs plan --mode task \
  --profiles nuxt-web,flutter-native --task-profiles flutter-native \
  --capabilities files --ui --rules FILE-LIFECYCLE-001 --read
```

Read the ordered `--read` output for bounded work. Use `--brief` for a
JSON inventory. Follow applicable cross-references.
Use `--modules` to request an entire owner when needed. Project mode
always requires complete modules. Capabilities make owners available. Select
the rules or modules for the actual work, including affected dependencies.
Use `plan --help` for selectors. A package plan cannot discover
the application's changed paths.

| Work | Select with `--rules` or `--modules` |
| --- | --- |
| Material technical choices | Include `AGENT-DECISION-001` for dependency admission and approval. |
| Review, diagnosis, implementation | GDL-110 covers decisions, uncertain writes and [debugging and review feedback](assets/project-template/docs/guidelines/modules/110-ai-agent-rules.md#debugging-and-review-feedback). GDL-080 owns `VERIFY-SCOPE-001` and `VERIFY-CLAIM-001`. Both load automatically. |
| Agent instruction changes | Select `--modules GDL-080` and check behavior under [Section 13.1.2](assets/project-template/docs/guidelines/modules/80-testing-and-verification.md#1312-testing-agent-instructions) in the affected agents. |
| Product wording in any channel | `PRODUCT-COPY-001` for [labels, guidance and outcomes](assets/project-template/docs/guidelines/modules/21-product-document-contracts.md#product-wording-across-channels). Include email, notifications, activity, reports and exports. Add `--ui` for screens. |
| System and application logs | `LOG-DIAGNOSTICS-001` for platform evidence, operation, stage, impact, correlation and redaction. Verify durable activity separately. |
| Web or Flutter UI | Use `--ui` even for reviews. Check page components (§6.3), navigation and tabs, `UI-CONTROL-001` for controls and icons (§4.8), `UI-COPY-001` for canonical actor and product terms and `UI-ACTION-001` for forms and actionable feedback. |
| Actor-dependent records, menus, tabs, badges, filters, counts or exports | Add `UI-AUDIENCE-001` for the full visible surface. Prove server enforcement through direct requests where owned. |
| Localization and language changes | Use `--ui` for web or Flutter, `PRODUCT-COPY-001` for other channels. Check the [locale policy](assets/project-template/docs/guidelines/modules/21-product-document-contracts.md#locale-and-translation), catalogs and rendered state after switching. Include the date rule for formatting. |
| Dates, times, pickers and report ranges | Select `TIME-PRESENTATION-001` and add `--ui` for screens. Use the [shared examples](assets/project-template/docs/guidelines/modules/60-api-contract.md#shared-date-and-time-values), Luxon for new web and API codebases and [native formatting](assets/project-template/docs/guidelines/modules/53-flutter-native-profile.md#962-native-temporal-presentation) for Flutter. Preserve approved libraries and picker types. |
| Nuxt client | GDL-040 for data fetching, SSR and routing. GDL-042 for loading, runtime and TypeScript contracts. |
| API, session and permissions | `API-CONTRACT-001`, `AUTH-SESSION-001`. Use the five-field envelope for owned JSON endpoints and respect provider contracts. GDL-070 covers security-sensitive notifications. |
| Flutter device storage | `NATIVE-STORAGE-001` for local data and offline recovery. Add `DATA-DOC-001` for schema work and the write rules below for synchronization. |
| Managed files | `--capabilities files --rules FILE-LIFECYCLE-001` for upload, access and cleanup. Section 10.9 covers the R2 preference, signed transfers and server acceptance. |
| Writes and data dependencies | `DATA-CONCURRENCY-001`, `DATA-REFERENCE-001`. Verify one durable effect, preserved drafts, conflicts and recovery at the owned boundary. |
| Source-grounded AI answers, extraction or retrieval | `AI-GROUNDING-001` for approved sources, access, semantic decisions, citations and model evaluation. |
| Performance or capacity | `PERF-EVIDENCE-001` for matched measurements, endpoint p95, errors and regressions. |
| Conditional capabilities | `ENTRY-SHARE-001`, `COMMERCIAL-001`. Select GDL-062 for payments/printing, GDL-064 for Redis, GDL-065 for BullMQ and GDL-066 for realtime. |
| Project book | `DOC-BOOK-001` plus the affected content owner. Add GDL-023 for UI, GDL-024 for system contracts, GDL-053 for native detail and `DATA-DOC-001` for schema reconciliation. |
| Release | GDL-080, GDL-090 and GDL-100 plus affected owners. Identify the base, candidate, target and dispatch phase. |

For wording and logs follow the [review procedure](assets/project-template/docs/guidelines/modules/110-ai-agent-rules.md#reviewing-product-wording-ui-and-diagnostics).
For framework work follow [Section 17.1](assets/project-template/docs/guidelines/modules/110-ai-agent-rules.md#171-framework-skills-and-documentation).
For human-facing drafts use [Section 4.5](assets/project-template/docs/guidelines/modules/20-project-book-system.md#45-documentation-quality-rules).
For UI follow [Designing and reviewing layouts](assets/project-template/docs/guidelines/modules/110-ai-agent-rules.md#designing-and-reviewing-layouts)
and the [composition and evidence gate](assets/project-template/docs/guidelines/modules/80-testing-and-verification.md#1361-blocking-ui-composition-contract-and-evidence).
Follow the task through confirmation, outcome and recovery. Compare the
affected states and shared consumers in each platform's own runner.
Check visible and spoken labels together. Keep a short explanation where
the task is unfamiliar.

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

Use [`VERIFY-SCOPE-001`](assets/project-template/docs/guidelines/modules/80-testing-and-verification.md#1372-risk-scoped-verification-selection)
to plan the actual worktree. Select the smallest level that covers what
can fail. For a local visual correction check [cosmetic eligibility](assets/project-template/docs/guidelines/modules/80-testing-and-verification.md#isolated-cosmetic-changes)
first. A permission change requires direct access checks. For a changed
visible action, cover the complete matrix on each affected screen. Exclude
unrelated screens. UI visibility alone cannot establish server authority.
Refresh the plan when inputs change and reuse eligible proof.
Validate the project's export with
`node scripts/verification-policy.mjs <plan.json>` and check the actual
commands. Report a missing adapter. Follow [Section 17.3](assets/project-template/docs/guidelines/modules/110-ai-agent-rules.md#173-verify-once-then-finish-the-authorized-work)
for authorized Git actions and the Tests, Runtime, Visual and Confidence
report. Use `VERIFY-CLAIM-001` for readiness and completion questions.

## Installation

Follow the approved source release's README. Use `make install` for a new
reference lock and `make sync` for an authorized upgrade. Set `PROJECT_ROOT`,
`REPO_ROOT` and the intended `AGENTS=codex`, `claude` or `both`. For discovery
use `make skill-sync` and `make skill-check`. Preserve existing instructions
and project documents. Materialize the [agent template](assets/project-template/docs/guidelines/AGENTS.template.md)
only at first setup. Keep the reusable standard outside consumer repositories.
Report installation, adapter adoption and application verification separately.
