
### 7.9 Dates, times and utilities

`TIME-PRESENTATION-001` is a blocking rule when an active web or API profile
renders, accepts or persists dates or times. Apply only the responsibilities
the project owns. Clients of external APIs follow the documented adapter in
Section 10.1. Resolve missing zone, scope and format decisions before
implementing dependent behavior. Section 9.6.2 owns native presentation.

Prefer Luxon `DateTime` for new Nuxt web and API projects, including workers,
schedulers and reports. Keep an existing approved library until a migration
is authorized. Use one shared utility for parsing, comparisons, arithmetic,
zone conversion and formatting. Give each call the relevant zone and locale.
Never change global Luxon settings per request, tenant or job. Exchange plain
values across serialization boundaries.

#### Local input and instants

Follow the [shared date and time values](60-api-contract.md#shared-date-and-time-values).
Use Luxon patterns `yyyy-MM-dd`, `HH:mm:ss` and `yyyy-MM-dd HH:mm:ss`
for local wire values. Keep Gregorian fields and Latin digits explicit
when serializing. Validate the complete shape before parsing. For an
owned API, resolve instants as follows.

1. Authenticate, authorize and resolve the target resource. Derive its IANA
   zone from the documented business scope. Use the system default only
   where permitted. Ignore client claims of zone or format authority in
   fields, headers, cookies and display settings.
2. Enforce the exact shape and calendar/clock bounds with Zod. Reject
   impossible dates, `24:00:00`, missing padding, `T`, offsets, `Z`, fractions
   and AM/PM. Keep date-only and time-only fields distinct in the schema
   and database.
3. Resolve a local date-time in the authoritative zone. With Luxon, check
   `isValid` and compare all resolved fields with the input. A daylight-saving
   gap can silently advance the clock. Check `getPossibleOffsets()` for an
   overlap. Return a handled validation result for a gap or repeated hour
   unless an approved explicit disambiguation contract resolves it. Never
   guess an offset.
4. Convert only a unique accepted instant to UTC. Store instants in
   PostgreSQL `timestamptz`. Serialize them with a terminal `Z` and sort
   and paginate by the underlying values. Keep formatted labels out of
   instant fields.

Resolve business days, expiry, scheduling, reports and range filters on the
server. For inclusive calendar dates query from the start of the first local
day up to, excluding, the start of the day after the last. Resolve both
boundaries in the business zone. A day can span 23 or 25 hours.

#### Presentation context

- Use the approved business-scope override, then the system default.
  The starter defaults are `Asia/Ho_Chi_Minh` and `yyyy-MM-dd HH:mm:ss`.
  Validate configured zones with Zod against the runtime IANA catalog.
  An offset label such as `UTC+7` is display-only. Reject unknown zones.
  Viewer-local display requires an explicit product decision.
- The owned API supplies the Section 10.1 presentation context at public
  pre-login/SSR and embeds it in successful authentication, applicable MFA
  completion and session refresh/restore responses. Resolve authorization, row scope,
  business rules and activity attribution independently on the server.
- Use a project-owned Zod allowlist of stable preset IDs with explicit date,
  time and combined patterns. Preserve previously approved stored values and
  API fields through an explicit mapping. Never interpret another library's
  tokens as Luxon patterns or accept arbitrary format strings. Use the active
  locale for names and day periods, and the scope preset for order and clock
  style. A 12-hour preset includes a day period, for example `hh:mm a`.
- Format visible dates, times and instants in this context. On failure,
  show a localized unavailable or invalid state. The formatter must
  never expose the raw API, database, ISO, cursor, or canonical mutation value
  as a display fallback.
- In cross-scope views, label a single explicit zone or show the zone per
  record. Use the same policy for emails, notifications, reports, exports,
  printouts and PDFs. State the zone wherever ambiguous. Include context
  changes in cache keys or invalidation.
- Confirm setting changes with authorization, optimistic concurrency and
  activity history. A zone or format change affects future interpretation
  and presentation. Preserve historical UTC instants.

Record the actual entity, source, precedence, cross-scope behavior, defaults
and business-day meaning in `product-spec.md`. Document context responses,
local inputs, UTC outputs, DST results and codes in `api-contract.md`.
Cover columns, constraints, indexes and migrations in `database-schema.md`,
setting ownership, isolation, attribution and disclosure in
`permissions-matrix.md` and `security-model.md`, and DST, misfires and
recalculation in `jobs-and-schedulers.md` where applicable.

Register `TIME-PRESENTATION-001` in the generated gate manifest. In
`test-strategy.md` and `requirements-traceability.md` link stable test IDs
to the applicable behaviors above, including invalid inputs, context
precedence and replacement, transitions, permissions and cache invalidation.

#### Nuxt web presentation

- Call the shared formatter/composable. Keep library imports, local format
  strings and direct `Intl.DateTimeFormat` calls out of application components.
  Section 8.12 owns the shadcn-vue calendar adapter. Normalize picker and HTML
  date, time and datetime-local inputs once to the Section 10.1 wire shapes.
  Pass the active i18n locale to Luxon for display. Project instants into
  the business zone before formatting. Validate plain calendar and clock
  fields independently of the host zone. Never round-trip a display string.
- Store the complete projection atomically in one Pinia Setup Store. Use
  getters or `storeToRefs()` for formatting, input helpers, previews, zone
  labels and locale defaults. Avoid page copies, prop chains, local storage
  and competing `useState` owners.
- Initialize before SSR renders the first timestamp. Hydrate the same plain
  values. The tracked HTTP adapter validates `presentation_context` through
  the shared Zod schema and replaces it before resolving authentication or
  session calls and before navigation. Never guess from the browser.
- A hostname or scope change requires a fresh context before displaying the
  new scope. Logout clears actor overrides and restores the anonymous
  host/system context. Failed session restoration clears privileged context.
- Take the active language from Section 8.10. Cache formatted output only
  with its locale, zone, preset and source value. Document preference
  persistence, context replacement, shared formatter, controls, responsive behavior,
  zone labels and export/print consistency in `ui-system.md` and screen
  contracts.
- Make `standards:check` reject direct rendered temporal fields, component-local
  or browser-local formatting and raw fallbacks. Allowlist only non-visible
  transport and input normalization. Cover SSR/hydration, login, scope and
  host changes, logout, invalid presets and localized failure in the tests.

#### General utilities

- Import Lodash functions individually.
- Prefer native methods for simple map, filter, reduce, object spread and
  optional chaining.

### 7.10 Nuxt application shell and global loading

This section applies only to the active `nuxt-web` profile.

Use one component and state path:

```text
layouts/default.vue
  -> AppMasterLayout.vue
       ├── stable shell regions
       ├── <slot /> for the routed page/page template
       └── AppLoadingOverlay.vue outside the page slot
            -> useAppLoadingStore()

tracked $fetch/useFetch adapter or approved Axios client
  -> useBlockingActivity()
       -> useAppLoadingStore()
```

The same root-overlay composition applies to every active layout family.
`public`, `auth`, and `workboard` may change chrome, but they must not implement
independent counters or leave foreground work without an overlay.

#### 7.10.1 Pinia loading controller

`app/stores/app-loading.ts` is a Setup Store with:

- a private `Map` or `Set` of opaque active leases and their safe metadata
- readonly `loadingCount`
- readonly `isLoading`, defined exactly as `loadingCount > 0`
- an acquire action that returns a unique token or idempotent release handle
- one release action that applies the central 500 ms hold and removes only the
  matching token
- `runBlocking<T>(operationName, work): Promise<T>` implemented with
  `try/finally`
- a development-only duplicate/unknown-release warning and a production
  long-running-operation watchdog

Do not expose mutable count state. Do not let a page call a bare decrement or
clear all active work. A legacy `increaseLoadingCount()` /
`decreaseLoadingCount()` API may be adapted only inside one migration boundary;
new code uses leases so overlapping operations cannot release each other.

Acquire the store inside a Nuxt plugin, composable, component setup, or another
injection-aware call. Do not create a module-scope store or Axios singleton that
can cross SSR request contexts.

#### 7.10.2 Request integration

- Centralize foreground tracking for the selected client path. Tracked
  `$fetch`/`useFetch`/`useAsyncData` helpers and approved Axios clients must
  share the same loading policy.
- Client-side event requests participate by default. SSR data acquisition does
  not mutate a global browser loading store; client navigation/refresh behavior
  must be documented and tested separately.
- For Axios, acquire before dispatch and attach the token to
  request-local configuration or wrap the complete public request. Release it
  for the response and every error path, including cancellation and timeout.
- For `$fetch`, use one application wrapper/interceptor boundary with the same
  acquire/release semantics. Do not instrument both the wrapper and underlying
  interceptor.
- Retrofit-like SDK adapters, uploads, downloads, token refresh, and retries
  must document which layer owns the one lease.
- For signed transfers isolate the storage request from app authentication
  and JSON interceptors. Preserve cancellation, progress and cleanup across
  the transfer and server acceptance under Section 10.9.
- A returned HTTP 200 with a handled non-zero application `code` is terminal
  work and releases normally before its expected-result UI is shown.
- Loading cleanup is independent from result classification. Do not convert a
  handled non-zero envelope into a generic `Error` and then send it through the
  unexpected HTTP/network-error path. Return/map the registered expected result
  exactly once and choose one feedback owner so it cannot produce duplicate
  toasts.
- `noLoading` defaults to `false` and must be carried as typed request metadata,
  not sent to the server. Its approved background use and reason must be
  visible in code review and the screen's data-dependency contract.
- Every request has bounded timeouts and cancellation. Cleanup still runs when
  a component unmounts, a route changes, or stale work is aborted.

Direct API-client construction in pages/components is prohibited because it
can bypass authentication, response mapping, correlation, cancellation, and
loading behavior.

#### 7.10.3 Overlay presentation

`AppLoadingOverlay.vue` is rendered once by the shared master-layout root and
may use `Teleport` to the application overlay root or `body`. It:

- covers the application viewport, including the approved primary scroll region
- uses the default shadcn-vue `Spinner` without component restyling
- uses a localized concise status such as “Loading”
- exposes `role="status"`, an accessible name/live announcement, and sets the
  application content's busy state appropriately
- blocks pointer interaction and duplicate submissions while preserving a
  deterministic stacking and focus policy
- prevents keyboard, shortcut, and assistive-technology activation of blocked
  content as well; `aria-busy` and a pointer backdrop alone do not disable it.
  Keep the status/recovery region outside any inert subtree and restore useful
  focus after release, accounting for navigation or a removed trigger
- uses the default shadcn-vue `Progress` when a reliable percentage is known
- does not contain explanation cards, request details, changing technical
  messages, or arbitrary delay logic

The 500 ms exit hold reduces flashing but must not delay operation completion,
navigation, or result handling; it controls only the overlay's final removal.
Use fake timers in unit/component tests so the policy remains deterministic.

### 7.11 TypeScript, Vite, and public-boundary discipline

Apply TypeScript and public-boundary rules to owned web/API TypeScript source.
Vue, shared client catalogs and Vite rules apply only when those consumers or
build paths exist; an API-only service does not scaffold them.

- Keep TypeScript `strict` enabled through the Nuxt-generated configuration.
  Do not weaken project-wide checks to make one package or file compile.
- Public component, composable, store, service, repository, request, result,
  event, and job boundaries must have explicit types. Inferred local
  implementation details may remain inferred.
- Do not use explicit `any`, broad index signatures, non-null assertions, or
  unchecked casts to bypass a boundary. Receive untrusted values as `unknown`,
  validate with the owning Zod schema, and narrow them before use.
- A TypeScript type, generated interface, Dart model, or `as` cast is never
  runtime validation.
- Model finite result/state families with discriminated unions and exhaustive
  `switch` handling. A default branch must not silently turn a newly added
  expected state into success.
- Give every finite domain/wire family one owning frozen `as const` object and
  one readonly tuple. Derive its TypeScript union, Zod enum, UI options, server
  comparisons, database defaults/checks, event payloads, and tests from those
  values. Do not repeat magic literals such as `resource.publish` across layers.
- Put a cross-client/server catalog under its bounded-context owner in
  `shared/`; keep a server-only catalog beside its registry. Prefer const
  objects/tuples to TypeScript `enum` for JSON and database wire values because
  they compose directly with Zod and serialize without enum runtime behavior.
  A TypeScript enum requires a documented integration reason.
- Committed SQL migrations and generated snapshots are immutable
  materializations and may contain literal wire values. Active Drizzle schema
  definitions and DML must consume the owning constants so a catalog change
  cannot silently diverge between validation, UI, persistence, and events.
- Use `satisfies` for typed configuration/registries when it preserves literal
  information better than a cast. Keep exported types stable and intentionally
  named.
- Generate or derive shared clients/models from approved contracts when
  practical, then contract-test them. Do not maintain several hand-written
  response-envelope definitions.
- Nuxt owns the Vite configuration and supported Vite/Rolldown version. Put
  normal build configuration in `nuxt.config.ts`; do not add a competing
  `vite.config.ts`, experimental Rolldown option, or direct Vite version
  override without a documented Nuxt-compatible need and ADR.
- Type suppression (`@ts-ignore`, disabled lint rules, or file-wide exclusions)
  requires the exact issue/ADR, smallest scope, owner, removal condition, and
  review date. `@ts-expect-error` is allowed only when the expected diagnostic
  is itself under test or documents a temporary, tracked incompatibility.
