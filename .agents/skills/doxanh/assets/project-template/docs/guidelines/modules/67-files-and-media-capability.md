
### 10.9 Files and media

Use `FILE-LIFECYCLE-001` when a product stores, processes or serves managed
files. Bundled assets alone need no upload workflow. Section 9.7 covers local
device storage. A client of an external file service verifies its documented
API and records which controls the provider owns.

#### Storage choice

Prefer Cloudflare R2 for new project-owned object storage. Keep approved
providers in existing apps. Record the reason for a different choice, such
as residency, compliance, compatibility or operational constraints. An R2
location hint cannot guarantee residency. Check the supported jurisdiction
and endpoint when placement matters.

- Separate development, test and production buckets and credentials. Start
  private. Keep storage credentials on the server and restrict them to
  the operations and buckets in use.
- For Node with R2, prefer `@aws-sdk/client-s3` and add
  `@aws-sdk/s3-request-presigner` for signed access under Section 3.8.
  Nuxt and Flutter clients use their existing HTTP clients.
- Record each file kind in the existing API, data, security and operations
  chapters. Decide ownership, limits, inspection, publication, original and
  derivative retention, replacement, deletion and restore. Resolve material
  unknowns under Section 4.18 before implementing the affected workflow.

#### Upload and acceptance

Prefer one direct signed `PUT` followed by server finalization. Use an
API-mediated transfer when required controls, such as a hard byte limit
before storage, cannot be enforced directly. Add multipart only for size or
resumability needs. Bind parts to one intent and apply write conditions at
completion. Define resume, abort and abandoned-part cleanup.

1. **Authorize.** Check the authenticated actor, scope, owning resource,
   file kind, declared type and size, count and quota. Bind one expiring
   intent to those constraints, an opaque server-generated key and the
   permitted attachment. Return the intent ID, signed URL, expiry and
   required headers. Keep a sanitized display filename separate.
2. **Transfer.** Sign the method, key and required headers, including
   `If-None-Match: *` for create-only R2 writes and supported checksum
   constraints. Verify these protections on the actual signed request.
   Prevent other writers from replacing the object.
   Use the R2 S3 endpoint for signed URLs. Allow only required browser
   origins, methods and headers in CORS. Keep app credentials, cookies and
   token refresh off the storage request. Handle progress and cancellation.
   Preserve provider HTTP outcomes under Section 10.1. A successful transfer
   alone leaves the file unavailable.
3. **Inspect the exact bytes to attach.** Reauthorize the intent and resolve
   its key on the server. If a grant could overwrite the object, first copy
   to a fresh private key only the server can write once. Inspect that copy.
   Never inspect a mutable key and later publish an unchecked copy. Validate
   actual size, content type from bytes, integrity and processing limits,
   including decoded dimensions or archive expansion where relevant.
   Apply scanning, quarantine or moderation according to risk.
4. **Attach once.** Keep storage calls outside database transactions. After
   inspection, use a short PostgreSQL transaction to check current access,
   ownership, expiry, quota and applicable revision, consume the intent and
   attach the verified object identity and metadata atomically. On replay
   or a race, reauthorize access and return the recorded result for the
   same intent, including after a lost response. Reject a different target
   or payload. Show success only after acceptance.

Reject finalization of cancelled or expired intents. If cancellation races
acceptance, read back the committed result. After a timeout, lost response
or `412`, reconcile the same intent and object on the server before retrying.
An existing key alone proves no successful attachment. Treat signed URLs as
reusable bearer grants until expiry. Persist stable identities. Keep signed
URLs out of stored records, logs, analytics, traces and error reports under
Section 12.6.

#### Access and lifecycle

- Authorize each download, preview, derivative and export against an accepted
  reference. Issue short-lived signed reads only when sharing and expiry risk
  are acceptable. Logout cannot revoke a grant already issued. For immediate
  revocation serve through an authorizing API with no shared caching.
- Expose only explicitly published files through a production custom domain.
  Keep staging and protected originals private. Disable public `r2.dev` access
  in production. Withdraw access at origin and purge cached URLs and variants
  when required. Verify the result through the delivery domain.
- Set content type, disposition, filename escaping, caching, and browser
  isolation deliberately. Never execute uploads or serve active content from
  a trusted application origin without isolation. For remote imports enforce
  the approved SSRF destination, redirect and network policy. Bound downloads
  and parsing.
- Replace the business reference only after the new object is accepted. Keep
  the old object until references and retention policy permit deletion. Record
  durable cleanup intent for abandoned uploads, rejected objects, replaced
  versions, and derivatives. Recheck ownership/references before deletion and
  make cleanup retry-safe. Include failed copies and database rollbacks.
  Prevent cleanup from racing finalization. Retire writable keys only after
  grants expire so a replay cannot recreate a deleted object.
- Restore database references and retained objects consistently. Record what
  backups include and which expired/deleted objects cannot be recovered.

#### Verification

Under `VERIFY-SCOPE-001`, exercise affected cases with controlled files.
Cover wrong-scope access, forged keys/types, oversized or expired uploads,
failed inspection, cancellation, replay, lost responses, rollback, cleanup
and replacement. Race an overwrite against inspection and finalization.
Only inspected bytes may become readable, with at most one attachment.

Name any compatible local test service. Before claiming R2 compatibility,
verify the selected operations against an authorized non-production bucket.
Include changed or omitted signed headers, duplicate writes, browser CORS,
protected reads, multipart recovery and cached withdrawal where applicable.
Keep provider results separate from local workflow evidence.
