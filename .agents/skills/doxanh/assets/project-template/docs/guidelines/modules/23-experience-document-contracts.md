
### 4.8 Minimum content contracts: experience design

These contracts apply to each approved UI profile. An API-only project records
the fixed UI chapters as N/A and creates no fictitious screens. Native-only
projects use Flutter widgets, logical pixels, adaptive navigation, native scroll
ownership, `ThemeData`/`ColorScheme`, Dart validation, and platform accessibility
from GDL-053; web-only component names, CSS selectors, Zod form wiring, and
browser breakpoints are not native requirements. A combined product shares
product meaning and design roles while documenting each platform's realization.

Start from the project's approved design and comparable shipped screens. Record
their theme, navigation, density, component and layout decisions, and preserve
shared consistency. Where decisions are missing, use the theme and navigation
defaults for the surface in Sections 8.1, 8.7 and 9.5–9.6.
Link the existing approval instead of requiring a new ADR merely because its
colors or navigation differ from those defaults.

`ui-system.md` must define:

- screen registry and information architecture
- an audience/surface map separating public, self-service, operational,
  administration, and device/display work when those surfaces exist
- master layout families, canonical master-page terminology, stable shell
  slots, approved navigation behavior (top bar/sidebar when present), the primary
  scroll owner, and the one global
  blocking-loading overlay
- page-template families and copyable template checklists
- product-pattern-to-shadcn-vue mapping for web and native widget mapping for Flutter
- input and choice behavior under `UI-CONTROL-001` using the legend below
  and the applicable platform rules in Sections 8.12 and 9.6
- mock-screen type/component legend and shared-pattern ownership
- table/list setup, column meanings, filtering, sorting, result pagination,
  counts, navigation visibility and focus, row actions and selection,
  responsive behavior, accessibility and states
- phone-first, tablet, desktop, light, dark, zoom, keyboard, and touch behavior
- stable executable `UI-*` ownership for visual system, density, audience,
  actions, copy, controls, collections, responsive behavior, states, and
  accessibility; every applicable web rule is blocking
- content-width and progressive-disclosure rules
- entity-detail ownership, canonical action placement, long categorized
  collection discovery, stable item/card anatomy, and active/history filtering
- loading, empty, error, validation, conflict, permission, expired, offline,
  success, and destructive states, including the decision between global
  blocking activity and local/background loading
- dialog, alert-dialog, sheet, drawer, toast, banner, and inline feedback choices
- shared actionable-feedback anatomy for notifications, alert cards, banners,
  inbox items, and pop-ups: optional leading icon plus readable content, a
  separate action-only region, and responsive long-copy behavior
- overlay open/close/focus/pending behavior and proof that every rendered action
  has an authorized, observable outcome
- a shareable entry-point registry when the product exposes public, invitation,
  staff/operator, administration, pairing, or device/display entry flows
- the mandatory create/update/delete confirmation pattern, exact action/target
  copy, bulk-selection scope, cancel/focus behavior, and loading handoff
- the shared web footer from Section 8.11.2, including action order in
  narrow containers, touch targets, pending behavior and permitted exceptions
- how the product applies Section 4.7 across languages, including brief
  guidance on unfamiliar screens and forms
- accessibility and motion rules
- per-screen and multi-screen-flow definition formats and evidence gate
- the source-derived composition registry and candidate-bound evidence gate
  from Section 13.6.1, including shared-consumer mapping, per-field width
  decisions, meaningful regions, and named visual review. Native contracts
  use logical pixels and native rendered/interaction evidence; desktop cases
  apply when desktop is a supported native surface.

`design-tokens.md` owns exact values and semantic roles. It must provide:

- `:root` and `.dark` semantic mappings for web; light/dark
  `ThemeData`/`ColorScheme` and theme-extension mappings for Flutter
- approved primary and primary-foreground pairs; green is the fallback only
  when the project has no approved theme
- verified contrast pairs
- type scale and data/utility typography
- spacing rhythm and content widths
- radius and elevation policy
- status and chart tokens
- motion duration/easing and reduced-motion behavior

It must not restyle default shadcn-vue components or shared native widgets page
by page.

`design-system/MASTER.md` must begin with the real product subject, audience,
and each surface's single job. Generated recommendations are critique inputs.
Reject portfolio, brochure/marketing-page, decorative domain-theme, or generic
SaaS directions that do not fit the actual product surface. Persist only the
reviewed direction.

Each page override contains only:

- applies-to routes or screens
- reason the master is insufficient
- exact deviation
- responsive and accessibility impact
- approval

The mock-UI family is an implementation contract, not a screenshot folder and
not a substitute for product/API/data documents.

`docs/mock-ui/README.md` must include:

- scope, active platform profiles, canonical upstream documents, and review
  instructions
- stable type/component legend mapping product concepts to default
  shadcn-vue components for web and native widgets for Flutter
- screen registry:

| Screen ID | Name | Route/deep link | Actors and scope | Template/shared patterns | Required state/permission coverage | Priority | Contract file | Requirement IDs | Implementation | Evidence |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |

- important workflow map:

| Flow ID | Step | Screen ID | Entry/precondition | User/system trigger | Success destination | Handled non-zero/failure destination | Back/cancel/recovery |
| --- | --- | --- | --- | --- | --- | --- | --- |

- coverage summary for required phone/tablet/desktop, light/dark, state,
  permission, keyboard/touch, and evidence combinations
- stable filename, screen-ID, route, owner, lifecycle, and last-reviewed rules

Use this type/component legend. Include only applicable rows and platforms.
Choose by the person's intent, even when two controls look alike.

| Type ID | Product meaning | Default web component/pattern | Default native widget/pattern | Interaction semantics | Allowed variants/notes |
| --- | --- | --- | --- | --- | --- |
| Text | Short or multiline entry | `Input` or `Textarea` | `TextFormField` | Enter and edit text | Match keyboard and autofill to purpose |
| Code | Phone number or identifier | Text or telephone input | Text field | Preserve significant characters | Keep leading zeros such as `0012` |
| Quantity | Numeric amount | Numeric input | Numeric text field | Validate range and precision | Show units and allow supported signs and decimals |
| Single | One short-list value | `RadioGroup` or `Select` | Radio group or `DropdownMenu` | Choose one | Apply search rules first |
| Multiple | Independent choices | `Checkbox` group | `Checkbox` group | Respect selection limits | Label the group and each choice |
| Lookup | Long, remote or name/code search | `Combobox` | Searchable picker | Search and select by stable ID | Preserve single or multiple selection semantics |
| Setting | On/off state | `Switch` | `Switch` | Keep the label stable and expose the state | Define when the change takes effect |
| Date/time | Date, time, local date-time or range | Calendar and time controls | Native pickers | Edit the intended calendar or clock fields | Apply `TIME-PRESENTATION-001` |
| Destination | Another screen | Route link | Typed route | Navigate with Back support | Indicate the current destination |
| Panel | Peer content within a screen | `Tabs` | `TabBar` with `TabBarView` | Select one panel | Use filters to narrow results |
| Action | Command or contextual actions | `Button` or `DropdownMenu` | Button or `MenuAnchor` | Invoke the named action | Keep the primary action visible |

Keep a form edit local until Save. Cancelling Save preserves safe edits.
A standalone switch that persists a change requires Section 6.7 confirmation
before writing. On cancel keep the committed state. Check focused, selected,
read-only, disabled, pending and error states where applicable.

Use one icon family with consistent sizes and meanings. Show text for
primary and unfamiliar actions and for the final confirmation. Familiar
utilities and compact row actions such as Edit and Delete may use icons alone.
Give each a localized tooltip and an accessible name with safe row context.
Keep the full hit area and hide redundant icons from assistive technology.

Every important routed page, full-screen native surface, consequential modal or
drawer, and substantially different permission/state variant needs a registry
entry. A small focused dialog may remain inside its owning screen contract when
its trigger, content, focus, close, action, and failure behavior are complete
there. Do not hide several unrelated screens inside one very long role file.
Optional role/module index pages may group links but must not become competing
screen contracts.

Use `SCR-<MODULE>-<NNN>` for a screen and
`scr-<module>-<nnn>-<short-slug>.md` for its file. Use
`FLOW-<MODULE>-<NNN>` for an important workflow. Chapter IDs such as `23.04`
express book order and are not screen IDs. Keep screen/flow IDs stable when
copy, route, implementation, or order changes; supersede an ID rather than
reusing it for different behavior. Item, column, field, state, action, test,
and evidence IDs are unique within the screen and stable while their semantic
meaning remains.

`docs/mock-ui/shared-patterns.md` must define and name only genuinely shared
patterns:

- approved shell/navigation/footer slots, top bar/sidebar only when present,
  primary web `ScrollArea` or
  native scroll owner, scroll
  ownership/reset/restoration, and scope display
- page-template families
- paginated list/table and mobile-alternative families
- form, detail, empty/error, feedback, mandatory create/update/delete
  confirmation, deterministic action-footer, and stale/conflict families
- shared entry/back, filter/URL-state, selection/bulk-action, and responsive
  behavior
- shared component names and exact ownership/override rule

Start with a shared-pattern registry:

| Pattern ID | Name/purpose | Applies to | Canonical contract section | Allowed extension points | Forbidden deviations | Owner |
| --- | --- | --- | --- | --- | --- | --- |

A screen references a shared pattern by stable ID and documents only its data,
copy, behavior, or layout differences. If two screens merely look similar but
have different semantics, do not force them into one pattern.

Each `docs/mock-ui/screens/<screen-code>-<slug>.md` must use the Section 8.9
contract structure for web or its GDL-053 native adaptation and contain:

1. stable identity, route/deep link, actors, tenant/scope, purpose, non-goals,
   entry/preconditions, success/exit destinations, upstream state, downstream
   effect, requirements, and owning module
2. selected master layout, page template, content-width strategy, referenced
   shared patterns, primary scroll owner and the applicable Section 6.3
   component map with platform controls and state owners
3. a phone-first structural wireframe with real product copy and visible shell
   context; add tablet/desktop wireframes whenever grouping, navigation,
   ordering, action placement, or information density changes materially
4. a complete content/control contract:

| Item ID | Exact label/copy | Type/component | Purpose and source/schema | Values/default/format | Visibility and permission | States/validation | Interaction/destination | Feedback/recovery | Keyboard/touch/a11y | Notes |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |

Include any guidance beside the relevant control or task. Record the
accessible name for icon-only actions and the context that distinguishes
repeated actions. For menus and tabs, record item order, current or selected
ID, visibility, activation and recovery after access changes. Use the feedback
cells for announcements and where focus returns after a result or correction.

5. data dependencies:

| Dependency | API/query/event ID | Trigger and parameters | Auth/scope | Loading mode/owner | Empty/not-found | Handled non-zero | Unexpected/offline | Stale/realtime/cache | Consumer |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |

Every loading cell states `global blocking`, `local content`,
`background/noLoading`, or `none`, names the owning controller/component, and
justifies any `noLoading` escape. Apply Section 6.6's full-screen default
to user-initiated API requests.
For a consumed external API with different result semantics, reference its
approved typed contract or explicit adapter; do not invent code-0/non-zero
provider behavior to fill a matrix heading.

6. state variants:

| State ID | Trigger/data condition | Visible composition and exact copy | Primary/secondary actions | Disabled/hidden behavior | Feedback/recovery | URL/pending-state preservation | Permission/activity | Evidence |
| --- | --- | --- | --- | --- | --- | --- | --- | --- |

7. responsive adaptation using the Section 8.9 screen template's layout
   matrix or its native equivalent, including narrow hosts and input recovery
8. every create/update/delete confirmation plus destructive/financial action,
   permission, privacy, localization, time/number/currency formatting,
   light/dark, zoom, reduced-motion, and accessibility decisions
9. test IDs, fixture/scenario requirements, implementation status, and named
   evidence expectations

Fixed choices must list their exact stored value, localized label, order,
default, disabled conditions, and retirement behavior. Dynamic choices must name
their API/query source, tenant/scope, search/pagination, loading, empty, error,
and stale behavior. Every interactive item names the exact action and screen
ID/route or state transition; “opens another page” is not sufficient. Keep
`Notes` for exceptional rationale—do not hide required behavior in an
unstructured paragraph there.

Use `N/A — <reason>` for an inapplicable required matrix, row, or mode; do not
silently omit it. Use exact user-facing copy where the copy is contractually
important. A wireframe label such as “Title”, “Lorem ipsum”, “Row 1”, “Card”,
or “Click here” is not acceptable product content.

ASCII/wireframes communicate hierarchy, order, and behavior; they are not
pixel-perfect styling evidence. Implementation screenshots, recordings, and
interactive prototypes are evidence linked from the contract, not replacements
for its fields, states, permissions, or interaction definitions.

Every important multi-screen workflow must have either a dedicated
`docs/mock-ui/flows/<flow-code>-<slug>.md` contract or an equally explicit flow
section linked from the registry. It must cover forward, back, cancel, retry,
handled non-zero result, unexpected failure, expired/session-revoked,
permission-changed, stale/conflict, offline/reconnect, and destructive branches
that apply. It must identify where durable state changes and what evidence
proves the complete workflow.

The UI/UX checklist must define severity, release blocking, viewport/theme
matrix, evidence naming, and `N/A` versus `Not tested`. It complements rather
than duplicates `ui-system.md`.

Every checklist item uses exactly one result:

- `Pass` — verified with the required evidence
- `Fail` — verified defect, with severity, owner, and release impact
- `N/A — <reason>` — outside approved scope, with activation trigger when it may
  become relevant
- `Not tested — <reason, owner, target, release impact>` — in scope but not
  verified

Do not generate or accept `Partial`, `Mostly complete`, or another ambiguous
status. Split a compound checklist item until each independently verifiable
claim can receive one allowed result.

The book generator obtains the web screen/form skeleton with
`manage-guideline.mjs screen-template`, which prints the canonical Section 8.9
template without modifying a project. Materialize missing screens only; never
overwrite an authored contract. Native generators adapt that structure through
GDL-053. Generate composition cases from the approved screen registry, not from
whichever screenshots happen to exist. Reconcile every implemented screen,
field, relevant state and shared consumer before accepting evidence.
