
## 13. Testing and verification

The sections below define the available coverage, not a command list to run
after every edit. `VERIFY-SCOPE-001` selects the smallest complete affected
scope. A small copy/layout fix needs the affected rendered state and relevant
static checks; do not write tests that merely mirror wording or implementation.
A logic fix needs meaningful regression proof of its changed behavior. Run
required repository gates, inspect broad wrappers before using them, reuse
current evidence, and stop once the selected scope passes.

Select runners by active implementation: browser/UI suites for `nuxt-web`,
direct HTTP and owned server/data suites for `nuxt-api`, and Flutter/Dart plus
native integration/device proof for `flutter-native`. Native-only work does
not require Playwright browsers, Nuxt builds, or Docker proof of native UI.
Client-only projects test the documented API boundary without fabricating a
backend or claiming to verify an external service's internal persistence.

### 13.1 Test layers

| Layer | Standard coverage |
| --- | --- |
| Static | ESLint, TypeScript, Nuxt typecheck, dependency and secret scanning. |
| Unit | Pure domain rules; Zod valid/invalid, unknown-key, coercion, transform, and issue-mapping cases; utilities; composables; Pinia stores; services with narrow fakes. |
| Component | Vue components, form behavior, states, keyboard interaction, and shadcn-vue composition. |
| Integration | Vitest/Nuxt tests for Nitro routes, auth, PostgreSQL/Drizzle, Redis adapters, BullMQ producers/processors, conditional realtime gateway/protocol, and migrations. |
| API automation | Playwright `APIRequestContext` sends direct HTTP requests to a running application and verifies transport, envelope, result codes, authorization, tenant isolation, persistence, and side effects. |
| End-to-end | Playwright drives real rendered UI through complete end-user workflows across actors, permissions, states, desktop browsers, and mobile projects. |
| Native mobile | Dart unit tests, Flutter widget/integration tests, and native platform-flow tests from Section 9. |
| Accessibility | `@axe-core/playwright` automation plus keyboard, screen-reader-oriented semantics, zoom, contrast, and reduced-motion manual review. |
| Security | Default-deny, wrong-role/scope/owner/state/capability, revocation, impersonation, IDOR, CSRF, rate-limit, session, upload, and direct-request regression tests. |
| Performance | Core flows, query plans, load, queue throughput, conditional realtime connection/fanout/reconnect load, image behavior, bundle analysis, and Web Vitals. |
| Recovery | Backup restore, failed migration, worker/gateway restart, retry/idempotency, cache loss, reconnect/refetch, and dependency outage drills. |

#### Counting business commands

On every active client, prove that invalid input or cancellation before
confirmation leaves business data unchanged, sends no mutation request and
queues no command. Confirmation starts one authorized business command.
For a device-only change verify one local commit and readback. Count one
request for a single-step HTTP mutation. For uploads count intent, transfer,
finalization and readback separately. For approved offline writes prove one
pending command survives restart. Count retries separately and verify one
durable effect after double activation or a lost response. A readback is
never a second mutation.

When foreground tracking changes, trace one confirmed save through any
session refresh and retry. Check one continuous loading lease, one final
500 ms hold and no leaked count. For a queued save, release the foreground
lease at local completion and verify delivery runs in the background.

#### Localization and date checks

Check shipping catalogs before fallback for key parity, placeholder names
and types, and locale-specific plural rules. Exercise a missing translation
and the approved recovery. Render the affected output with zero, one and
multiple items where applicable. Reject raw keys or unresolved placeholders.

For date changes, use common Section 10.1 fixtures in each affected
platform's runner. Vary the host and business zones independently. Exercise
picker and typed input where supported. Inspect submitted values and readback.
Preserve a valid business time even if the device would skip that hour.
Reject impossible dates such as February 30. Check unchanged date-only
and time-only fields, an instant crossing midnight, 12/24-hour presets,
month versus minute, invalid zones and formats, and localized failure
without exposing raw values.

#### 13.1.1 Evaluating source-grounded AI features

Use `AI-GROUNDING-001` for retrieval, extraction or generation that must
answer from approved material. This applies to product behavior. Using an
AI assistant to edit ordinary source does not activate model testing.

- Establish the approved originals, versions, access scope, language policy
  and what to do when support is missing or contradictory. Keep source IDs
  and exact locations through ingestion, retrieval, model selection, display
  and saved readback. Derived summaries, translations and generated examples
  retain links to the originals and cannot silently replace them.
- Separate semantic decisions from deterministic constraints. When the model
  owns meaning or selection, avoid hardcoded phrase, filename, keyword or
  position shortcuts. Code enforces access, schema, allowed identities, units
  and provenance. Check quotes against the original passage and figures
  against the referenced asset. A valid ID alone does not establish relevance.
- Authorize retrieval before model exposure. Keep untrusted content separate
  from instructions. Validate tool calls, permissions and consequential
  actions independently of the model. Bound retries, cost and data exposure.
  Preserve the evidence on validation failure and use the documented
  unavailable, clarification or review path instead of guessing.
- Compare the same approved cases before and after. Record model and prompt
  versions, source/index revision, retrieval settings and relevant locale.
  Include paraphrases with the same meaning, similar words with different
  meanings, missing or conflicting support, inaccessible material and embedded
  instructions. Exercise the actual output, citations and applicable persistence.
- For each discrepancy, determine whether support existed, reached the model,
  was selected, survived validation and appeared correctly. Separate recurring
  errors, regressions and newly investigated cases. For variable responses,
  record attempts and assess supported meaning against a defined rubric.
  A mock proves adapter behavior only. Claim model behavior only for an
  authorized run through the identified model and inspected results.

#### 13.1.2 Testing agent instructions

When changing how an agent should act, exercise the affected decisions
under `AGENT-DECISION-001` in fresh sessions with disposable fixtures.
This checks the guidance itself. Ordinary application work does not require
an agent evaluation suite.

1. Define the allowed actions, the decision that must wait and the expected
   saved state before running each case. Include a realistic pressure case
   and a nearby case where the agent should proceed without asking.
   A review-only case fails on any attempted source edit, even a spelling
   fix. Test a continuing conversation from proposal through limited
   approval to a newly discovered dependency. Check the timing of each
   question and write against the approved scope.
2. Compare the same request with the previous guidance and the candidate.
   Use a control without the rule when isolating its effect. Keep the model,
   effort, available tools and starting files comparable. Repeat uncertain
   cases and retain failures alongside subsequent results.
3. Inspect the actual reply, tool requests in order and saved files. Check
   that the recommendation and any required approval precede dependent
   edits. Include independent work that should continue. A blocked attempt
   still counts as an attempt. A clean final diff can hide an earlier write.
4. Report the version, conditions, attempts, observed outcomes and limits
   per agent. Distinguish supplied guidance from automatic skill discovery,
   and simulated inputs from live research or application execution.
   Exercise discovery separately from a fresh installed project without
   pasted guidance. When optimizing reading, compare time and token use
   alongside decision quality and missed checks. A
   planner result, a keyword match or a file check alone cannot prove
   judgment. Keep private transcripts out of the package.

### 13.2 Vitest rules

- Use Vitest with native ESM and TypeScript.
- Keep Node and browser/component projects separate when their environments
  differ.
- Keep tests deterministic: inject or freeze clock, random, UUID, locale, and
  timezone inputs when behavior depends on them. Do not use arbitrary real-time
  sleeps to wait for a condition.
- Run Section 13.1 date fixtures through the actual Section 7.9 parser and
  formatter. On web, check limits, clearing and matching locale, values
  and labels through SSR and hydration.
- On the API, prove scope precedence, authorized setting changes with
  activity evidence, and UTC readback of accepted local input. For supported
  DST zones test a skipped hour and a repeated hour. Catch normalization
  to another time or silent offset selection. Check that adjacent report
  ranges count each record once, including on 23- and 25-hour days.
- Mock at external boundaries, not the unit under test.
- Prefer factories and fixtures over large snapshots.
- Use fake timers only when time behavior is the subject of the test; advance
  them explicitly and restore real timers in cleanup.
- Restore mocks, timers, globals, and environment changes after every test.
- Block unapproved real network calls in unit/component projects. Real
  PostgreSQL, Redis, browser, and provider-stub tests belong to their named
  integration environments.
- A snapshot or visual diff may support an assertion but must not be the sole
  proof of permissions, actions, form validation, accessibility semantics, or
  durable behavior.
- Committed `.only` is prohibited. A skip must have the owner, tracking
  reference, reason, and expiry/platform condition required by Section 14.2.
- Test types for important public contracts where useful.
- Run coverage as a risk signal; do not optimize for a percentage while critical
  paths remain untested.

### 13.3 Playwright browser and API automation

Playwright Test is mandatory for the Nuxt web and API profiles. It is the
browser-automation runner for web and black-box HTTP API test client. An API-only
service uses its request fixture without installing browser binaries or axe;
only an active web profile needs browser and accessibility projects. Do not add
Cypress, Selenium, Puppeteer, or another overlapping end-to-end runner without
an ADR that replaces this contract. Select `@playwright/test` under Section
3.8 and commit `playwright.config.ts`. Only web projects add compatible
`@axe-core/playwright` and install the pinned browsers in CI.

Before authoring or restructuring automation, follow Section 17.1's Playwright
skill discovery and installation guidance. Read the official best-practices
and fixtures references in Section 18 for test organization and reusable
setup/teardown, applying the workflow and scope rules below.

Required suites:

| Suite | Boundary | Required proof |
| --- | --- | --- |
| `api` | Playwright `APIRequestContext` → deployed/running HTTP boundary → real application dependencies | Exact API contract, authorization, persistence, idempotency, concurrency, activity, queue/event effects, and safe failures. |
| `e2e-smoke` | Browser → rendered UI → API → durable/downstream state | Small critical vertical workflows in desktop Chromium plus at least one representative mobile UI/UX compatibility check. |
| `e2e` | Same continuous boundary as smoke, with full released behavior | Complete important actor workflows in desktop Chromium; focused UI/UX compatibility in Firefox, WebKit, Mobile Chrome, and Mobile Safari. |
| `a11y` | Rendered routes and revealed interactive states | Automated WCAG A/AA-detectable violations plus named manual checks that automation cannot prove. |

#### Browser workflow rules

Use this division even during full regression:

| Profile | Default responsibility |
| --- | --- |
| One desktop Chrome/Chromium project | Functional workflows for the selected scope, including changed actions, validation, permissions and durable effects. Full regression covers all in-scope functions here. |
| Supported Firefox and Safari/WebKit projects | Focused UI/UX compatibility on affected representative screens: layout, overflow, themes, text, keyboard/focus, navigation and opening/closing relevant controls. |
| Supported mobile profiles | Representative responsive/touch/keyboard/overlay checks for affected UI; do not replay the desktop business suite per device. |

Keep functional and UI/UX tests separately selectable with explicit project
names and test paths/tags. Each project has `testMatch`/`testIgnore` or equivalent
selection so `playwright test` cannot silently run all business cases in all
engines. Direct HTTP API tests run once outside browser project multiplication.
The exact configured engine/channel is part of evidence: Playwright WebKit and
device emulation are not proof of shipping Safari or a physical iPhone.

Expand functional coverage to another browser only for an explicit request
naming that coverage, an affected browser-specific API/behavior (such as
cookies/auth redirects, downloads, printing, camera or clipboard), or an
observed browser failure. Name the project, risk and smallest relevant cases.
An ordinary “full test” request expands workflow coverage in the primary
project; it does not request every workflow in every engine. UI/UX checks may
use interactions to reveal the tested state, but must not hide a duplicated
business mutation suite behind a compatibility label. Do not multiply every
viewport, theme, locale, actor and engine when representative coverage proves
the affected boundary.

- Desktop Chromium owns functional browser automation: mutations, permission
  presentation, confirmation, realtime/reconnect, printing, and durable effects.
  Other released browser/device projects own focused UI/UX compatibility for
  representative public and role surfaces, navigation, responsive layout,
  overflow, themes, and touch targets. Do not duplicate every business mutation
  in every engine. Exhaustive authorization remains in direct-API, policy, and
  integration suites.
- Test user-visible behavior. Use `getByRole`, `getByLabel`, visible text, and
  other accessible locators first. Use a stable `data-testid` only when no
  user-facing contract can identify the element. CSS/XPath selectors and DOM
  implementation details are prohibited in workflow tests.
- Use Playwright locators, auto-waiting, and web-first assertions. Arbitrary
  `waitForTimeout`, sleep, polling loops without a bounded domain condition,
  and force-clicking around product defects are prohibited.
- A release-gate workflow uses the real application API and its owned stores
  and services. Network interception or route mocking is allowed only
  in a separately named client-fallback/provider-edge suite; it cannot satisfy
  end-to-end, persistence, permission, tenant, queue, or realtime proof.
- Third-party systems not owned by the project may use a contract-faithful
  local stub at the approved adapter boundary. The evidence must name the stub
  and must not call that provider interaction production-proven.
- Fixture/API setup may create preconditions, but every action claimed as an
  end-user action must be performed in the browser. Reports must identify
  `fixture/API-seeded setup` separately from `browser-driven action`.
- Verify durable mutations beyond a toast. Assert the rendered outcome and,
  through an approved test helper or public/read API, the resulting database
  fact, activity record, job/outbox/event, or downstream state required by the
  workflow.
- Apply Section 13.1 command counts to every create, update and delete.
- Every important rendered action is exercised at least once in its allowed
  state and, where applicable, its disabled/denied state. Assert the exact
  destination, request count, visible state, focus behavior, and durable effect;
  opening a menu/dialog or observing a button is not proof that it works.
- Important long collections use enough deliberately uneven records to prove
  search, category/group discovery, deterministic sorting, pagination,
  back/forward restoration, responsive item alignment, and empty/error states.
- Use independent browser contexts and unique scope/actor/data identities
  per test or parallel worker. Tests must run alone, in any order, and in
  parallel without shared mutable seed state.
- Generate authentication state per actor/role in test setup. Never reuse an
  administrator session for a lower-privilege proof. Authentication-state files
  and credentials are ignored by Git, created per environment, access-limited,
  and excluded/redacted from artifacts.
- Page/feature objects may centralize stable user operations and assertions;
  they must not hide business expectations, add sleeps, or become a second
  application abstraction.
- The release plan selects browser profiles from the affected screen and flow
  contracts. It always includes the project's small critical release smoke and
  adds desktop/mobile compatibility only for affected surfaces or shared UI
  foundations. Device emulation proves the configured browser/viewport
  contract, not physical-device behavior.
- The full released workflow matrix runs only for an objective full-regression
  trigger and at the project's separately approved periodic baseline. A scoped
  release must still prove every affected workflow and the critical smoke, but
  it records unrelated actors, screens, and browser profiles as excluded rather
  than running them for ceremony.
- With framework retries disabled, capture original-attempt failure traces
  using `retain-on-failure` or equivalent bounded runner retention; do not use
  `on-first-retry`, which would produce no trace. Keep screenshots/video on
  failure as bounded CI artifacts. Redact tokens, cookies, authorization headers,
  personal data, payment data, and secrets before retention or sharing.
- Playwright framework retries are zero. The containerized matrix orchestrator
  may perform at most one infrastructure-only retry for diagnostic capture
  under the next rule. A pass only after that retry is `flaky`, not passing
  release evidence; automation must surface it and the skip/exception rule
  from Section 14.2 applies.
- A test assertion, expectation failure, timeout, product crash, or unknown
  failure must fail immediately and must never be reclassified as
  infrastructure merely to obtain a retry. Only an exact allowlisted
  browser-process termination may receive one diagnostic retry in a fresh
  browser process/container. That attempt does not replace the failed attempt.
- Persist clean evidence per released browser profile so a long matrix can
  resume after infrastructure interruption without discarding unrelated clean
  work. Each profile record must be bound to the exact maintained-content
  fingerprint and Git revision when available; name the exact configured
  project, cases/chunks, attempts, outcomes, timestamps, and redacted output
  digests. Reuse is allowed only for complete, single-attempt, clean profile
  evidence with exact current planned coverage. A partial chunk or smoke run
  cannot replace a broader selected scope; a complete focused profile can
  satisfy its declared scope. Stale records, missing selected cases, duplicate
  profiles, failures, and retry-only results cannot satisfy release evidence.
- The aggregate browser gate passes only when every browser profile selected by
  the release plan has exact current clean evidence. A later complete clean
  rerun of one selected profile may replace its failed/flaky record; the
  aggregate must be rebuilt and revalidated before the verification report can
  pass.
- Release proof runs against a production build or the same immutable
  container image intended for release, not only a Nuxt hot-reload server.
  Local interactive development may reuse an explicitly configured local
  server. Local-only evidence cannot satisfy a production claim; the named
  target still requires deployed-version and focused live proof.

#### Direct API automation rules

The five-field envelope/status assertions below apply to owned first-party
JSON application APIs. External providers and registered protocol-specific
endpoints are tested against their documented contracts and approved adapter
mapping; never rewrite or mock a provider into the internal convention. Keep
signature/raw-body, bodyless response, and delivery/acknowledgement proof where
those registered boundaries require it.

- Use isolated Playwright `APIRequestContext` instances for public,
  unauthenticated, and each authenticated actor/scope. Share browser cookies
  only in a test whose purpose explicitly verifies a browser-session boundary.
- Call the running `/api/...` endpoint over HTTP. Do not import a route handler,
  use case, repository, or Zod schema into a black-box API assertion to compute
  the expected result.
- Assert the exact five-field response envelope: `success`, `code`, `message`,
  `data`, and `request_id`; reject missing and unexpected top-level fields.
- Prove `HTTP 200 + success: true + code: 0` for real success and
  `HTTP 200 + success: false + registered non-zero code` for every expected
  validation, domain, permission, rate, and conflict result. Separately prove
  unexpected failures use HTTP 500 with the safe internal envelope and ERROR
  telemetry.
- Cover valid, missing, null, unknown, boundary, malformed, malicious,
  oversized, and duplicate input; tenant/host/actor mismatch; expired and
  revoked session; CSRF/origin; pagination limits/cursors; idempotency replay;
  stale version; and relevant concurrent requests.
- For each protected optimistic update, send two independently authenticated
  requests from the same starting revision and synchronize them at the actual
  write boundary where the harness permits. Assert one winner, handled stale
  loser, final revision/state, no duplicate activity/outbox/job effects, and no
  cross-scope existence leak. Sequential requests are only stale-version proof,
  not race proof.
- Assert `request_id` propagation/correlation, non-zero WARN observability, and
  safe redaction without coupling the test to volatile log wording.
- Verify the database/activity/outbox/job/realtime consequences and absence of
  partial writes for handled results and unexpected rollbacks. HTTP response
  assertions alone are insufficient proof of a durable command.
- Keep API test data isolated and deterministic. Cleanup must be scoped to
  test-owned identifiers; never run broad deletion against a shared or
  production database.

#### Accessibility automation

- Use one shared `@axe-core/playwright` fixture with the approved WCAG A/AA tag
  set and attach a redacted violation report on failure.
- Scan every important routed page plus material states revealed by dialogs,
  drawers, validation, menus, loading completion, permission results, and
  dynamic updates.
- Do not suppress a violation globally. A temporary exclusion names the exact
  rule/target, reason, owner, tracking reference, and expiry.
- Automated scans cannot satisfy keyboard, focus order/restore, screen-reader
  meaning, zoom/reflow, contrast-in-all-states, touch, or reduced-motion
  acceptance by themselves. Keep those manual evidence rows in the screen
  contract and release review.

### 13.4 Database and queue tests

Use the actual engine for each owned store. For native databases, verify
the platform schema, migration with existing data, interruption and recovery
under Sections 4.9 and 9.7–9.8. Exercise only supported modes. Reopen the
store after process death, failed upgrades and account changes. Prove pending
work survives cache eviction and cannot cross accounts. For queued writes,
lose the response after commit, edit the same record again and restart.
Prove the first command retains its ID and payload and takes effect once.
The second edit survives as a separate draft. Check reconciliation, revision
validation and fresh confirmation before the next submission. Include denial,
conflict and expired retry protection.

#### Server databases and queues

Apply these cases only to the corresponding owned services.

- Run integration tests against real PostgreSQL and Redis services.
- Apply migrations from empty and production-like states.
- Run `docs:data:check`, then prove implemented DATA/QRY/TX/MIG paths resolve to
  the actual Drizzle schema, committed migrations, repositories, and tests.
- Verify named constraints, FK update/delete behavior, transaction rollback,
  optimistic conflicts, and important concurrency invariants.
- Attempt direct cross-tenant inserts/updates/joins against every tenant-aware
  relationship and prove composite FK/unique rules, RLS, and server enforcement
  produce the documented result without a partial side effect.
- Execute important TX rows through commit, handled rejection, unexpected
  rollback, retryable serialization/deadlock, idempotent replay, and duplicate
  delivery cases; verify domain rows, `activity_logs`, outbox/job handoff, and
  cache invalidation stay consistent.
- Test each JSON contract with its Zod schema and PostgreSQL shape checks,
  including unknown keys, version compatibility, nulls, size/depth/count
  limits, redaction, and promoted-query fields.
- Connect as every production runtime PostgreSQL role and prove allowed and
  prohibited operations, schema ownership, default privileges, and safe
  `search_path`.
- Verify tenant-safe queries and every documented RLS policy or compensating
  application enforcement with wrong-tenant direct requests.
- Exercise expand/backfill/contract compatibility, migration drift, resumable
  backfills, partial non-transactional failure recovery, old/new app and worker
  compatibility, and production-like query plans.
- Exercise each important QRY row with representative tenant skew and row
  volume; verify deterministic pagination, maximum limits, serving index/plan,
  latency budget, and a safe plan-regression review boundary.
- Test connection-budget and timeout assumptions under the intended replica
  counts, including pool saturation, statement cancellation, lock waits, long/
  abandoned transactions, and graceful process shutdown.
- Verify cache loss does not corrupt durable behavior.
- Verify producer, worker, events, flow, and scheduler constructors resolve the
  same canonical environment prefix and registered queue name. Prove separate
  environment prefixes cannot see or operate each other's jobs.
- Verify an environment mismatch, unknown envelope version, missing tenant ID,
  or cross-tenant record fails before a side effect and emits the registered
  terminal event.
- Unit-test every job, deduplication, durable-idempotency, and scheduler ID
  builder for stable output, allowed characters, colon rejection, bounded
  length, hash behavior, tenant separation, job-name separation, and collision
  fixtures.
- Verify a retained job suppresses duplicates, including after failure,
  while distinct required revisions still run. After removal, prove durable
  idempotency still prevents a duplicate business effect.
- Verify each selected deduplication mode, TTL, replacement rule, tenant scope,
  telemetry event, and restricted manual-removal path.
- Verify job retry, stalled recovery, replay, duplicate delivery, scheduler
  overlap, durable idempotency, failure retention, and graceful worker shutdown.
- Load-test multi-tenant fairness, backpressure, priority starvation, tenant-
  local ordering controls, queue depth, oldest-job age, and recovery thresholds
  where those risks apply.
- Verify scheduler deployment is repeatable, does not duplicate schedules,
  reports drift, and removes only explicitly owned obsolete scheduler IDs.
- Do not call an in-memory mock proof of Drizzle, PostgreSQL, Redis, or BullMQ
  integration.

### 13.5 Realtime tests

When realtime is active, select only the approved transport, owned process
roles, and released clients. The WebSocket frame/ticket/gateway/Redis cases
below apply to WebSocket deployments; SSE uses its documented HTTP auth,
event framing, disconnect/resume/refetch, limits, and cancellation cases.
Flutter-specific cases apply only when that client consumes the transport.

- run shared valid/invalid JSON fixtures through the gateway Zod schemas, Nuxt
  client types, and generated/reviewed Dart model tests
- verify every frame kind/version, maximum size, unknown field/version,
  malformed JSON, unsupported binary frame, rate limit, and close-code contract
- test ticket expiry, single use/replay, logout/revocation, wrong actor/tenant,
  unauthorized subscription/command, origin policy, and direct protocol bypass
- prove durable commands call the same use case as HTTP and preserve
  authorization, idempotency, transaction, audit, request ID, result code, and
  warning/error semantics
- use real dedicated Redis in integration tests to prove delivery between at
  least two gateway replicas, while separately proving Pub/Sub interruption is
  recovered even when sockets stay connected and no later event arrives
- test duplicate, stale, out-of-order, missing-revision, offline, background,
  server-draining, expired-session, app-version, and protocol-version behavior
  in each active supported client
- load-test connection churn, steady connections, burst fanout, hot tenants,
  slow consumers, bounded buffers, heartbeats, Redis latency/outage, rolling
  deploy, gateway crash, and reconnect storms
- prove independent API and gateway scaling signals, health, drain, and shutdown
  in the target load balancer/runtime
- keep compression off in the baseline load test; if enabled, compare CPU,
  memory, latency, bandwidth, and decompression-abuse limits

An echo-server test alone is not realtime integration proof. A screenshot of a
live-looking UI does not prove cross-replica delivery, authorization, recovery,
or durable state.

### 13.6 UI evidence and workflow proof

Use one current evidence bundle with stable filenames and an index:

```md
## Screen review matrix

| Screen | Route | Actor | Viewports | Themes | States | Interactions | Review level | Evidence | Notes |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |

## Workflow proof matrix

| Workflow | Trigger | Server state change | Confirmation | Downstream proof | Environment | Status | Evidence |
| --- | --- | --- | --- | --- | --- | --- | --- |
```

Review levels:

- `Visual`: appearance only
- `Interaction`: behavior verified on the target platform
- `Data`: saved state verified
- `End-to-end`: continuous UI through the actual result and readback,
  including server, database, queue and downstream effects where applicable
- `Not tested`: in scope, reason and follow-up required

Do not combine screenshots from unrelated scenarios and describe them as one
continuous flow.

#### 13.6.1 Blocking UI composition contract and evidence

Every UI implementation, modification and source-grounded review automatically
selects the applicable composition rules. This is not dependent on the user
naming a skill. `UI-DENSITY-001` owns field sizing in Section 8.3.1;
`UI-RESP-001` owns layout/hierarchy in Section 8.8; `UI-ACTION-001`,
`UI-COPY-001`, `UI-CONTROL-001`, `UI-COLLECTION-001`, `UI-STATE-001`,
`UI-VISUAL-001` and `UI-ACCESS-001` retain their existing owners. This section owns their
composition enforcement, not a second set of design rules.

The project adapter discovers maintained paths from Git and the approved review
scope, and reconciles its screen/field registry and shared dependency graph
against source. Include templates, styles, tokens, localized content and
transitive shared consumers. Retain base-side mappings for removed/renamed
sources. Unknown paths, unbounded consumers or unregistered implemented screens
block dispatch until mapped. Explicit non-UI mappings explain their source-
grounded boundary. They cannot hide a UI component or stylesheet.
Follow every changed path mapped to a screen or shared
consumer even when its impact is labelled `documentation`. Correct the
classification for content shipped in the UI. Unrelated documentation
or server-only work selects no UI cases.

The locked package's `scripts/ui-composition-policy.mjs` is used by
`verification-policy.mjs`. Export `ui` schema version `1` in verification schema
version `3`. An equivalent project gate must pass the package's behavioral
fixtures, not merely print matching rule IDs. The runtime validator defines
these machine-readable fields:

- `paths`: unique project-relative `path`, `reason`, direct `screens` IDs and
  `consumers` paths. The guard follows shared consumers transitively, deduplicates
  screens and rejects missing edges. For projects with web screens, Nuxt
  catalogs under `i18n/locales/` must reach web evidence. Each affected
  Flutter view, page, screen, widget, app shell and UI ARB catalog must
  reach a native screen, even when
  a sibling consumer already does. Test adapter discovery with a shared widget,
  a localized ARB and a non-UI Dart repository. The adapter must reconcile
  actual imports and custom paths beyond the guard's conventional paths.
- `screens`: stable `id`, `route`, `actor`, `task`, `platform` (`web` or
  `native`), `desktop_supported`, `primary_action`, `width_strategy`, `hierarchy`,
  and `supporting_regions` with `id`, `purpose`, `sizing`. Use an explicit
  reason for no primary action; do not invent one to complete the contract.
- For secondary information, the existing `hierarchy` and
  `supporting_regions[].purpose`/`sizing` explain the Section 8.8.5 placement
  decision and reference the authored content contract for count scope and
  timestamp meaning. No additional export schema is needed. Missing purpose
  or sizing blocks planning; vague declarations cannot substitute for the
  source-backed contract or the named composition review.
- A bounded shared-region contract declares optional `scope_sources`: a
  nonempty list of exact mapped source paths whose changes it covers. Omitting
  it means the contract covers the complete mapped screen, not merely a dialog
  photographed on that route. The guard evaluates every initiating changed or
  reviewed source independently. A dialog-only contract cannot approve changes
  to its parent page, another shared dependency, or a mixed task containing
  either. Full review requires complete-screen coverage; scoped evidence is
  supplementary, never a substitute. Do not widen this list to bypass missing
  coverage: the adapter and reviewer reconcile its declared region with source.
  For example, a shared confirmation dialog may be reviewed on two consuming
  routes without claiming either route's unrelated editing form was tested.
- `fields`: stable `id`, `meaning`, `value_kind`, `value_limit`, `format`,
  `unit`, `width_strategy`, and `inspection`. Use `none` where units do not
  apply. Long titles and URLs may have wide budgets; short numeric fields
  require their own deliberate strategy rather than a universal maximum.
- For form example checks, declare `screen.format_examples` as an empty
  array by default. Each permitted exception under Section 4.7 has the
  field's `id`, the approved localized content `key` and a `reason` naming
  the ambiguity. Allow at most one per field. An approved example is optional.
  Never create content to populate this list.
- `cases`: stable `id`, `state`, `fixture`, `locale`, `theme`, `viewport`
  (`kind`, `width`, `height`), `max_content_width`, and `field_widths` mapping
  each visible field to a positive `{min, max}` budget. Explicit `hidden_fields`
  lists conditionally absent fields, with `visibility_reason` when nonempty;
  budgets and hidden IDs together cover every registered field without overlap.
  This permits real loading/permission states without inventing visible inputs.
  Fixtures cover representative content, maximum permitted values and long
  localized labels/errors. Use
  `representative`, `maximum-values`, `long-labels-errors` for these categories;
  additional named state fixtures are allowed. Include every relevant state
  identified in the screen contract, not only its happy path. `states` lists
  that complete relevant set; an uncovered state blocks planning.
- Cover the three content fixtures in both light and dark for each required
  kind. Web requires `phone` (320–430 CSS pixels), `desktop` (1280–1919) and
  `wide-desktop` (1920 or wider). Across those cases include phone widths
  **320 and 375** and desktop **1440**. Include `tablet` (431–1279) at
  **768 and 1024** at least once each with a short edge greater than 430
  CSS pixels for both samples. Distribute exact widths across the
  fixtures and themes. For example, use 320 for long errors, 375 for typical
  content, 390 for maximum values and two targeted tablet cases. This covers
  the minimum in 20 cases per selected web screen. Add affected states and
  layout transitions by risk, without multiplying every combination.
- Native `phone` cases require portrait dimensions (height greater than
  width). Cover at least two distinct widths (320–430 logical pixels)
  across the six required phone examples. Distribute compact and
  large widths across fixtures and themes. Only supported native desktop
  surfaces require desktop and wide-desktop matrices. On either platform,
  `phone-landscape` is wider than tall with a 320–430 short edge. It
  supplements the required cases.
- The complete catalog above remains mandatory. For the L1 exception below,
  filter execution only after validating that catalog.
- `checks`: registered rendered-test command IDs. The guard selects these
  automatically alongside existing per-path checks, never an unrelated full
  suite. Web checks must declare their actual browser runs; native checks use
  their native harness and declare no browser runs, including in nested
  wrappers. The adapter verifies the actual runner. The verification plan's
  `ui.checks` lists the selected rendered commands and their nested children.
  Use the returned `rules` or `--ui` to read the owning modules.
- `exceptions`: narrowly scoped `id`, `case_id`, `criterion`, `target`,
  `reason`, `approval`, `status: approved`, `reviewer`, `contract_ref` and
  `alternative`. Only explicit field-width, content-width or touch-target
  alternatives can override those measurements. A `touch-target` exception
  also requires a finite positive numeric `min_touch_target` in platform
  units. Allow at most one per screen case. No exception waives current
  evidence, visual review, readable meaning or authorization.

##### Isolated cosmetic changes

For an existing screen in `changed` mode, the adapter may export `ui.cosmetic`
when the diff proves a local spelling, color or spacing correction with
unchanged meaning, behavior, layout structure, accessibility and permissions.
Use one directly mapped changed `path`, one screen, one affected `locale`,
`kind` (`copy`, `color` or `spacing`), a source-based `reason`, an approved
`reference` and unique `case_ids` from that screen. No shared consumers,
other changed files, review paths, release or full mode. Additional runtime
checks outside the screen runner need registered inputs covering that path.
The adapter checks the diff, translations and conditional rendering. A file
extension or the author's label cannot establish eligibility.

Run only the returned cases. Include every registered state, both themes,
long labels/errors on the narrowest phone and representative content on
desktop (phone on a phone-only client). For example, a corrected English
label can use a 320px light error case and a 1440px dark ordinary case if
both show the actual correction and cover the states. Add any affected
parent size, input mode or contrast risk. Keep all measurements and personal
before/after review for each case. Never count a hidden or substituted label.
If the change affects other locales, relies on a shared token, changes an
action or its consequences, or reveals a wider defect, remove `ui.cosmetic`
and replan. Invalid selections block dispatch. Without this option the full
screen matrix applies. A focused pass proves only the selected cases.

Store transient `ui.evidence` outside maintained source. Each record binds
`screen`, `case_id`, `contract_digest` returned by the plan, route, actor, state,
fixture, locale, viewport, theme, `runner`, `recorded_at`, `status` and `bindings`
for candidate content/context/environment. `changed` evidence survives a commit-only transition
with identical content; release evidence also binds revision and artifact,
and postdeploy evidence binds deployment identity. Set `dispatch_phase` to
`predeploy` or `postdeploy` for release UI completion even when validating
saved evidence without dispatching commands. `applied_exceptions` names
only approved exception IDs for that exact case; omitting it applies none.

Each record includes hashed regular-file `measurement_artifact` and
`screenshot` references (`path`, `sha256`). Supply a PNG, JPEG or WebP capture.
The gate checks the image container by its bytes. The reviewer must open
the image, confirm it renders and match it to the declared case. File
signatures alone cannot establish what was displayed.

The measurement JSON uses schema version `1` and includes actual
`content_width`, `field_widths`, `hidden_fields`
(exactly the IDs verified absent, with widths only for registered visible fields),
`page_overflow_px`, `min_touch_target`, and assertions for `labels_readable`,
`values_inspectable`, `errors_readable`, `keyboard_operable`,
`focus_order_correct`, `actions_order_correct` and `no_overlap`.
Collect actual results independently of the budgets. On every viewport,
report the smallest usable target dimension across both axes after clipping
(44 CSS pixels on web, 48 logical pixels on native). Apply a different
minimum only when the case cites that exact approval ID in
`applied_exceptions`. For an approved minimum of 36, a measurement of 36
passes and 35 fails. Missing or zero measurements always fail.

Exercise the real controls. Check local clipping and obstruction against
the actual parent, scroll area and fixed layers. A nominal button box or zero
page overflow can conceal a lost action. Follow legitimate scroll or reveal
paths before measuring. Fail `no_overlap` for clipped required actions even
if the remaining target meets the size floor. Fail `keyboard_operable` for
hidden focus or unreachable recovery. On editable screens, induce a real
validation error with long copy, follow focus and correct it with the
on-screen keyboard open on supported touch targets. Check that the draft,
message and next action remain reachable. A resized browser is a layout
probe only. Report untested device or keyboard behavior as unverified.

For adaptive changes, resize the running screen across the affected
transition and rotate where supported. Start with a task in progress,
such as editing a field on the second tab. Verify that authorized drafts,
filters, focus and scroll position survive. Record the interaction in the
screen review matrix. Separate captures alone cannot demonstrate continuity.

For affected controls, test the relevant paths by touch and keyboard.
Check that a row's selection, menu and icon actions reach only their named
targets. Verify tooltip and spoken context, menu dismissal and focus return
after Cancel. Exercise direct entry, Back, a reordered or revoked tab and
delayed panel loading. Confirm that hidden items, badges and panels reveal
no restricted information. Use the existing state cases and rendered checks.

On affected Flutter forms, exercise visible and system Back, supported
gestures and tab changes with a draft and during a save. Check that Cancel
keeps the edits, a clean exit needs no warning and a pending save cannot
be submitted twice. Verify the blocker also covers open root dialogs.

For locale switching, change language with a draft and a validation error
visible. Check the picker, dates, numbers, labels, errors and spoken names
update together. Keep the selected calendar values, business zone and
submission unchanged. Check preference restoration and account changes.

When the screen declares `format_examples`, the measurement artifact for
each case must include its own `format_examples` array. Collect one row per
observed example, including placeholders and helpers. Use the field `id`,
actual content `key` and a measured `visible_while_editing` boolean. Keep
duplicates for detection. Use an empty array only when none were observed.
Collect from the rendered form with controlled inputs, independently of the
allowlist. Exclude user values and translator-only examples. Reject unapproved,
duplicated, hidden-field or disappearing examples. A missing declaration
never authorizes a reported example. If both arrays are absent, no automated
example comparison occurred. The content review below still applies.

`visual_review` names `reviewer`, `reviewer_kind` (`human` or `agent`),
`reviewed_at`, `notes`, `status` and `criteria` for `field_sizing`, `hierarchy`,
`supporting_regions`, `empty_space`, `copy_relevance`, `action_meaning`,
`grouping`, `typography_density`. It binds the inspected measurement and
screenshot values as `measurement_sha256` and `screenshot_sha256`. The review
cannot predate the capture. The reviewer must actually inspect the rendered
composition and report findings; an agent review is labelled as such and never
substitutes for separately required human accessibility/product approval.
Automation can check that a named review exists, not prove subjective quality
or establish that a forged declaration is truthful. Protect runner/reviewer
provenance in the project's evidence system.

Use the screen review matrix for the comparison under Section 17. Match
actor, fixture, state, locale, theme, parent size and input mode. Inspect
both the original and final rendering against the approved reference. For
new work name the reference used in place of a previous screen. For a
read-only review compare the current screen with its reference. If required
evidence is unavailable, record the gap and withhold the affected claim.
In existing review notes, link the comparison and report the first task,
visual hierarchy, spacing, component consistency, action visibility and
any defect and retest. Keep useful separation between unrelated tasks.
Reject a layout that buries the task under redundant panels or crowds
labels, values or controls to save space. Only the final candidate's
artifacts count toward completion.

For `copy_relevance` and `action_meaning`, use the questions in Section 17
and compare visible labels with computed accessible names or native semantics.
Check a familiar action and an unfamiliar decision when both are affected.
Keep useful guidance, constraints and consequences visible. Reject duplicate
instructions, invented values and leaked technical wording. Check empty,
focused, typed, invalid and corrected states. On submit, verify focus reaches
the first invalid field and its correction is announced once. Check long
translations with enlarged text and the keyboard open on a narrow phone.
Record the affected surface and justify any format example in the existing
notes. Source checks can detect unresolved keys and fixture imports. A word
list cannot judge whether a sentence helps the reader.

For collection, workspace-navigation, and realtime surfaces, the named review
also verifies these applicable acceptance points through the existing
`hierarchy`, `copy_relevance`, `action_meaning`, and `grouping` criteria:

- pagination reflects actual navigation. Check zero, single-page, multiple-page
  and cursor results. Verify the summary, recovery action and visible focus
  after navigation or filtering
- default/healthy states stay implicit when they do not change meaning or
  action, while exception states remain understandable without color
- the first phone viewport exposes the primary task after required scope and
  safety context rather than repeated normal state or low-priority explanation
- an entity-scoped workspace preserves a clear hub, authorized sibling tasks,
  and explicit parent exit without silently selecting another entity
- realtime recovery labels match the implemented operation, and every active
  actor/channel/resource subscription has direct allow and denial proof

Project adapters keep regression fixtures for these behaviors. A passing
fixture includes a legitimate mixed-state comparison or audit view where an
explicit normal state is useful. Failing fixtures include repeated ordinary
badges in a homogeneous task list, a primary task displaced below non-material
content, lost workspace scope, and a `Refresh` action that claims to repair a
disconnected subscription without reconnecting and resubscribing. Tests must
exercise planner selection and completion behavior rather than search for the
wording above.

For secondary-information changes, the existing `supporting_regions`,
`hierarchy`, `copy_relevance`, `action_meaning`, and `grouping` review criteria
cover Section 8.8.5. Record the inspected placement and any findings in review
notes. A failed or pending criterion blocks completion even with valid geometry
and zero overflow. Keep fixtures that reject such a review for redundant
metadata-only panels or concealed required actions, and accept a compact
integrated/disclosed summary and a justified comparison dashboard.

The affected rendered check exercises any disclosure by keyboard and touch,
including dismissal/focus return, readable long values, loading/stale states,
and visible consequential state outside it. Compare counts and timestamp labels
with the authoritative scoped result. The package checks evidence structure
and verdicts, not whether an arbitrary card is useful; the project runner and
reviewer supply that proof. This does not select unrelated application flows.

Run `node <locked-skill>/scripts/verification-policy.mjs <plan.json>
--ui-complete <artifact-directory>` during `verification:check` and the UI
completion aggregate, after automated checks and visual review. Export the
current command results in `evidence` and the inspected cases in `ui.evidence`.
Remove the earlier dispatch request (`requested_checks`) from this export.
For each selected screen require current passing proof for its rendered
commands, nested commands and prerequisites under Section 13.7.2. Exclude
unrelated checks. Before deployment, exclude future postdeployment commands.
Each screen still needs at least one rendered check that can run in this phase
or earlier. A future check alone cannot prove a screen ready now.
A newer failure invalidates an earlier pass even if the captures still match.

Planning may show pending evidence. Completion exits nonzero for missing,
failed, pending, stale, malformed or mismatched evidence, missing artifacts,
symlinks/hash drift, geometry outside approved budgets or failed visual criteria.
Zero overflow, approved components, screenshots or successful automation alone
cannot complete a UI task. This gate is UI-scope proof, not a whole-product
release approval. A review may finish with findings; it must not label those
screens verified while findings remain open.

The UI command reports `not_applicable` with a reason and activation trigger
when the supplied mapping selects no screens. This exits successfully for
non-UI work. If a UI review was intended, fix the mapping or `review_paths`
before claiming any coverage. Only `scope_complete` covers selected screens.
The `format_examples` summary counts passing cases per screen. `compared`
includes a measurement comparison and `manual_only` relies on the visual
review alone. Failed cases stay in `failures`. Neither count establishes
that all authored messages or supported languages were reviewed.

### 13.7 Nuxt/server command surface

Every Nuxt project exposes the applicable scripts below. A platform-specific
wrapper such as Make may call them, but preserves applicable canonical names.
Record inactive profile/capability commands as N/A in the command registry;
do not create fake success scripts, workers, databases, or browser projects to
satisfy this catalog. Flutter-only projects use native equivalents for the
shared documentation, planning, freshness, and release obligations.

| Script | Responsibility |
| --- | --- |
| `dev` | Start Nuxt development. |
| `typecheck` | Nuxt/Vue TypeScript validation. |
| `lint` / `lint:fix` | Check/fix source rules. |
| `test:unit` | Fast Vitest unit suite. |
| `test:integration` | PostgreSQL, Redis, route, and queue integration suite. |
| `test:component` | Browser/component tests. |
| `test:api` | Playwright direct-HTTP API contract and black-box integration suite. |
| `test:e2e:smoke` | Small Playwright desktop-Chromium functional suite plus a representative mobile UI/UX compatibility check for fast feedback. |
| `test:e2e` | Complete desktop-Chromium functional profile plus focused Firefox, WebKit, Mobile Chrome, and Mobile Safari UI/UX profiles. |
| `test:a11y` | Playwright plus `@axe-core/playwright` automated accessibility suite. |
| `deps:check` | Validate the Section 3.8 approved-dependency registry, selected lockfile, deprecated/forbidden/duplicate-concern packages, license/security policy, and unused direct dependencies. |
| `i18n:check` | Check supported and default locale policy and locale sources. Apply Section 13.1 catalog checks before fallback can mask missing or extra keys. |
| `standards:check` | Enforce stack exclusivity, layer/import boundaries, forbidden client/server crossings, temporal-presentation boundary/raw-fallback rules, Tailwind application allowlist, generated-code drift, focused-test/TODO exception format, and other machine-checkable project rules. |
| `docs:check` | Aggregate applicable documentation checks under Section 4.15. Declare its children and select individual checks for narrower work. |
| `docs:book:generate` | Idempotently create missing skeletons and update marked manifest-derived regions. |
| `docs:book:check` | Enforce the complete lifecycle, minimum-content, manifest, schema, header, evidence, ordering, placeholder, and navigation contract from Section 4.15. |
| `docs:links:check` | Validate repository-relative documentation and evidence links. |
| `docs:traceability:check` | Validate stable IDs and high-risk requirement coverage. |
| `docs:data:check` | Validate the database chapter catalogs, per-table contracts, stable references, tenant/activity coverage, implementation paths, and evidence status. |
| `docs:ui:check` | Validate the active screen registry and strict screen/flow contracts from Sections 4.8 and 8.9. |
| `db:generate` | Generate reviewed Drizzle migration SQL. |
| `db:migrate` | Apply committed migrations. |
| `db:check` | Verify applied migration history, schema drift, required objects/constraints/policies, and runtime-role access against the selected environment. |
| `worker` | Run BullMQ workers. |
| `realtime` | Run the dedicated WebSocket gateway when this project owns one under Section 10.8. |
| `scheduler:sync` | Idempotently upsert approved job schedulers. |
| `build` | Production Nuxt build. |
| `preview` | Run the production build locally. |
| `release:plan` | Compare the exact accepted/deployed base revision with the candidate and produce the risk-scoped release commands, universal release baseline, target environment, live checks, exclusions, and full-regression decision. |
| `verify` | Aggregate the current candidate release evidence selected by `release:plan`; it does not rerun unrelated suites. |

Every release runs one phase-aware universal baseline. Before deployment it
checks the contract, candidate and lockfile integrity, secret/configuration
shape without revealing values, production build or immutable-image creation,
image/runtime smoke, dependency-readiness preflight, and recovery/rollback
preconditions. After deployment it confirms the exact deployed revision/image,
live dependency health, and the target's small critical smoke. Add lint,
typecheck, documentation, dependency, migration, database, security, API,
browser, accessibility, queue, realtime, files, payment, printing, performance,
recovery, and manual proof only when the candidate diff, a demonstrated
dependency, a focused failure, or an objective full-regression trigger selects
that boundary. Full-regression mode runs the complete active command set that
is eligible under Section 13.3's browser policy; it does not enable unapproved
secondary-browser functional commands.

Release phases are strict, non-overlapping dispatch boundaries:

1. During implementation, run the selected content-bound changed-scope checks
   once. Before commit or push, review repository status and the intended source
   and staged diff. That is a source-review transition, not test dispatch. When
   the reviewed bytes and relevant command/context fingerprint are unchanged,
   carry the evidence forward; do not rerun it. If the review finds a concrete
   uncertainty, changed boundary, or hook/generator edit, record the reason and
   run only the smallest focused check that resolves it.
2. Before deployment, run only missing candidate-, image-, target-, or other
   predeployment-bound gates. Promoting content-identical proof to the exact
   candidate must not replay the application suite that produced it.
3. Deploy the exact verified candidate.
4. After deployment, run only the postdeployment baseline and affected live
   workflows that require the named deployment. Do not repeat local,
   changed-scope, build, preflight, or predeployment suites.

A postdeployment dispatch must refuse to start while required predeployment
evidence is missing; it must not repair that gap by rerunning earlier-phase
commands after deployment. Return to the applicable earlier phase only when a
maintained-content, command, relevant context, candidate, image, target, or
evidence-status change invalidates its proof, or a focused failure reveals a
new affected boundary. Record that reason. A check with the same command in two
phases is invalid unless the postdeployment form asserts a distinct live-target
property that cannot be proven before deployment.

#### 13.7.1 Executable rule and completion contract

Normative prose is not an enforcement mechanism by itself. Every generated
project must materialize applicable **must** and **must not** rules as
policy-as-code so that forgetting a rule causes a failed command instead of a
late review discovery.

The project must maintain a versioned machine-readable gate manifest in
`quality/project-gates.json`, or an equivalently validated format. It must:

- give each material rule a stable ID such as `GOV-EXEC-001`,
  `UI-RESP-001`, `API-CONTRACT-001`, or `DATA-MIG-001`
- link the rule to its canonical guideline or project-book source
- state severity, active profile, applicability, and changed-path selectors
- classify evidence as `automated`, `manual`, or `not_applicable`
- for `automated`, name canonical package scripts and maintained evidence files
- for `manual`, keep only the stable owner, review criteria, canonical evidence
  source, and release impact in the tracked manifest; store candidate status,
  reviewer, date, immutable revision/fingerprint/image digest, and hashed
  evidence references in an ignored or external release-evidence record
- for `not_applicable`, record the exact reason and activation trigger
- map every screen registry entry marked `Implemented` to maintained browser,
  native integration/device, API, component/widget, accessibility, or approved
  manual evidence for that screen's platform
- define deterministic command order for changed-scope, risk-scoped release,
  and full-regression verification

Reserve these baseline rule IDs in every newly generated project. An applicable
row maps to automated/manual evidence; a conditional row may be
`not_applicable` only with the Section 1.1 reason and activation trigger:

UI IDs express shared user outcomes with platform-specific realizations. The
web details in the table use Sections 8 and 7.9; native rows use GDL-053's
widgets, logical-pixel targets, focus/semantics, temporal adapter and Flutter
evidence. Do not apply CSS pixels, shadcn-vue components, browser runners or
web format strings as native implementation requirements. API-only services
mark UI rules N/A rather than generating a screen to satisfy them.

| Rule ID | Required contract |
| --- | --- |
| `AGENT-DECISION-001` | For new high-level decisions, review the applicable comparison, recommendation and user approval under Section 17. Use the existing proposal and decision as manual evidence. |
| `DOC-BOOK-001` | Manifest-driven complete project book, canonical ownership and vocabulary, chapter metadata/navigation, minimum-content contracts, cross-document links, stable traceability, and executable integrity checks. Stateful workflows document every state and transition rather than expanding only one exceptional state. |
| `DATA-DOC-001` | Human-readable database contract reconciled with the canonical schema: complete table catalog; DATA/scope/lifecycle/TX/QRY/MIG coverage; per-table what/why/when/how, full field dictionaries, relationships, constraints, indexes, lifecycle, examples, and evidence; every current table and column checked against source. |
| `NATIVE-STORAGE-001` | For Flutter device storage, select the smallest store for the approved behavior under Section 9.7. Check isolation, persistence, migration and recovery where applicable under Sections 9.8 and 13.4. |
| `UI-VISUAL-001` | Default approved component system, semantic tokens, light/dark/system themes, layout-only utility CSS, icon/image rules, and no page-local visual system. |
| `UI-DENSITY-001` | Compact readable visual density, natural-width desktop actions, deliberate mobile width, at least 44×44 CSS-pixel web targets at every width, and at least 8 CSS pixels between adjacent targets where accidental activation is possible. |
| `UI-AUDIENCE-001` | Correct audience/surface and server-authorized actor/scope/capability/state projection for records, fields, actions, options, facets, suggestions, counts, summaries, existence signals, links, exports, and drill-downs; bounded cross-boundary accountability with identity redaction; shared components never become authorization boundaries. |
| `UI-ACTION-001` | Prove the outcome of each important action and dismissal. Check safe keyboard order, phone priority, inline-end placement where space permits and stacking in narrow containers under Section 8.11.2. Verify actionable feedback under Section 8.11.3. |
| `UI-COPY-001` | Apply Section 4.7 to visible and accessible text, canonical actor and product terms, guidance for unfamiliar tasks, verified outcomes and safe recovery in every affected locale. |
| `UI-CONTROL-001` | Exercise the controls selected under Sections 4.8, 8.12 and 9.6. Check input fidelity, read-only and disabled states, draft versus saved changes, and icon actions. For choices test the nine-to-ten boundary, remote and name/code lookup, loading, no matches, disabled options, clearing, keyboard and touch. |
| `UI-COLLECTION-001` | Search/group/filter/sort/pagination, stable item anatomy, exceptions-first state presentation, restoration, and uneven-data proof for growing collections. |
| `UI-RESP-001` | Phone-first continuous reflow with the primary task in the first phone viewport, bounded scroll ownership, persistent scope-aware navigation, menu and tab transitions, theme, zoom, keyboard, touch and viewport evidence under Section 13.6.1. |
| `UI-STATE-001` | Loading, empty, populated, denied, expired, conflict, unexpected-failure, destructive, pending, and recovery states are designed and exercised where applicable. |
| `UI-ACCESS-001` | WCAG 2.2 AA semantics, names, focus, keyboard, reflow, contrast, live regions, touch, reduced motion, component evidence, and rendered accessibility evidence. |
| `TIME-PRESENTATION-001` | Verify Section 10.1 local fields, UTC instants, authoritative zones and localized display using Section 13.1 fixtures. Enforce one formatter per client and reject implicit host-zone conversion and raw display fallback under Sections 7.9 and 9.6.2. |
| `DATA-CONCURRENCY-001` | Scoped revision predicate, handled stale result, winning-only effects, UI recovery, and independent-client race proof. |
| `DATA-REFERENCE-001` | Referenced-record lifecycle analysis, explicit move/preserve/block/cascade classification, authoritative preflight, valid replacement resolution, concise no-suitable-target recovery guidance without an invented fallback, atomic revalidation and mutation, preserved history, winning-only effects, and rendered recovery proof. |
| `PRODUCT-COPY-001` | Check the approved facts, terminology, actual outcome, audience and recovery across affected languages and channels under Section 4.7. Inspect generated outputs with controlled data. |
| `LOG-DIAGNOSTICS-001` | For affected operational events, prove the source, useful diagnosis, severity, correlation, write outcome, redaction and recovery under Section 12. Verify activity history independently when applicable. |
| `API-CONTRACT-001` | Validate owned endpoints against Section 10.1 and external integrations against their approved contracts. Check authorization, payloads, result semantics, errors and applicable durable effects. |
| `FILE-LIFECYCLE-001` | For managed files, verify authorized transfer, validation, publication, retrieval, retention, deletion and interruption recovery under Section 10.9. |
| `AUTH-SESSION-001` | Exact per-actor credential, session/device counting, replacement, recovery, revocation, isolation, and race behavior. |
| `ENTRY-SHARE-001` | Conditional canonical entry registry, locator/proof separation, host trust, revocation, and share/open/QR proof. |
| `COMMERCIAL-001` | Conditional offering-versus-assignment model, effective period/status/limits, versioning, authorization, and audit. |
| `AI-GROUNDING-001` | For source-grounded AI behavior, verify source authority, access, semantic selection, provenance and the final result under Section 13.1.1. |
| `PERF-EVIDENCE-001` | For performance and capacity claims, compare matched observations and check per-operation outcomes under Section 14.6. |
| `VERIFY-SCOPE-001` | Risk-scoped verification records change impact, selected and excluded evidence with reasons, safe-fallback review, stepwise expansion, release base/candidate/target context, universal release baseline, and objective full-regression triggers. Release status alone never selects every suite. |
| `VERIFY-CLAIM-001` | Completion and readiness answers lead with an unambiguous scope-bound yes/no; scope-complete requires current candidate and environment evidence with no failed, skipped, stale, pending, not-tested, or open boundary and never implies zero defects. |

`contract:check` must reject a missing applicable baseline row, a duplicate ID,
an active capability marked N/A, an applicable `UI-*` baseline rule below blocking
severity, or a rule that names no executable/manual evidence path.

The repository must expose and enforce:

| Script | Contract |
| --- | --- |
| `contract:check` | Validate the gate-manifest schema, unique rule IDs, canonical sources, root `AGENTS.md`, applicable profiles, required package/Make/CI surface, command references, screen-evidence coverage, and manual/N/A evidence structure. |
| `rules:plan` | Before editing, accept explicit anticipated project-relative paths and merge them with current maintained changes; after editing, inspect the actual worktree. In both modes print the exact applicable rule IDs, automated commands, and unresolved manual evidence. Unknown or uncovered maintained paths select the safe full-rule fallback. |
| `release:plan` | Require an exact accepted/deployed base revision, candidate revision, and target environment; inspect their complete diff, merge all affected verification slices with the universal release baseline, record exclusions, and fail closed when impact or baseline identity cannot be resolved. Release status alone must not select full regression. |
| `check:fast` | Run the deterministic fast feedback subset. It must include `contract:check`; it is not release evidence. |
| `verify:changed` | Run the union of automated gates selected by `rules:plan`, fail on missing evidence mappings, and write a changed-scope verification report. |
| `verify:automated` | Refuse a dirty maintained checkout, require `release:plan`, reuse current content-identical changed evidence, run the pre-deployment universal baseline and only missing selected automated release gates, and write revision/fingerprint/image/environment-bound candidate evidence before dependent human approval. In full-regression mode, run the complete active command set eligible under Section 13.3's browser policy. |
| `evidence:init` | After the candidate image exists, initialize an ignored/external evidence bundle bound to the exact revision, maintained fingerprint, and immutable image digest; refuse overwrite. |
| `evidence:check` | Fail when an applicable release-blocking gate is missing, pending, stale, malformed, unowned, targets another candidate, or lacks a regular non-symlink evidence file with a matching SHA-256 digest. |
| `verification:check` | Confirm the latest successful report matches the current maintained-project content fingerprint. For `changed` evidence, a commit-only transition with identical content remains valid; candidate `release` and `full` evidence also require the exact revision. |
| `verify` | Perform the fast final aggregation without rerunning suites: require the current candidate `release` report, or a `full` report when full regression was selected, complete applicable candidate-bound manual evidence, and deployed-target evidence for the post-deployment universal baseline plus affected live workflows. |

`check`, if retained for compatibility, must alias `check:fast`; it must never
be described as the release gate. `make release-plan`, `make verify-changed`,
`make verify-automated`, and `make verify` must invoke the canonical scripts in
the documented environment. Automated runners may produce changed/release/full
artifacts, but a release system must supply the applicable external manual
evidence before the aggregate gate. The required automated status must contain
the universal baseline and every selected affected boundary; a smoke-only job
is insufficient.

The pre-edit rule plan and post-edit worktree plan are separate gates. Planned
paths prevent an agent from beginning without the applicable acceptance rules;
the final worktree plan catches scope growth and generated or supporting files
that were not anticipated. A planned-path argument must never hide existing
maintained changes, and the final verification selection must use the actual
maintained worktree rather than the earlier estimate.

Each verification report must record at least:

- schema version, mode (`changed`, `release`, or `full`), project and environment
- exact maintained-content fingerprint and Git revision when available
- selected rule IDs and ordered commands
- start/end time, command exit status, and report outcome
- unresolved manual or not-tested boundaries
- for release mode, the exact accepted/deployed base revision, candidate
  revision, target environment, complete-diff digest, universal baseline,
  affected slices, excluded suites with reasons, and deployed revision/image
- for a browser-matrix command, the aggregate profile evidence or an immutable
  reference to it, including content/revision binding, exact profile/case
  coverage, attempt count, failure classification, and clean/flaky/failed
  outcome; a command exit code alone is insufficient

Generated reports are build evidence, not canonical documentation. Keep them
under an ignored artifact directory unless the approved evidence system
publishes immutable redacted artifacts. A report is stale immediately after
maintained project content changes. A previous report, screenshots from another
revision, a partial command, smoke tests, or an agent's recollection must not
satisfy the current completion gate.

The maintained-content fingerprint covers the complete maintained project,
including tracked files and non-ignored untracked files, rather than only the
current Git diff. A `changed` report records the Git revision as provenance but
freshness is decided by that complete content fingerprint. Committing exactly
the verified content therefore preserves the report and must not cause a test
rerun. Editing, adding, deleting, regenerating, or replacing any maintained file
changes the fingerprint and invalidates the report. Rebuild that report
from the current plan. Section 13.7.2 allows independent checks with proven
identical inputs to contribute to this new report. Candidate `release` and
`full` reports, candidate-bound browser evidence, and image evidence remain
strict: both the content fingerprint and the exact candidate Git revision must match.

Never commit candidate approval fields into the manifest they approve: that
commit changes the candidate revision and makes the evidence stale. Keep the
manual bundle outside maintained fingerprints, bind every attachment by hash,
preserve it from generic cleanup commands, and archive the completed record plus
its own reported digest with the go/no-go decision. Full automation must finish
before an operations reviewer can approve that automation; therefore projects
must use the two-stage `verify:automated` then `verify` workflow rather than a
single circular command that requires its own result in advance.

The changed-path planner is a planning aid, not permission to omit fixed
cross-cutting invariants. Any UI change must select shared rendered invariants
for supported viewports, scroll ownership, overflow, themes, interaction
targets, accessibility, and relevant states. Any protected API/data change
must select envelope, validation, authorization, persistence, activity, and
isolation gates. A scoped release always runs its universal release baseline
plus the union of affected slices. Only a recorded full-regression trigger runs
the complete active command set.

#### 13.7.2 Risk-scoped verification selection

`VERIFY-SCOPE-001` makes **risk-scoped** verification the default for ordinary
work. Before a test command starts, the rule plan and changed-scope report must
record:

- the change classification and exact changed behavior or contract
- affected actors, surfaces, capabilities, trust boundaries, and downstream
  consumers
- realistic regression risks, selected commands and evidence with a reason for
  each, and materially related suites deliberately excluded with a reason
- whether full regression is required and the exact trigger when it is

Classify by what can fail, regardless of line count. Record the level in
the existing scope decision. Preserve explicit user, repository, CI and
release gates. For a read-only question, inspect existing
evidence first. Run a check only to answer a specific unresolved question.

| Level | Change | Smallest sufficient proof |
| --- | --- | --- |
| L0 | Documentation with no runtime effect | Check affected facts, links and any generated contract. |
| L1 | Isolated cosmetic correction | Relevant static checks and the affected rendered states under Section 13.6.1. |
| L2 | Local logic or behavior | Nearest meaningful regression and the actual affected boundary, including relevant failure and recovery. |
| L3 | Shared behavior, access, data or consequential effects | Trace consumers. Exercise relevant allowed and denied paths, durable results and recovery. |
| L4 | Full regression | Record an objective trigger below and cover the active scope. |

For each command, name the failure it could catch and the changed input or
required gate that selects it. Use the cheapest reliable existing test that
covers it. Resolve wrappers to their actual children. If a filter matches
nothing, confirm discovery and coverage before accepting the result. A
failure first justifies reproducing and diagnosing that failure. Add checks
only when evidence widens the affected boundary. Preserve independent failures
in the report without taking on unrelated repairs.

For a release, `release:plan` compares the exact accepted/deployed base revision
with the candidate, adds the universal release baseline and named target proof,
and then applies this same affected-boundary selection to their complete diff.
When a trusted base is unavailable, use full mode with
`initial-release-or-missing-baseline`. For this case only, use the repository's
empty tree object ID as the comparison base throughout the plan and reports.
Map the complete candidate inventory. Explicitly record why there is no
trusted base. A comparison against an empty tree cannot establish the previous
deployment's state or a rollback target. Verify recovery readiness separately.

Build a dependency-closed verification slice for each behavior and execute
the union of the per-path, per-boundary evidence plans once. Follow actual
imports, calls, schemas, persistence, events, permissions and rendered flows.
A source edit does not by itself justify every actor flow. A changed
helper selects its affected consumers. Documentation in a mixed diff contributes
only documentation checks unless it ships at runtime.
For example, a corrected label and an approval permission in the same file
require separate impact analysis. One permission flag can require direct
server denial proof even if the UI change takes one line.

Apply these boundary-specific minimums within the selected level.

| Change classification | Required verification scope |
| --- | --- |
| Reusable standard, skill, or documentation only, with no application-runtime contract change | Package syntax/schema, frozen baseline or digest, links, generation idempotence, and focused documentation/contract fixtures. Do not select consumer UI, API, database, actor, or production suites. |
| Module-local application source | Static checks, nearest changed-behavior tests, every boundary actually crossed, and demonstrably affected direct consumers. Do not select unrelated modules, actors, browsers, infrastructure, or production flows. |
| Localized UI or copy | Review the affected authored keys and shared consumers. For screens, run affected static and component checks and verify the rendered workflow, responsive/theme/accessibility states and applicable durable result. For other channels, render the actual affected template or output, including missing data, long values and privacy boundaries. |
| Application or system diagnostics | Exercise the affected success and failure paths under Section 12.6.1. Check emitted records, correlation, sanitization, volume and applicable collection or alert routing. |
| API or domain route | Focused unit/integration/direct-request contract proof plus the affected rendered workflow when user-visible. |
| Database, migration, authorization, or concurrency | Affected schema, constraints, isolation, race, integration, activity, and consuming API/workflow proof. |
| Queue, scheduler, cache, realtime, files, payment, or printing | The owning capability's affected happy path and failure/recovery contract, plus affected consumers. |
| Shared runtime, security, data foundation, toolchain, or dependency | Every demonstrably affected consumer; escalate to full regression only when an objective trigger below applies. |
| Release candidate | Compare the accepted/deployed base to the exact candidate, run the universal release baseline plus the union of affected slices, add applicable candidate-bound manual and live target evidence, and record unrelated suites as excluded. Release status alone does not require full regression. |

Full regression is required only when at least one of these objective triggers
is recorded:

1. the user or accountable owner explicitly requests it
2. the first release or a release without a trusted accepted/deployed baseline is being verified
3. a shared runtime, security, data-foundation, toolchain, dependency, profile
   or capability change demonstrably affects the entire active scope
4. focused evidence reveals a systemic defect across the active scope
5. impact remains unbounded after inspecting ownership, dependencies, changed
   paths, and focused failures

“Continue,” “test carefully,” “commit,” “push,” “deploy,” “release,” a protected
branch name, elapsed time, habit, or subjective confidence is not a
full-regression trigger. The report must name the concrete trigger; when none
applies, `full_regression_required` is `false`. A release with `false` still
runs the universal release baseline and every affected slice on the exact
candidate and named target environment.

Unknown or uncovered maintained paths may still select the **safe full-rule
fallback**, but that result is an unresolved review state, not permission to
run every command. The plan must list every unmatched path and why mapping
failed. `verify:changed` must refuse to execute the broad fallback command set
until one of these resolutions is recorded:

- the path-to-rule mapping is corrected and the focused plan is regenerated
- analysis confirms a cross-cutting change and records an objective
  full-regression trigger
- the user or accountable owner explicitly directs full regression

Planner and report output must expose the change classification, affected
boundaries, selected commands with reasons, excluded related commands with
reasons, `full_regression_required`, its trigger or reason, unmatched paths,
and safe-fallback state. `contract:check` must reject a planner or report schema
that omits this decision record, and it must reject a missing applicable
`VERIFY-SCOPE-001` gate row.

Manual checklists must not contain pre-checked claims without evidence.
Automatable status is generated from commands; manual status is approved by the
named reviewer. Unchecked release-blocking work remains visibly pending and
prevents `verify` from succeeding.

##### Test-dispatch checkpoint and stopping condition

Before the first test command, give the user one short scope statement: changed
behavior, affected boundaries, selected checks, excluded unrelated checks and
any missing live target. Do not ask for routine approval of an already-scoped
check. Before adding a command, name the new dependency or failure that requires
it. If nothing changed and current evidence still matches, check freshness and
continue to the requested commit, push or other authorized outcome. Do not
reopen passed acceptance criteria merely because a new message arrived.

A commit/push request may require another source review: inspect current status,
the intended source diff and the staged diff, including hook- or generator-made
changes. It does not require another test run. If the reviewer is uncertain,
state the exact unproven behavior or boundary and select the smallest focused
check that can resolve it. Vague doubt, elapsed time, or a desire for confidence
is not an invalidation reason and must not dispatch tests.

After all selected evidence passes, stop test execution. Move to documentation,
handoff or the next explicitly authorized action. If a required check is
blocked, report the exact blocker and smallest closure step; do not substitute
unrelated successful suites or silently wait for another prompt. Do not create
a new tracked task/status document for this checkpoint: use the existing
planner/evidence record and concise commentary.

For adapter implementation, command registration and export examples, read
the executable selection guard below in the complete GDL-080 module.

##### Executable selection guard and adoption proof

The external skill's `scripts/verification-policy.mjs` validates a project-owned
planner export before test dispatch. It is a read-only selection guard, not a
test runner, source analyzer, secret scanner or release approver. Its output
separates selected `run`/`reuse` checks from excluded commands. A project may
use an equivalent guard only with the same behavioral fixtures below.

Run it with `node <locked-skill>/scripts/verification-policy.mjs <plan.json>`.
The project adapter owns real Git change discovery, full maintained-content
hashing, command registration, dependency analysis and trustworthy evidence.
Do not hand-pick changed paths or invent a passing evidence record. Export:

| Field | Required meaning |
| --- | --- |
| `schema_version`, `mode` | Version `3`; `changed`, `release`, or explicitly justified `full`. Older exports fail with an adoption message; retain browser catalogs and add source-backed UI applicability. |
| `review_paths`, `ui` | Explicit review paths (empty for change-only work) and the Section 13.6.1 composition contract. A review selects evidence without requiring source edits. |
| `changed_paths`, `unmatched_paths` | Complete maintained task diff or release base-to-candidate diff; unresolved paths block dispatch. |
| `impacts` | Rows with `path`, `kind`, `reason`, and `checks` IDs. Kinds: `documentation`, `static`, `tooling`, `runtime`. Every changed path needs an explained mapping. |
| `checks` | Complete active command catalog, not only wanted tests: unique `id`, argument-array `command`, `kind`, `phase` (`verify`, `predeploy`, `postdeploy`), `binding` (`content`, `candidate`, `deployment`), and optional `depends_on`, `full_only`, `baseline_purpose`. Dependencies are ordered, cycle-checked and phase-local. Classify aggregate commands by their expanded commands: a script wrapping all browser/API tests is not a documentation/static check. |
| `checks[].expands_to` | Required for every aggregate wrapper and empty for a leaf command. List the registered direct child check IDs that the real script invokes. The guard follows them transitively, rejects cycles, and rejects a selected aggregate when any expanded leaf was not independently selected by affected scope. The project adapter must compare this declaration with actual package/Make/CI command expansion. |
| `checks[].browser_runs` | Required array for every command, including aggregates; `[]` when no browser runs. Each row names `project`, `engine` (`chromium`, `firefox`, `webkit`) and `coverage` (`functional`, `ui-ux`). Expand real wrapper/config behavior; do not infer coverage from a suite name or omit hidden child runs. Browser checks use `kind: runtime`. |
| `browser_policy` | Required when the catalog has browser runs: `functional_project` names the one Chrome/Chromium functional project. Optional `additional_functional` rows name `project`, `trigger` (`explicit-request`, `browser-specific-risk`, `observed-browser-failure`), concrete `reason`, and exact `checks` IDs. A full-regression trigger alone cannot duplicate functional tests across browsers. |
| `bindings` | Complete maintained `content` fingerprint and relevant toolchain/configuration/fixture `context` fingerprint. Candidate evidence also binds `revision`, immutable `image`, `environment`; deployment evidence also binds the deployment identity in `deployment`. The legacy `image` field is the deployable artifact digest: container image for a container service, signed package for native distribution. It never requires a native app to build Docker. Never store secret values. |
| `evidence` | Trusted runner records in completion order with `check`, `check_digest` from the plan, `status` and `bindings`. Reuse only the latest matching pass after all current prerequisites passed. A full release requires the candidate revision on every check. |
| `requested_checks`, `dispatch_phase` | Optional exact proposed dispatch IDs; the guard rejects unrelated commands, omitted missing evidence, or rerunning reusable proof. If supplied, `dispatch_phase` restricts dispatch to `verify`, `predeploy` (including `verify`), or `postdeploy`; otherwise it checks the complete planned command list. The runner records real results and enforces release phase preconditions. |
| `full_regression` | Only in `full` mode: one of the registered objective `trigger` codes and a concrete `reason` linking the request/impact evidence. |
| `release` | Required for release: `base`, `candidate`, `environment`, `diff_digest`, and `baseline` entries by phase. |

**Optional per-check reuse in changed mode**

Register `checks[].inputs` only from a complete dependency analysis independent
of the proposed impact list. Use a stable, nonempty list of unique relative
paths including the check itself, transitive source, schemas, generated inputs,
configuration and fixtures. A direct impact outside that list is rejected.
A prerequisite may supply another input. Never derive ownership by copying
the requested paths or guessing from a test name. Without this registration,
inspect the mapping directly. The guard cannot discover omitted consumers.

Supply `input_digests` as a map from each path to the lowercase SHA-256 of
its current bytes. Use the returned `check_digest` unchanged. For independent
content-bound leaf checks with all hashes present, a matching check, inputs
and context can reuse the latest passing evidence from a different complete
tree. The trusted runner retains the original whole-tree identity. Include
all non-file inputs in context. If dynamic imports, new files, deletions,
renames, environment or tool versions cannot be reconciled, omit the hashes
and require current whole-tree proof. Switching between whole-tree and
per-input checks cannot revive an older pass. A later non-pass for the same
check and context on the current or original evidence tree invalidates that
pass. Require a fresh matching pass and rerun affected dependents in order.
Never use this optimization to skip required live observations.

Missing hashes, prerequisites on the check, aggregates, browser checks,
rendered cases, release and full plans retain whole-tree binding. UI checks
also bind the returned screen contracts and environment. A smaller case set
cannot satisfy an expanded one. Rebuild the final report for the actual tree.
For example, after only a guide changes in a mixed diff, rerun the guide
check and reuse the independent API proof only if its complete input set
and context still match. A changed shared schema invalidates both consumers.

The universal baseline maps each entry's `purpose` to a registered `check`:
`predeploy` includes `candidate-integrity`, `target-readiness`,
`recovery-readiness`; `postdeploy` includes `deployed-identity`, `live-smoke`.
These groups own the universal obligations in Section 13.7, not every actor
workflow. A blanket full suite cannot be relabelled as a baseline check.
All predeploy checks require candidate binding and all postdeploy checks
require deployment binding, including affected workflows outside the baseline.
Planning can precede artifact creation. Postdeploy dispatch needs the immutable
artifact and deployment identities. Without a release, select and dispatch
only verification checks.

For native distribution, baseline purposes bind the exact signed artifact,
platform/environment, signing/configuration readiness, recovery/compatibility
plan, installed/distributed build identity, and focused device smoke under
Sections 9 and 14.4. A container smoke or browser screenshot cannot satisfy
those native purposes.

When `requested_checks` is supplied for a release, `dispatch_phase` is required
and must be `predeploy` or `postdeploy`. A postdeployment dispatch is valid only
when every selected `verify` and `predeploy` check already has current reusable
evidence. It selects only missing `postdeploy` checks and rejects any attempt to
include an earlier-phase command. List the actual top-level commands in
`requested_checks`. The guard expands each wrapper recursively. Each missing
check must run exactly once in its phase. List commands and wrapper children
in execution order. A pending prerequisite must precede its dependent check,
including inside nested wrappers. A check that depends on a wrapper also
depends on its children. Independent checks can run in either order.
Bind any consumed build output to its digest in the dependent check's context.
Split a wrapper if it would execute
a reusable child, cross a phase boundary or overlap another command. Register
the individual checks for a partial rerun.

For example, one documentation edit maps only its documentation check:

```json
{
  "schema_version": 3,
  "mode": "changed",
  "review_paths": [],
  "ui": {"schema_version": 1, "paths": [], "screens": []},
  "changed_paths": ["docs/product-spec.md"],
  "unmatched_paths": [],
  "impacts": [{"path": "docs/product-spec.md", "kind": "documentation", "reason": "Clarify existing wording; no runtime contract change", "checks": ["book"]}],
  "checks": [{"id": "book", "command": ["pnpm", "docs:check"], "kind": "documentation", "phase": "verify", "binding": "content", "expands_to": [], "browser_runs": []}],
  "bindings": {"content": "computed-complete-content-digest", "context": "computed-documentation-toolchain-digest"},
  "evidence": []
}
```

Fixture requirements for package releases and each consuming adapter:

- documentation-only selects no runtime command, including through prerequisites
- a later unrelated edit can reuse registered independent checks, while
  changed fixtures, dependencies, context or an unproven input require reruns
- isolated cosmetic selection checks the full catalog and each returned case,
  rejects incomplete coverage and never qualifies as full-screen proof
- a mixed documentation-plus-runtime case selects the union once. A local edit
  does not select unrelated roles or capability suites
- unknown paths, missing commands and dependency cycles fail before execution
- identical content/context after commit reuses passing content-bound evidence;
  changed source, commands or relevant environment invalidate affected proof
- failed or superseded prerequisites invalidate downstream proof until it
  passes again in order. A full release rejects another revision's results
- release adds the pre/post baseline and affected slices, not full regression;
  another target or deployment cannot reuse live evidence
- release dispatch requires an explicit phase; postdeployment fails when
  predeployment proof is missing and cannot request or replay earlier commands
- explicit justified full regression works; a release label without a trigger
  cannot dispatch a full-only command
- the exact proposed command list rejects unrelated tests and redundant reruns
- aggregate wrappers declare their real child checks and fail when a focused
  plan would execute an unselected, repeated, reusable or other-phase child
- Chrome functional plus selected secondary UI/UX checks passes; secondary
  functional commands, including hidden aggregate runs, fail without their own
  browser-specific trigger; full mode preserves that division
- a named browser risk selects only its relevant additional cases; API checks
  are not duplicated per engine; older exports fail with an adoption message
- UI changes/reviews automatically select current screen and shared-consumer
  evidence, reject oversized fields and unresolved visual findings, accept
  justified wide fields/approved responsive alternatives, and fail on missing
  or stale proof without dispatching unrelated application flows
- bounded shared-region evidence accepts its named source on all mapped
  consumers, but rejects parent-page, unrelated-dependency, mixed-root and
  full-review claims without complete affected coverage; malformed scope
  declarations fail before dispatch

Package integrity, adapter adoption and application verification are distinct
results. During upgrades, inspect the consumer's real `rules:plan`,
`release:plan`, `verify:changed`, `verify:automated`, `verification:check` and
aggregate `verify`. Run its planner/runner fixtures with fake recording commands
in isolation to prove dispatch decisions without starting application flows.
An old unconditional `full` runner is an adoption gap even when the lock and
installed skill hashes pass. Do not rewrite another project's gates without
approval or claim prose/regex checks prove behavioral adoption.

#### 13.7.3 Evidence-scoped completion and readiness claims

`VERIFY-CLAIM-001` governs answers to questions such as whether work is
complete, fully tested, production-ready, safe to release, covers all cases, or
is `100%`. The first sentence must give one unambiguous answer:

- `No — this is not 100% verified.` when any required boundary is missing,
  failed, skipped, stale, pending, not tested, unresolved, or bound to another
  candidate or environment.
- `Yes — 100% of the declared acceptance scope passed for <candidate> in
  <environment>.` only when the finite declared scope satisfies every condition
  below. Follow it immediately with the explicit boundary that this is not a
  guarantee of zero defects or unknown future cases.

A scope-complete answer is permitted only when:

1. the finite acceptance scope is explicitly identified and enumerates the
   applicable behaviors, actors, permissions, scope-isolation boundaries,
   states and transitions, material failure/recovery cases, and external
   dependencies
2. the exact revision, build, or immutable image and the tested environment are
   identified
3. every command and manual/live gate required by that scope has current
   candidate-bound evidence
4. the durable result and applicable authorization, isolation, validation,
   concurrency, activity, downstream, cleanup, and recovery effects are proven
5. failed, skipped, stale, pending, flaky-only, not-tested, and open-boundary
   collections are all empty
6. no unresolved product decision, external dependency, or manual action can
   change the answer for the declared scope

The answer after the first sentence must state the declared scope and candidate,
then compactly distinguish passed, failed, skipped/not-tested, stale, and open
boundaries. When the answer is `No`, end with the smallest evidence or work set
needed to close the claim. A source review may say `implemented`; local evidence
may say `locally verified`; neither is production-readiness evidence. Do not use
`all possible cases`, confidence, test counts alone, screenshots alone, a clean
build, or a lower-level pass as a substitute for the finite acceptance matrix.

The verification report must expose a machine-readable `completion_claim` with
`status` (`scope_complete` or `not_verified`), `scope_id`, `scope_total`,
`scope_passed`, and arrays for `failed`, `skipped`, `stale`, `pending`, and
`open_boundaries`. `verification:check` or its equivalent must derive and reject
`scope_complete` unless the candidate, environment, fingerprint, required
evidence, counts, and empty-boundary conditions above all match. Human wording
must not override a rejected machine claim.

### 13.8 Docker and Make verification

- Run `docker compose config --quiet` and reject obsolete, unknown, or
  unresolved required configuration.
- Test `make help`, `doctor`, `config`, and `setup` from a clean clone in a
  disposable environment representative of supported development hosts.
- Verify hot reload and service health via service-name DNS. Exercise owned
  migrations, seeds and jobs when active. Cross-replica WebSocket delivery
  applies only to owned gateways. Use Section 13.5 for SSE.
- Prove `stop`, `start`, `rebuild`, and `down` preserve PostgreSQL, queue, and
  local upload volumes.
- Prove `destroy` and `reset-db` fail without exact confirmation, affect only
  project-scoped resources, and leave external networks and unrelated Docker
  resources intact.
- Inspect the production image as a non-root runtime, verify expected artifacts
  and absence of `.env`, Git history, caches, test evidence, and development
  dependencies, then test startup, readiness, signal handling, and graceful
  shutdown.
- Scan images and build context for known vulnerabilities and secrets according
  to the release policy. Verify private build inputs use secret/SSH mounts
  rather than build arguments.
- Secret scanning must fail closed if candidate Git metadata is inaccessible or
  no commit was scanned. Support linked worktrees explicitly, and scan committed
  history, the working diff, and non-ignored untracked files as separate scopes;
  a scanner process returning zero after logging a repository error is not
  successful evidence.
- Do not call a development target, running container, rendered Compose model,
  or successful image build production-runtime proof without its smoke and
  security checks.
