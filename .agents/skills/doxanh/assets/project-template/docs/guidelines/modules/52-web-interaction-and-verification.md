
### 8.10 UI copy and content

Apply `UI-COPY-001` on web using the shared wording in
[Section 4.7](21-product-document-contracts.md#product-wording-across-channels).
Use the project i18n system throughout the workflow. Follow the glossary's
canonical actor, scope, entity, state, and action labels.

- Use one request-scoped `@nuxtjs/i18n` locale. Resolve the supported tag
  and messages before SSR, hydrate the same values and set the document
  language and direction. Use the configured localized route or await
  `setLocale()` when switching. Keep route, catalog and preference aligned.
- Translate in templates or computed values with Vue I18n. Keep stable
  keys in menu, tab and column definitions. Recompute validation text,
  totals, dates and accessible names when the locale changes. Avoid
  storing translated strings in shared state or module-level constants.

- Start with the task, current data and one primary action when available.
  On an unfamiliar screen or form, put one short explanation near the
  decision it helps. Keep familiar actions concise. Remove repeated titles,
  descriptions of obvious controls and the empty containers they leave.
- Address the person directly. Name a role or scope only to distinguish
  participants or avoid ambiguity. Avoid repeating context from the shell.
  Explain a policy only when needed for consent, safe use or recovery.
- Show effective settings such as currency and timezone. Use “Inherit from
  parent” only when the person needs to understand or change inheritance.
  Keep generator defaults and technical identifiers out of ordinary labels.
- Name the immediate step on the trigger and the actual command on the
  confirmation button. Preserve the Section 6.7 dialog for every
  user-initiated mutation. Keep navigation secondary.
- Associate the visible label, guidance and any error with the input.
  Inspect the accessible name and description on focus, after correction
  and after a locale change. A stale error must disappear from both the
  page and the accessibility tree.
- Match the recovery action to the result. Keep a safe query or draft
  through failures. If a write outcome is uncertain, offer the supported
  status check or recovery path before any resubmission.

Before completion, review every affected rendered title, label, description,
helper, empty state, error, confirmation and outcome in context. Include shared
consumers and supported locales with long values. Check meaning and audience
under Section 4.7. A full wording audit covers all roles and modules.
For routine changes use `VERIFY-SCOPE-001` to reuse unchanged accepted coverage.

### 8.11 Feedback surfaces

Use the smallest surface that preserves context:

| Need | shadcn-vue surface |
| --- | --- |
| Field validation | `Field`, control, inline description/error |
| Page-level recoverable problem | `Alert` or stable inline state |
| Lightweight completed action | Sonner toast |
| Any create, update, or delete confirmation | `AlertDialog` |
| Focused short task | `Dialog` |
| Side details or desktop filters | `Sheet` |
| Mobile-first secondary task | `Drawer` |
| Contextual choice | `Popover` or `DropdownMenu` |
| User-initiated API request by default, or blocking heavy work | Layout-owned `AppLoadingOverlay` with `Spinner`, or `Progress` when completion is measurable |
| Background progress | Inline progress/status; toast only for non-critical completion |

Keep critical information visible beyond a toast. Apply Section 6.6 for
blocking work. Give one localized progress update for the current step.
For a file transfer, keep supported cancellation reachable in the overlay
and distinguish transfer from server acceptance under Section 10.9.

Overlay and action-completion rules:

- Every `Dialog`, `AlertDialog`, `Sheet`, `Drawer`, `Popover`, and menu has an
  accessible title/name, documented initial focus, keyboard order, Escape/
  outside-interaction policy, close result, and focus-return target.
- Use links for destinations. A button executes its named authorized command
  or changes local state. Never close an overlay as if unfinished work succeeded.
- A command menu opens from a named button. Support arrow keys, activation
  and Escape. If an item opens confirmation, settle the menu first. On
  cancellation restore focus to the menu trigger. If the row disappears
  after success, focus the next available row action or the result summary.
- Use a clearly labelled Cancel/Close control for dismissal. Do not put an
  action verb on a button whose only effect is dismissal.
- If dismissal would lose a material draft, invoke the approved unsaved-change
  confirmation. If a mutation is already pending, disable duplicate action and
  define whether dismissal is blocked, hides only the presentation, or requests
  supported cancellation; never imply that closing a dialog rolled back a
  committed server action.
- Preserve default shadcn-vue focus and stacking behavior. Do not add manual
  overlay z-index, focus traps, backdrop handlers, or page-level color variants.
- Component tests cover focus/open/close semantics. Playwright clicks every
  important visible action and proves the expected route, request, state,
  feedback, or durable effect; merely opening the overlay is insufficient.

#### 8.11.1 Mandatory web mutation confirmation

Every web create/update/delete trigger uses the default shadcn-vue
`AlertDialog` composition:

- `AlertDialogTrigger` or an equivalent controlled open state
- `AlertDialogContent`
- `AlertDialogHeader`, `AlertDialogTitle`, and `AlertDialogDescription`
- `AlertDialogFooter`
- `AlertDialogCancel`
- `AlertDialogAction`

Use one shared typed `AppMutationConfirmDialog.vue` composition to enforce the
structure and Section 6.7 behavior while retaining the default component
styling. Its contract accepts the mutation kind, localized entity/action label,
safe target label, optional tenant/scope, optional bulk count/selection scope,
material consequence/recovery copy, and explicit confirm label. It emits a
typed confirmation result; it does not own API clients, business rules, or
arbitrary HTML.

Rules:

- validate a create/update form before opening the dialog; invalid input remains
  in the form and focuses the first error instead
- open the dialog from the actual button/menu action and keep a stable snapshot
  of the proposed command while it is being confirmed
- Cancel, Escape, close, route departure, or component disposal performs no
  mutation and restores focus appropriately
- the confirm action can execute only once; disable repeat activation, close or
  settle the dialog, then start the Section 7.10 loading lease and mutation
- use the component's normal action for create/update and its supported
  destructive composition for delete/archive or another destructive command;
  do not add page-level colors
- never use `window.confirm`, a generic `Dialog`, a toast action, or a
  custom-styled modal as the confirmation boundary
- do not generate generic “Are you sure?” copy when the screen contract knows
  the action and target

The screen contract records the trigger, exact title/description/buttons,
target/scope source, cancel behavior, confirm request, activity tag, result
feedback, focus behavior, and tests.

#### 8.11.2 Deterministic web action-footer composition

This section is the canonical contract for `UI-ACTION-001`.

Every generated Nuxt project must provide one shared typed action-footer
composition for forms and for `Dialog`, `AlertDialog`, `Sheet`, and `Drawer`
surfaces that expose actions. Build it from the applicable default shadcn-vue
footer and button components. Tailwind may adapt only layout, spacing, sizing,
and responsive composition; it must not create a second visual button or modal
system.

Inspect the installed footer source and define this behavior once in the shared
application composition. Preserve DOM order and native tab traversal.
Only the shared footer may reverse visual placement on phones, for example
with the default shadcn-vue `flex-col-reverse` pattern. Verify both DOM
order and rendered positions.

The shared composition enforces all of the following:

- Header, description, helper, warning, summary, and form content remain in the
  content region above the footer. The footer contains actions only. Never use
  a footer as a two-column layout with explanatory text on one side and buttons
  on the other.
- Use one semantic source, DOM, and keyboard sequence: safe dismissal or
  navigation first, optional bounded secondary actions next, and the primary
  or destructive commit last. Preserve this accessible sequence at every
  breakpoint; never repair placement by duplicating controls or changing focus
  order.
- On phones, stack actions at full available width with the primary or
  destructive commit visually at the block start and Cancel or the safest
  dismissal at the block end. This deliberate visual priority differs from the
  safe source/keyboard sequence. Every action, including icon-only controls,
  has at least a 44 by 44 CSS-pixel target and adjacent targets have at least 8
  CSS pixels of separation.
- On tablet and desktop, use a compact natural-width row with the primary
  action at the logical inline end when the group fits. In a narrow parent,
  stack actions in DOM order, safe dismissal first and commit last. Let long
  translated labels wrap. Preserve usable target sizes and spacing in both
  layouts. A narrow sheet on a desktop still uses desktop action order.
- The registered shared footer is the only application composition allowed to
  own the phone-only reverse layout. Reject page-local `flex-col-reverse`, CSS
  `order-*`, duplicated breakpoint-specific action markup, or another reversal
  technique. Responsive CSS changes visual placement, not action meaning or
  keyboard traversal.
- Expose at most one primary commit. If more than three actions would crowd a
  phone footer, move infrequent or non-commit choices to a documented menu or
  content-region control; do not create a dense button wall.
- Pending and disabled states preserve the same order and geometry. Disable the
  triggering commit immediately, expose one accessible progress state, retain
  a stable task-oriented label, and do not swap, hide, or move actions in a way
  that causes layout shift or accidental activation.

All form and overlay action rows use this shared composition. A genuine
platform or accessibility exception must be registered in `ui-system.md` with
its reason, affected screens, exact DOM/visual/focus behavior, and component,
responsive, accessibility, and Playwright evidence. Page-local preference is
not an exception.

Enforcement is mandatory:

- `standards:check` requires the registered shared footer's phone, wide and
  constrained layouts and rejects page-local reverse/order utilities,
  breakpoint-duplicated action groups, action footers containing body copy,
  ad-hoc form/dialog footers where the shared pattern applies, and a commit
  action that precedes its cancel/safe action in source
- component tests prove DOM, tab and visual order, target size and separation,
  pending and disabled stability, focus return and both themes. Resize a
  desktop dialog or sheet through the stack transition with the longest
  supported labels and enlarged text. Both actions must remain reachable
- Playwright exercises representative form and confirmation footers at phone,
  tablet, and desktop widths. Prove cancellation sends no mutation request,
  confirmation executes one command, and the rendered and durable results
  agree. Count requests per Section 13.1.

Maintain this inventory for important workflows:

| Trigger | Actor/state | Surface | Message/action | Persistence | Accessibility announcement | Requirement/test |
| --- | --- | --- | --- | --- | --- | --- |

#### 8.11.3 Responsive actionable-feedback composition

`UI-ACTION-001` also owns the composition of any durable notification, alert
card, banner, inbox item, or non-critical pop-up that contains an action. Use
one shared typed composition built from the appropriate default shadcn-vue
`Item`, `Alert`, `Card`, `Dialog`, or related primitive. Choose the surface by
Section 8.11 semantics; do not turn every notification into a modal.

The shared composition enforces this anatomy:

- The content region contains an optional leading semantic icon and one
  `min-width: 0` body region. The body owns the title, concise summary, and
  necessary metadata in reading order. Do not split title, message, or metadata
  into competing columns.
- When the body contains more than one short line or any metadata, place actions
  in a separate action-only region below the content. Use the phone, wide or
  constrained layout from Section 8.11.2.
- Never use an icon/content/action three-column row when the trailing action
  compresses the message into a narrow strip. A trailing inline action is
  permitted only for a genuinely single-line item whose longest supported
  localized label and action have rendered proof without truncation, overlap,
  overflow, or a reduced readable content measure.
- Keep the icon aligned with the start of the content rather than vertically
  centering it against a tall message and footer. Mark a decorative icon hidden
  from assistive technology; when the icon carries unique meaning, give that
  meaning an accessible text equivalent.
- Allow titles, messages, safe identifiers, and formatted temporal metadata to
  wrap. Do not truncate material consequences, recovery information, targets,
  or dates. Format temporal metadata through `TIME-PRESENTATION-001`.
- Omit the action region when no useful action exists. An action names and opens
  its exact authorized destination or command; it must not merely dismiss the
  notice or repeat a destination already obvious and reachable in context.
- Preserve default component visuals and use Tailwind only for layout,
  responsive composition, spacing, and sizing. Keep the surface compact and
  content-led rather than stretching it to fill unrelated page width.

Generated projects must register one shared actionable-feedback composition in
`ui-system.md` and the screen contracts that use it. `standards:check` must
identify action-bearing notification/alert/banner/inbox/pop-up implementations
outside that registered composition and reject body copy inside its action
region. Component tests use the longest supported localized content and prove
content-before-actions DOM/tab/visual order, phone/desktop geometry, wrapping,
theme, zoom, focus, and accessibility. Playwright opens the real destination or
executes the real command and verifies the rendered plus durable outcome.

Notification rules:

- Use an in-product notification only when information remains useful after the
  immediate interaction or must be revisited.
- Define recipient, urgency, delivery channels, deduplication, unread/read,
  dismissal, retention, deep-link destination, and permission for each
  notification type.
- Do not send a notification for every event merely because an event exists.
- A toast confirms the actor's recent action; it is not a durable notification
  inbox.
- Push or system notifications require explicit native/web permission,
  privacy, quiet-hours, and deep-link behavior.

For security-sensitive notifications, apply Section 11.4 in GDL-070.

### 8.12 Forms and validation

Apply `UI-CONTROL-001` with the Section 4.8 component legend.

- Use shadcn-vue `FieldGroup`, `Field`, labels, descriptions, and the correct
  control.
- Use `InputGroupInput`/`InputGroupTextarea` inside `InputGroup`.
- Use `FieldSet` and `FieldLegend` for related choices.
- Use `ToggleGroup` for two to seven compact peer controls only when each
  represents a pressed/two-state choice. For short local lists, prefer
  `RadioGroup` for comparing mutually exclusive values and checkboxes for
  independent choices.
- Use `Select` only for a short, bounded list of at most nine easily scanned
  choices. Use the default shadcn-vue `Combobox` for ten or more options,
  remotely loaded catalogs, or values people must find by name or code.
  Remote and lookup requirements apply even for a short result set.
- Search visible labels and permitted identifiers. Bind to stable IDs,
  distinguish identical labels and ignore stale responses. Show loading,
  no matches, failure and disabled options distinctly. Cancel preserves
  the previous selection. Offer Clear only when allowed. Verify keyboard
  and touch interaction.
- Keep labels visible. Apply the input and format guidance in Section 8.10.
- Use correct `type`, `inputmode`, `autocomplete`, and locale-aware formatting.
- Use VeeValidate and Zod for substantial client forms through the integration
  supported by the project's pinned major. VeeValidate v5 accepts compatible
  Zod Standard Schema values directly; do not add its deprecated v4 adapter or
  `toTypedSchema`. Existing pinned v4 projects retain their supported adapter
  until an authorized upgrade. Define initial values and required-field UI
  explicitly; v5 does not infer them from schema defaults/metadata.
- Keep one canonical shared schema only when client and server meanings are
  truly identical; server rules may be stricter.
- Zod is the only approved schema-validation library on both client and server.
  Do not add Yup, Joi, Valibot, Superstruct, or another validator without an
  approved ADR.
- Validate server input with Zod at the boundary on every request.
- Validate normal fields on blur or submit, not noisily on every keystroke.
- Initial load and entry into a new form step must not display validation
  failure before interaction/submission. Reset errors and touched state with
  the new step's values; test asynchronous initialization and reopening.
- Field width and complete-value inspection follow Section 8.3.1, including
  short numeric controls, labels, units, errors and responsive constraints.
- Put errors next to fields. After a client or server rejection, reveal and
  focus the first invalid field the person can correct. Wait for any blocking
  overlay to release. If no field can resolve the error, show one accessible
  form-level recovery message.
- Link a long form's error summary to the affected fields. Verify the field
  label and correction are announced once and stale errors clear on correction.
- Preserve attempted values when safe.
- Disable and show progress during submission to prevent double submit.
- Keep read-only values available for inspection. Explain how to enable
  an unavailable action when the person can resolve the blocker.
- Confirm navigation or dismissal when unsaved high-value changes would be lost.
- Autosave must not bypass the Section 6.7 update-confirmation rule. Under this
  baseline, use an explicit Save action and confirmation dialog; an autosave
  exception requires an approved project-specific deviation with draft,
  recovery, conflict, feedback, audit, and safety behavior.

#### Date and time controls

Select `TIME-PRESENTATION-001` with `--ui`. Reuse one web adapter for
`DatePicker`, `DateTimePicker` and `DateRangePicker` as needed. Compose
shadcn-vue `Popover` and `Calendar` or `RangeCalendar` with a labelled time
input where applicable. These are application compositions.

- Keep Reka `DateValue` objects from `@internationalized/date` inside the
  adapter. Exchange plain calendar and clock values with the form. Preserve
  the selected day and local time without a browser-zone `Date` conversion.
  Pass the active locale to the calendar and localize navigation, range
  and time labels. Use Section 7.9 for business-zone “today” and display.
  Convert calendar systems explicitly when needed for Section 10.1.
  Keep the selected day and time stable when the locale changes.
- Support keyboard entry and calendar selection with the same limits.
  Validate minimum, maximum, endpoint order and required range completeness.
  Keep an invalid entry editable and associate the correction with its field.
  Cancel restores the prior value. Clear is available only when permitted.

### 8.13 Accessibility baseline

This section is the canonical contract for `UI-ACCESS-001`.

- Meet WCAG 2.2 AA for supported flows.
- Maintain at least 4.5:1 contrast for normal text and 3:1 for large text and
  meaningful UI boundaries.
- Use semantic elements before ARIA.
- Keep one clear `h1` and a logical heading hierarchy.
- Provide a skip-to-main-content link in navigation-heavy layouts.
- Keep focus visible while tabbing in both directions, following validation
  links and returning from overlays. Reserve space for sticky controls or
  let them scroll away when they obscure the active task. Test with the
  on-screen keyboard open and the actual validation message visible.
- Match keyboard order to the visual reading order except for the shared
  phone footer in Section 8.11.2. Verify its safe dismissal first in keyboard
  traversal and its primary action first in the visual stack.
- Support keyboard operation, Escape dismissal, and focus return for overlays.
- Verify the computed accessible name contains the visible label. Use
  Playwright role and name queries to distinguish repeated actions and
  check localized icon-only controls under Section 4.7.
- Give meaningful images useful alt text and decorative images empty alt text.
- Never communicate state by color alone.
- Use appropriate live regions for errors, progress, and non-blocking
  notifications.
- Never disable browser zoom.
- Test text enlargement at 200% and with increased operating-system text size.
- Test WCAG reflow at a viewport equivalent to 320 CSS pixels, commonly 400%
  zoom from 1280 CSS pixels. Non-excepted content must retain information and
  functionality without two-dimensional page scrolling; document legitimate
  exceptions such as maps, diagrams, and complex data tables.
- Respect `prefers-reduced-motion`.
- Apply Section 8.3 target sizing. Keep at least 8 CSS pixels of separation
  on phones where accidental taps are likely.

### 8.14 Images and icons

- Use `NuxtImg`/`NuxtPicture` for managed images.
- Declare dimensions or aspect ratio to prevent layout shift.
- Use responsive `sizes` and modern formats.
- Eager-load only critical above-the-fold imagery.
- Lazy-load below-the-fold media.
- Use one locally installed Iconify collection when possible.
- Use the shadcn-vue configured icon family and the Section 4.8 label rules.
  Put the accessible name on the control. Show the tooltip on focus and
  hover. Hide the decorative glyph from screen readers and keep pressed,
  selected or expanded state separate from the name.
- Use SVG/vector icons, not emoji or raster icons, for structural controls.
- Use approved official brand assets and variants. Do not guess asset paths or
  recolor outside the brand owner's published guidance.

### 8.15 Motion decision ladder

1. Use the default shadcn-vue/Reka transition when it already expresses the
   interaction.
2. Use AutoAnimate for simple list insertion, removal, reorder, and layout
   changes.
3. Use GSAP for coordinated, interruptible, timeline, SVG, or scroll-driven
   motion that has clear product value.

Do not make AutoAnimate and GSAP own the same element or transition.

Motion rules:

- Motion explains cause, hierarchy, continuity, or feedback.
- Prefer 150–300ms for micro-interactions and keep complex UI transitions at or
  below roughly 400ms.
- Exits should usually be faster than entrances.
- Do not make an animation block unrelated input or become a prerequisite for
  understanding or completing a task. Temporarily suppressing a duplicate,
  conflicting action during a state transition is allowed.
- Prefer transforms and opacity/`autoAlpha`. Avoid width, height, top, left,
  margin, or padding when transforms can express the same result. When an
  intrinsic layout transition genuinely requires a measured dimension, keep
  the scope small and verify layout cost on low-end devices.
- Use `will-change` only on elements that actually animate.
- Test low-end mobile behavior and avoid hundreds of simultaneous tweens.
- Skip or simplify motion for reduced-motion users.

GSAP in Nuxt/Vue:

- Create animations after mount.
- Scope selectors with `gsap.context()` to a component root.
- Revert the context on unmount.
- Register common plugins once; lazy-load rare plugins.
- Use `gsap.matchMedia()` for responsive and reduced-motion conditions.
- Keep GSAP browser-only and out of SSR execution.
- Use one `gsap.timeline()` for a coordinated sequence instead of chained
  delays or unrelated tweens that compete for the same properties.
- For pointer/scroll values updated at high frequency, prefer a bounded
  `quickTo`/`quickSetter`-style owner and avoid creating a new tween for every
  event.
- Attach ScrollTrigger to the coordinated top-level animation rather than to
  competing child tweens. Choose scrub-driven or toggle-action behavior
  deliberately, and remove development markers before release.
- Refresh ScrollTrigger only after real layout changes and debounce where needed.

### 8.16 Web UI/UX release checklist

Every applicable stable `UI-*` rule from Section 13.7.1 is mandatory and
blocking. A project may split their evidence commands for speed, but it must
not downgrade them to optional advice or rely on a reviewer remembering the
checklist. `UI-STATE-001` owns the complete rendered-state contract below.
Apply this checklist to the affected screen/state set selected by
`VERIFY-SCOPE-001`. The Section 13.3 browser policy controls where each proof
runs; checklist rows do not multiply into every browser × viewport × locale.

#### Product and content

- [ ] The route exists in the screen registry and the shipped screen agrees with its approved Section 8.9 contract.
- [ ] The screen's actor, job, primary action, and states are documented.
- [ ] The screen uses the correct public/self-service/operational/
  administration/device surface and exposes no controls from another audience's
  workflow.
- [ ] The complete observable surface satisfies `UI-AUDIENCE-001`: records,
  fields, actions, options, facets, suggestions, counts, summaries, existence
  states, links, exports, and drill-downs come from the same server-authorized
  actor/scope projection; cross-boundary identities are redacted unless a
  separate permission explicitly allows them.
- [ ] An unfamiliar screen or form explains its purpose or next step briefly.
  Inspect empty, focused, populated, invalid and corrected fields. No fixture
  value appears as product copy, a prefilled answer or a missing-data fallback.
- [ ] No lorem ipsum, dummy metrics, explanation-heavy helper cards, internal wording, or third-person narration of the current user remains.
- [ ] Effective values are shown without redundant `default` language; policy
  rationale appears only when it is required for informed action or recovery.
- [ ] The action vocabulary is consistent through the workflow.
- [ ] Canonical actor, scope, entity, state, and action labels match the
  glossary and i18n registries across navigation, filters, badges,
  confirmations, notifications, activity/history, and exports; forbidden
  synonyms and raw/humanized technical keys are rejected by an executable
  localization/content check.

#### shadcn-vue and styling

- [ ] Existing shadcn-vue components and built-in variants were used first.
- [ ] Product templates use Tailwind only for layout and responsive composition.
- [ ] No page-level component recoloring, typography, shadow, radius, gradient, or manual dark-mode overrides were added.
- [ ] Approved project primary colors (green when no design is approved), semantic surfaces, light mode, dark mode, and system preference work.
- [ ] Compact density remains readable and touch-safe.

#### Layout

- [ ] Section 13.6.1 samples cover the web layout, including reflow under Section 8.13.
- [ ] Pages use the approved shared shell/navigation/scroll composition. The
  default administrative shell uses its top bar, shadcn-vue
  `Sidebar`/`SidebarTrigger`, and layout-owned main `ScrollArea` when selected.
- [ ] Every Nuxt layout is a thin slot adapter to a shared master-layout
  component; routed pages do not duplicate the shell or global overlay.
- [ ] `AppLoadingOverlay` is rendered exactly once outside the routed page slot
  and covers the application viewport without changing document height.
- [ ] For a bounded shell, the viewport-height root and intermediate flex/grid
  wrappers are correctly bounded; route content and long lists do not increase
  `body`/`#__nuxt` height.
- [ ] The approved layout/document scroll owner handles primary vertical
  scrolling; secondary owners are bounded, justified and documented. The
  default administrative shell uses one main `ScrollArea`.
- [ ] There is no horizontal page scroll.
- [ ] Tabs, filters, toggles, and chips use an intentional wrap, scroll, collapse, or alternate-control strategy.
- [ ] Check direct entry, Back and permission changes. Resize with a
  non-first tab selected. Verify keyboard activation of a slow panel and
  focus recovery after the active tab is removed.
- [ ] Resize the actual parent through layout transitions, including the narrowest shared use. Check for locally clipped actions even with no page overflow.
- [ ] Long forms/details are grouped; the page is not a wall.
- [ ] Desktop actions and fields are not unintentionally full width.
- [ ] Sticky/fixed regions do not cover content.
- [ ] Every table/list column, responsive transformation, filter/sort/page rule, row/action/selection behavior, and empty/loading/error state matches its documented contract.
- [ ] Test the count or empty message with no pagination for zero or one page.
  Verify previous-only and next-only navigation with numbered pages or cursors
  as applicable, bounded page size, phone layout and URL-safe restoration.
- [ ] Long categorized collections provide deliberate search, grouping/
  progressive disclosure, deterministic order, stable item anatomy, and
  back/forward restoration using uneven-content fixtures.
- [ ] Entity-scoped management is anchored in the entity detail context;
  catalogs, lists, shortcuts, and assignment-specific actions do not create
  competing mutation surfaces.

#### States and interaction

- [ ] Relevant loading, empty, error, success, denied, expired, conflict, and destructive states exist.
- [ ] Every user-initiated create, update, delete, state transition, archive,
  restore, and bulk mutation uses the shared default shadcn-vue `AlertDialog`
  before starting the request.
- [ ] Confirmation copy names the action, target, material effect, and bulk
  selection scope; buttons use `Cancel` and an explicit verb rather than
  generic “Are you sure?”, `Yes`, `OK`, or `Continue`.
- [ ] Invalid input does not open confirmation; cancel/dismiss sends no mutation
  request and restores focus. Confirm executes one command and hands off to the
  global loading overlay.
- [ ] Every form and overlay action row uses the shared Section 8.11.2 footer;
  content remains above the action-only footer, and no explanatory-text/action
  split layout remains.
- [ ] Every actionable notification, alert card, banner, inbox item, and pop-up
  uses the shared Section 8.11.3 composition: icon plus full readable content
  first, then a separate action-only region whenever the content exceeds one
  proven short line; long localized content and formatted metadata wrap without
  compression, material truncation, overlap, or overflow.
- [ ] Source, DOM, and keyboard order is safe/cancel first and primary/
  destructive commit last; page-local reverse/order utilities and duplicated
  responsive action markup are absent.
- [ ] Phone actions are full-width with the primary visually above secondary
  and Cancel actions, at least 44 by 44 CSS pixels and separated by at least 8
  CSS pixels. Tablet and desktop actions fit a natural-width row or stack in
  DOM order under Section 8.11.2.
- [ ] Foreground requests and heavy tasks acquire/release one opaque loading
  lease; the overlay is visible exactly while the derived count is greater than
  zero and remains for the central 500 ms final-release hold.
- [ ] Tests cover ten concurrent requests finishing out of order, chained
  requests, handled non-zero HTTP-200 results, unexpected errors, cancellation,
  timeout, retry/token refresh, duplicate release, stuck-operation warning,
  `noLoading`, and heavy non-network work without count leaks or underflow.
- [ ] Global blocking, local content loading, and background refresh are
  visibly and semantically distinct; every `noLoading` use is justified.
- [ ] Async actions show feedback and prevent duplicate submission.
- [ ] Exercise a row link, selection, icon-only action and command menu
  independently. Cancel a menu command and check focus returns to its trigger.
- [ ] Cancel confirmation for a standalone switch and verify the saved
  value is unchanged. Cancel form submission and verify the safe draft remains.
- [ ] Every visible action was exercised and produced its documented route,
  request, local state, feedback, or durable effect; no inert or dismissal-only
  action is labelled as successful work.
- [ ] Errors explain recovery. Focus reaches the first invalid field the
  person can correct.
- [ ] Every choice control satisfies `UI-CONTROL-001`: `Select` is used only
  for at most nine short, bounded, easily scanned choices; ten or more choices,
  remote catalogs, and name/code lookup use the searchable default shadcn-vue
  `Combobox` with documented loading, empty, disabled, clear, keyboard, and
  touch behavior.
- [ ] Dialogs, sheets, drawers, menus, and toasts use the correct component and focus behavior.
- [ ] Each overlay has documented open, initial-focus, Escape/outside-dismiss,
  pending, close, and focus-return behavior; closing cannot imply rollback or
  success that did not occur.
- [ ] Stale protected updates preserve the safe draft, disable repeat submission
  with the old revision, show the registered handled result, and require an
  explicit refresh/review/reapply path; the client never retries against a new
  revision automatically.
- [ ] Verify keyboard navigation from the bottom of a long list, including
  when the trigger disappears. Check visible focus after page navigation,
  input focus during live filtering, route reset and background updates.
- [ ] Back navigation preserves useful filter, input, pagination, and main
  `ScrollArea` position.
- [ ] Render through the shared Section 7.9 formatter (Luxon for new web
  projects) with the effective IANA zone and approved preset. A formatting
  failure shows a localized message without exposing raw values.
- [ ] Round-trip typed and picked dates with the browser and business
  timezones set differently. Verify range limits, Clear, Cancel and errors.
- [ ] Public SSR, successful authentication/MFA/session responses, hydration, host
  changes, and logout all resolve the expected presentation context without a
  flash, mismatch, or stale cross-scope value.
- [ ] One Zod-validated Pinia Setup Store owns the complete presentation
  context; no page ref, second `useState`, local-storage value, or client-sent
  field becomes another timezone/format authority.
- [ ] User-entered dates and times match the Section 10.1 local request
  contract without `T`, `Z`, offset, milliseconds, AM/PM or a client timezone.
- [ ] The client never converts local input to UTC. The protected server
  resolves the documented authoritative business scope/system timezone,
  rejects invalid or ambiguous local date-times, converts only a unique
  date-time instant to UTC, and never shifts date-only or time-only values.
- [ ] Cross-scope views, exports, prints, and notifications disclose the
  timezone when otherwise ambiguous; UTC sort/cursor order is unchanged by
  display formatting.
- [ ] Changing timezone or date/time format is a validated, confirmed,
  permission-checked, versioned mutation with an immediate preview and activity
  evidence.

#### Accessibility

- [ ] Keyboard operation and visible focus were manually tested.
- [ ] Heading order, labels, names, alt text, and live regions are correct.
- [ ] Contrast passes in light and dark mode.
- [ ] Color is not the only signal.
- [ ] Touch targets, zoom, large text, and reduced motion were tested.
- [ ] Automated accessibility tests have no unresolved critical/serious issues.

#### Evidence

- [ ] The screen contract's test/evidence matrix has no unexplained missing required scenario.
- [ ] Compare the approved reference and before/after states under Section 13.6.1, with both themes represented.
- [ ] At least one important interaction or failure state is captured.
- [ ] Evidence proves wheel, touch, keyboard, route reset, back/forward
  restoration, approved navigation adaptation, and pagination within the
  selected scroll contract.
- [ ] Screenshots are treated as samples; responsive behavior was also exercised continuously across supported widths.
- [ ] High-value flows prove saved state and downstream effect, not appearance only.
- [ ] All `Not tested` items name a reason and follow-up owner.
