import assert from 'node:assert/strict'
import { spawnSync } from 'node:child_process'
import { mkdtemp, readFile, writeFile, rm } from 'node:fs/promises'
import { tmpdir } from 'node:os'
import { resolve } from 'node:path'
import test from 'node:test'
import { planVerification } from '../.agents/skills/doxanh/scripts/verification-policy.mjs'

const skill = resolve('.agents/skills/doxanh')
const check = (id, kind = 'runtime', extra = {}) => ({ id, kind, command: ['node', `${id}.mjs`], binding: 'content', phase: 'verify', browser_runs: [], expands_to: [], ...extra })
const checks = [check('book', 'documentation'), check('unit'), check('api'), check('chrome'), check('unrelated'), check('all', 'runtime', { full_only: true })]
function fixture(runtime = false) {
  return {
    schema_version: 3, mode: 'changed', changed_paths: ['docs/product.md'], unmatched_paths: [],
    review_paths: [],
    ui: { schema_version: 1, paths: runtime ? [{ path: 'src/orders.ts', reason: 'Server validation only', screens: [], consumers: [] }] : [], screens: [] },
    impacts: [{ path: 'docs/product.md', kind: 'documentation', reason: 'Wording only', checks: ['book'] },
      ...(runtime ? [{ path: 'src/orders.ts', kind: 'runtime', reason: 'Changed order validation and its API boundary', checks: ['unit', 'api'] }] : [])],
    checks: structuredClone(checks), bindings: { content: 'content-a', context: 'toolchain-a' }, evidence: [],
    ...(runtime ? { changed_paths: ['docs/product.md', 'src/orders.ts'] } : {}),
  }
}
function evidenceFor(plan, bindings) {
  return plan.selected.map(row => ({ check: row.id, check_digest: row.check_digest, bindings: { ...bindings }, status: 'passed' }))
}
function releaseFixture() {
  const input = fixture(true)
  input.mode = 'release'
  input.bindings = { ...input.bindings, revision: 'candidate-a', image: 'sha256:image-a', environment: 'cloud-dev', deployment: 'deployment-a' }
  input.release = { base: 'accepted-a', candidate: 'candidate-a', environment: 'cloud-dev', diff_digest: 'diff-a', baseline: { predeploy: [], postdeploy: [] } }
  for (const [phase, purposes] of Object.entries({ predeploy: ['candidate-integrity', 'target-readiness', 'recovery-readiness'], postdeploy: ['deployed-identity', 'live-smoke'] })) {
    for (const purpose of purposes) {
      input.checks.push(check(purpose, 'runtime', { phase, binding: phase === 'predeploy' ? 'candidate' : 'deployment', baseline_purpose: purpose }))
      input.release.baseline[phase].push({ purpose, check: purpose })
    }
  }
  return input
}

test('documentation alone never selects application checks; CLI returns a real plan', async () => {
  const dir = await mkdtemp(resolve(tmpdir(), 'doxanh-policy-'))
  try {
    const path = resolve(dir, 'plan.json')
    await writeFile(path, JSON.stringify(fixture()))
    const result = spawnSync(process.execPath, [resolve(skill, 'scripts/verification-policy.mjs'), path], { encoding: 'utf8' })
    assert.equal(result.status, 0, result.stderr)
    const plan = JSON.parse(result.stdout)
    assert.deepEqual(plan.selected.map(row => row.id), ['book'])
    assert.deepEqual(plan.excluded.map(row => row.id), ['unit', 'api', 'chrome', 'unrelated', 'all'])
    assert.equal(plan.result, 'selection-valid-not-test-evidence')
  }
  finally { await rm(dir, { recursive: true, force: true }) }
})

test('mixed/module-local source uses the union once, excluding unrelated roles and capabilities', () => {
  const input = fixture(true)
  input.impacts[1].checks.push('book')
  const plan = planVerification(input)
  assert.deepEqual(plan.selected.map(row => row.id), ['book', 'unit', 'api'])
  assert.equal(plan.selected[0].reasons.length, 2)
})

test('documentation cannot smuggle runtime tests through a prerequisite', () => {
  const input = fixture()
  input.checks[0].depends_on = ['api']
  assert.throws(() => planVerification(input), /documentation cannot select runtime check api/)
})

test('focused dispatch rejects aggregates that hide unrelated checks', () => {
  const input = fixture(true)
  input.checks.push(check('focused-wrapper', 'runtime', { expands_to: ['unit', 'api', 'unrelated'] }))
  input.impacts[1].checks.push('focused-wrapper')
  assert.throws(() => planVerification(input), /aggregate includes unrelated or unselected checks: unrelated/)

  input.checks.at(-1).expands_to.pop()
  assert.doesNotThrow(() => planVerification(input))
  input.checks.at(-1).expands_to = ['focused-wrapper']
  assert.throws(() => planVerification(input), /aggregate cannot include itself|aggregate cycle/)
})

test('dispatch expands nested wrappers once and cannot repeat a passing or overlapping child', () => {
  const input = fixture(true)
  input.checks.push(check('inner', 'runtime', { expands_to: ['unit'] }),
    check('outer', 'runtime', { expands_to: ['inner', 'api'] }))
  input.impacts[1].checks.push('inner', 'outer')
  input.requested_checks = ['book', 'outer']
  const plan = planVerification(input)
  input.requested_checks.push('unit')
  assert.throws(() => planVerification(input), /repeat check unit/)
  input.requested_checks.pop()
  input.evidence = evidenceFor(plan, input.bindings).filter(row => row.check === 'unit')
  assert.throws(() => planVerification(input), /rerun reusable evidence: unit/)
  input.checks.at(-1).expands_to.push('unit')
  assert.throws(() => planVerification(input), /aggregate repeats unit/)
})

test('phase binding also applies to optional live checks and rejects cross-phase wrappers', () => {
  const input = releaseFixture()
  const live = check('live-api', 'runtime', { phase: 'postdeploy' })
  input.checks.push(live)
  input.impacts[1].checks.push(live.id)
  assert.throws(() => planVerification(input), /requires deployment binding/)
  live.binding = 'deployment'
  live.expands_to = ['api']
  assert.throws(() => planVerification(input), /crosses deployment phases/)
  live.expands_to = []
  input.evidence = evidenceFor(planVerification(input), input.bindings)
  input.bindings.deployment = 'deployment-b'
  input.dispatch_phase = 'postdeploy'
  input.requested_checks = ['deployed-identity', 'live-smoke', 'live-api']
  assert.deepEqual(planVerification(input).selected.filter(row => row.action === 'run').map(row => row.id).sort(),
    [...input.requested_checks].sort())
  delete input.bindings.deployment
  assert.throws(() => planVerification(input), /deployment and artifact identity/)
  delete input.requested_checks
  assert.doesNotThrow(() => planVerification(input))
  live.phase = 'predeploy'
  assert.throws(() => planVerification(input), /requires candidate binding/)
})

test('non-release work can neither select nor dispatch deployment checks', () => {
  const input = fixture(true)
  input.dispatch_phase = 'predeploy'
  input.requested_checks = ['book', 'api', 'unit']
  assert.throws(() => planVerification(input), /requires release context/)
  delete input.requested_checks
  Object.assign(input.checks[2], { phase: 'postdeploy', binding: 'deployment' })
  assert.throws(() => planVerification(input), /requires release context/)
})

test('unknown paths, missing command mappings and cyclic dependencies fail closed', () => {
  const unmatched = fixture()
  unmatched.unmatched_paths = ['unknown.ts']
  assert.throws(() => planVerification(unmatched), /unmatched paths/)
  const missing = fixture()
  missing.changed_paths.push('src/new.ts')
  assert.throws(() => planVerification(missing), /every changed path/)
  missing.changed_paths.pop()
  missing.impacts[0].checks = ['missing']
  assert.throws(() => planVerification(missing), /unknown check/)
  const cycle = fixture()
  cycle.checks[1].depends_on = ['api']
  cycle.checks[2].depends_on = ['unit']
  assert.throws(() => planVerification(cycle), /dependency cycle/)
})

test('commit-only change reuses proof; source, command or context changes invalidate it', () => {
  const input = fixture(true)
  input.evidence = evidenceFor(planVerification(input), { ...input.bindings, revision: 'before-commit' })
  input.bindings.revision = 'after-commit'
  assert.ok(planVerification(input).selected.every(row => row.action === 'reuse'))
  input.bindings.content = 'content-b'
  assert.ok(planVerification(input).selected.every(row => row.action === 'run'))
  input.bindings.content = 'content-a'
  input.bindings.context = 'toolchain-b'
  assert.ok(planVerification(input).selected.every(row => row.action === 'run'))
  input.bindings.context = 'toolchain-a'
  input.checks[1].command = ['node', 'updated-unit.mjs']
  assert.equal(planVerification(input).selected.find(row => row.id === 'unit').action, 'run')
  assert.equal(planVerification(input).selected.find(row => row.id === 'api').action, 'reuse')
})

test('failed, pending, skipped and retry-only evidence are never reusable', () => {
  for (const status of ['failed', 'pending', 'skipped', 'retry-only']) {
    const input = fixture()
    input.evidence = evidenceFor(planVerification(input), input.bindings)
    input.evidence[0].status = status
    assert.equal(planVerification(input).selected[0].action, 'run')
  }
  const input = fixture()
  input.evidence = evidenceFor(planVerification(input), input.bindings)
  input.evidence.push({ ...input.evidence[0], status: 'failed' })
  assert.equal(planVerification(input).selected[0].action, 'run')
})

test('a failed or superseded prerequisite invalidates downstream proof until rerun in order', () => {
  const input = fixture(true)
  input.checks[2].depends_on = ['unit']
  input.checks[3].depends_on = ['api']
  input.impacts[1].checks.push('chrome')
  const missing = () => planVerification(input).selected.filter(row => row.action === 'run').map(row => row.id)
  const proof = evidenceFor(planVerification(input), input.bindings)
  const [, unit, api, chrome] = proof
  input.evidence = [...proof]
  assert.deepEqual(missing(), [])
  input.evidence.push({ ...unit, status: 'failed' })
  assert.deepEqual(missing(), ['unit', 'api', 'chrome'])
  input.evidence.push(unit)
  assert.deepEqual(missing(), ['api', 'chrome'])
  input.evidence.push(api, chrome)
  assert.deepEqual(missing(), [])
  input.checks[1].command.push('--changed')
  assert.deepEqual(missing(), ['unit', 'api', 'chrome'])
})

test('a wrapper prerequisite includes its children in proof freshness and dispatch order', () => {
  const input = fixture(true)
  input.checks.push(check('build', 'runtime', { expands_to: ['unit'] }))
  input.checks[2].depends_on = ['build']
  input.impacts[1].checks = ['api', 'unit']
  input.evidence = evidenceFor(planVerification(input), input.bindings)
  const unit = input.evidence.find(row => row.check === 'unit')
  const api = input.evidence.find(row => row.check === 'api')
  const missing = () => planVerification(input).selected.filter(row => row.action === 'run').map(row => row.id)
  assert.deepEqual(missing(), [])
  input.evidence.push({ ...unit, status: 'failed' })
  assert.deepEqual(missing(), ['unit', 'api'])
  input.requested_checks = ['api', 'unit']
  assert.throws(missing, /unit must run before api/)
  input.requested_checks = ['unit', 'api']
  assert.deepEqual(missing(), ['unit', 'api'])
  delete input.requested_checks
  input.evidence.push(unit)
  assert.deepEqual(missing(), ['api'])
  input.evidence.push(api)
  assert.deepEqual(missing(), [])
  input.checks[1].depends_on = ['api']
  assert.throws(missing, /dependency cycle/)
})

test('full release checks cannot reuse another candidate revision even with identical files', () => {
  const input = releaseFixture()
  input.mode = 'full'
  input.full_regression = { trigger: 'explicit-request', reason: 'Validate this candidate' }
  input.evidence = evidenceFor(planVerification(input), input.bindings)
  assert.ok(planVerification(input).selected.every(row => row.action === 'reuse'))
  input.bindings.revision = input.release.candidate = 'candidate-b'
  assert.ok(planVerification(input).selected.every(row => row.action === 'run'))
})

test('release adds baseline plus affected slice and requires target-specific live proof', () => {
  const input = releaseFixture()
  const plan = planVerification(input)
  assert.equal(plan.selected.length, 8)
  assert.deepEqual(plan.excluded.map(row => row.id), ['chrome', 'unrelated', 'all'])
  input.evidence = evidenceFor(plan, input.bindings)
  input.bindings.deployment = 'deployment-b'
  const next = planVerification(input)
  assert.deepEqual(next.selected.filter(row => row.action === 'run').map(row => row.id), ['deployed-identity', 'live-smoke'])
  input.bindings.environment = input.release.environment = 'cloud-prod'
  assert.equal(planVerification(input).selected.filter(row => row.action === 'run').length, 5)
  delete input.release.baseline.postdeploy
  assert.throws(() => planVerification(input), /missing postdeploy/)
})

test('a release label cannot run full regression, but a documented objective trigger can', () => {
  const input = releaseFixture()
  input.impacts[1].checks.push('all')
  assert.throws(() => planVerification(input), /full-only/)
  input.mode = 'full'
  input.full_regression = { trigger: 'release', reason: 'Just deploying' }
  assert.throws(() => planVerification(input), /objective trigger/)
  input.full_regression = { trigger: 'explicit-request', reason: 'Owner explicitly requested all active suites for this candidate' }
  assert.equal(planVerification(input).excluded.length, 0)
})

test('predeployment dispatch does not require running postdeployment checks early', () => {
  const input = releaseFixture()
  input.dispatch_phase = 'predeploy'
  input.requested_checks = planVerification(input).selected.filter(row => row.phase !== 'postdeploy').map(row => row.id)
  assert.doesNotThrow(() => planVerification(input))
  input.requested_checks.push('live-smoke')
  assert.throws(() => planVerification(input), /another deployment phase/)
})

test('postdeployment dispatch reuses predeployment proof and cannot repeat it', () => {
  const input = releaseFixture()
  const plan = planVerification(input)
  input.dispatch_phase = 'postdeploy'
  input.requested_checks = plan.selected.filter(row => row.phase === 'postdeploy').map(row => row.id)
  assert.throws(() => planVerification(input), /requires reusable predeployment evidence; do not rerun after deployment/)

  input.evidence = evidenceFor({ selected: plan.selected.filter(row => row.phase !== 'postdeploy') }, input.bindings)
  const postdeploy = planVerification(input)
  assert.deepEqual(postdeploy.selected.filter(row => row.action === 'run').map(row => row.id), ['deployed-identity', 'live-smoke'])
  assert.ok(postdeploy.selected.filter(row => row.phase !== 'postdeploy').every(row => row.action === 'reuse'))

  input.requested_checks.push('candidate-integrity')
  assert.throws(() => planVerification(input), /another deployment phase/)
  input.requested_checks.pop()
  delete input.dispatch_phase
  assert.throws(() => planVerification(input), /requires an explicit predeploy or postdeploy phase/)
})

test('proposed command dispatch rejects unrelated tests, omitted proof and redundant reruns', () => {
  const input = fixture(true)
  input.requested_checks = ['book', 'unit', 'api', 'chrome']
  assert.throws(() => planVerification(input), /unrelated/)
  input.requested_checks = ['book']
  assert.throws(() => planVerification(input), /omit required/)
  input.requested_checks = ['book', 'unit', 'api']
  input.evidence = evidenceFor(planVerification(input), input.bindings)
  assert.throws(() => planVerification(input), /rerun reusable/)
  input.requested_checks = []
  assert.ok(planVerification(input).selected.every(row => row.action === 'reuse'))
})

test('task reading narrows owners and rejects unknown IDs or silently enabled features', () => {
  const planner = resolve(skill, 'assets/project-template/scripts/docs/manage-guideline.mjs')
  const run = (...args) => spawnSync(process.execPath, [planner, 'plan', ...args], { encoding: 'utf8' })
  const full = JSON.parse(run('--mode', 'project', '--profiles', 'nuxt-web,nuxt-api').stdout)
  const focused = JSON.parse(run('--mode', 'task', '--rules', 'VERIFY-SCOPE-001').stdout)
  assert.deepEqual(focused.modules.map(row => row.id), ['GDL-000', 'GDL-080', 'GDL-110'])
  const decision = run('--mode', 'task', '--rules', 'AGENT-DECISION-001', '--brief')
  assert.equal(decision.status, 0, decision.stderr)
  assert.deepEqual(JSON.parse(decision.stdout).modules.map(row => row.id),
    ['GDL-000', 'GDL-010', 'GDL-080', 'GDL-110'])
  assert.ok(focused.modules.length < full.modules.length / 2)
  assert.notEqual(run('--mode', 'task').status, 0)
  assert.notEqual(run('--mode', 'task', '--rules', 'TYPO-001').status, 0)
  assert.notEqual(run('--mode', 'task', '--rules', 'COMMERCIAL-001').status, 0)
  const capability = run('--mode', 'task', '--modules', 'GDL-065', '--capabilities', 'scheduler')
  assert.equal(capability.status, 0, capability.stderr)
  const plan = JSON.parse(capability.stdout)
  assert.deepEqual(plan.capabilities, ['queue', 'scheduler'])
  assert.ok(plan.modules.some(row => row.id === 'GDL-064'))
})

test('brief mode preserves every selected owner, routes AI, performance and file work and rejects ambiguous options', () => {
  const planner = resolve(skill, 'assets/project-template/scripts/docs/manage-guideline.mjs')
  const run = (...args) => spawnSync(process.execPath, [planner, 'plan', ...args], { encoding: 'utf8' })
  assert.match(run('--help').stdout, /AI-GROUNDING-001/)
  const task = ['--mode', 'task', '--profiles', 'nuxt-api', '--rules', 'AI-GROUNDING-001,PERF-EVIDENCE-001,API-CONTRACT-001']
  const full = JSON.parse(run(...task).stdout)
  const brief = JSON.parse(run(...task, '--brief').stdout)
  assert.deepEqual(brief.modules, full.modules)
  assert.ok(full.critical_contracts && !brief.critical_contracts)
  assert.deepEqual(brief.modules.map(row => row.id), ['GDL-000', 'GDL-060', 'GDL-070', 'GDL-071', 'GDL-080', 'GDL-090', 'GDL-110'])
  const files = ['--mode', 'task', '--profiles', 'nuxt-web,flutter-native', '--task-profiles', 'flutter-native',
    '--ui', '--rules', 'FILE-LIFECYCLE-001', '--brief']
  assert.notEqual(run(...files).status, 0)
  const native = JSON.parse(run(...files, '--capabilities', 'files').stdout)
  const ids = native.modules.map(row => row.id)
  assert.ok(ids.includes('GDL-053') && ids.includes('GDL-067') && !ids.includes('GDL-050'))
  for (const invalid of [['--capablities', 'files'], ['--profiles', 'nuxt-web'], ['--capabilities'],
    ['--capabilities', 'queue,,cache'], ['--rules=VERIFY-SCOPE-001'], ['--brief', '--brief'], ['unexpected']]) {
    assert.notEqual(run(...task, ...invalid).status, 0, invalid.join(' '))
  }
})

test('project planning requires explicit independent platforms and never scaffolds another client', () => {
  const planner = resolve(skill, 'assets/project-template/scripts/docs/manage-guideline.mjs')
  const run = (...args) => spawnSync(process.execPath, [planner, 'plan', ...args], { encoding: 'utf8' })
  const missing = run('--mode', 'project')
  assert.notEqual(missing.status, 0)
  assert.match(missing.stderr, /approved --profiles/)
  for (const profile of ['nuxt-web', 'nuxt-api', 'flutter-native']) {
    const result = run('--mode', 'project', '--profiles', profile)
    assert.equal(result.status, 0, result.stderr)
    const plan = JSON.parse(result.stdout)
    assert.deepEqual(plan.profiles, [profile, 'shared'].sort())
    const ids = new Set(plan.modules.map(row => row.id))
    assert.equal(ids.has('GDL-050'), profile === 'nuxt-web')
    assert.equal(ids.has('GDL-053'), profile === 'flutter-native')
    assert.equal(ids.has('GDL-061'), profile === 'nuxt-api')
  }
})

test('mixed-project native tasks select native rule owners and reject unapproved task platforms', () => {
  const planner = resolve(skill, 'assets/project-template/scripts/docs/manage-guideline.mjs')
  const run = (...args) => spawnSync(process.execPath, [planner, 'plan', '--mode', 'task', ...args], { encoding: 'utf8' })
  const native = run('--profiles', 'nuxt-web,nuxt-api,flutter-native', '--task-profiles', 'flutter-native', '--rules', 'UI-COPY-001,UI-RESP-001,TIME-PRESENTATION-001')
  assert.equal(native.status, 0, native.stderr)
  const plan = JSON.parse(native.stdout)
  assert.deepEqual(plan.task_profiles, ['flutter-native', 'shared'])
  assert.ok(plan.modules.some(row => row.id === 'GDL-053'))
  assert.ok(plan.modules.every(row => !['GDL-040', 'GDL-042', 'GDL-050', 'GDL-051', 'GDL-052'].includes(row.id)))
  const web = run('--profiles', 'nuxt-web,flutter-native', '--task-profiles', 'nuxt-web', '--rules', 'UI-COPY-001')
  assert.equal(web.status, 0, web.stderr)
  assert.ok(JSON.parse(web.stdout).modules.every(row => row.id !== 'GDL-053'))
  assert.notEqual(run('--profiles', 'nuxt-web', '--task-profiles', 'flutter-native', '--rules', 'UI-COPY-001').status, 0)
  assert.notEqual(run('--profiles', 'nuxt-api', '--rules', 'UI-COPY-001').status, 0)
})

test('native storage reads device recovery in standalone and mixed projects without server setup', () => {
  const planner = resolve(skill, 'assets/project-template/scripts/docs/manage-guideline.mjs')
  const run = (...args) => spawnSync(process.execPath,
    [planner, 'plan', '--mode', 'task', '--read', ...args], { encoding: 'utf8' })
  for (const profiles of ['flutter-native', 'nuxt-api,nuxt-web,flutter-native']) {
    const native = ['--profiles', profiles, '--task-profiles', 'flutter-native']
    for (const rules of ['DATA-DOC-001,DATA-CONCURRENCY-001', 'NATIVE-STORAGE-001']) {
      const result = run(...native, '--rules', rules)
      assert.equal(result.status, 0, result.stderr)
      assert.match(result.stdout, /### 9\.7 /)
      assert.match(result.stdout, /For native databases, verify/)
      assert.match(result.stdout, /mobile-platform-contract\.md` owns/)
      assert.doesNotMatch(result.stdout, /^# GDL-0(5[012]|6[145]) |Run integration tests against real PostgreSQL|#### Playwright automation setup/m)
      if (rules === 'NATIVE-STORAGE-001') assert.doesNotMatch(result.stdout, /### 9\.5 |### 9\.9 /)
    }
    const screen = run(...native, '--rules', 'NATIVE-STORAGE-001', '--ui')
    assert.equal(screen.status, 0, screen.stderr)
    assert.match(screen.stdout, /### 9\.5 Adaptive mobile-first layout/)
    assert.match(screen.stdout, /### 9\.9 Flutter UI\/UX release checklist/)
    for (const rule of ['API-CONTRACT-001', 'AUTH-SESSION-001']) {
      assert.match(run(...native, '--rules', rule).stdout, /### 9\.7 /)
    }
  }
  for (const profile of ['nuxt-web', 'nuxt-api']) {
    assert.notEqual(run('--profiles', profile, '--rules', 'NATIVE-STORAGE-001').status, 0)
  }
  assert.notEqual(run('--profiles', 'nuxt-web,flutter-native', '--task-profiles', 'nuxt-web',
    '--rules', 'NATIVE-STORAGE-001').status, 0)
})

function readProfile(profile, ...args) {
  const planner = resolve(skill, 'assets/project-template/scripts/docs/manage-guideline.mjs')
  const result = spawnSync(process.execPath, [planner, 'plan', '--mode', 'task',
    '--profiles', 'nuxt-web,nuxt-api,flutter-native', '--task-profiles', profile, '--read', ...args],
  { encoding: 'utf8' })
  assert.equal(result.status, 0, result.stderr)
  return result.stdout
}

test('file plans route storage, signed URL redaction and command counts to each affected profile', () => {
  const files = ['--capabilities', 'files', '--rules', 'FILE-LIFECYCLE-001']
  for (const profile of ['nuxt-web', 'nuxt-api', 'flutter-native', 'nuxt-api,flutter-native']) {
    const body = readProfile(profile, ...files)
    for (const owner of ['### 10.9 Files and media', 'Cloudflare R2', 'If-None-Match: *',
      '### 12.6 Logging rules', 'signed URLs, payment data', '#### Counting business commands']) {
      assert.ok(body.includes(owner), profile + ' needs ' + owner)
    }
    assert.equal(body.includes('### 7.4 Axios boundary'), profile === 'nuxt-web')
    assert.equal(body.includes('#### 7.10.2 Request integration'), profile === 'nuxt-web')
    assert.equal(body.includes('### 9.7 Networking'), profile.includes('flutter-native'))
    assert.equal(body.includes('#### Server databases and queues'), profile.includes('nuxt-api'))
    assert.ok(!body.includes('### 12.4 Example request events'))
  }
  const full = readProfile('nuxt-web', ...files, '--modules', 'GDL-071')
  assert.ok(full.includes('### 12.4 Example request events'))
  const direct = readProfile('nuxt-api', '--capabilities', 'files', '--modules', 'GDL-067')
  for (const id of ['GDL-060', 'GDL-067', 'GDL-070', 'GDL-071']) assert.ok(direct.includes('# ' + id + ' '))
  const combined = readProfile('nuxt-api', '--capabilities', 'files', '--rules', 'FILE-LIFECYCLE-001,LOG-DIAGNOSTICS-001')
  assert.ok(combined.includes('### 12.4 Example request events'))
  for (const rule of ['NATIVE-STORAGE-001', 'AUTH-SESSION-001']) {
    assert.ok(!readProfile('flutter-native', '--rules', rule).includes('### 10.9 Files and media'))
  }
})

test('web requests retain SSR isolation and request cleanup without activating other features', () => {
  for (const rule of ['AUTH-SESSION-001', 'API-CONTRACT-001']) {
    const body = readProfile('nuxt-web', '--rules', rule)
    assert.ok(body.includes('### 7.3 Nuxt data fetching') && body.includes('### 7.8 SSR and hydration'))
    assert.ok(body.includes('#### 7.10.2 Request integration'))
    assert.doesNotMatch(body, /### 7\.8\.1 |### 7\.9 |### 9\.7 |### 10\.9 /)
  }
  const time = readProfile('nuxt-web', '--rules', 'API-CONTRACT-001,TIME-PRESENTATION-001')
  assert.ok(time.includes('### 7.9 ') && time.includes('#### 7.10.2 Request integration'))
})

test('date tasks keep the server contract while selecting only the active client guidance', () => {
  const time = ['--rules', 'TIME-PRESENTATION-001']
  const api = readProfile('nuxt-api', ...time)
  const web = readProfile('nuxt-web', '--ui', ...time)
  const shared = web.slice(web.indexOf('### 7.9 '), web.indexOf('#### Nuxt web presentation'))
  assert.ok(shared.includes('getPossibleOffsets()') && shared.includes('Luxon'))
  assert.ok(api.includes(shared) && api.includes('### 7.11 '))
  assert.doesNotMatch(api, /#### Nuxt web presentation|### 7\.10 |^# GDL-05[0-3] /m)
  assert.ok(web.includes('@internationalized/date'))
  const native = readProfile('flutter-native', ...time)
  assert.ok(native.includes('#### 9.6.2 '))
  assert.doesNotMatch(native, /^# GDL-042 /m)
  const combined = readProfile('nuxt-web,nuxt-api,flutter-native', '--ui', ...time)
  assert.equal(combined.split(shared).length, 2)
  assert.ok(combined.includes('#### Nuxt web presentation') && combined.includes('#### 9.6.2 '))
  const wire = api.slice(api.indexOf('#### Shared date and time values'), api.indexOf('#### 10.1.1 '))
  assert.ok(wire.includes('2026-12-28 14:30:00') && wire.includes('2026-12-28T07:30:00Z'))
  const locale = api.slice(api.indexOf('##### Locale and translation'), api.indexOf('# GDL-042'))
  assert.ok(locale.trim().length > 0)
  for (const task of [api, web, native, combined, readProfile('nuxt-web', ...time)]) {
    assert.equal(task.split(wire).length, 2)
    assert.equal(task.split(locale.trim()).length, 2)
  }
  assert.doesNotMatch(native, /#### 10\.1\.1 |#### Nuxt web presentation/)
  assert.ok(readProfile('flutter-native', '--rules', 'TIME-PRESENTATION-001,API-CONTRACT-001')
    .includes('#### 10.1.3 Response envelope'))
  const explicit = readProfile('nuxt-api', ...time, '--modules', 'GDL-042')
  assert.ok(explicit.includes('### 7.10 '))
})

test('each audience plan contains shared projection and mutation checks without borrowing another client', () => {
  for (const profile of ['flutter-native', 'nuxt-web']) {
    const body = readProfile(profile, '--rules', 'UI-AUDIENCE-001')
    assert.equal(body.split('Shared presentation components must remain permission-neutral.').length, 2)
    assert.ok(body.includes('#### 11.2.1 Audience projection and identity redaction'))
    assert.ok(body.includes('#### Counting business commands'))
    assert.equal(body.includes('#### Browser workflow rules'), profile === 'nuxt-web')
    assert.equal(body.includes('### 8.8.3 '), profile === 'nuxt-web')
    assert.equal(body.includes('### 9.9 '), profile === 'flutter-native')
  }
})

test('product wording and diagnostic work select their own sources independently of rendered UI', () => {
  const planner = resolve(skill, 'assets/project-template/scripts/docs/manage-guideline.mjs')
  const plan = (...args) => {
    const result = spawnSync(process.execPath, [planner, 'plan', '--mode', 'task', '--brief', ...args], { encoding: 'utf8' })
    assert.equal(result.status, 0, result.stderr)
    return JSON.parse(result.stdout).modules.map(row => row.id)
  }
  assert.deepEqual(plan('--profiles', 'nuxt-api', '--rules', 'PRODUCT-COPY-001'),
    ['GDL-000', 'GDL-021', 'GDL-080', 'GDL-110'])
  assert.deepEqual(plan('--profiles', 'nuxt-api', '--rules', 'LOG-DIAGNOSTICS-001'),
    ['GDL-000', 'GDL-070', 'GDL-071', 'GDL-080', 'GDL-110'])
  const native = plan('--profiles', 'nuxt-web,flutter-native', '--task-profiles', 'flutter-native',
    '--ui', '--rules', 'PRODUCT-COPY-001,LOG-DIAGNOSTICS-001')
  assert.ok(['GDL-021', 'GDL-053', 'GDL-071'].every(id => native.includes(id)))
  assert.ok(!native.includes('GDL-052'))
  const web = plan('--profiles', 'nuxt-web', '--ui')
  assert.ok(web.includes('GDL-021') && web.includes('GDL-052') && !web.includes('GDL-071'))
})

test('web, Flutter and service messages share one wording guide with platform-specific interactions', async () => {
  const product = await readFile(resolve(skill, 'assets/project-template/docs/guidelines/modules/21-product-document-contracts.md'), 'utf8')
  const guide = product.slice(product.indexOf('##### Product wording across channels'), product.indexOf('##### Domain, module, phase'))
  assert.match(guide, /unfamiliar screens and forms/)
  assert.match(guide, /visible label in the accessible name/)
  assert.match(guide, /Waiting to sync/)
  assert.match(guide, /Check status/)
  const api = readProfile('nuxt-api', '--rules', 'PRODUCT-COPY-001')
  assert.ok(api.includes(guide))
  assert.doesNotMatch(api, /^# GDL-05[0-3] /m)
  const architecture = await readFile(resolve(skill, 'assets/project-template/docs/guidelines/modules/30-discovery-and-architecture.md'), 'utf8')
  const componentMap = architecture.slice(architecture.indexOf('### 6.3 '), architecture.indexOf('### 6.4 '))
  assert.ok(componentMap.length && !api.includes(componentMap))
  for (const platform of ['nuxt-web', 'flutter-native', 'nuxt-web,flutter-native']) {
    const body = readProfile(platform, '--ui')
    assert.equal(body.split(componentMap).length, 2, platform)
    assert.equal(body.split('Use this type/component legend').length, 2, platform)
    assert.doesNotMatch(body, /### 6\.4 |### 6\.5 /)
    assert.equal(body.split(guide).length, 2, platform)
    const text = body.replace(/\s+/gu, ' ')
    assert.match(text, /Every user-initiated durable create, update, or delete command must open a confirmation dialog/)
    assert.match(text, /500 ms minimum-exit hold/)
    assert.match(text, /User-initiated API requests participate by default/)
    assert.match(text, /Hide pagination when neither/)
    assert.match(text, /focus the first invalid field/)
    assert.equal(text.includes('searchable picker for ten or more'), platform.includes('flutter-native'))
    assert.equal(text.includes('stack actions in DOM order'), platform.includes('nuxt-web'))
  }
})

test('every baseline rule has a reachable owner and a complete review covers every registered module', async () => {
  const root = resolve(skill, 'assets/project-template')
  const manifest = JSON.parse(await readFile(resolve(root, 'docs/guidelines/guideline-manifest.json'), 'utf8'))
  const source = await readFile(resolve(root, manifest.modules.find(row => row.id === 'GDL-080').path), 'utf8')
  const registry = source.split('Reserve these baseline rule IDs')[1].split('`contract:check`')[0]
  const ids = [...registry.matchAll(/^\| `([A-Z0-9-]+)` \|/gmu)].map(match => match[1])
  assert.deepEqual([...ids].sort(), Object.keys(manifest.task_reading.rules).sort())
  const plan = (...args) => {
    const result = spawnSync(process.execPath, [resolve(root, 'scripts/docs/manage-guideline.mjs'), 'plan',
      '--profiles', manifest.profiles.optional.join(','), '--capabilities', manifest.capabilities.join(','), ...args],
    { encoding: 'utf8' })
    assert.equal(result.status, 0, result.stderr)
    return JSON.parse(result.stdout)
  }
  const all = plan('--mode', 'project')
  assert.deepEqual(all.modules.map(row => row.id), manifest.modules.map(row => row.id))
  assert.deepEqual(all.excluded_conditional_modules, [])
  const task = plan('--mode', 'task', '--rules', ids.join(','))
  assert.deepEqual(task.rules, ids.sort())
  for (const id of ids) {
    const owners = [manifest.task_reading.rules, ...Object.values(manifest.task_reading.profile_rules)]
      .flatMap(rules => rules[id] ?? [])
    assert.ok(owners.length && owners.every(owner => task.modules.some(row => row.id === owner)), id)
  }
})

test('published example is an executable valid documentation-only scope plan', async () => {
  const source = await readFile(resolve(skill, 'assets/project-template/docs/guidelines/modules/80-testing-and-verification.md'), 'utf8')
  const section = source.slice(source.indexOf('For example, one documentation edit'))
  const example = JSON.parse(section.match(/```json\n([\s\S]*?)\n```/u)[1])
  assert.deepEqual(planVerification(example).selected.map(row => row.id), ['book'])
})

function browserFixture() {
  const input = fixture(true)
  const browserCheck = (id, project, engine, coverage) => check(id, 'runtime', {
    command: ['pnpm', 'exec', 'playwright', 'test', `${id}.spec.ts`, `--project=${project}`],
    browser_runs: [{ project, engine, coverage }],
  })
  input.checks.push(
    browserCheck('chrome-flow', 'chrome', 'chromium', 'functional'),
    browserCheck('firefox-layout', 'firefox', 'firefox', 'ui-ux'),
    browserCheck('safari-layout', 'safari', 'webkit', 'ui-ux'),
    browserCheck('mobile-layout', 'mobile-chrome', 'chromium', 'ui-ux'),
    browserCheck('safari-print', 'safari', 'webkit', 'functional'),
    browserCheck('safari-unrelated-flow', 'safari', 'webkit', 'functional'),
  )
  input.browser_policy = { functional_project: 'chrome' }
  input.impacts[1].checks.push('chrome-flow', 'firefox-layout', 'safari-layout', 'mobile-layout')
  return input
}

test('Chrome functional and secondary UI/UX checks run only for selected surfaces', () => {
  const input = browserFixture()
  const plan = planVerification(input)
  assert.deepEqual(plan.selected.map(row => row.id), ['book', 'unit', 'api', 'chrome-flow', 'firefox-layout', 'safari-layout', 'mobile-layout'])
  input.evidence = evidenceFor(plan, input.bindings)
  input.bindings.revision = 'committed-content'
  input.requested_checks = []
  assert.ok(planVerification(input).selected.every(row => row.action === 'reuse'))
})

test('full regression expands workflows without multiplying secondary functional suites', () => {
  const input = browserFixture()
  input.mode = 'full'
  input.full_regression = { trigger: 'explicit-request', reason: 'Run full tests for the candidate' }
  const plan = planVerification(input)
  assert.ok(plan.selected.some(row => row.id === 'all'))
  assert.deepEqual(plan.excluded.map(row => row.id), ['safari-print', 'safari-unrelated-flow'])
  assert.match(plan.excluded[0].reason, /UI\/UX compatibility/)
})

test('secondary functional coverage requires a specific browser reason and exact checks', () => {
  const input = browserFixture()
  input.impacts[1].checks.push('safari-print')
  assert.throws(() => planVerification(input), /secondary-browser functional/)
  input.browser_policy.additional_functional = [{ project: 'safari', trigger: 'release', reason: 'Deploying', checks: ['safari-print'] }]
  assert.throws(() => planVerification(input), /browser-specific trigger/)
  input.browser_policy.additional_functional[0] = { project: 'safari', trigger: 'browser-specific-risk', reason: 'Changed print handling uses a browser-specific popup lifecycle', checks: ['safari-print'] }
  assert.ok(planVerification(input).selected.some(row => row.id === 'safari-print'))
  input.mode = 'full'
  input.full_regression = { trigger: 'cross-cutting-change', reason: 'Shared print component affects registered consumers' }
  assert.deepEqual(planVerification(input).excluded.map(row => row.id), ['safari-unrelated-flow'])
  input.browser_policy.additional_functional[0].checks.push('missing')
  assert.throws(() => planVerification(input), /exception checks/)
})

test('aggregate commands cannot hide extra browser runs, even in full mode', () => {
  const input = browserFixture()
  input.checks.push(check('legacy-browser-matrix', 'runtime', { browser_runs: [
    { project: 'chrome', engine: 'chromium', coverage: 'functional' },
    { project: 'safari', engine: 'webkit', coverage: 'functional' },
  ] }))
  input.impacts[1].checks.push('legacy-browser-matrix')
  assert.throws(() => planVerification(input), /split aggregate commands/)
  input.mode = 'full'
  input.full_regression = { trigger: 'explicit-request', reason: 'Full workflow baseline' }
  assert.throws(() => planVerification(input), /split aggregate commands/)
  input.checks.at(-1).kind = 'static'
  assert.throws(() => planVerification(input), /browser commands must be runtime/)
})

test('missing browser metadata and old exports require migration instead of silent fallback', () => {
  const old = fixture()
  old.schema_version = 1
  assert.throws(() => planVerification(old), /schema_version must be 3/)
  const incomplete = fixture()
  delete incomplete.checks[0].browser_runs
  assert.throws(() => planVerification(incomplete), /browser_runs must be an array/)
  const invalid = browserFixture()
  invalid.browser_policy.functional_project = 'safari'
  assert.throws(() => planVerification(invalid), /Chrome\/Chromium/)
})

test('dispatch respects pending prerequisites across commands and inside nested wrappers', () => {
  const input = fixture(true)
  input.checks.find(row => row.id === 'api').depends_on = ['unit']
  input.requested_checks = ['api', 'book', 'unit']
  assert.throws(() => planVerification(input), /unit.*before.*api/)
  input.requested_checks = ['unit', 'api', 'book']
  const plan = planVerification(input)
  input.evidence = evidenceFor(plan, input.bindings).filter(row => row.check === 'unit')
  input.requested_checks = ['api', 'book']
  assert.doesNotThrow(() => planVerification(input))

  input.evidence = []
  input.checks.push(check('inner', 'runtime', { expands_to: ['api'] }),
    check('outer', 'runtime', { expands_to: ['inner', 'unit'] }))
  input.impacts[1].checks.push('inner', 'outer')
  input.requested_checks = ['outer', 'book']
  assert.throws(() => planVerification(input), /unit.*before.*api/)
  input.checks.at(-1).expands_to.reverse()
  assert.doesNotThrow(() => planVerification(input))
})

test('bounded reading prints canonical sections, keeping proof and explicitly selected owners intact', async () => {
  const root = resolve(skill, 'assets/project-template')
  const planner = resolve(root, 'scripts/docs/manage-guideline.mjs')
  const run = (...args) => spawnSync(process.execPath, [planner, 'plan', '--read', ...args], { encoding: 'utf8' })
  const readTask = (...args) => {
    const result = run('--mode', 'task', ...args)
    assert.equal(result.status, 0, result.stderr)
    return result.stdout
  }
  const source = name => readFile(resolve(root, 'docs/guidelines/modules', name), 'utf8')
  const stack = await source('10-approved-stack.md')
  const verification = await source('80-testing-and-verification.md')
  const scope = verification.slice(verification.indexOf('#### 13.7.2 '), verification.indexOf('##### Executable selection guard'))
  const claims = verification.slice(verification.indexOf('#### 13.7.3 '), verification.indexOf('### 13.8 '))
  const adapter = verification.slice(verification.indexOf('##### Executable selection guard'), verification.indexOf('#### 13.7.3 '))
  const decision = readTask('--rules', 'AGENT-DECISION-001')
  assert.ok(decision.includes(stack.slice(stack.indexOf('### 3.8 '))))
  assert.ok(decision.includes(scope))
  assert.doesNotMatch(decision, /### 13\.3 |### 13\.6 |### 3\.2 /)
  assert.ok(readTask('--rules', 'AGENT-DECISION-001', '--modules', 'GDL-010').includes(stack))
  for (const args of [['--modules', 'GDL-080'], ['--modules', 'GDL-065', '--capabilities', 'scheduler']]) {
    assert.ok(readTask(...args).includes(verification))
  }
  assert.ok(readTask('--rules', 'VERIFY-SCOPE-001').includes(adapter))
  const payments = readTask('--profiles', 'nuxt-api', '--capabilities', 'payments', '--modules', 'GDL-062')
  assert.match(payments, /### 11\.4 Security-sensitive notifications/)
  assert.doesNotMatch(payments, /^# GDL-052 /m)
  const perf = ['--profiles', 'nuxt-api', '--rules', 'PERF-EVIDENCE-001']
  const performance = readTask(...perf)
  assert.match(performance, /### 14\.6 Performance/)
  assert.doesNotMatch(performance, /### 14\.1 Local environment/)
  assert.match(readTask(...perf, '--modules', 'GDL-090'), /### 14\.1 Local environment/)
  for (const rule of ['API-CONTRACT-001', 'AI-GROUNDING-001', 'LOG-DIAGNOSTICS-001']) {
    const body = readTask('--rules', rule)
    assert.ok(body.includes(scope) && body.includes(claims))
    assert.ok(!body.includes(adapter))
    assert.ok(body.includes(verification.slice(verification.indexOf('### 13.2 '), verification.indexOf('### 13.6 '))))
    assert.equal(body.includes('#### 13.1.1 '), rule === 'AI-GROUNDING-001')
    assert.doesNotMatch(body, /#### 13\.1\.2 |### 13\.6 |### 13\.8 /)
  }
  const nativeLogs = readTask('--profiles', 'nuxt-api,flutter-native', '--task-profiles', 'flutter-native', '--rules', 'LOG-DIAGNOSTICS-001')
  assert.ok(nativeLogs.includes('### 9.8 ') && nativeLogs.includes(scope))
  assert.doesNotMatch(nativeLogs, /### 13\.[2345] /)
  const api = readTask('--profiles', 'nuxt-api', '--rules', 'API-CONTRACT-001')
  assert.ok(api.includes('#### Direct API automation rules') && api.includes('### 13.4 '))
  assert.ok(!api.includes('#### Browser workflow rules'))
  const combined = readTask('--profiles', 'nuxt-web,nuxt-api', '--ui', '--rules', 'AI-GROUNDING-001,VERIFY-SCOPE-001')
  assert.ok(combined.includes(adapter) && combined.includes(claims))
  assert.ok(combined.includes('#### 13.1.1 ') && combined.includes('### 13.6 '))
  for (const profile of ['flutter-native', 'nuxt-web']) {
    const ui = readTask('--profiles', profile, '--ui')
    assert.ok(ui.includes(scope) && ui.includes(claims))
    assert.ok(!ui.includes(adapter))
    assert.ok(ui.includes('### 6.6 ') && ui.includes('### 6.7 '))
    assert.doesNotMatch(ui, /### 6\.1 |### 8\.9 Screen definition template/)
    assert.equal(ui.split('#### Designing and reviewing layouts').length, 2)
    assert.ok(ui.includes(verification.slice(verification.indexOf('### 13.6 '), verification.indexOf('### 13.7 '))))
    assert.equal(ui.includes('### 13.3 '), profile === 'nuxt-web')
  }
  assert.notEqual(run('--mode', 'project', '--profiles', 'nuxt-web').status, 0)
  assert.notEqual(run('--mode', 'task', '--brief', '--rules', 'VERIFY-SCOPE-001').status, 0)
})

test('the project template routes through the locked skill to the canonical task and verification instructions', async () => {
  const base = resolve(skill, 'assets/project-template/docs/guidelines')
  const template = await readFile(resolve(base, 'AGENTS.template.md'), 'utf8')
  const guide = await readFile(resolve(skill, 'SKILL.md'), 'utf8')
  const manifest = JSON.parse(await readFile(resolve(base, 'guideline-manifest.json'), 'utf8'))
  assert.ok(template.includes('manage-user-skill.mjs resolve --target <project-root>'))
  assert.ok(template.includes('Select the owners') && guide.includes('## Select the owners'))
  for (const entry of [template, guide]) {
    for (const rule of ['AGENT-DECISION-001', 'VERIFY-SCOPE-001', 'VERIFY-CLAIM-001']) {
      assert.ok(entry.includes(rule), rule)
      assert.ok(manifest.task_reading.rules[rule].length)
    }
  }
  for (const section of ['designing-and-reviewing-layouts', 'compare-options-and-get-approval', '1372-risk-scoped-verification-selection',
    '173-verify-once-then-finish-the-authorized-work', '1312-testing-agent-instructions']) {
    assert.ok(guide.includes(`#${section})`), section)
  }
})

function scopedFixture() {
  const input = fixture(true)
  input.checks.find(row => row.id === 'unit').inputs = ['src/orders.ts', 'tests/orders.ts', 'src/shared.ts']
  input.checks.find(row => row.id === 'api').inputs = ['src/orders.ts', 'tests/api.ts', 'src/shared.ts']
  input.checks.find(row => row.id === 'unrelated').inputs = ['src/payments.ts']
  input.input_digests = Object.fromEntries(['src/orders.ts', 'tests/orders.ts', 'tests/api.ts', 'src/shared.ts', 'src/payments.ts']
    .map(path => [path, 'a'.repeat(64)]))
  return input
}

test('per-check inputs spare unaffected work and include shared dependencies, toolchains and checks themselves', () => {
  const input = scopedFixture()
  const run = () => planVerification(input).selected.filter(row => row.action === 'run').map(row => row.id)
  input.evidence = evidenceFor(planVerification(input), input.bindings)
  input.bindings.content = 'after-docs-edit'
  assert.deepEqual(run(), ['book'])
  input.requested_checks = ['book']
  assert.doesNotThrow(run)
  input.requested_checks.push('api')
  assert.throws(run, /reusable/)
  delete input.requested_checks
  input.input_digests['tests/api.ts'] = 'b'.repeat(64)
  assert.deepEqual(run(), ['book', 'api'])
  input.input_digests['src/shared.ts'] = 'b'.repeat(64)
  assert.deepEqual(run(), ['book', 'unit', 'api'])
  input.input_digests = scopedFixture().input_digests
  input.bindings.context = 'other-runtime'
  assert.deepEqual(run(), ['book', 'unit', 'api'])
  input.bindings.context = 'toolchain-a'
  input.evidence.push({ ...input.evidence[1], status: 'failed' })
  assert.deepEqual(run(), ['book', 'unit'])
})

for (const start of ['whole tree', 'per-input']) {
  test(`switching back to ${start} proof cannot hide a later failed prerequisite`, () => {
    const input = scopedFixture()
    input.checks[2].depends_on = ['unit']
    const hashes = input.input_digests
    if (start === 'whole tree') delete input.input_digests
    const missing = () => planVerification(input).selected.filter(row => row.action === 'run').map(row => row.id)
    const proof = evidenceFor(planVerification(input), input.bindings)
    const [, unit, api] = proof
    input.evidence = [...proof]
    const alternate = { ...input, input_digests: input.input_digests ? undefined : hashes }
    const failure = { ...evidenceFor(planVerification(alternate), input.bindings)[1], status: 'failed' }
    assert.notEqual(failure.check_digest, unit.check_digest)
    input.evidence.push({ ...failure, bindings: { ...input.bindings, context: 'other-runtime' } },
      { ...failure, bindings: { ...input.bindings, content: 'other-tree' } })
    assert.deepEqual(missing(), [])
    input.evidence.push(failure)
    assert.deepEqual(missing(), ['unit', 'api'])
    input.evidence.push(unit)
    assert.deepEqual(missing(), ['api'])
    input.evidence.push(api)
    assert.deepEqual(missing(), [])
  })
}

test('an unrelated edit cannot restore per-input proof invalidated on its original tree', () => {
  const input = scopedFixture()
  input.evidence = evidenceFor(planVerification(input), input.bindings)
  const whole = planVerification({ ...input, input_digests: undefined })
  input.evidence.push({ ...evidenceFor(whole, input.bindings)[1], status: 'skipped' })
  input.bindings.content = 'after-docs-edit'
  assert.deepEqual(planVerification(input).selected.filter(row => row.action === 'run').map(row => row.id), ['book', 'unit'])
})

test('direct mappings must agree with the independent input list even if the path reason looks legitimate', () => {
  const input = scopedFixture()
  input.impacts[1].checks.push('unrelated')
  assert.throws(() => planVerification(input), /unrelated.*src\/orders.ts/)
  for (const paths of [[], ['src/orders.ts', '../not-local'], ['src/orders.ts', 'src/orders.ts'], ['src/orders.ts', '/other']]) {
    const malformed = scopedFixture()
    malformed.checks[1].inputs = paths
    assert.throws(() => planVerification(malformed), /inputs/)
  }
})

test('incomplete inputs, prerequisites and full plans retain whole-content proof', () => {
  for (const mutate of [
    i => { delete i.input_digests['tests/api.ts'] },
    i => { i.input_digests['tests/api.ts'] = 'unknown' },
    i => { i.checks[2].depends_on = ['unit'] },
    i => { i.mode = 'full'; i.full_regression = { trigger: 'explicit-request', reason: 'Inspect everything' } },
  ]) {
    const input = scopedFixture()
    mutate(input)
    input.evidence = evidenceFor(planVerification(input), input.bindings)
    input.bindings.content = 'another-tree'
    assert.equal(planVerification(input).selected.find(row => row.id === 'api').action, 'run')
  }
  const release = releaseFixture()
  Object.assign(release.checks[2], {inputs:['src/orders.ts']})
  release.input_digests = scopedFixture().input_digests
  release.evidence = evidenceFor(planVerification(release), release.bindings)
  release.bindings.content = 'other'
  assert.ok(planVerification(release).selected.every(row => row.action === 'run'))
})

test('an ordinary change cannot use a missing deployment baseline to justify every test', () => {
  const reason = { mode: 'full', full_regression: { trigger: 'initial-release-or-missing-baseline', reason: 'No previous deployment' } }
  assert.throws(() => planVerification({ ...fixture(), ...reason }), /only to release/)
  assert.doesNotThrow(() => planVerification({ ...releaseFixture(), ...reason }))
})
