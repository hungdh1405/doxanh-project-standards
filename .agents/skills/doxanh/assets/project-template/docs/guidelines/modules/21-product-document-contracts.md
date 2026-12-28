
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
and in-app notifications, activity views, reports, exports, downloads and print.
Include human-facing text supplied by services, content stores and generators.
For `UI-COPY-001`, apply these meanings through Section 8.10 on web and
Section 9.6 on Flutter. Section 12 owns diagnostics.

Keep approved product, legal and consent wording. Otherwise write directly
to the reader in familiar language. Use sentence case where natural in that
language. On unfamiliar screens and forms, give one short explanation of
the purpose or next step near the decision. For example, under “Access
permissions” write “Choose what each team member can view and change.”
For a familiar task, lead with the task itself. Remove text that repeats a
heading or describes an obvious control. Explain policy only when people
need it to decide, consent or recover safely.

Keep the same meaning from the action through confirmation, status and
history. Only report success after the corresponding operation is verified.
Offer retry only when repeating the action is safe. Use these examples only
when the product supports the behavior.

| Surface | What to communicate | Example |
| --- | --- | --- |
| Title and field | Name the task or object. Include units where needed. | “Delivery details”, “Weight (kg)” |
| Action and confirmation | Use a verb for the immediate step. Name the target and effect before committing. | “Review changes” → “Save changes to this address?” → “Save changes” |
| Validation | State the specific correction beside the field. | “Enter a quantity between 1 and 99.” |
| Collection | Distinguish a first use from a query with no matches. Offer only available actions. | “No files yet” or “No files match your filters” with “Clear filters” |
| Progress and history | Report the current stage or verified outcome. | “Saving…” → “Changes saved” |
| Offline and pending | Distinguish lost connectivity, a local draft and a queued change. | “You’re offline”, “Draft saved on this device” or “Waiting to sync” |
| Interrupted write | A missing response leaves the result uncertain. Check the same operation before retrying. | “We couldn’t confirm whether your changes were saved.” Offer “Check status” only if supported. |
| Attachment | Separate transfer, validation and server acceptance. | “Uploading…” → “Checking file…” → “File attached” |

- Use the canonical actor, scope, entity, state and action terms in every
  locale. Map stable keys through the approved presentation registry.
  Never humanize an unknown key. Show a localized unavailable state and
  report the missing mapping. Keep database IDs and internal codes out of
  product text unless the task explicitly requires an approved identifier.
  Distinguish denied access and unavailable data from an empty result
  without revealing restricted information.
- Translate whole messages with named, typed values. Let each language
  order them and choose plural forms. Format numbers and units for the
  reader. Preserve the actual currency, amount and measurement. Use
  `TIME-PRESENTATION-001` for dates. Test zero, one and multiple items.
- Keep the visible label in the accessible name, preferably first. For
  repeated “Edit” buttons add safe context, such as “Edit delivery address”.
  Give icon-only controls a localized name. Associate instructions and
  errors with the control. Announce each status change once.
- Write one message per outcome on a surface. For validation, place the
  correction by its field. Preserve any accessible summary needed for
  navigation. Avoid repeating the same failure in a banner, toast and dialog.
  Do not announce success for an ordinary read. Keep a receipt or persistent
  status when the user needs proof, a reference or a follow-up action.
- Give each input a persistent label. Indicate required or optional fields
  consistently. Keep useful guidance visible while typing. Omit placeholders
  and sample values by default. Prefer an appropriate control, unit, mask or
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
- Choose detail for the destination and audience. Lead an email subject or
  notification with the event or required action. Limit previews to safe
  details. Preserve deadlines and consequences in the full message. Give
  human-readable reports and exports clear headings, units and time context.
  Preserve machine-readable identifiers and formats required by the contract.
  Keep technical diagnostics and implementation details out of end-user
  copy. Give a safe support reference only where usable. Never promise an
  action the recipient lacks.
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

##### Locale and translation

- Record supported language tags, default and fallback in `product-spec.md`.
  Keep region and script where they distinguish translations. Honor a
  supported explicit choice in its approved scope, then the resolved default.
  Use browser or device preferences only where approved. Keep the active
  language independent of the business timezone and format preset.
- Resolve each message when rendered. Store stable codes and parameters
  for errors and statuses. A language switch updates visible and spoken
  labels, open dialogs, validation and formatted values together. Keep
  safe input, selection and saved values intact. Never reinterpret an
  unfinished entry in a new format or reuse another account's preference.
- Use the recipient's approved locale for delivered content. If a catalog
  fails to load, retain a usable supported language and offer retry. For
  a missing message use the approved fallback translation or a localized
  unavailable state. Report the gap. Never show a raw key or rely on
  runtime fallback to pass catalog checks.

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
