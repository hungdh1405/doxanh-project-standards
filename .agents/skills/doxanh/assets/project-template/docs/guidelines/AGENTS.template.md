# Repository agent instructions

> Materialize this template as root `AGENTS.md` when generating a project.
> Replace every angle-bracket placeholder with approved project truth, then
> remove this note. Keep the resulting file concise and link to canonical
> owners instead of copying their detailed rules.

## Scope

- These instructions apply to the complete repository.
- Active project workspace: `<project-root>`.
- Approved implementation profiles: `<active-profiles>`; API/data ownership:
  `<owned-services-or-external-contracts>`.
- Archived or legacy paths: `<archive-paths-or-none>`. Treat them as read-only
  evidence unless an approved requirement explicitly authorizes adaptation.
- Preserve unrelated user changes. Never discard, reset, delete, commit, push,
  deploy, or mutate production data without explicit authorization.

## Authority and required sources

Use `$doxanh` in Codex or `/doxanh` in Claude Code (the “doxanh skill”) for this
project's work. From a nested directory find the owning project first.
Read applicable `CLAUDE.md` instructions as well. Resolve
`.doxanh-project-standards.json` through the available skill's
`scripts/manage-user-skill.mjs resolve --target <project-root>` and read that
locked version. Do not silently upgrade the project to the discoverable version.
This bootstrap is automatic for work in this adopted project; the user need not
mention the skill again. UI implementations, modifications and reviews must use
the source-derived composition plan and blocking evidence gate in GDL-080
Section 13.6.1, including affected shared consumers. A review with findings may
be delivered, but missing or pending evidence cannot be called UI completion.

Use this order when instructions differ:

1. the user's current approved requirement
2. approved project-specific documents and ADRs
3. active modules selected from the installed `doxanh`
   skill
4. framework and library defaults

Read the canonical guideline entry from the installed standards skill,
`docs/README.md`, and the actual owning documents, source, schema, tests, and
runtime configuration for the requested scope. Conversation memory and
summaries are not implementation evidence.

Do not duplicate technical or product rules in this file. It is the mandatory
bootstrap and completion protocol; canonical documents own detail.

## Mandatory task protocol

1. Inspect status, preserve unrelated edits and identify the requested
   outcome, actor and affected boundaries. Follow GDL-110 in the locked
   skill. A review alone authorizes findings. Apply `AGENT-DECISION-001`
   for reuse research and approval before introducing high-level decisions.
2. Run `<rules-plan-command> FILES="<comma-separated-planned-paths>"`.
   Use the locked skill's **Select the owners** table and the entry's
   Section 2. Read the output of `plan --mode task --read` with the affected
   rules, modules, approved profiles and capabilities. Use `--ui` for screens.
   For generation, profile changes and complete reviews read the full
   `--mode project` selection. Use Section 4.19 for the review inventory.
3. Turn selected rules into acceptance criteria. Follow Section 17.1 for
   framework guidance, 17.2 for implementation and review, and 13.1.2 for
   testing agent instructions. Keep project truth and traceability current.
4. Before tests, state the change, affected risks, selected checks and
   exclusions. Use the smallest sufficient level in `VERIFY-SCOPE-001`
   (Section 13.7.2). Explain new risk before widening the plan. Validate the
   project export and real wrapper expansion before dispatch. Resolve a
   safe full-rule fallback before testing. A missing adapter is an adoption
   gap. Report it and inspect the commands directly.
5. After final edits run `<rules-plan-command>` against the actual worktree,
   then `<changed-verification-command>` and `<verification-freshness-command>`.
   Reuse matching evidence. Follow Section 17.3 for authorized Git actions,
   Tests, Runtime, Visual and Confidence. Use `VERIFY-CLAIM-001` for readiness.

## Release and external actions

Require explicit authorization. Run `<release-plan-command>` for the
accepted/deployed base, candidate and target environment. Use GDL-080
Section 13.7.2 for the universal release baseline, triggers and phase order.
Check GDL-090 and GDL-100 for operational readiness and recovery. Local
evidence cannot establish live delivery.

## Generic guideline protection

The reusable guideline is generic and external to the application repository.
Change it only in its standards repository for an approved cross-project rule.
Keep exact actors, brands, routes, prices, countries, selected providers,
deployment settings and state names in project-specific documents. Shared
technology preferences do not override approved project decisions.
Do not copy guideline modules into the project.
