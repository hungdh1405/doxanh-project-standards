
## 11. Authentication, authorization, and security

Apply server implementation rules to owned server boundaries and native/browser
session rules to the selected clients. With an external identity/API provider,
document its actual contract and the client's enforcement responsibilities;
do not invent a second identity store, server framework, or authentication path
merely to satisfy an inactive profile.

### 11.1 Authentication

Define:

- identity provider and login identifiers
- password, passkey, and MFA policy as applicable, including which mechanisms
  are intentionally absent so generators do not invent a second auth path
- secure recovery
- session lifetime and idle timeout
- session rotation and revocation
- account disable and forced logout behavior
- throttling by identifier and source
- privileged re-authentication requirements

Do not infer a universal one-device or unlimited-session rule. The generated
`docs/security-model.md` must decide per exact project actor type:

| Actor type | Credential/session kind | Concurrent session/device limit | Counted identity | New sign-in behavior | Tabs/windows | Expiry/refresh | Revoke/recover | Realtime effect | Commercial-limit link | Tests |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |

The policy must define:

- whether it counts active sessions, registered devices, concurrent devices,
  memberships, API credentials, or another unit; do not call all of them
  `staff` or `users`
- the stable device/client identifier and privacy boundary when device counting
  exists; a mutable user-agent string or IP address alone is not a device ID
- whether another browser tab shares one browser session and how private/
  cleared storage affects device identity
- whether a new sign-in is rejected, replaces the oldest session, requires
  explicit approval, or revokes all other sessions
- refresh rotation, replay detection, idle/absolute expiry, logout, passwordless
  recovery or other approved recovery, account disable, role/access change, and
  administrator revocation behavior
- how revocation reaches API authorization, cached policy, WebSocket
  connections/subscriptions, background jobs, and protected local state
- the user-visible active-session/device list, naming, last-seen data, revoke
  action, accessibility, and privacy decision when self-management is supported
- direct race tests for simultaneous sign-ins at the limit, refresh/revoke,
  expired sessions, replaced sessions, and cross-tenant/account isolation

If a commercial plan constrains the counted unit, link the exact
`commercial-model.md` entitlement and define fail-closed behavior when usage is
at the limit. Commercial configuration never replaces server authentication or
authorization enforcement.

For browser sessions:

- prefer secure, `HttpOnly`, appropriately scoped cookies
- use `SameSite` and CSRF protection appropriate to the architecture
- do not store long-lived bearer tokens in local storage
- rotate session identifiers after authentication and privilege changes
- invalidate sessions when account or access state changes

For native sessions:

- keep access tokens short-lived and refresh credentials in secure storage
- serialize refresh attempts and rotate/revoke refresh credentials server-side
- clear protected local state on logout, account disable, or unrecoverable
  session expiry
- never treat biometric device access as server authorization by itself

### 11.2 Authorization

Authorization is deny by default. An operation proceeds only when an explicit
policy allows it. Evaluate:

- actor identity
- role
- tenant/scope
- ownership
- subject-to-resource relationship
- record state
- explicit capability flags
- delegation, impersonation, or override context
- security-sensitive environmental conditions when the threat model requires
  them

Authentication creates one immutable, server-derived
`AuthenticatedActorContext` in the execution's Awilix child scope. Every
protected entry handler requires it. The context includes the internal actor
ID, bounded display-name snapshot, optional role assignment, stable role and
permission keys, authorization version when used, impersonator, registered
authorization scope hierarchy, and safe request correlation. Missing context
fails closed.

Enforce authorization on every protected request, job, realtime subscription,
file access, export, and server-side action. Route middleware and UI gating may
improve navigation but are not the enforcement boundary.

Every sensitive action needs:

- useful UI gating when an active client interface exposes the action
- one named server policy/enforcement point
- scope-safe lookup
- field- and output-level filtering where full resource visibility is not
  allowed
- an explicit allowed-state transition
- a documented denial outcome and safe recovery message
- direct-request denial tests
- warning telemetry and audit behavior when appropriate

Rules:

- Load records through scope-safe predicates or verify scope before revealing
  whether an identifier exists.
- Do not grant access merely because an actor has a broad role. Apply every
  ownership, relationship, state, and capability condition named by the
  permission contract.
- Do not authorize by display name or treat the injected context as proof that
  a target belongs to its tenant. Policies and scope-safe queries verify the
  requested resource; high-risk or long-running work rechecks current
  assignment/revocation state as documented.
- Explicit deny wins over inherited or conditional allow unless an approved
  break-glass rule says otherwise and records the override.
- Role or capability changes must invalidate or bound stale sessions, cached
  authorization, active subscriptions, and queued work according to the
  documented revocation window.
- Background jobs carry the minimum actor/scope/revision context required for
  audit and re-check current authorization or durable preconditions when the
  action still depends on current access.
- Realtime subscription authorization is checked at subscribe/reconnect time
  and again when membership or access changes.
- Impersonation and support access show the acting and represented identities,
  require an approved reason and duration, restrict prohibited actions, and
  write durable audit records.
- Break-glass access is exceptional, time-bounded, alerted, reviewed, and never
  a hidden permanent administrator shortcut.
- Permission assignment and removal follow the role/capability ownership,
  re-authentication, approval, separation-of-duty, expiry, and audit rules in
  `docs/permissions-matrix.md`.
- For owned first-party JSON endpoints, return handled denials under
  Section 10.1 with HTTP `200`, `success: false` and a registered non-zero
  numeric code. Log the denial at `warn` without an exception stack.
  Preserve the documented status and response format for external providers,
  files and other protocol exceptions.
- Tests cover allowed and denied paths for wrong role, tenant, owner,
  relationship, state, capability, guessed identifier, stale session,
  impersonation, and direct requests that bypass the UI.

Never rely on role alone, hidden buttons, client state, or unscoped record IDs.

#### 11.2.1 Audience projection and identity redaction

This section is the canonical contract for `UI-AUDIENCE-001`.

Shared presentation components must remain permission-neutral. Reusing a list,
filter, dashboard, activity viewer, selector, or detail composition never
authorizes one audience to receive another audience's data or metadata. The
server must project the response from the authenticated actor, authoritative
scope, capabilities, relationships, and record state before the component
renders it. Hiding, filtering or relabelling content in the client cannot
enforce access.

Apply that projection to the complete observable surface.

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
exact safe category label, redacted fields and detail/export behavior.
Never infer them from a reusable component.

Permission changes and scope switches must invalidate or refetch the complete
projection. Discard late results from the old scope or permissions. Test the
same shared component with different actors and scopes. Include direct
requests that substitute filters or identifiers. Verify that records, options,
counts, exports and drill-downs reveal no unauthorized data.

### 11.3 Security baseline

- Validate every owned TypeScript request boundary with Zod; native clients use
  the approved Dart models and explicit runtime parsing from their profile.
  Do not introduce an
  equivalent or parallel schema-validation library without an approved ADR.
- Escape output by default and sanitize any approved rich HTML.
- Protect against IDOR, CSRF, XSS, injection, unsafe redirects, SSRF, upload
  abuse, replay, and cross-tenant access.
- Rate-limit authentication, expensive reads, writes, uploads, and abuse-prone
  public endpoints.
- Store secrets outside source control and validate required runtime values at
  boot.
- Use least-privilege credentials for database, Redis, object storage, and
  providers.
- Redact credentials, cookies, tokens, secret headers, and sensitive personal
  data from logs and error reports.
- Keep dependencies and runtime images patched and scanned.
- Use a Content Security Policy appropriate to the product.
- Review third-party scripts and load only necessary ones.
- Audit permission changes, security overrides, impersonation, exports,
  financial changes, and destructive actions.

### 11.4 Security-sensitive notifications

For sensitive destinations, payout or receiving configuration, recovery
channels, integration endpoints, protected authentication material and
comparable resources, document and verify each obligation the project owns.

- Define the exact fields and state transitions that trigger a notification.
  Cosmetic labels, private memos and audience instructions trigger none unless
  the product owner explicitly classifies the change as material.
- Separate private operator memos from audience-visible instructions. Define
  their schema limits, encryption, retention, read permission and projection
  allowlist. Exclude them from end-user output, mutation and idempotency
  responses, activity metadata, notifications, email, push, outbox and job
  payloads, logs, traces, screenshots and test artifacts.
- Define the closed set of recipient actors, scope, authoritative membership
  and contact sources, resolution time, eligibility and whether the initiating
  actor is included. Never infer recipients from a label or client-supplied scope.
- Persist the redacted notification in the same transaction as the material
  change. Use a transactional outbox for external delivery. Queue only opaque,
  immutable IDs and reload current scope, recipients and safe display data
  after commit.
- Define the visibility window, expiry, retention, read and dismissal behavior,
  session deduplication, global or feature-specific placement, localization,
  accessibility announcement and safe deep link.
- A toast, banner or pop-up displays the saved server notice and cannot be
  its only record. Background refresh must never trigger the global blocking
  loader or replace the current page on a transient failure.
- Define retry and idempotency per channel. Use a per-recipient effect ledger
  and deterministic provider key where supported. Document any crash window
  after provider acceptance that prevents exactly-once delivery.
- Trace the rule through `product-spec.md`, domain and module specs,
  `api-contract.md`, `database-schema.md`, `permissions-matrix.md`,
  `security-model.md`, `jobs-and-schedulers.md`, `ui-system.md`, screen and
  flow contracts, `test-strategy.md`, production readiness, runbooks and
  requirements traceability.
- Test material and non-material changes, atomic notification and outbox writes,
  scope and role denial, expiry, redaction, duplicates, retries, partial delivery
  across recipients, each supported presentation and the deep-link destination.

If material fields, recipient scope or source, delivery channels, visibility,
privacy classification or provider guarantees are unclear, ask the product
owner under Section 4.18 and pause only the work that depends on the answer.
