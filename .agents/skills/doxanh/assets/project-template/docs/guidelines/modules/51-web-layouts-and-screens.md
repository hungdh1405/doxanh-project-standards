
### 8.7 Master layouts, master page, and application shell

This section and its responsive, scrolling, theme, zoom, keyboard, and touch
evidence are owned by `UI-RESP-001`.

The approved project design selects navigation, chrome and primary scroll
ownership. Reuse it without a new ADR. When those decisions are missing, use
the bounded administrative shell described below with a top bar, shadcn-vue
`Sidebar`/`SidebarTrigger` and main `ScrollArea`. Sections 8.7.1–8.7.3 describe
that default realization; an approved alternative keeps the same shared
ownership, responsive usability, focus and restoration obligations through its
documented components and scroll owner. It does not need unused sidebar or
`ScrollArea` scaffolding. Component/layout names below describe roles; preserve
an existing approved equivalent instead of renaming it to match an example.
For a web shell that uses sidebar navigation, however, the required component
family is the default shadcn-vue `Sidebar`; a hand-built lookalike is not an
equivalent. Preserve approved theme and scroll decisions. A different component
system needs the explicit scoped exception in Section 1; a shell without a
sidebar does not need one added merely to satisfy this rule.

Use these terms consistently:

- **Master layout** is a Nuxt layout that owns the viewport, global navigation,
  top bar, scroll regions, overlays, and stable shell slots.
- **Application master page** is the product name for the authenticated
  `default` master layout; it is not a second implementation or a copied page.
- **Page template** is the reusable content structure rendered through the
  master layout's content slot and approved primary scroll owner.
- **Screen contract** is one route/state-specific use of a master layout and
  page template.

Do not create parallel “master layout” and “master page” implementations that
can drift. Each Nuxt file under `app/layouts/` is a thin slot-forwarding adapter
to the appropriate shared `App*Layout.vue` component. The application master
page is the `default` adapter plus `AppMasterLayout.vue`, composed from small
Vue components using `<script setup lang="ts">`. Routed pages always enter
through that slot contract.

Define only the layout families the product needs:

- `default`: authenticated application master page; mandatory for an
  authenticated web product
- `public`: public or customer-facing shell
- `auth`: constrained sign-in, recovery, and verification shell
- `workboard`: dense operational shell that retains the application navigation
  contract unless an approved focused mode explicitly suppresses it

Every authenticated routed page uses its approved shared layout. When the
default administrative shell is selected, it has:

- a top bar outside the page-content scroll region
- a default shadcn-vue `Sidebar` as the primary menu
- a `SidebarTrigger` reachable from the top bar
- one bounded main shadcn-vue `ScrollArea`
- responsive phone, tablet, desktop, keyboard, touch, light, and dark behavior

Public, authentication and other approved layout families use their documented
navigation semantics. A fullscreen
editor, kiosk, map, or media surface may suppress normal chrome only through a
named layout/template decision that provides an obvious exit, preserves access
to required global actions, and documents phone, tablet, desktop, keyboard,
focus, and recovery behavior.

Each master layout defines stable slots:

- skip link
- top bar/global header
- primary navigation
- current scope/account switcher when relevant
- page-level alert area
- page title and actions
- main content
- optional secondary panel
- sticky action area
- toast region
- dialog/sheet region
- global blocking-loading overlay, owned by the layout rather than supplied by
  a page
- optional footer

The outer shell and inner content width are separate decisions. A wide shell
does not justify an unstructured page.

#### 8.7.1 Default application master page

When using the default administrative shell, use this shadcn-vue composition:

```text
SidebarProvider — viewport-height, overflow-bounded application root
├── AppSidebar
│   ├── SidebarHeader — product and current scope when applicable
│   ├── SidebarContent — independently scrollable navigation groups
│   └── SidebarFooter — account and infrequent global actions
└── SidebarInset — min-height zero, overflow-bounded workspace
    ├── AppTopBar — SidebarTrigger, breadcrumb/title context, global actions
    └── main — min-height zero, overflow hidden, primary landmark
        └── ScrollArea — the only primary vertical page-content scroller
            └── selected page template
AppLoadingOverlay — root/global overlay outside the routed page slot
```

The shell may use Tailwind layout utilities such as `h-dvh`, `min-h-0`,
`flex`, `grid`, `shrink-0`, `overflow-hidden`, spacing, and responsive
visibility. It must not use those classes to restyle shadcn-vue components.
Every flex/grid ancestor between the viewport-height root and `ScrollArea`
must permit shrinking; missing `min-h-0` or an unbounded intermediate wrapper
must not cause `body` or `#__nuxt` to grow with route data.

Component ownership is:

| Shell responsibility | Default component/composition | Contract |
| --- | --- | --- |
| Sidebar state/root | `SidebarProvider` | Own collapse/off-canvas state once at layout level; do not create one provider per page. |
| Primary navigation | `Sidebar`, `SidebarHeader`, `SidebarContent`, `SidebarGroup`, `SidebarMenu`, `SidebarFooter` | Use route links, permission-filtered groups, active state, accessible labels, and the component's supported responsive behavior. |
| Navigation trigger | `SidebarTrigger` | Keep it in the top bar, keyboard reachable, labelled, and visible whenever the sidebar is not persistently available. |
| Top-bar controls | Semantic `header` composed with shadcn-vue `Breadcrumb`, `Button`, `DropdownMenu`, `Avatar`, `Separator`, or other default components as required | Show only real global/scope actions. Do not turn the top bar into a second page-action toolbar. |
| Main page scroll | `ScrollArea` | Own all ordinary route-content vertical scrolling inside the bounded workspace. |
| Result navigation | `Pagination` composition | Render for every page result list and follow Section 8.8.2. |
| Blocking activity | `AppLoadingOverlay` with the default `Spinner`, or `Progress` for known completion | Render once outside the routed page slot; watch the Pinia lease registry from Section 7.10 and cover the application viewport while its count is greater than zero. |
| Overlays/feedback | Default `Dialog`, `AlertDialog`, `Sheet`, `Drawer`, `Popover`, `Tooltip`, `Sonner`, and related components | Remain outside the page slot when global; use the component's focus and stacking behavior. |

##### Sidebar composition and grouping

`UI-VISUAL-001` and `UI-RESP-001` require the
[official Sidebar composition](https://shadcn-vue.com/docs/components/sidebar):
one `SidebarProvider`, `Sidebar`, `SidebarContent`, and the appropriate header,
footer, groups, menu items, and trigger. Reuse existing generated components;
do not replace them or copy demo branding when changing navigation structure.

- Group destinations by the person's task and stable entity context, not source
  folders or database tables. Keep genuinely independent destinations direct.
- For a parent with related child destinations, use `SidebarMenuSub` and its
  item/button primitives. Use the default `Collapsible` when expansion is
  helpful. Avoid several nested levels or one-child groups without a task reason.
- Expansion is a button action; navigation is a route link. If a parent has
  both a landing page and children, make these two actions unambiguous with
  separate controls. Do not make one click both navigate and toggle.
- Derive the active child from the real route and automatically reveal its
  parent on direct entry and back/forward navigation. A person may then close
  the group deliberately. Do not erase query filters or the selected workspace.
- Filter children by the authorized navigation contract and remove empty
  groups. Grouping must not create or broaden permissions; server authorization
  remains mandatory for every destination.
- In collapsed-icon and phone modes, every authorized child stays reachable
  by keyboard and touch, not hover alone. Use the component's supported
  expansion/menu behavior. Close the phone sidebar after choosing a destination,
  not merely after expanding a group.

Generated navigation contracts record group/child IDs, localized labels,
destinations, visibility rules, active-match rules, expansion behavior, and
collapsed/phone access. Verify a direct child URL, parent expansion, sibling
navigation, back/forward, empty/permission-filtered groups, and responsive
keyboard/touch behavior for the affected navigation; do not rerun unrelated
business mutations because the shell changed.

#### 8.7.2 Responsive shell behavior

All pages must reflow continuously; named evidence widths are samples, not the
only supported widths.

| Mode | Top bar | Sidebar/navigation | Main content |
| --- | --- | --- | --- |
| Phone | Always visible outside the main `ScrollArea`; concise context and reachable global actions | Use the default responsive/off-canvas `Sidebar` behavior opened by `SidebarTrigger`; close it after route selection and restore focus appropriately | One primary `ScrollArea`; phone-first reading order, no page-level horizontal scroll, no content hidden merely to fit |
| Tablet | Always visible; actions may condense into the correct default menu component | Deliberately choose off-canvas, collapsible icon, or persistent mode based on available width and task density | Adapt grouping and density; do not stretch the phone stack |
| Desktop | Always visible; keep global and page actions distinct | Persistent or collapsible default `Sidebar`; its open state may be persisted per user/device | Use the selected content-width strategy while keeping the main `ScrollArea` as scroll owner |
| Zoom/large text | Reflows without clipped top-bar actions | Trigger and menu remain reachable without hover | At 200% and 400% zoom, content and controls remain operable without two-dimensional page scrolling |

Use CSS for responsive layout. Let the viewport drive the shell and the
available parent space drive reusable content. Check the same component in
its actual page, split view, drawer or dialog with navigation open and closed
where applicable. Prefer intrinsic grid, flex and wrapping. Use a container
query when the arrangement must change independently of window width.
Avoid device detection and duplicated mobile/desktop implementations.

Choose the transition where the longest supported labels, values, errors
and actions still fit. If an action would be clipped, regroup the row or
stack its content before that point. Preserve semantic order and the shared
footer contract in Section 8.11.2. Never hide a required action or shrink
its hit area to keep a row. Verify both sides of the transition.

#### 8.7.3 Scroll ownership and navigation behavior

For this bounded-shell realization, the master layout creates the primary
`ScrollArea`. Pages
provide content to its slot and must not add another full-height vertical
scroller. The browser document must not become longer as application result
data grows.

Use these rules:

- Keep the top bar and application sidebar outside the main page
  `ScrollArea`. `SidebarContent`, overlays, code viewers, and explicitly bounded
  secondary panels may own independent scrolling when their component contract
  requires it.
- Maintain one primary vertical scroll owner per page. Avoid nested vertical
  `ScrollArea` components because wheel, touch, keyboard, focus, and restoration
  become ambiguous.
- A table may use a deliberately bounded horizontal scroller when its approved
  phone alternative cannot preserve the task. Horizontal scrolling must never
  become document-level scrolling.
- A forward route change resets the main `ScrollArea` to the top after the new
  screen is ready and moves focus to the new main heading or primary landmark.
  Browser back/forward restores the saved position keyed by full route and
  query when that helps the workflow.
- A pagination, filter, search, sort, or page-size change scrolls the result
  region to its beginning after the result is applied. A background refresh,
  realtime patch, or non-structural row update preserves the user's position.
- For in-screen query changes, keep focus on the initiating control unless the
  documented workflow requires a focus move. Announce loading, result count,
  page changes, and failures through the appropriate accessible status region.
- Respect reduced motion for programmatic scrolling. Do not force smooth
  scrolling when reduced motion is requested.
- Expose a typed layout composable/action for reset and restoration behavior;
  feature pages must not query private `ScrollArea` DOM structure or scroll the
  browser window directly.

Every generated `docs/ui-system.md` must include a scroll-ownership table:

| Layout/template | Primary scroll owner | Allowed secondary scroll owners | Route reset | Query/data-change reset | Back/forward restoration | Focus/announcement behavior | Exception/ADR |
| --- | --- | --- | --- | --- | --- | --- | --- |

Record the approved primary scroll owner for each layout in `ui-system.md`.
Native document scrolling or another approved shell is a normal design decision
with explicit route reset, restoration and accessibility behavior. When no
decision exists, default application pages to the bounded main `ScrollArea`.
Later screen/template references to `ScrollArea` describe that realization;
use the approved owner's equivalent behavior for another selected shell.

### 8.8 Page templates

Use a small reusable template set.

| Template | Phone | Tablet | Desktop |
| --- | --- | --- | --- |
| List/index | Essential filters, cards or compact rows, reachable primary action | Filter region plus list/table | Structured filter bar, table, pagination, bulk actions |
| Detail | Summary first, grouped sections, sticky primary action if needed | Summary plus grouped content | Summary/detail split or primary content plus secondary panel |
| Create/edit | One clear section at a time; sticky or footer actions | Grouped form sections | Constrained form or structured editor with section navigation |
| Dashboard | Highest-priority task and few key summaries | Two-zone grid | Intentional modules, wider data views, no decorative card wall |
| Settings | Grouped categories and clear save scope | Category navigation plus form | Sidebar/local navigation plus constrained content |
| Workboard | Priority queue with minimal secondary context | Multiple useful zones | Dense multi-zone operational view |
| Report | Summary and simplified chart/table | Expanded comparisons | Full data table/chart with accessible detail alternative |
| Wizard | Progress, back, save/recovery | Same workflow with wider grouping | Constrained step content; do not stretch controls |
| State screen | Message, one action, one short recovery line | Constrained | Constrained; never fill space with explanation cards |

Rules:

- Render every page template through its selected master layout and primary
  scroll contract; do not introduce a competing scroller or accidentally
  unbound a shell that the approved design keeps bounded.
- Budget the first phone viewport for the current person's primary task. After
  required shell and scope context, put the control, queue, content, or value
  needed to begin that task before repeated normal-state labels, secondary
  navigation, explanatory copy, or low-priority summaries. A material warning
  or recovery action may precede the task only when it changes whether or how
  the person can safely continue.
- Choose a content-width strategy: narrow, medium, wide structured, split detail,
  or workboard.
- Make the next step clear. Emphasize the primary action once where one
  exists. A read-only state can lead with its result. Preserve required
  context and consequences before the decision.
- Separate summary, editing, history, notes, operations, and destructive actions
  when their purpose or risk differs.
- Group by the decisions people make together. Use alignment and spacing
  before adding a panel. Remove repeated headings, labels and card borders
  that add no meaning. Keep space that separates tasks or improves reading.
- Tabs switch peer sections; accordions reveal optional detail; cards group
  content; split layouts pair primary work with secondary context.
- Tab, filter, toggle, and chip rows must not clip, hide actions, or create
  accidental page-level horizontal scrolling. Choose deliberate wrapping,
  component-level scrolling, Select, or a visible More menu according to the
  interaction semantics.
- Tables need a defined phone alternative or a deliberately controlled data
  scroller.
- Every page result list is paginated with the default shadcn-vue `Pagination`;
  pagination, sorting, filtering, active-filter summary, reset, empty, loading,
  error, and bulk-action behavior must be explicit.

#### 8.8.1 Copyable page-template checklists

`UI-DENSITY-001` and `UI-RESP-001` require each screen to identify its actor,
primary task, reading hierarchy, content-width strategy, and the purpose of
each supporting region. Let content determine panel height unless an approved
comparison, workboard, or scroll contract requires alignment. Equal-height
grid tracks, viewport-filling cards, or large empty regions need a task-based
reason; visual symmetry is not one. Remove decorative card fragmentation,
duplicate summaries, and empty supporting panels. Use the approved shared
typography/density, and make key values and material consequences identifiable
without enlarging every element. These decisions receive explicit visual
review under Section 13.6.1, not a class-name check masquerading as UX proof.

Use these checklists in `docs/ui-system.md` and important mock screens.

List/index:

- [ ] Route, actor, scope, and requirement IDs are named.
- [ ] Title, result count, and one primary action are defined by state.
- [ ] Search, filters, allowed filter values, active-filter summary, and reset
  behavior are defined.
- [ ] Sort fields, default order, pagination or cursor behavior, and URL-state
  behavior are defined.
- [ ] The default shadcn-vue `Pagination` remains present for zero, one, and
  multiple result pages with correct disabled/current state and result summary.
- [ ] Row/card identity, status, secondary data, row actions, and bulk actions
  are defined.
- [ ] Desktop table and phone alternative or controlled scroller are defined.
- [ ] Loading, empty-unfiltered, empty-filtered, error, permission, and stale
  states are defined.

Data table/list:

- [ ] The document states why the content is truly tabular and selects one
  deliberate pattern: semantic table, mobile list/card transformation,
  controlled horizontal scroller, or specialized data grid.
- [ ] Web uses the default shadcn-vue `Table` structure for normal tabular data.
  A data-grid abstraction is added only for required interaction complexity;
  a collection of generic `div` elements does not imitate a semantic table.
- [ ] Every displayed or available column has this contract:

| Column ID | Exact header | User meaning/source field | Format and timezone/locale | Alignment/width/overflow/null | Sort | Filter/search | Permission/privacy | Phone | Tablet | Desktop | Interaction/a11y | Notes |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |

- [ ] The primary row identity and stable row key are named; grouping,
  hierarchy, expansion, totals, and comparison baselines are explicit when used.
- [ ] Default sort and deterministic tie-breaker, server/client ownership,
  supported sort/filter/search fields, option sources, apply/reset behavior,
  URL persistence, result count, page/cursor size, and maximum safe result
  behavior are defined.
- [ ] Row click, explicit details link, inline actions, overflow menu,
  selection, select-all scope, bulk action, disabled action, and mandatory
  create/update/delete confirmation behavior cannot conflict.
- [ ] Hidden columns do not carry unauthorized data to the client. Field-level
  permission and export visibility match API filtering and the permissions
  matrix.
- [ ] Phone behavior identifies which information remains visible, moves into a
  secondary line/details sheet, or requires controlled scrolling. Critical
  identity, state, and primary action must not disappear merely to make the
  table fit.
- [ ] The accessible name/caption, semantic header/body/row/cell structure,
  header scope, announced sort state, keyboard order, selection label, focus
  restoration, and screen-reader meaning do not depend on color, hover, or
  tooltip-only descriptions.
- [ ] Loading skeleton, empty-unfiltered, empty-filtered/search, partial data,
  permission, offline, stale/reconnecting, unexpected failure, and pagination
  failure preserve the table/list region and provide the correct recovery.
- [ ] Sticky headers/columns, resizing, virtualization, infinite scrolling, live
  row updates, animation, and row reordering are used only when required and
  specify focus, scroll, reduced-motion, stale-update, and performance behavior.
  Infinite scrolling and “Load more” do not replace result pagination.
- [ ] Representative fixtures cover zero, one, one full page, multiple pages,
  maximum safe page, long translated text, nulls, extreme numbers/dates,
  duplicate-looking identities, restricted fields, and concurrent updates.

Detail:

- [ ] Entry/back behavior, identity, state, and primary action are defined.
- [ ] Summary, main content, secondary context, history, and audit placement are
  defined.
- [ ] Edit, destructive, conflict, expired, and permission-gated actions are
  defined.
- [ ] Phone action reachability, tablet grouping, and desktop split behavior are
  defined.
- [ ] Loading, not found, wrong scope, stale revision, and dependency failure
  states are defined.

Create/edit:

- [ ] Create versus edit copy and submit behavior are explicit.
- [ ] Field groups, labels, descriptions, types, allowed values, defaults, and
  server validation are defined.
- [ ] Required, optional, disabled, read-only, and permission-gated fields are
  distinguishable.
- [ ] Inline errors, error summary, first-invalid focus, attempted-value
  preservation, and server-error mapping are defined.
- [ ] Submit progress, double-submit protection, success destination, unsaved
  changes, conflict, and retry behavior are defined.
- [ ] Phone section flow and action reachability remain usable without turning
  the form into an explanation-heavy wizard.
- [ ] A long single-task form may remain one continuous form when every field
  belongs to the same decision and tabs, accordions, or a multi-step flow would
  hide context or add navigation work. First remove redundant copy and spacing,
  group related fields, and give the body one bounded scroll owner. Do not split
  a form solely to make it look shorter; record why continuity or progressive
  disclosure best serves the actor's task.
- [ ] The shared action footer remains reachable without covering fields or
  errors. A footer at the end is valid when the actor should review the form
  before committing; make it sticky only when repeated access materially helps
  and the keyboard, zoom, and small-viewport states prove no content is hidden.

Dashboard/workboard/report:

- [ ] The highest-priority task or operational state appears first.
- [ ] Every card, metric, chart, or queue answers a named user question.
- [ ] Data timestamp, scope, filters, refresh behavior, and stale state are
  visible where needed.
- [ ] Charts have accessible table or textual alternatives.
- [ ] Empty canvas space is not filled with decorative summaries or help cards.
- [ ] Tablet and desktop use intentional zones; they are not stretched phone
  stacks.

#### 8.8.2 Mandatory result-list pagination

Every route-level collection that can grow uses pagination. This includes
tables, card lists, search results, activity/history, queues, reports, and
administration indexes. A small fixed navigation menu, static choice group, or
bounded set embedded in a detail screen is not a result list.

Use the default shadcn-vue `Pagination` composition. Do not build pagination
from custom buttons or make infinite scrolling, “Load more”, virtualization,
or client slicing the default navigation model.

The contract is:

- The API owns filtering, deterministic sorting, and pagination for any
  server-backed or growing collection. Do not paginate only the subset already
  fetched by the client.
- Keep page/cursor, page size, search, filters, and sort in the route query so a
  refresh, link, and back/forward navigation reproduce the result view.
- Reset to the first page when search, filter, sort, scope, or page size changes
  unless a documented cursor contract proves a different safe behavior.
- Define allowed page sizes and a server-enforced maximum. Never offer “All”
  for an unbounded collection.
- Render result count and current position. Keep the pagination region present
  for zero or one page using correct empty/current/disabled states so the layout
  does not jump and the contract remains predictable.
- Phone uses the compact supported composition with clearly labelled previous,
  current-position, and next controls. It must not overflow horizontally or
  require tiny touch targets.
- Disable unavailable previous/next controls, expose the current page
  semantically, provide accessible names, and announce page/result changes.
- A page change retains the shell and page template, shows loading within the
  result region, prevents stale responses from replacing newer ones, and then
  scrolls the result region to its beginning according to Section 8.7.3.
- Empty, filtered-empty, out-of-range, permission-changed, stale, offline,
  handled non-zero, unexpected failure, and pagination-request failure states
  keep the result and pagination regions structurally stable and provide the
  documented recovery.
- Selection and bulk actions must define whether selection covers the current
  page or all matching results. Never imply all-results selection when only the
  visible page is selected.
- The API envelope keeps pagination metadata inside `data` according to the
  canonical API contract; the UI must not infer totals or next-page
  availability from rendered row count.

### 8.8.3 Audience separation and management information architecture

This section is the canonical contract for `UI-AUDIENCE-001`.

Every routed surface has one primary audience and one primary job. Reusing a
domain use case does not justify reusing the same page composition for people
with different goals or permissions.

- Separate public/self-service, operational, administrative, and device/display
  surfaces through the approved route and layout contracts when their tasks
  differ. Do not expose setup, onboarding, assignment, internal diagnostics, or
  staff-only controls on a public task surface.
- Show only the context the current person needs. Do not narrate their role back
  to them or explain internal security requirements as welcome-page content.
- Use the entity detail page as the canonical hub for management scoped to one
  entity: summary, status, owners/memberships, current and scheduled access,
  settings, history, and allowed actions. A list/index supports discovery,
  filtering, bulk actions, and entry to detail; it is not a disconnected second
  management system.
- Keep reusable definitions in their catalog surface and assignee-specific
  values in the assignee detail surface. For example, a reusable offering and
  one subject's effective access period are different records and actions.
- Give one logical mutation one canonical contract and server use case. A
  contextual shortcut may open that same action; it must not implement a
  competing dialog, result code, or persistence path.
- Default lifecycle lists to the state that supports the primary task, commonly
  active/current records, and provide an explicit visible filter for scheduled,
  inactive, expired, revoked, archived, or all states when authorized. Never
  make hidden historical state impossible to find.
- Use precise product nouns and verbs. Avoid vague labels such as `Access`,
  `Manage`, `Stop`, or `End` when the action actually suspends an account,
  expires an assignment, disables a resource, or revokes a credential.
- When one actor can change scope, keep the current scope visible and make
  switching deliberate. A route, store, or stale cached selection must not
  silently carry data or mutations into another scope.
- Inside an entity-scoped workspace, keep an obvious route to the entity hub,
  authorized sibling tasks, and an explicit exit to the parent collection.
  Preserve that navigation context across child routes and responsive modes;
  do not make a person return to a generic dashboard after each task or guess
  the first accessible entity when no scope was selected.

Shared presentation components must remain permission-neutral. Reusing a list,
filter, dashboard, activity viewer, selector, or detail composition never
authorizes one audience to receive another audience's data or metadata. The
server must project the response from the authenticated actor, authoritative
scope, capabilities, relationships, and record state before the component
renders it. Client-side hiding, filtering, or relabelling is not an
authorization boundary.

Apply that projection to the complete observable surface, including:

- records and fields
- actions, destinations, and enabled/disabled states
- filter options, facets, suggestions, autocomplete values, and saved views
- counts, totals, status summaries, badges, chart series, and empty/existence
  messages
- detail links, exports, downloads, print payloads, and notification targets

Filter, facet, and suggestion catalogs must come from the same authorized scope
as the result query and must be intersected with a registered safe vocabulary.
Never send a global enum, identity directory, distinct-value query, or count and
then rely on a shared component to remove inaccessible values. A value with no
visible row can still disclose another scope's existence, actor class, state,
or activity.

Cross-boundary accountability may expose a bounded actor category only when the
recorded action affected a resource the current actor may inspect. Unless a
separate permission explicitly allows more, redact the external actor's ID,
name, memberships, roles, contact details, session/correlation data,
impersonation context, and unrelated activity. The project book must define the
exact safe category label, redacted fields, and detail/export behavior; it must
not infer them from a reusable component.

Permission changes and scope switches must invalidate or refetch the complete
projection. Tests must exercise the same shared component with different
actors and scopes, direct requests that substitute filters or identifiers, and
record, option, count, export, and drill-down no-leak assertions.

Every important screen contract must show where its primary and secondary
actions live and why. A control is prohibited when its handler, permission,
result feedback, and test are undefined.

### 8.8.4 Long collections, categorized discovery, and stable item anatomy

This section is the canonical contract for `UI-COLLECTION-001`.

Pagination prevents unbounded data transfer but does not by itself make a long
collection easy to use.

- Define the collection's discovery model: search, category/group navigation,
  filters, deterministic sort, active-filter summary, reset, pagination, and
  empty/error recovery.
- For a long categorized collection, use default `Accordion`/`Collapsible`,
  category navigation, or another approved progressive-disclosure pattern so a
  person is not forced through one uninterrupted list. Preserve search results
  across categories and make collapsed result matches discoverable.
- Do not hide a small, immediately scannable collection behind unnecessary
  accordions. Progressive disclosure follows real hierarchy and volume, not a
  desire to make the first screenshot shorter.
- Keep search/filter controls reachable while browsing when the workflow needs
  repeated refinement. Sticky behavior must remain inside the documented scroll
  owner and must not cover content or the keyboard on mobile.
- Use a stable item/card anatomy for repeated content: identity, status,
  essential metadata, variable description/detail, value/summary, and actions
  occupy consistent semantic regions. Variable text must wrap, clamp with an
  accessible reveal, or reflow without moving an action into an ambiguous
  column.
- Treat the ordinary/default state as implicit when the surrounding content
  and enabled action already make it unambiguous. Do not repeat the same
  normal-state badge or label on every item in a homogeneous actionable
  collection. Show exceptions that change meaning or action, such as
  unavailable, blocked, delayed, failed, or restricted. Show a normal state
  explicitly only when the person must compare mixed states, audit that state,
  or omission would be ambiguous; record that reason in the screen contract.
  Exception meaning must remain textual and must not rely on color alone.
- Align repeated actions and numeric values deliberately, but do not force
  equal heights by clipping required meaning. Test missing images, long titles,
  long translations, null metadata, extreme values, and different action sets.
- Sort server-backed results with a documented stable tie-breaker. Do not rely
  on database insertion order or incidental client object order.
- Preserve the current query/category/filter/page in the URL where revisit,
  refresh, and sharing are useful. A detail-back transition restores the
  collection state and main `ScrollArea` position.
- Keep primary task state, such as a selection or pending draft, visible and
  reachable without creating a second page-level scroller.

Playwright evidence for an important collection must use deliberately uneven
content and enough records to prove search, grouping, pagination, back/forward,
responsive reflow, keyboard/touch use, and stable action placement. A tidy
three-row seed is insufficient evidence.

#### 8.8.5 Secondary information without extra task surfaces

`UI-RESP-001` and `UI-DENSITY-001` require supporting information to earn its
space. This applies to list, detail, settings, workboard, and other page
templates, not only dashboards. A separate component or API response does not
justify a separate visual card.

For counts, timestamps, versions, scope facts, and other secondary metadata,
choose the least intrusive presentation that supports the named task:

1. Omit duplicated facts and internal values with no useful user decision.
2. Integrate frequently useful facts into the existing heading, toolbar, or
   record summary as a concise secondary line. Keep action-only footers free
   of metadata under Section 8.11.2.
3. Put occasional reference facts behind a clearly named information control
   or disclosure. For web, use the approved `Popover` for short contextual
   details; use a sheet/dialog only when content length or interaction needs it.
4. Use a separate panel only for a distinct task, consequential state, or
   meaningful comparison. Record why integration or disclosure is inadequate.
   Reports, dashboards, and audit views may legitimately need multiple panels.

Do not impose a universal card limit or collapse unrelated tasks into one
giant card. Do not add nested cards, repeated headings, duplicate counts, or
equal-height empty regions merely to decorate secondary facts. Choose one
canonical location for each fact in a given state; responsive relocation must
not leave duplicate copies exposed to assistive technology.

An information control must work by click, touch, and keyboard, have an
accessible name describing its content, and support the focus/dismissal
contract in Section 8.11. Hover-only tooltips are not access to reference
information. Disclosed content still requires authorized scope, readable
wrapping, supported themes, and honest loading, unavailable, and stale states.

Keep required decisions, unsaved/unpublished work, blockers, consequential
warnings, and their relevant actions discoverable in the normal task flow.
Do not hide them inside an information popup to make the screen look quieter.
An already-current status with no next action need not occupy its own region.

Metadata labels must reflect their source. Distinguish total, active, filtered,
and current-page counts. Name what changed for an update timestamp; a fetch,
publication, or unrelated parent edit is not automatically the last content
update. Do not invent a timestamp when the API does not provide that fact.
Apply `TIME-PRESENTATION-001` through the existing date/time owner, not another
formatter. Expose version numbers only when they support an actual reference,
comparison, history, or recovery task. Stored snapshots alone do not imply
that a user can browse or restore them.

Example: replace separate identity, totals, and version cards above a catalog
with one compact task header, its Add action, and an information control for
counts and the correctly named update time. If changes await publication,
retain a visible pending state and Publish action. A report whose primary job
is comparing totals keeps its useful comparison panels.

### 8.9 Screen definition template

Use this contract structure for every important web screen. Remove an optional
section only when the approved template permits it; otherwise write
`N/A — <reason>`.

For a native screen, retain the metadata and meaningful content, action, data,
state, permission, accessibility and evidence sections, and use Section 9's
native realization: typed native routes/deep links, widget/scroll/navigation
owners, logical-pixel constraints, native validators and Flutter/device test
evidence. Replace the web-only `Sidebar`, `ScrollArea`, shadcn-vue `Pagination`,
CSS zoom and Zod client-field rows with their applicable native contracts; do
not copy those web implementation names into a Flutter project. An API-only
project with no owned UI does not generate screen contracts.

````md
# `<SCR-ID>` `<Screen name>`

> Chapter: 23.xx\
> Lifecycle: Draft | In review | Approved | Superseded | Deprecated\
> Implementation: Proposed | Not started | In progress | Implemented | Verified | N/A\
> Owner: `<role/person>`\
> Reviewers: `<roles/people>`\
> Last reviewed: YYYY-MM-DD\
> Canonical for: `<screen composition and behavior>`\
> Depends on: `<product/UI/API/data/permission links>`\
> Produces: `<source/test/evidence consumers>`\
> Evidence: `<links or Not tested — reason, owner, target>`

[Previous](../...) · [Book](../../README.md) · [Next](../...) · [Mock UI](../README.md)

## 1. Contract summary

| Field | Contract |
| --- | --- |
| Screen ID | `<SCR-ID>` |
| Route/deep link | Exact route pattern |
| Primary audience/surface | Exact project actor plus public/self-service/operational/administration/device surface |
| Actors and tenant/scope | Named actors and authoritative scope source |
| Owning module | Stable module ID/name |
| Requirement/workflow IDs | Links |
| Purpose | One task/outcome statement |
| Non-goals | Behavior intentionally not on this screen |
| Entry points/preconditions | Routes, states, permissions |
| Success/exit destinations | Exact screen IDs/routes |
| Upstream state | State required before entry |
| Downstream effect | Durable or navigation effect |
| Master layout/page template | Named shared layout/template |
| Shared patterns | Stable IDs/links |
| Sidebar hierarchy, when present | Group/child IDs, links, visibility, active/expanded state, collapsed and phone access; Section 8.7.1 |
| Design reference | Approved master and comparable screen or pattern, plus intentional differences |
| Content-width strategy | Narrow/medium/wide/split/workboard, smallest parent and what must reflow there |
| Reading hierarchy | First task or result, key values/consequences, secondary information |
| Supporting regions | Purpose and content-height/alignment decision for each region |
| Secondary information | Section 8.8.5 placement decision: omit, integrate, disclose, or separate with task justification |
| First phone viewport | Required scope context, primary task content/action, and any material warning allowed to precede it |
| Primary scroll owner | Approved layout/document scroll owner; default administrative shell uses `ScrollArea` |
| Scroll reset/restoration | Route, query/data change, background update, and back/forward behavior |
| Primary action by state | Named action or none with reason |
| Canonical action ownership | Entity detail, list/bulk, catalog, settings, or another named owner; shortcuts link to the same contract |

## 2. Composition

### 2.1 Phone-first wireframe

```text
Show the approved shell, responsive navigation state, primary scroll boundary,
heading, content order, real copy, actions, pagination,
feedback region, and sticky/footer behavior.
```

### 2.2 Tablet adaptation

Add a wireframe when structure changes; otherwise state the exact adaptation.

### 2.3 Desktop adaptation

Add a wireframe when structure changes; otherwise state the exact adaptation.
Include wide desktop; explain the content maximum and unused outer space
without stretching short controls or empty panels.

## 3. Content and controls

| Item ID | Exact label/copy | Type/default component | Purpose and source/schema | Values/default/format | Visibility/permission | States/validation | Interaction/destination | Feedback/recovery | Keyboard/touch/a11y | Notes |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |

Every rendered action must name a real handler/use case or exact navigation
destination. A button that merely closes an overlay is labelled as dismissal;
an action label must not close with no action, request, or visible state change.

### 3.1 Secondary information decisions

For each count, timestamp, version, or other supporting fact, record:

- User question and source: include count scope or the exact timestamp event.
- Placement: omitted, integrated, disclosed, or separate; justify a separate panel.
- Visibility by state: name warnings and required actions that remain visible.
- Disclosure, if used: trigger name, keyboard/touch access, dismissal, focus,
  loading/stale behavior, and responsive placement.

Reference existing content/control IDs instead of duplicating their contracts.
Write `N/A — no secondary metadata` when none exists.

## 4. Data dependencies

| Dependency | API/query/event ID | Trigger/parameters | Auth/scope | Loading mode/owner | Empty/not-found | Handled non-zero | Unexpected/offline | Stale/realtime/cache | Consumer |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |

Use `global blocking`, `local content`, `background/noLoading`, or `none`;
identify the owner and justify every `background/noLoading` choice.

## 5. Table/list contract

Write `N/A — not a table/list screen` or complete all applicable rows.

### 5.1 Pattern and behavior

- Pattern: semantic table | mobile list/card | controlled scroller | data grid
- Row identity/key:
- Default-state and exception-state presentation, including any reason an
  ordinary state remains explicit:
- Default sort and deterministic tie-breaker:
- Search/filter ownership and URL state:
- Pagination/cursor/page-size/count behavior:
- shadcn-vue `Pagination` zero/one/multiple-page behavior:
- Approved primary scroll owner's result-reset and back/forward restoration behavior:
- Row/open/action/selection/bulk-action behavior:
- Loading/empty/error/stale/live-update behavior:
- Performance/virtualization threshold:

### 5.2 Columns

| Column ID | Exact header | User meaning/source field | Format/timezone/locale | Alignment/width/overflow/null | Sort | Filter/search | Permission/privacy | Phone | Tablet | Desktop | Interaction/a11y | Notes |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |

## 6. Form contract

Write `N/A — not a form screen` or complete all applicable rows.

| Field ID | Label | Control | Initial value | Rules | Validation | Access | Errors | Interaction | Notes |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |

Start with the visible label. Leave the control empty unless a real value
or approved default exists. Omit optional help. Document any essential
constraint and the ambiguity a format example resolves under Section 4.7.
Use `format_examples: []` in the screen evidence contract when none are needed.

For each field, record the component, input mode and initial value source.
Specify required status, allowed values, normalization, client and Zod/server
validation, edit or read-only permissions, and result-to-error mapping.
Include autofill, focus, keyboard and accessibility behavior.

Define submit progress, duplicate prevention, idempotency, attempted-value
preservation, first-invalid focus, error summary, unsaved changes,
stale/conflict behavior, success copy, destination, and the exact Section 6.7
confirmation title, description, target/scope, cancel action, and confirm label.
Reference the shared Section 8.11.2 action-footer pattern and document only an
approved exception; do not redefine action order or responsive placement per
screen.

### Field sizing decisions

For every field, record meaning, value kind, permitted length/range, units,
format, width strategy and complete-value inspection behavior. Link the
per-case width budgets in the Section 13.6.1 composition contract. Keep these
explanations in short per-field subsections when they would overload the form
table. Section 8.3.1 owns the sizing rules.

## 7. State variants

| State ID | Trigger | Display | Actions | Availability | Feedback | Preservation | Access | Evidence |
| --- | --- | --- | --- | --- | --- | --- | --- | --- |

For each trigger or data condition, show the visible composition and exact
copy, primary and secondary actions, and disabled or hidden controls. Include
recovery, URL and pending-state preservation, permissions and activity effects.

Cover applicable loading, empty-unfiltered, empty-filtered, not-found,
validation, handled non-zero, unexpected, permission, expired/session-revoked,
offline/reconnecting, stale/conflict, success, create/update/delete
confirmation, destructive-confirmation, and partial-data states.

## 8. Responsive, navigation, and scroll adaptation

Record the reading order, what moves or condenses, what stays visible and
how people reach any hidden information. Include top bar, sidebar, navigation
and actions, scroll ownership, overflow, sticky regions, keyboard and touch.
For shared surfaces, include both sides of each layout transition. For forms,
include validation with the keyboard open.

| Context | Layout | Navigation and actions | Scroll and input | Evidence |
| --- | --- | --- | --- | --- |
| Phone | | | | |
| Tablet | | | | |
| Desktop | | | | |
| Wide desktop | | | | |
| 200% and 400% zoom | | | | |
| Narrowest parent | | | | |
| Input error | | | | |

## 9. Feedback, permission, privacy, and accessibility

- Feedback surfaces and exact copy:
- Permission IDs and server enforcement links:
- Field/action visibility and revocation behavior:
- Sensitive data/redaction/export behavior:
- Heading/landmark/focus order:
- Accessible names, descriptions, live regions, and error association:
- Approved navigation open/close focus, route focus, and scroll reset/restoration:
- Light/dark/contrast and non-color meaning:
- Localization, long text, date/time/number/currency:
- Copy review under Sections 4.7 and 8.10, including any remaining
  description, helper, format example and its purpose:
- Default-state presentation: ordinary state is implicit, or the exact
  comparison/audit/ambiguity reason for showing it is recorded; exception
  states and their non-color meaning are named:
- Reduced motion and animation purpose:

## 10. Verification

Give each case a stable test ID. Name the scenario, fixture, viewport,
theme and input mode. Link the test path and the evidence for that run.

| Case | Expected result | Test | Evidence | Status |
| --- | --- | --- | --- | --- |

Required evidence names the environment, actor/scope, data origin, date, and
whether it proves visual, interaction, persisted data, or end-to-end behavior.
Link the composition contract and Section 13.6.1 evidence. Identify the
before/reference and final captures, observed differences, open findings
and any retest. Keep shared checks in the referenced evidence bundle.

## 11. Open questions and change history

| Question/change | Impact | Owner | Target/review date | Status/decision |
| --- | --- | --- | --- | --- |
````

An approved screen file has no unresolved placeholder text. An implemented
screen is not `Verified` until its named states, permissions, responsive modes,
and important interactions have current evidence.
