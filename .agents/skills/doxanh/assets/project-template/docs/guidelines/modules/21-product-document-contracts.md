
### 4.7 Minimum content contracts: orientation and product

#### Book cover and repository entry

`docs/README.md` must include:

- project-book purpose and active profiles
- lifecycle, implementation, evidence, and severity legends
- ordered chapter table generated from `book-manifest.yaml`
- the reading paths from Section 4.6
- canonical ownership map
- manifest/schema locations and documentation generate/check commands
- how to review, approve, supersede, and deprecate a chapter
- broken-link and stale-review policy
- unresolved blocking development decisions and intentionally `N/A` chapters

It must not become a second product specification.

The root `README.md` must state the project purpose and active platform profiles,
identify the runnable workspace when it is not the root, provide only the
minimum verified bootstrap path for each owned profile (Docker/Make where used,
native host tooling for Flutter), and link to chapters `00`, `10`,
and `45`. It is an onboarding entry point, not a progress report, handoff log,
or duplicate engineering standard.

#### Product, glossary, domain, module, phase, and traceability

`product-spec.md` must include:

- problem, target audience, and context of use
- actors and tenant/scope boundaries
- top workflows with start, intermediate, terminal, and failure states
- business invariants, irreversible actions, and immutable records
- locale, timezone, currency, unit, and retention expectations
- measurable outcomes and explicit exclusions
- stable requirement IDs and product-level acceptance

`glossary.md` must define:

| Term | Definition | Actor-facing label | Allowed abbreviation | Forbidden/ambiguous synonyms | Related IDs/states | Owner |
| --- | --- | --- | --- | --- | --- | --- |

For every human, device, integration, and automated actor category, the actor
catalog and glossary must define one canonical user-facing singular label,
plural label where needed, and label in every supported locale. Record any
deliberately different public/marketing term as an explicit allowed contextual
label. Internal role keys, legacy event/tag keys, provider claims, and database
values are not user-facing synonyms. Every other competing role title is
forbidden until the product owner adds an explicit mapping.

##### Product wording across channels

Use `PRODUCT-COPY-001` for every message the product authors for a person.
Follow the same approved facts and glossary through web and native screens,
accessible names and announcements, validation, confirmations, emails, push
and in-app notifications, activity views, reports, downloads, and print.
Include human-facing text supplied by services, content stores and generators.
For presentation, use Section 8.10 on web and Section 9 on native clients.
Use Section 12 for diagnostics.

- Identify the reader, what changed or needs attention, and the decision or
  action they can take now. Start with the distinguishing fact. Remove a
  sentence if the reader can still understand the outcome, decide and recover
  safely without it. Do not fill optional text slots to match a template.
- Use a familiar verb and the shortest unambiguous noun. Allow grammar and
  tense to vary by language and channel. A command names the next action.
  History states the verified outcome. A pending operation must not sound
  complete. A failed response alone cannot establish whether a write applied.
- Write one message per outcome on a surface. For validation, place the
  correction by its field. Preserve any accessible summary needed for
  navigation. Avoid repeating the same failure in a banner, toast and dialog.
  Do not announce success for an ordinary read. Keep a receipt or persistent
  status when the user needs proof, a reference or a follow-up action.
- Give each input a persistent label. Omit placeholder text, sample values
  and helper lines by default. Prefer an appropriate control, unit, mask or
  concise constraint. If a required format is still ambiguous, allow one
  short, locale-correct, non-personal example beside the field. Keep it
  accessible while typing. Never repeat it in another hint or submit it
  as a value.
- Keep sample names, amounts, identifiers, explanatory annotations, fixture
  records and prototype instructions in design or test materials. Never use
  them as production defaults, empty states, translation fallbacks, exported
  values or substitutes for missing data. An approved tutorial or explicit
  demo can show clearly separated examples. Treat user-authored content as
  data and preserve its meaning.
- Choose detail for the destination and audience. A notification preview
  may require less detail than an authenticated view. Preserve necessary
  consequences, units, deadlines, consent, accessibility and recovery.
  Keep technical diagnostics out of end-user copy. Give a safe support
  reference only where usable. Never promise an action the recipient lacks.
- For a whole-system wording review, inventory the actual output paths by
  audience, channel, state and language. Trace each message to its owner and
  affected consumers, including shared keys and assembled text. Inspect final
  rendered outputs. Track missing coverage explicitly. For ordinary changes,
  follow the affected subset under Section 13.7.2.
- Judge the meaning in context. Trace suspect values back to their source
  before removal. A sample in a translator note and a real value entered by
  a user can resemble a leaked example. Inspect the empty state, enter a
  value, trigger validation and reopen the saved result to distinguish them.
  Check that removing clutter leaves the label, instructions needed for
  recovery and accessible name intact.

##### Domain, module, phase and traceability requirements

Domain specifications contain detailed business behavior only. Frameworks,
ORMs, UI libraries, and deployment choices belong elsewhere.

For every module, `module-breakdown.md` must define:

- purpose and owning capability
- actors
- inputs and outputs
- rules and state ownership
- owned DATA entities/tables, TX write paths, QRY access paths, and tenant/scope
  boundaries
- stable activity `module_key` and owned `tag_type` values
- upstream/downstream modules
- APIs, events, and jobs consumed or produced
- phase and verification dependency

It does not own source paths; `source-file-guide.md` does.

Every MVP phase must define:

- goal and user-visible outcome
- included and excluded requirements
- prerequisite chapters and decisions
- build scope
- expected outputs
- deterministic data and fixture needs
- verification and evidence
- exit criteria
- deferred work and rollback or learning point

`requirements-traceability.md` must make uncovered high-risk requirements
visible. It references canonical IDs; it does not rewrite their requirements.
It also maintains the centralized clarification register from Section 4.18 so
open development decisions remain visible without creating a status or handoff
document.
