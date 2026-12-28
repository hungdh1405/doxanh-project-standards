# Repository agent instructions

## Scope and authority

- This repository is the canonical source for the reusable Doxanh project
  standard and its shared Codex and Claude Code workflow skill.
- Keep the standard generic. Shared technology preferences may be conditional.
  Product actors, brands, routes, prices, countries, actual provider selections,
  deployment settings and state names belong in each project's book.
- Preserve unrelated work. Commit and push only when explicitly authorized.

## Canonical ownership

- The distributable skill lives at
  `.agents/skills/doxanh/`.
- The materialized project template lives only under the skill's
  `assets/project-template/` directory.
- `README.md` owns installation and update guidance. `CHANGELOG.md` owns
  released package history. Do not duplicate the complete standard outside the
  skill assets.

## Change protocol

1. Inspect `git status` and identify the exact generic contract being changed.
2. Read the complete affected guideline module, manifest, templates, skill, and
   installer behavior before editing.
3. Make semantic guideline changes in the owning module only. Refresh the
   reviewed baseline and package fingerprints. Keep the package version
   unchanged and record pending changes under `Unreleased`.
4. Keep installation fail-safe: never silently overwrite a consumer's local
   divergence, root `AGENTS.md`, or project-specific documentation.
5. During iteration use the affected test file or named case. Run `make check`
   once after the final edit. It includes the Node tests and installer fixtures.
   For installer changes verify install, check, update, conflict and nested
   projects. Reuse matching results. A review or commit alone needs no rerun.
6. Report exact evidence and untested boundaries. Do not claim that installing
   prose alone makes a consuming project compliant.

## Release protocol

- Increase the package version only after the changes have been committed
  and successfully pushed. Follow [Versioning](CONTRIBUTING.md#versioning)
  for the release.
- Keep `main` releasable and tag approved releases as `v<version>`.
- Never put secrets, private project data, production evidence, or generated
  consumer lock files in this repository.
