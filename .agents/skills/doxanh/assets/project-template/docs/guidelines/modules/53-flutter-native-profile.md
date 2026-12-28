
## 9. Flutter native-mobile standard

### 9.1 Scope and platform boundary

Use Flutter when the approved product scope includes an installed native mobile
application, independently or alongside web/API projects. Activate only the
approved native targets; a Flutter application does not require a Nuxt frontend
or an application-owned backend. An external API remains an explicitly
documented integration boundary.

- Follow the documented contract for each API in use. Never connect directly
  to PostgreSQL, Redis, BullMQ or private server modules.
- Product rules, permissions, API errors, locale behavior, and analytics names
  must match the canonical shared documents.
- Flutter owns native navigation, device integration, local presentation state,
  and platform release behavior.
- Nuxt web components, Tailwind, shadcn-vue, browser state, and GSAP do not
  belong in the Flutter codebase.
- Flutter widgets and Dart packages do not belong in the Nuxt application.
- Record any different Flutter package or architecture choice in an ADR and
  `docs/flutter-standards.md`.

### 9.2 Approved Flutter stack

For a new project, start with the latest stable Flutter release, its bundled
stable Dart SDK, and the latest stable mutually compatible versions of the
packages used by the approved features. Select packages from both tables
only when the project uses the corresponding feature.
For example, a local app without HTTP or JSON contracts needs no Dio,
Retrofit, JSON serializers, related generators or network tests. Omitting
an unused capability needs no ADR. Keep existing approved choices.
Use only language features that are stable in the pinned Dart SDK. Experimental
language flags or syntax from a newer SDK are prohibited in the production
baseline.

The generated `docs/flutter-standards.md` must record the project's actual
Flutter/Dart versions, package constraints, resolved versions, supported native
platforms, and last compatibility-check date. Pin the exact Flutter release in
CI or the approved SDK-version manager and commit `pubspec.lock`.

#### 9.2.1 Default architecture and runtime packages

| Concern | Standard | Rule |
| --- | --- | --- |
| Architecture | Feature-first MVVM-style layers | Keep views thin, Riverpod notifiers as view models, repositories as data sources of truth, and services as external boundaries. |
| State and dependency injection | `hooks_riverpod` + `riverpod_annotation` + `riverpod_generator` | Use `Notifier`/`AsyncNotifier`; upgrade the runtime, annotations, lints, and generator as one verified set. Do not add a parallel state-management system without an ADR. |
| Widget lifecycle | `flutter_hooks` | Keep as a direct dependency when application source imports it. Use hooks when they make controller, focus, animation, or subscription lifecycle clearer. |
| Immutable models | `freezed_annotation` + `freezed` | Use for immutable domain/data models and meaningful union states. Treat the generator as part of the shared analyzer compatibility set. |
| JSON | `json_annotation` + `json_serializable` | Generate explicit transport serialization for API, persisted-cache, job, and realtime contract models. Do not maintain hand-written `fromJson`/`toJson` implementations for those contracts. |
| Errors | Small typed `Result<Success, Failure>` | Model expected failures without adopting a functional-programming package by default. |
| HTTP | `dio` + `retrofit` + `retrofit_generator` | Use typed clients, bounded timeouts, cancellation, interceptors, and one error mapper. |
| Routing | `go_router` + `go_router_builder` | Use typed routes, redirects, restoration, and documented deep links. |
| Forms | Flutter `Form` and project validators | Keep labels, validation, focus, submission, and server-error mapping explicit. Add a validator package only when it removes repeated real rules. |
| Layout spacing | `gap` | Approved compact spacing helper; spacing values still come from the native design tokens. |
| Theme | Material 3 `ThemeData` and `ColorScheme.fromSeed` | Use the approved project seed/primary, with green as fallback, and light/dark/system modes. Do not require a theme package for SDK behavior. |
| Localization | Flutter `gen_l10n`, `flutter_localizations`, and the SDK-compatible `intl` | Store copy in ARB files, enable `flutter.generate`, require resource metadata, and generate typed localization source inside the application. |
| Linting | `flutter_lints` | Keep analysis strict. Configure current `riverpod_lint` through `analysis_options.yaml` when needed. It no longer requires `custom_lint`. |
| Unit and widget tests | `flutter_test` | Prefer fakes. Add `mocktail` only when an external boundary is materially clearer with a mock. |
| Native integration tests | Flutter SDK `integration_test` | Required for cross-screen, plugin, persistence, and platform integration flows. Add Patrol only for approved flows that must control native dialogs or platform UI. |
| Code generation | `build_runner` | Pin it with the generator compatibility set, generate deterministically, and check generated-code drift in CI. |
| Development diagnostics | One application-owned redacting logger boundary | A package such as Talker is optional, not architectural. Never log secrets or full sensitive bodies. |
| Scaffolding | Reviewed templates only | Mason is optional. Generated structure must earn its place and must not create empty boilerplate. |

Before accepting package versions in a new project:

1. start with the latest stable version of each approved direct dependency;
2. solve on the exact selected Flutter SDK;
3. resolve the selected generators, runtimes, `build_runner`, analyzer and
   related lints together under Section 3.2;
4. if latest stable releases do not resolve together, use the newest mutually
   compatible stable set or simplify one generator path;
5. use a prerelease only through an ADR with an owner, risk, expiry trigger,
   stable replacement target, and passing generation, analysis, test, and
   release-build evidence;
6. record the final constraints and resolved lockfile versions in
   `docs/flutter-standards.md`.

Do not silently remove packages from an existing Flutter project. First record
whether each package is imported, transitively endorsed, platform-configured,
covered by tests, or replaceable by an SDK feature. Use the global
Keep/Adapt/Split/Move/Replace/Archive/Remove protocol in Section 4.

#### 9.2.2 Capability packages

Section 9.7 owns storage choices. Keep a working approved store unless a
concrete requirement justifies a migration.

| Capability | Package | Activation and implementation rule |
| --- | --- | --- |
| Local notifications | `flutter_local_notifications` | Conditional. Document channels, permission timing, tap/deep-link behavior, platform limits, and background behavior. For scheduled notifications, add `timezone` directly, obtain the device IANA zone through an approved platform source, and document Android exact-alarm and reboot behavior. |
| Device permissions | `permission_handler` | Conditional. Declare only used permissions in Android and Apple configuration, provide denied/restricted/permanently-denied recovery, and do not request permissions preemptively. |
| Embedded web content | `webview_flutter` | Conditional. Define trusted origins, navigation allowlists, JavaScript/channel contracts, download/file behavior, cookies, authentication, external-link handling, and failure UI. |
| Android-specific WebView APIs | `webview_flutter_android` | Do not declare it merely to support Android: it is an endorsed implementation of `webview_flutter` and is included transitively. Add it directly only when application source imports its Android-specific API. |
| Platform sharing | `share_plus` | Conditional. Define what may be shared, redaction rules, file lifecycle, cancellation, and unavailable-target behavior. |
| Image acquisition | `image_picker` | Conditional. Define camera/gallery scope, consent, file size/type checks, EXIF/privacy handling, upload recovery, and Android `retrieveLostData()` startup recovery. Do not add a platform implementation directly unless its API is imported. |
| Realtime WebSocket | `web_socket` | Only when this client uses the approved WebSocket protocol. Use the shared protocol fixtures and keep background notification on FCM/APNs rather than assuming a persistent socket. |

`flutter_localizations` and `integration_test` are Flutter SDK dependencies and
must be declared when the native profile is active. Set `flutter.generate:
true`, keep ARB source and generated output policy explicit, and do not use the
removed synthetic `package:flutter_gen` import path.

Generated files follow one repository-wide policy: either commit them
consistently or generate and drift-check them consistently in CI.

### 9.3 Flutter architecture

Organize by feature. Create only the paths a feature uses. The example shows
a workspace app. A standalone app can start at `lib/` in its own repository.

```text
apps/mobile/
├── lib/
│   ├── app/
│   │   ├── app.dart
│   │   ├── routing/
│   │   ├── shell/
│   │   │   ├── app_master_page.dart
│   │   │   ├── app_master_layout.dart
│   │   │   └── app_loading_overlay.dart
│   │   ├── theme/
│   │   └── l10n/
│   ├── core/
│   │   ├── config/
│   │   ├── database/           # shared connection and migrations, if needed
│   │   ├── error/
│   │   ├── loading/
│   │   │   ├── app_loading_controller.dart
│   │   │   └── blocking_activity.dart
│   │   ├── network/            # when HTTP is used
│   │   │   └── loading_interceptor.dart
│   │   ├── observability/
│   │   ├── storage/            # shared preferences, keys and file access
│   │   └── widgets/
│   │       └── app_mutation_confirm_dialog.dart
│   └── features/
│       └── <feature>/
│           ├── data/
│           │   ├── local/      # feature tables and queries
│           │   ├── remote/     # API services
│           │   ├── models/
│           │   └── repositories/
│           ├── domain/         # when business rules or shared contracts need it
│           │   ├── models/
│           │   ├── repositories/
│           │   └── use_cases/       # only when justified
│           └── presentation/
│               ├── controllers/     # Riverpod view models
│               ├── views/
│               └── widgets/
├── test/
└── integration_test/
```

Dependency direction:

```text
view/widget
  -> Riverpod notifier/view model
    -> use case (optional)
      -> repository
        -> remote service or local source
```

Rules:

- Views render state, forward user intent, and own only ephemeral widget state.
- Riverpod notifiers own presentation state and UI-facing actions.
- Give each dataset one repository owner across features. It reconciles remote
  and local data under Section 2.4. Keep one contract for callers and test
  doubles. Avoid pass-through layers and duplicate models with identical meaning.
- Services wrap stateless external APIs, platform APIs, and storage operations.
- Add a use case only for complex, reusable, or multi-repository business logic.
- Domain code must not depend on Flutter widgets, HTTP clients, or storage
  plugins.
- Parse transport models at the data boundary; do not leak raw API maps into UI.
- Use generated serializers for transport and persisted-cache contracts.
  Hand-written map destructuring or Dart pattern matching may narrow a small
  local dynamic value, but it must not become a parallel serializer or a
  substitute for the server contract and generated model tests.
- Map expected transport, authentication, validation, conflict, permission,
  offline, and unknown failures to typed failures.
- Keep the first-party result code and request ID for recovery and support.
  Adapt external APIs using their documented status and identifiers under
  Section 10.1. Never invent missing provider fields.
- Represent closed result and presentation-state families with `sealed` types.
  Use exhaustive pattern matching for value-producing state mapping; do not add
  a wildcard that silently absorbs a newly introduced expected state.

### 9.4 Native navigation, state, and lifecycle

- Give every important destination a typed route and stable deep-link contract.
- Derive the current destination from the route. Use `TabBar` with
  `TabBarView` for peer panels within a screen. Keep result filters separate.
  Build tabs and panels from the same authorized list. Map the selected ID
  to its current index after a reorder, resize or access change.
- Remove revoked content immediately, including counts and empty groups.
  If the active tab disappears, select the approved accessible default or
  show a safe exit. Keep the active tab visible and inactive panels out of
  focus traversal. Back closes an open menu before leaving the route.
- Apply the same exit policy to the app bar, system Back, gestures, tabs
  and route changes. Guard unsafe pops in advance with `Form.canPop` or
  `PopScope`. Keep a draft when switching panels without leaving the form.
  When leaving would lose a material draft, offer to keep editing or confirm
  discard. A pending write follows the approved cancellation or recovery path.
  Leaving the screen alone never proves cancellation.
- Keep route guards thin; the API still enforces authentication and
  authorization.
- Restore useful navigation and form state after OS interruption when the
  product requires it.
- Scope providers to the smallest useful lifetime and enable disposal for
  screen-owned work.
- Keep business writes out of provider initialization and widget builds.
  Riverpod can retry a failed computation. Submit through an explicit action
  and give retry ownership to one layer. Screen disposal must not lose a
  confirmed pending command.
- Cancel obsolete reads when screens or parameters change. Ignore late
  results from a previous target or session. Keep confirmed writes under
  their command owner's control through completion or reconciliation.
- Represent asynchronous state explicitly: initial, loading, refreshing, data,
  empty, expected failure, and retry.
- Do not put transient field state or every remote response into global
  providers.
- Keep route definitions generated and typed. Redirects are deterministic,
  side-effect-free navigation decisions; data loading stays in the owning
  notifier/repository boundary.
- Test app-link/universal-link behavior, unauthenticated redirects, expired
  sessions, back navigation, and process restoration where supported.

### 9.5 Adaptive mobile-first layout

Design the phone composition first, then deliberately adapt it for larger
windows, tablets, foldables, desktop-class targets, and accessibility text
scales.

- Make layout decisions from available constraints with `LayoutBuilder` and
  `MediaQuery.sizeOf`, not device names or orientation alone.
- Define project breakpoints where the composition needs to change; do not copy
  breakpoints without testing the actual content.
- Use `Expanded`, `Flexible`, wrapping, and scrollable regions to avoid overflow.
- Constrain reading, form, and dialog widths on large windows with
  `ConstrainedBox` and intentional centering or split layouts.
- Use lazy `ListView.builder` and `GridView.builder` for substantial collections.
- For paged results, use the source's navigation metadata. Hide pagination
  when neither direction is available. Keep the count or empty message
  visible. With no total, report the batch count. After a page change,
  reveal the new results and keep focus visible. Return focus to the
  initiating control after filtering.
- Keep one owner for safe drafts, filters, selection and scroll position
  across layout changes. Restore focus to the equivalent visible control.
- Do not lock orientation to hide layout defects.
- Support safe areas, display cutouts, the on-screen keyboard, large text, and
  split-screen resizing.
- If desktop-class targets are supported, verify keyboard, mouse, hover,
  shortcuts, scrolling, and focus behavior.

Every important Flutter screen must define and verify:

- compact phone and large-phone composition
- portrait and landscape behavior
- tablet/foldable or wide-window composition when supported
- light, dark, and system theme
- increased text scale and screen-reader semantics
- loading, empty, error, denied, conflict, offline, and destructive states where
  relevant

#### 9.5.1 Flutter master page and layout components

Follow approved native navigation and layout decisions without a new ADR.
Keep an existing equivalent composition. Web sidebar defaults apply only
to web. Apply the Section 6.3 component map to the page, feature widgets
and notifier.

- `AppMasterPage` is the canonical authenticated application shell. It owns the
  root `Scaffold`, adaptive navigation, top app bar when required, bounded body,
  safe-area policy, and stable application regions.
- `AppMasterLayout` is the reusable adaptive layout component. It accepts the
  routed page as a required `child` and exposes only justified optional widget
  or builder parameters for title, page actions, secondary pane, floating
  action, and bottom/sticky actions. These parameters are Flutter's equivalent
  of typed layout slots.
- Feature pages provide content to the body contract. They do not repeat global
  navigation, create a competing root `Scaffold`, or implement their own
  full-screen loading overlay.
- Keep `auth`, `public/onboarding`, and deliberately focused layout families
  separate only when their navigation semantics differ. Every family composes
  one shared app-shell root so the global loading and feedback layers remain
  consistent.
- Without an approved design, prefer a labelled bottom `NavigationBar` for
  3–5 frequently used top-level destinations on phones and a grouped
  `NavigationDrawer` for larger hierarchies. Use a `NavigationRail` for
  those same peer destinations when space permits. Keep navigation usable
  when translated labels grow.
- The master layout supplies a bounded body; each feature page owns exactly one
  primary lazy/native scrollable appropriate to its content. Do not wrap every
  page in an outer `SingleChildScrollView`, nest competing primary vertical
  scrollables, or render a large collection as eager children.
- Fullscreen camera, map, media, kiosk, or editor experiences require a named
  focused-layout exception with safe exit, system-back, interruption,
  accessibility, and loading-overlay behavior.

#### 9.5.2 Riverpod global blocking activity

Use a generated, application-lifetime Riverpod `Notifier` for
`AppLoadingController`. Its immutable state is a map/set of active opaque lease
IDs and safe operation metadata; `loadingCount` and `isLoading` are derived.
Do not add `ChangeNotifier`, Bloc, Provider, GetX, or a second state system for
this concern.

Render `AppLoadingOverlay` once above the root Navigator or Router. For
example, use the `builder` on `MaterialApp.router` to put the overlay above
its child in a `Stack`. Cover dialog and sheet routes too. While
`isLoading`:

- a non-dismissible `ModalBarrier` blocks unsafe touch/pointer interaction
- the shell also prevents keyboard/shortcut and accessibility activation of
  blocked content, with deliberate focus/semantics exclusion and restoration;
  a pointer barrier alone is insufficient
- a compact Material 3 `CircularProgressIndicator` communicates indeterminate
  work; use `LinearProgressIndicator` when reliable progress is known
- localized `Semantics` identifies the application as busy and announces one
  concise status without exposing request or technical details
- the overlay covers the bounded application viewport, not each page's scroll
  content independently

The controller implements the shared Section 6.6 lease rules, including one
idempotent release per operation, the central 500 ms final-release hold,
non-negative count, timeout/watchdog telemetry, and `runBlocking<T>()` with
`try/finally`. It is kept alive for the running application but never persisted
to secure storage, preferences, restoration state, or a local database. A
fresh process starts at zero.

Give each blocking operation one lease owner.

- For a single HTTP request, one interceptor on the application Dio instance
  acquires the lease and stores its token in `RequestOptions.extra`. Generated
  Retrofit clients inherit it. Keep the same lease through token refresh and
  retries. Release once on the final response (including a handled non-zero
  HTTP 200 result), error, cancellation or timeout.
- For a multi-step command or blocking local work, the notifier or service
  uses `runBlocking` around the operation. Pass the existing token to nested
  requests in `RequestOptions.extra`. The interceptor neither acquires nor
  releases a lease for them. The outer owner releases in `finally`.
- Keep lease tokens and typed `noLoading: true` metadata local. Honor
  `noLoading` only for approved background work under Section 6.6.

Map a non-zero envelope to the expected result once. The owning notifier or
screen presents localized recovery without reporting an unexpected Dio error.
Widgets must not manually pair increment/decrement calls.
Screen-owned `AsyncValue` still represents initial/loading/refreshing/data/
failure content state; it is not replaced by the global counter.

### 9.6 Native UI, copy, accessibility, and motion

- Use Section 17's layout procedure with the approved native design and
  platform patterns. Compare widget composition in the actual host constraints.
- Follow Section 4.8 with Material 3 and platform controls. Set
  `TextFormField` keyboard and autofill hints independently of the stored
  type. A `Switch` that saves directly keeps its committed value while
  awaiting the Section 9.6.1 confirmation.
- Use the approved project theme seed/primary and semantic tokens, with green
  as fallback when no design is approved; do not recolor screens independently.
- Keep density compact with 48×48 logical-pixel targets or larger. Section
  13.6.1 governs approved alternatives for individual cases.
- Reuse approved page-template intent through native screens, sheets, dialogs,
  side navigation and platform navigation patterns. A native screen contract
  records logical-pixel constraints, native scroll/navigation/focus ownership
  and widget validation; it must not require Nuxt routes, shadcn-vue components,
  CSS widths or browser automation. Shared product/copy/accessibility meanings
  remain consistent across active clients.
- Apply Section 4.7 to screens, sheets, app-owned permission prompts,
  notifications and announcements. Give unfamiliar screens and forms a
  short explanation near the task. Keep labels and essential guidance
  readable with the keyboard open and an error visible.
- Use one clear primary action per task. Keep related fields together
  and let long labels wrap. Include each visible label in its accessible
  name. In compact rows, give each Edit or Delete `IconButton` a localized
  tooltip. Check that the semantics tree announces its action and safe
  row context once.
  Keep selection, actions and row navigation independently operable.
- Connect the resolved `locale`, generated `supportedLocales` and
  `localizationsDelegates` to the root app. Read generated messages from
  the current widget context. Keep codes and parameters in Riverpod so
  menus, dialogs, validation and semantics rebuild in the active language.
  Verify picker labels, text direction and framework controls too.
- Use stable ARB keys, translator descriptions, typed placeholders and
  ICU plural/select messages. Run `flutter gen-l10n` with
  `untranslated-messages-file` in `l10n.yaml`. Have CI read the fresh JSON
  report and fail for missing shipping translations or a missing report.
  Generation alone does not prove coverage.
- Use semantic widgets, meaningful labels, logical focus order, contrast that
  meets WCAG 2.2 AA where applicable, and non-color state cues.
- Use built-in implicit or explicit Flutter animation for purposeful native
  motion. Respect disabled/reduced animation preferences.
- Never make animation a prerequisite for understanding or completing a task.
- Use native alerts and permission prompts only at the moment they are needed,
  with a clear pre-prompt rationale when the platform experience benefits.

For `UI-CONTROL-001`, use a simple native picker only for at most nine
short, easily scanned choices. Use a searchable picker for ten or more
choices, remote catalogs or lookup by name or code. Search labels and
permitted identifiers. Bind selection to a stable ID and distinguish
identical labels. Ignore stale responses. Show loading, no matches, failure
and disabled choices distinctly. Cancel preserves the previous selection.
Offer Clear only when allowed.

After submit, preserve safe edits and show each correction beside its field.
For client or server validation, reveal and focus the first invalid field in
form order once any blocking overlay clears. Announce its label and error
once. Remove stale errors after correction. If the user cannot correct a
field, explain the available recovery at form level.

#### 9.6.1 Mandatory Flutter mutation confirmation

Every Flutter create/update/delete trigger awaits one shared typed confirmation
helper that renders the default `AlertDialog.adaptive`/Material 3
`AlertDialog`. It returns `true` only from the explicit confirm action; `false`
or `null` from Cancel, system back, route disposal, or interruption performs no
mutation.

The dialog uses:

- a localized action-and-target title rather than a generic question
- concise consequence/recovery text and optional safe tenant/scope context
- the selected count and exact selection scope for bulk commands
- `Cancel` plus an explicit create/save/archive/restore/delete action
- normal primary emphasis for create/update and semantic destructive emphasis
  for destructive actions
- a semantic label and focus order that screen readers announce correctly
- bounded, scrollable content and stacked actions when long labels or
  large text cannot fit across the dialog

Validate before `showDialog<bool>`. After a `true` result, check that the
invoking screen is still mounted and the change, target, actor and scope
are still current. Discard stale confirmation. The Riverpod notifier submits
one confirmed command using the single lease owner in Section 9.5.2.
The dialog/helper contains no Dio client or business logic.
Disable repeated trigger/confirm activation, preserve safe form state on
cancel, and restore focus to the invoking control when the dialog closes.
For a closed menu, focus its trigger or a visible list heading if the
row disappeared.
Optimistic state, activity logging, success feedback, and authoritative refresh
occur only after confirmation and according to the command result.

#### 9.6.2 Native temporal presentation

Apply `TIME-PRESENTATION-001` through one native formatting and input
adapter. Use the [shared date and time values](60-api-contract.md#shared-date-and-time-values)
for owned APIs. For local-only fields use the approved product settings.
When the server owns the context, validate and replace it atomically in
Riverpod at login, restore, refresh and scope changes. Clear stale overrides
on logout or failed restoration before displaying another scope.

- Map preset IDs to Dart `intl` patterns such as `yyyy-MM-dd HH:mm:ss`.
  Pass the resolved Flutter locale explicitly to `DateFormat` and ensure
  its symbols are loaded first. Rebuild formats when locale, zone or
  preset changes. Keep library tokens internal to each adapter.
- Convert UTC instants to the approved IANA zone before formatting. Use
  the same zone for “today”. Reuse the project's zone converter. With
  [`timezone`](https://github.com/dart-lang/labs/tree/main/pkgs/timezone),
  initialize zone data once and use `TZDateTime.from` with the resolved
  location. Calendar-only inputs need no zone package.
  Neither `intl` nor `DateTime.toLocal()` selects an arbitrary business
  zone. Show a localized unavailable state
  for unknown presets, zones or invalid values. Never display raw data.
- Keep date, time and local date-time fields distinct in DTOs and drafts.
  Read calendar fields and `TimeOfDay` directly. Validate exact input and
  calendar bounds before serialization. Dart constructors and
  `DateTime.parse` can normalize overflow or shift a skipped device hour.
  Never build a device-local instant to combine the selected fields.
- Record preset mappings and timezone support in `flutter-standards.md`.
  Test the shared fixtures through picker, request and saved readback
  with a different device zone. Switch locale during an edit and verify
  the same request and localized preview, including seconds and day period.

### 9.7 Networking, storage, offline, and security

- Derive API clients from the canonical API contract where practical.
- Set connect, send, and receive timeouts and support cancellation.
- Centralize base URL, safe headers, request correlation, token refresh, and
  error mapping in the network boundary. The same central Dio boundary owns the
  Section 9.5.2 loading interceptor.
- Serialize concurrent refresh attempts and fail closed if session renewal
  fails.
- For Section 10.9 transfers, keep signed URLs in memory. Use Dio without
  app credentials, refresh or envelope handling for the storage request.
  After interruption, reconcile the intent through the API before resuming.
- Never log authorization headers, refresh tokens, secure-storage values, or
  unredacted sensitive request/response bodies.
- Request the minimum device permissions and document denial, restricted,
  permanently denied, and settings-recovery behavior.
- Define certificate, device-integrity, screenshot, clipboard, and biometric
  controls from the product threat model rather than adding them by reflex.

#### 9.7.1 On-device data and offline work

Use `NATIVE-STORAGE-001`. Default to online-only for server operations.
In `docs/mobile-platform-contract.md` decide per feature what people can
read, keep or submit offline. Choose the smallest store that meets that need.

| Need | Default |
| --- | --- |
| Temporary UI state | Keep it in the widget or Riverpod. |
| Small non-sensitive settings | `shared_preferences` with `SharedPreferencesAsync` or `SharedPreferencesWithCache`. Never rely on preferences for critical data. |
| Tokens, secrets and keys | `flutter_secure_storage` with platform access, backup and recovery settings. |
| Structured offline records, drafts or pending commands | Drift over SQLite. Use `drift` at runtime, `drift_dev` for generation and `drift_flutter` when needed for setup. Register the schema and migrations in chapter 32. |
| Files | Use `path_provider` and app-private files. Reserve cache directories for replaceable copies. Apply Section 10.9 to managed files. |

- **Offline read.** Cache only approved fields by account and scope. Define
  freshness and expiry. Show stale data only while access and retention allow.
  Cached data never grants permission.
- **Draft.** Preserve edits locally until the user submits. Distinguish a
  draft from a committed business change. Never sync it as a side effect of
  opening the screen or reconnecting.
- **Queued write.** Require explicit product approval and an API that can
  identify the command, prevent duplicate effects and reconcile an unknown
  result. Otherwise keep submission online. After Section 6.7 confirmation,
  save the pending edit and command in one transaction with its stable ID,
  payload, account, scope and applicable base revision. On failure preserve
  the input and report the local error. On commit release foreground loading
  and show pending status. Only server acceptance means synced.

Resume pending work after restart or reconnect under the same authorized
account and scope. Recheck access and revision on the server. After a lost
response, check authoritative status before retrying. Retry transient failures
with bounded backoff using the same ID and payload within the API guarantee.
Stop on denial, conflict, expiry or unresolved outcome. Show the available
recovery action. A changed command needs a new ID and fresh confirmation.

While a record has a pending change, keep a second edit as a separate
draft by default. Never overwrite the confirmed payload, silently change
its base revision or let an earlier response clear newer edits. Resolve
the first outcome, reload the current revision and revalidate the draft
before asking for fresh confirmation. Pause dependent writes on conflict
or uncertainty. Unrelated records can still sync.

Minimize retained data. Define expiry, backup exclusions, encryption and key
recovery by sensitivity. SQLite encryption needs explicit configuration and
verification. Never discard the only copy of unsent work during cache
cleanup or a failed migration. Before voluntary logout, explain what will
be lost and offer the approved sync or discard choices. Never delay forced
revocation. On logout or revocation stop sync, clear protected state under
Section 11.1 and prevent late responses from repopulating another session.

### 9.8 Flutter verification and command surface

Apply `VERIFY-SCOPE-001` to the changed Dart, widget, API and platform boundaries.
Use Flutter/native runners for native behavior; a Chrome browser result does not
verify an Android or iOS application. Test only the active boundaries.

| Layer | Required focus |
| --- | --- |
| Unit | Notifiers/view models, use cases, repositories, error mapping, serialization, and pure rules. |
| Widget | Rendering states, forms, navigation decisions, semantics, focus, themes, and constrained layouts. |
| Integration | Actual API contract, session refresh, storage and restart recovery under Section 13.4, deep links and key workflows. |
| Native end-to-end | Permission prompts, pickers, notifications, biometrics, app links, and other platform UI when used. |
| Device review | Supported phones/tablets, text scales, orientations, themes, poor networks, and release builds. |

Mirror `lib/` under `test/` with `_test.dart` filenames; keep cross-screen and
plugin flows under `integration_test/`. Prefer deterministic fakes at repository
and platform boundaries. A mock library may be added only through Section 3.8
when interaction verification is materially clearer than a fake; do not make a
second mocking style the project default.

Every Flutter project documents its setup, selected-test and shipping-platform
commands. For ordinary changes, use the affected test files and an explicit
target device/environment, for example:

```sh
flutter test test/features/<feature>/<changed_contract>_test.dart
flutter test integration_test/<changed_workflow>_test.dart -d <device-id>
```

Run platform-independent unit/widget proof once on the pinned SDK. Select
representative layout/text/theme states and the affected native workflows on
each OS whose platform behavior differs. Plugin, permission, secure-storage,
deep-link, signing and lifecycle behavior may require functional proof on both
Android and iOS; the web secondary-browser UI/UX policy cannot waive it. Do not
repeat unrelated workflows on every device or multiply all states, devices,
orientations and themes. Reuse accepted unchanged evidence.

The complete command catalog also includes these operations, selected only when
their setup, generation, analysis, full-regression or release boundary applies:

```sh
flutter pub get
flutter gen-l10n
dart run build_runner build
dart format --output=none --set-exit-if-changed .
flutter analyze
flutter test
flutter test integration_test
flutter build appbundle --release
flutter build ipa --release
```

Run only release builds for approved target platforms and the selected flavor,
entrypoint and configuration. A release candidate requires code-generation drift,
formatting, analysis, applicable unit/widget and integration evidence, and a
release-mode build per shipping platform. A successful build does not prove
device behavior. Routine source changes do not unconditionally run this entire
catalog or repeat signing/store checks.

### 9.9 Flutter UI/UX release checklist

Use the affected screen/platform set and reusable evidence selected in Section
9.8. A checklist's universal applicability does not require rerunning unchanged
app flows or release artifacts for every widget edit.

#### Product and native behavior

- [ ] The screen's actor, job, entry route/deep link, primary action, and states are documented.
- [ ] Localized labels and guidance fit the task. No fixture data or internal wording leaks into the UI.
- [ ] For affected pickers, check applicable cases with touch and keyboard,
  including the nine/ten boundary, remote lookup, duplicate labels, stale
  results, clear and cancel.
- [ ] For paged lists, check zero, one and multiple pages, including cursors
  without totals when supported.
- [ ] Permission requests, offline behavior, interruptions, and recovery are defined where relevant.
- [ ] Check app-bar and system Back, supported gestures and route changes
  with a draft, open confirmation and pending save. Verify resume, deep
  links and expired sessions where applicable.

#### Components and theme

- [ ] Default Material 3 or platform-appropriate components were used first.
- [ ] Approved project primary colors (green as fallback) and semantic colors work in light, dark, and system modes.
- [ ] No screen-level theme overrides or unrelated visual system was introduced.
- [ ] Compact density remains readable and all interactive targets are touch-safe.

#### Adaptive layout

- [ ] Every routed application screen composes through the canonical
  `AppMasterPage`/`AppMasterLayout` child contract and does not duplicate the
  root `Scaffold`, navigation, or blocking overlay.
- [ ] Verify compact and large phones under Section 13.6.1. Exercise
  rotation and resizing on affected layouts with the task in progress.
- [ ] Supported tablets, foldables, split-screen, and wide windows are intentional.
- [ ] Submit from the bottom of the form. Verify first-invalid focus for
  client and server errors, then reach the last invalid field. In the
  smallest supported window with large text and the keyboard open, check
  both corrections and safe areas without losing edits.
- [ ] Long content scrolls correctly; substantial lists/grids are lazy.
- [ ] Wide screens use constrained or multi-pane composition instead of stretched phone UI.

#### States, accessibility, and motion

- [ ] Loading, refreshing, empty, error, offline, denied, expired, conflict, success, and destructive states exist where relevant.
- [ ] Every user-initiated create/update/delete, state transition, archive,
  restore, and bulk mutation awaits the shared adaptive `AlertDialog` before
  the Riverpod notifier executes it.
- [ ] Invalid input opens no dialog. Cancel, Back, dismissal or stale
  confirmation makes no write and queues nothing. Confirm executes one
  current command. Check Section 13.1 counts, action, target, effect, bulk
  scope, semantic label, focus return, large text and compact-phone overflow.
- [ ] The Riverpod lease registry and root `AppLoadingOverlay` keep the viewport
  blocked while the derived count is greater than zero and apply the central
  500 ms final-release hold.
- [ ] Check blocking above root dialogs and sheets, accessible cancellation
  when supported and focus restoration. Test ten concurrent operations,
  out-of-order completion, error, cancellation, timeout, duplicate release,
  stuck warnings and restart without a count leak or underflow.
- [ ] With HTTP, test Dio/Retrofit cleanup after handled non-zero HTTP 200
  results and the background `noLoading` path. For a confirmed save with
  refresh or retry, verify one lease throughout and one final hold.
- [ ] Check localized names, focus order and single announcements on
  TalkBack or VoiceOver for the affected platform, including after correction.
- [ ] Contrast and non-color cues are correct.
- [ ] Hardware keyboard, mouse, hover, scrolling, and shortcuts work on supported desktop-class targets.
- [ ] Motion is purposeful, interruptible, and respects reduced/disabled animation.

#### Native verification

- [ ] Widget tests cover important states, themes, text scales, semantics, and layout constraints.
- [ ] Key workflows pass on supported emulators/simulators and representative real devices.
- [ ] Native dialogs, permissions, notifications, pickers, biometrics, and app links are tested when used.
- [ ] Release-mode builds, signing, environment configuration, privacy declarations, and store metadata are verified.
- [ ] All `Not tested` items name a reason, owner, and follow-up.
