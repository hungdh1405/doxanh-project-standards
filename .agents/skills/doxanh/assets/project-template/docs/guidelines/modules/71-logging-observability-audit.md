
## 12. Logging, observability, and audit structure

Use `LOG-DIAGNOSTICS-001` for operational events. Start with the question
an operator must answer. Choose the source that observed the fact.

| Source | What it can establish | How to investigate |
| --- | --- | --- |
| System or platform | Process exit, restart, resource pressure, health transition, network or storage failure, deployment change | Identify the affected service, revision, instance and time window. Inspect the platform's recorded reason, exit status and relevant health or resource signals. |
| Application or worker | Operation attempted, stage reached, handled result, failure, retry or reconciliation | Follow request, trace or job correlation through the owning boundary. Check the authoritative result for outstanding writes. |
| Durable activity | Who acted, against which subject and scope, and what business transition was recorded | Read the authorized activity record under Section 12.7. Render the approved localized description under Section 4.7. |

Keep these facts distinct. An instance restart near a timeout is a lead until
corroborated. A timeout does not prove rollback. A queued intent does not prove
delivery. Do not copy raw logs into activity history, alerts or customer text.

### 12.1 Code ownership

Use clear, shared observability boundaries:

```text
server/utils/logger.ts
server/utils/log-redaction.ts
server/middleware/request-context.ts
shared/constants/observability-events.ts
shared/types/observability.ts
shared/constants/activity-tags.ts
shared/schemas/activity-log.ts
server/services/activity-log/
server/repositories/activity-log-repository.ts
workers/utils/logger.ts
workers/utils/job-context.ts
apps/mobile/lib/core/observability/
```

- Use Pino-compatible structured JSON on the server and in workers.
- Create child loggers from validated request/job context so call sites do not
  reconstruct actor, scope, correlation, and deployment fields inconsistently.
- Apply allowlisted serializers and redaction before an event leaves the
  process; downstream collector redaction is an additional safeguard, not the
  first protection.
- Pretty-print locally only.
- Write production logs to stdout/stderr for the runtime collector.
- Do not write rotating application log files inside ephemeral containers.
- Client errors go through an approved error-reporting boundary; do not bundle
  server logging configuration or secrets into the browser.
- Flutter diagnostics use the native profile's redacted development logger.
  Production crash/error telemetry must use an approved mobile reporting
  boundary and the same stable event vocabulary where applicable.

#### 12.1.1 System and platform events

For each owned process or dependency, name the authoritative source of
startup, readiness, shutdown, restart and resource-limit events. Use the
existing platform collector where available. A terminated process may never
emit a final application message. Preserve the platform timestamp, source
event identity, reported reason and exit or termination details when supplied.
Map native fields and severity at collection without inventing missing
request IDs, actors, application codes or a second copy of the same event.

Correlate with deployment, instance and a bounded UTC interval when a shared
trace is unavailable. Distinguish a planned rollout from a crash, loss of
readiness from process exit, and one unhealthy instance from service-wide
impact. Verify actual impact through request, queue or availability signals.
Document gaps in collection or clock alignment. Group recurring events by
stable source and reason, preserving counts, first/last occurrence, affected
instances and recovery. Route actionable alerts to an owner and a safe first
check. Keep raw host output, configuration dumps and commands out of alerts.

Sections 12.2–12.6 define the structured events emitted by owned code.
Platform-native records keep their source format and documented mapping.

### 12.2 Log-level contract

Use the native Pino-compatible severity vocabulary:

| Level | Use | Production rule |
| --- | --- | --- |
| `trace` | Extremely detailed step-level diagnostics for a narrowly scoped investigation. | Off by default; temporary, targeted, sampled, and expiry-controlled when enabled. |
| `debug` | Developer diagnostics, safe derived state, and decision-path detail. | Off or sampled by default; never required to understand a normal business result. |
| `info` | Normal lifecycle events and completed HTTP `200` results with `success: true`, `code: 0`. | Retained according to the operational policy. |
| `warn` | Expected HTTP `200` non-zero business/validation/security results, retry, recoverable degradation, or approaching limits. | No manufactured exception stack for expected results. |
| `error` | Unexpected request, job, database, integration, migration, or system operation failure requiring investigation. | Include one restricted structured error at the owning boundary. |
| `fatal` | The process cannot start or continue safely, such as invalid critical configuration or an unrecoverable runtime failure. | Emit once, flush through the approved boundary, and perform controlled shutdown. |

`silent` may be a logger configuration but is not an event severity. Never use
`error` merely because an expected business result has a non-zero code; those
results remain `warn`.

### 12.3 Canonical log context and fields

Every event must answer the applicable parts of:

- **when:** when it was recorded and, if different, when the source event
  occurred
- **where:** service, runtime, environment, version, deployment location, and
  normalized route or operation
- **who/source:** authenticated actor, tenant, session correlation, impersonator,
  client/network source, or initiating system
- **what:** stable event, action, and affected target
- **outcome:** success, numeric result code, reason, duration, retry, or error
- **correlation:** request, trace/span, job, scheduler, and parent identifiers

Every event includes these base fields:

| Field | Meaning |
| --- | --- |
| `schema_version` | Integer log-contract version used by parsers and dashboards. |
| `timestamp` | ISO-8601 UTC time when the emitter recorded the event. |
| `level` | `trace`, `debug`, `info`, `warn`, `error`, or `fatal`. |
| `service` | Stable service or deployable process name. |
| `runtime` | `web`, `api`, `realtime`, `mobile`, `worker`, `scheduler`, `migration`, or `script`. |
| `environment` | `local`, `test`, `staging`, or `production`. |
| `version` | Build/commit identifier. |
| `event` | Stable dot-separated event name. |
| `message` | Short human-readable summary; never the only machine signal. |

Add the applicable context:

| Field | Meaning |
| --- | --- |
| `occurred_at` | Original event time when delayed, imported, offline, or different from `timestamp`. |
| `region` / `zone` / `instance_id` | Deployment location and instance/container identity when the platform provides them. |
| `request_id` | Correlates one inbound request and matches the response header/envelope. |
| `trace_id` / `span_id` / `parent_span_id` | Distributed trace context when enabled. |
| `actor_id` / `actor_type` | Opaque or pseudonymous authenticated human or machine actor. |
| `actor_role_keys` | Bounded registered active role keys when useful for security/support diagnosis; never localized labels and never metric labels. |
| `tenant_id` | Tenant, organization, workspace, account, or equivalent scope. |
| `session_id_hash` | Salted, non-reversible correlation value when session-level investigation is approved; never the real session credential. |
| `impersonator_id` | Actual acting identity when a represented actor is in use. |
| `source` | Approved network/client context such as trusted client IP representation, trusted proxy ID, normalized user-agent family, client type, and client version. |
| `action` | Stable operation name such as `order.create` or `permission.assign`. |
| `stage` | Registered step reached when the operation stopped or changed course. |
| `effect` | Confirmed state of the relevant write or external effect. Record `unknown` when confirmation is missing. Omit for reads. |
| `target` | Business-safe target type and opaque ID; never the complete object. |
| `http` | Method, normalized route, and status code. |
| `result` | Response-envelope `success`, numeric `code`, safe reason, and registered retryability. |
| `job` | Registered `queue_name`, `job_name`, `job_id`, safe deduplication reference, optional non-reversible `idempotency_key_hash`, attempt/max-attempts, scheduler/parent ID, and status. |
| `realtime` | Safe connection, protocol, frame/event/command, subscription type, close-code, and delivery context. Never a ticket, token, raw frame, Redis channel, or unbounded room/member list. |
| `duration_ms` | Measured operation time. |
| `error` | Sanitized unexpected-error contract from Section 12.5. |

Presence rules:

- HTTP completion events include `request_id`, `http`, `action`, `result`, and
  `duration_ms`.
- Authenticated operations include `actor_id`, `actor_type`, and applicable
  `tenant_id`; include bounded registered role keys when the event needs that
  authorization context. Anonymous operations use an approved anonymous
  correlation value only when needed.
- Actor display names are personal and mutable. Keep them in the authorized
  durable activity snapshot; do not include them in ordinary application logs
  unless a documented privacy-approved event requires the name and its
  retention/access policy.
- Jobs include `job`, originating request/trace context when available, and the
  durable actor/scope context required by the job contract.
- Realtime lifecycle and message results include `realtime`, safe actor/tenant
  context, gateway instance, and request/trace/correlation fields when
  available. Use opaque bounded `connection_id`, `message_id`, and `event_id`;
  do not put those high-cardinality values in metric labels.
- Job logs always include the runtime `environment` and applicable `tenant_id`
  as top-level context. Do not depend on parsing either value back out of an ID.
- Log job lifecycle IDs only when they satisfy the safe identifier policy. Hash
  an idempotency or deduplication value before logging when its business key is
  sensitive; never log a job payload to obtain context.
- Production server/worker events include deployment location and instance
  context when the runtime exposes them.
- Client/source fields are included only when their monitoring, security, audit,
  or support value is documented and the privacy contract permits them.
- Unexpected failures include `error` and the safe context needed to locate
  the failed boundary. Include `result` for an operation with a registered
  result contract. A startup failure before any request has no HTTP result.

#### 12.3.1 Diagnostic wording

- Make the summary understandable when read alone in a list. Name the
  operation and the observed outcome. For a problem, include the failed
  step or known reason and the consequence where known. Avoid bare
  “Something went wrong”, “Failed”, “Success” or “Request completed”.
  Keep variable details in structured fields. Never interpolate unrestricted
  input, raw exceptions or dependency text into a message.
- Record a bounded reason for handled failures and the actual failing
  component for unexpected ones. Include `stage` for multi-step failures
  and `effect` for consequential writes. Preserve the distinction between
  the initiating actor, represented actor, subject and executing service.
  Do not turn an affected person's identity into the actor.
- A retryable dependency error does not establish that a business command
  can be replayed. If the write outcome is unknown, mark the command
  non-retryable pending reconciliation. Correlate the later resolution with
  the original operation. Record attempt and limit when retrying. Distinguish
  an attempt from final exhaustion, recovery or a duplicate safely suppressed.
- Put the next diagnostic step in the event catalog or runbook. Include it
  in an actionable alert with the affected scope and observed impact.
  Preserve the cause as unknown if the evidence only identifies a symptom.
  Do not require debug logging to understand an ordinary failure.

Use dot-separated event names such as:

- `http.request.completed`
- `http.request.failed` for unexpected HTTP `500` failures
- `api.result.warned` for handled HTTP `200` outcomes with non-zero codes
- `auth.login.succeeded`
- `auth.login.failed`
- `authorization.denied`
- `permission.assignment.changed`
- `db.query.slow`
- `db.migration.failed`
- `cache.hit`
- `cache.miss`
- `cache.failed`
- `job.enqueued`
- `job.deduplicated`
- `job.skipped`
- `job.completed`
- `job.retrying`
- `job.failed`
- `job.stalled`
- `scheduler.upserted`
- `realtime.connection.accepted`
- `realtime.connection.rejected`
- `realtime.connection.closed`
- `realtime.subscription.accepted`
- `realtime.subscription.denied`
- `realtime.command.completed`
- `realtime.command.warned`
- `realtime.command.failed`
- `realtime.consumer.slow`
- `realtime.gateway.draining`
- `realtime.fanout.failed`
- `integration.request.failed`
- `process.startup.failed`

### 12.4 Example request events

Follow each `request_id` back to its response in Section 10.1.3. The
application records one terminal event for each attempt. A successful
creation includes the confirmed target.

```json
{
  "schema_version": 1,
  "timestamp": "2026-07-30T10:15:21.512Z",
  "level": "info",
  "service": "orders",
  "runtime": "web",
  "environment": "production",
  "version": "git:abc1234",
  "region": "ap-southeast",
  "zone": "ap-southeast-a",
  "instance_id": "orders-web-7d9f",
  "event": "http.request.completed",
  "message": "Order created.",
  "request_id": "req_01JABCXYZ123",
  "trace_id": "tr_01...",
  "span_id": "sp_01...",
  "actor_id": "usr_01...",
  "actor_type": "staff",
  "tenant_id": "org_01...",
  "source": {
    "client_ip": "203.0.113.0/24",
    "ip_representation": "masked",
    "trusted_proxy_id": "edge-01",
    "user_agent_family": "Chrome",
    "client_type": "web",
    "client_version": "2026.07.30"
  },
  "action": "order.create",
  "effect": "committed",
  "target": {
    "type": "order",
    "id": "ord_01JABCXYZ123"
  },
  "http": {
    "method": "POST",
    "route": "/api/orders",
    "status_code": 200
  },
  "result": {
    "success": true,
    "code": 0,
    "retryable": false
  },
  "duration_ms": 84
}
```

A rejected input needs a correction. Record the rule that failed without
the submitted value, raw body or exception stack.

```json
{
  "schema_version": 1,
  "timestamp": "2026-07-30T10:15:22.000Z",
  "level": "warn",
  "service": "orders",
  "runtime": "web",
  "environment": "production",
  "version": "git:abc1234",
  "region": "ap-southeast",
  "zone": "ap-southeast-a",
  "instance_id": "orders-web-7d9f",
  "event": "api.result.warned",
  "message": "Order creation stopped because the quantity was below the minimum.",
  "request_id": "req_01JABCXYZ124",
  "actor_id": "usr_01...",
  "actor_type": "staff",
  "tenant_id": "org_01...",
  "action": "order.create",
  "stage": "validation",
  "effect": "not_applied",
  "target": { "type": "order" },
  "http": { "method": "POST", "route": "/api/orders", "status_code": 200 },
  "result": {
    "success": false,
    "code": 1001,
    "reason": "quantity_below_minimum",
    "retryable": false
  },
  "duration_ms": 3
}
```

### 12.5 Unexpected-error contract

An `error` or `fatal` event includes a bounded, sanitized object:

| Field | Meaning |
| --- | --- |
| `type` | Stable application error class/type. |
| `technical_code` | Safe dependency/runtime code when useful; the API result remains `result.code`. |
| `message` | Sanitized diagnostic summary without secrets or unnecessary personal data. |
| `component` / `operation` | Owning technical boundary and failed operation. |
| `retryable` | Whether the same operation may be retried and under which registered policy. |
| `fingerprint` | Stable grouping key that does not contain raw sensitive values. |
| `cause` | Bounded safe cause type/code chain; never an unbounded serialized exception. |
| `stack` | One restricted server-side stack when policy permits. Never returned to clients. |

Example:

```json
{
  "schema_version": 1,
  "timestamp": "2026-07-30T10:15:26.512Z",
  "level": "error",
  "service": "orders",
  "runtime": "web",
  "environment": "production",
  "version": "git:abc1234",
  "region": "ap-southeast",
  "zone": "ap-southeast-a",
  "instance_id": "orders-web-7d9f",
  "event": "http.request.failed",
  "message": "Order creation timed out waiting for commit confirmation.",
  "request_id": "req_01JABCXYZ125",
  "trace_id": "tr_02...",
  "actor_id": "usr_01...",
  "actor_type": "staff",
  "tenant_id": "org_01...",
  "action": "order.create",
  "stage": "commit",
  "effect": "unknown",
  "http": {
    "method": "POST",
    "route": "/api/orders",
    "status_code": 500
  },
  "result": {
    "success": false,
    "code": 9000,
    "reason": "commit_unconfirmed",
    "retryable": false
  },
  "error": {
    "type": "DatabaseTimeoutError",
    "technical_code": "commit_timeout",
    "message": "No commit acknowledgement arrived before the deadline.",
    "component": "order_repository",
    "operation": "commit",
    "retryable": false,
    "fingerprint": "database-timeout:orders:create",
    "cause": {
      "type": "TimeoutError",
      "technical_code": "deadline_exceeded"
    },
    "stack": "restricted server-side stack"
  },
  "duration_ms": 5032
}
```

Use the request ID to find this attempt. A separate stable command identity
is needed to reconcile the write across attempts. A request ID alone gives
no guarantee against duplication.

In this case, reconcile the original command through the authoritative store
before any new attempt. A failure acquiring a connection before the first
write would have a different stage and effect. Do not combine those cases
into one diagnosis or infer either from HTTP status alone.

### 12.6 Logging rules

- Validate an inbound request ID against a bounded format and length before
  accepting it; otherwise generate a new one. Return the chosen value in the
  response header and envelope.
- Carry request, trace, actor, tenant, and job correlation through services,
  repositories, integrations, outbox rows, and enqueued jobs without putting
  credentials into the context.
- Emit one terminal request event per attempt. The handled warning or
  unexpected failure is itself the terminal event. Avoid a second generic
  completion line. Keep separate job attempts and later reconciliation
  outcomes correlated. Reserve start events for long-running operations.
- Keep routine polling, successful probes and progress noise out of incident
  streams. Use metrics for frequency and duration. Group repeated alerts
  without discarding required request events, failure detail or audit records.
- Emit HTTP `200`, `success: true`, `code: 0` at `info`.
- Emit HTTP `200`, `success: false`, non-zero code at `warn`; include code,
  action, normalized route, target type when safe, and request ID without an
  exception stack.
- Emit unexpected HTTP `500` at `error` with the registered non-zero internal
  result code and one restricted error contract.
- Log an unexpected error with its full safe detail once at the boundary that
  owns the failure. Callers add missing correlation only; they do not repeat the
  same stack at every layer.
- Use `fatal` only when the process cannot start or continue safely. Do not use
  it for an individual failed request or job when the process remains healthy.
- Derive `client_ip` only from the connection and an explicitly configured
  trusted-proxy chain. Never trust or log an arbitrary raw `X-Forwarded-For`
  value as the verified client address.
- Treat IP addresses, user agents, device identifiers, actor IDs, session
  correlations, and location data according to the privacy classification.
  Collect only what has a named use, choose full/masked/hashed representation,
  and define access and retention.
- Do not derive or retain geolocation merely because an IP address is available.
- Normalize routes, event names, action names, target types, error types, and
  provider names. Do not create unbounded labels from raw URLs, messages,
  filenames, queries, or user input.
- Sanitize carriage returns, newlines, control characters, and other log
  injection content in untrusted strings.
- Log business-safe identifiers and bounded summaries, not entire objects.
- Never log request/response bodies by default.
- Never log passwords, secrets, cookies, authorization headers, session values,
  signed URLs, payment data, database connection strings, raw SQL parameters,
  raw uploaded documents, queue payloads, or unrestricted provider responses.
- Use numeric result codes for handled outcomes and structured error objects for
  unexpected failures. Do not serialize an exception into a handled warning.
- Keep permitted stack traces in restricted server-side telemetry with defined
  access, retention, export, and deletion controls.
- Do not upload mobile breadcrumbs, device identifiers, screenshots, or stack
  traces without an approved privacy, consent, retention, and redaction policy.
- Keep host clocks synchronized and preserve `occurred_at` for delayed/offline
  events rather than rewriting history to ingestion time.
- Version the log schema and update collectors, dashboards, alerts, and tests
  compatibly before removing a field.
- Log normal realtime connect/close/subscribe lifecycle at bounded `info`;
  sampled diagnostics at `debug`; handled denial, rate, malformed-input, and
  slow-consumer outcomes at `warn`; unexpected gateway/use-case/Redis failures
  at `error`; and an unusable gateway process at `fatal`. Apply sampling or
  aggregation to high-volume event delivery without losing failure evidence.
- Test redaction, trusted-proxy resolution, request/job propagation, level
  mapping, duplicate suppression, error serialization, and logger failure
  behavior.
- Define slow request, slow query, slow job, queue depth, non-zero-result rate,
  HTTP `500` error rate, fatal-process rate, and retry alert thresholds.
  Dashboards group handled warnings by numeric result code, action, normalized
  route, service, and safe scope—not raw message text.

#### 12.6.1 Verify the diagnostic path

Use controlled inputs for a success, a handled rejection and an unexpected
failure at each changed boundary. Include a lost acknowledgement for affected
writes. Inspect the serialized output from the real logger after redaction.
Verify severity, stage, outcome, correlation, one owning completion per attempt
and absence of duplicate stacks. Pass harmless sentinel values through nested
errors, headers and payloads. Assert they are absent from every selected sink,
also when formatting fails. Keep test artifacts free of real private data.

For system logging changes, exercise a controlled restart or health transition
in an isolated runtime. Starting with the symptom, find the process and
revision in platform output, correlate with affected application events, and
confirm recovery or identify missing evidence. Prove collector ingestion,
alert grouping and resolution separately when in scope. Local output alone
cannot establish delivery to a hosted collector or an on-call recipient.

### 12.7 Durable activity/audit records are not application logs

Audit records are durable, append-only business/security records. They include:

- occurred-at and recorded-at timestamps
- explicit tenant/platform scope and immutable internal tenant ID when scoped
- registered `module_key` and `tag_type` identifying the owning module and
  action/event meaning
- actor ID/type and execution source/service/normalized operation
- represented actor and impersonator/override context
- permission/policy ID
- target type and ID
- before/after summary or changed fields when safe
- reason/comment, approval, or break-glass reference when required
- outcome and registered result code
- request/trace/job correlation and approved source IP/context
- a versioned, Zod-validated, bounded PostgreSQL `jsonb` `data_json` value for
  tag-specific safe context

Audit retention, access, export, integrity, legal hold, and redaction rules
belong in `docs/security-model.md`. Audit records must not contain credentials,
unbounded payloads, or unnecessary personal data. Do not use ordinary
application logs as the only audit trail. Implement the table, tag registry,
atomic-write, access, scaling, and verification rules from the durable
activity-log contract in Section 4.9; the project-specific semantic catalog
belongs in `docs/activity-log.md`.

### 12.8 Health, metrics, traces, and alerts

Provide the signals for active process roles and dependencies. Cache, queue,
scheduler, realtime, native, and provider metrics below are conditional; their
presence in this list is not a requirement to install those capabilities.
Readiness checks distinguish required dependencies from optional/degradable
ones using the documented failure policy.

Provide:

- liveness endpoint: process can answer
- readiness endpoint: required dependencies are usable
- protected diagnostic endpoint or runbook for detailed dependency state
- request count, latency, status, and error metrics
- PostgreSQL pool/query health
- cache latency/hit/miss/error metrics
- BullMQ waiting, active, delayed, failed, retry, stalled, and age metrics
- scheduler lateness
- realtime active/accepted/rejected connections, reconnects, subscriptions,
  inbound/outbound message and byte rates, command result codes, slow consumers,
  close codes, outbound-buffer pressure, event-loop lag, gateway memory,
  outbox/fanout latency and failures, Redis Pub/Sub health, and drain duration
- external integration latency/error metrics
- deployment version and environment labels

Do not expose secrets or detailed infrastructure state on a public health
endpoint.

The project documents must choose and name the alert-delivery topology; this
guideline does not mandate Grafana, Prometheus, or Alertmanager. A smaller
project may use an application-native model when the decision is explicit:

- persist a fingerprint-deduplicated incident in PostgreSQL
- separate new occurrence, acknowledgement, resolution, and recurrence facts
- notify authorized operators by in-app inbox/toast and durable queued email
- send one email per newly opened incident, not per repeated occurrence
- record current recipient delivery status through an idempotent effect ledger
- require current-version locking, confirmation, actor context, and a bounded
  resolution note for human transitions
- write incident state and registered activity/outbox intent atomically
- keep raw exceptions, request bodies, credentials, and unrestricted log text
  out of incident/email/activity projections
- test permission denial, concurrent detection, stale human action, email
  retry, responsive UI, accessibility, and durable audit history

This simple topology must state its blind spot: an unavailable application or
database cannot persist, display, or email its own total outage. If the project
requires all-down detection, add an independent external uptime probe. Do not
claim that application-native alerts replace that independent boundary.

Projects with approved scale, SLO, retention, query, or cross-service needs may
instead activate an external telemetry/alerting stack. Name its ownership,
cardinality, scrape/ingestion security, alert rules, deduplication, routing,
retention, cost, and recovery evidence in `docs/observability.md`; never add the
stack only because it is conventional.
