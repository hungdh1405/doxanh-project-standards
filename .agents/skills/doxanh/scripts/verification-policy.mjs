#!/usr/bin/env node

import { createHash } from 'node:crypto'
import { existsSync, realpathSync } from 'node:fs'
import { readFile } from 'node:fs/promises'
import { resolve } from 'node:path'
import { pathOK, planUI, verifyUICases } from './ui-composition-policy.mjs'

const fullTriggers = new Set([
  'explicit-request', 'initial-release-or-missing-baseline',
  'cross-cutting-change', 'systemic-evidence', 'unbounded-impact',
])
const baselinePurposes = {
  predeploy: ['candidate-integrity', 'target-readiness', 'recovery-readiness'],
  postdeploy: ['deployed-identity', 'live-smoke'],
}
const kinds = new Set(['documentation', 'static', 'tooling', 'runtime'])
const bindings = {
  content: ['content', 'context'],
  candidate: ['content', 'context', 'revision', 'image', 'environment'],
  deployment: ['content', 'context', 'revision', 'image', 'environment', 'deployment'],
}
const nonempty = value => typeof value === 'string' && value.trim().length > 0
const digest = value => createHash('sha256').update(JSON.stringify(value)).digest('hex')
const browserTriggers = new Set(['explicit-request', 'browser-specific-risk', 'observed-browser-failure'])

function requireThat(condition, message) {
  if (!condition) throw new Error(message)
}

function strings(value, label) {
  requireThat(Array.isArray(value) && value.every(nonempty), `${label}: expected string array`)
  requireThat(new Set(value).size === value.length, `${label}: duplicate entries`)
  return value
}

// Report freshness always uses the complete tree. An independent check can
// contribute older proof to a new changed report only for identical inputs.
function proofBinding(input, check, ui, expanded) {
  const whole = { check_digest: digest(check), required: bindings[check.binding] }
  const rendered = ui.screens.filter(screen => screen.checks.some(id =>
    id === check.id || expanded.get(check.id).has(id) || expanded.get(id).has(check.id)))
  if (rendered.length) {
    const contracts = rendered.map(screen => screen.contract_digest)
    return { ...whole, check_digest: digest([check, contracts, input.bindings.environment]) }
  }
  if (check.binding !== 'content' || !check.inputs || check.depends_on?.length
    || expanded.get(check.id).size || check.browser_runs.length) return whole
  const independent = { ...whole, independent: true }
  if (input.mode !== 'changed' || input.release) return independent
  const hashes = check.inputs.map(path => input.input_digests?.[path])
  if (!hashes.every(hash => typeof hash === 'string' && /^[a-f0-9]{64}$/u.test(hash))) return independent
  return { check_digest: digest([check, hashes]), required: ['context'], independent: true }
}

/**
 * Validate a project-owned planner export; never discover dependencies by guessing
 * filenames or run commands. The adapter supplies real Git paths, command metadata
 * and trusted evidence. A valid selection is not proof its tests passed.
 */
export function planVerification(input) {
  requireThat(input?.schema_version === 3, 'schema_version must be 3; migrate UI applicability and retain browser_runs for every command')
  requireThat(['changed', 'release', 'full'].includes(input.mode), 'invalid mode')
  const changedPaths = strings(input.changed_paths, 'changed_paths')
  requireThat(changedPaths.every(pathOK), 'paths must be project-relative')
  requireThat(Array.isArray(input.impacts), 'impacts must be an array')
  requireThat(Array.isArray(input.checks) && input.checks.length > 0, 'checks must contain the active command catalog')
  requireThat(input.bindings && nonempty(input.bindings.content) && nonempty(input.bindings.context), 'content and context fingerprints are required')
  requireThat(input.unmatched_paths?.length === 0, 'unmatched paths require impact review before tests')
  if (input.mode === 'full') {
    requireThat(input.full_regression?.trigger !== 'initial-release-or-missing-baseline' || input.release,
      'a missing deployment baseline applies only to release plans')
    requireThat(fullTriggers.has(input.full_regression?.trigger) && nonempty(input.full_regression?.reason), 'full regression requires an objective trigger and evidence/reason')
  }
  else requireThat(!input.full_regression, 'full_regression is only valid in full mode')

  const checks = new Map()
  const browserProjects = new Map()
  for (const check of input.checks) {
    requireThat(nonempty(check.id) && !checks.has(check.id), 'check IDs must be nonempty and unique')
    requireThat(Array.isArray(check.command) && check.command.length > 0 && check.command.every(nonempty), `${check.id}: command must be a nonempty argument array`)
    requireThat(kinds.has(check.kind), `${check.id}: unknown kind`)
    requireThat(Object.hasOwn(bindings, check.binding), `${check.id}: invalid binding`)
    requireThat(['verify', 'predeploy', 'postdeploy'].includes(check.phase), `${check.id}: invalid phase`)
    if (check.phase !== 'verify') {
      const required = check.phase === 'predeploy' ? 'candidate' : 'deployment'
      requireThat(check.binding === required, `${check.id}: ${check.phase} requires ${required} binding`)
    }
    strings(check.depends_on ?? [], `${check.id}.depends_on`)
    strings(check.expands_to ?? [], `${check.id}.expands_to`)
    if (check.inputs !== undefined) {
      const paths = strings(check.inputs, `${check.id}.inputs`)
      requireThat(paths.length && paths.every(pathOK), `${check.id}.inputs must be nonempty project-relative paths`)
    }
    requireThat(Array.isArray(check.browser_runs), `${check.id}: browser_runs must be an array (empty for non-browser commands)`)
    const projects = new Set()
    for (const run of check.browser_runs) {
      requireThat(nonempty(run.project) && !projects.has(run.project), `${check.id}: browser projects must be nonempty and unique`)
      requireThat(['chromium', 'firefox', 'webkit'].includes(run.engine), `${check.id}: invalid browser engine`)
      requireThat(['functional', 'ui-ux'].includes(run.coverage), `${check.id}: invalid browser coverage`)
      requireThat(check.kind === 'runtime', `${check.id}: browser commands must be runtime checks`)
      requireThat(!browserProjects.has(run.project) || browserProjects.get(run.project) === run.engine, `${run.project}: inconsistent engine`)
      browserProjects.set(run.project, run.engine)
      projects.add(run.project)
    }
    checks.set(check.id, check)
  }
  const primary = input.browser_policy?.functional_project
  const additional = new Map()
  if (browserProjects.size > 0) {
    requireThat(browserProjects.has(primary), 'browser_policy.functional_project must name a registered browser project')
    requireThat(browserProjects.get(primary) === 'chromium', 'primary functional project must use Chrome/Chromium')
    requireThat(input.checks.some(check => check.browser_runs.some(run => run.project === primary && run.coverage === 'functional')), 'primary project needs registered functional coverage')
  }
  for (const exception of input.browser_policy?.additional_functional ?? []) {
    requireThat(browserProjects.has(exception.project) && exception.project !== primary && !additional.has(exception.project), 'additional functional project must be registered, secondary and unique')
    requireThat(browserTriggers.has(exception.trigger) && nonempty(exception.reason), `${exception.project}: extra functional coverage requires a browser-specific trigger and reason`)
    const ids = strings(exception.checks, `${exception.project}.checks`)
    requireThat(ids.length > 0 && ids.every(id => checks.get(id)?.browser_runs.some(run => run.project === exception.project && run.coverage === 'functional')), `${exception.project}: exception checks must name its functional commands`)
    additional.set(exception.project, exception)
  }
  function browserAllowed(check) {
    return check.browser_runs.every(run => run.coverage === 'ui-ux' || run.project === primary || additional.get(run.project)?.checks.includes(check.id))
  }
  const expanded = new Map()
  function expand(id, chain = []) {
    requireThat(checks.has(id), `unknown expanded check ${id}`)
    requireThat(!chain.includes(id), `aggregate cycle: ${[...chain, id].join(' -> ')}`)
    if (expanded.has(id)) return expanded.get(id)
    const result = new Set()
    for (const child of checks.get(id).expands_to ?? []) {
      requireThat(child !== id, `${id}: aggregate cannot include itself`)
      const descendants = expand(child, [...chain, id])
      requireThat(checks.get(child).phase === checks.get(id).phase, `${id}: aggregate crosses deployment phases`)
      for (const nested of [child, ...descendants]) {
        requireThat(!result.has(nested), `${id}: aggregate repeats ${nested}`)
        result.add(nested)
      }
    }
    expanded.set(id, result)
    return result
  }
  checks.forEach(check => expand(check.id))

  // A prerequisite wrapper must finish all its children first. They still
  // need independent selection so a wrapper cannot expand the task's scope.
  function prerequisites(id) {
    return (checks.get(id).depends_on ?? []).flatMap(key => [key, ...(expanded.get(key) ?? [])])
  }
  const ordered = new Set()
  function visit(id, chain = []) {
    requireThat(checks.has(id), `unknown check ${id}`)
    requireThat(!chain.includes(id), `dependency cycle: ${[...chain, id].join(' -> ')}`)
    if (ordered.has(id)) return
    for (const dependency of prerequisites(id)) visit(dependency, [...chain, id])
    ordered.add(id)
  }

  const selected = new Map()
  function select(id, reason, originKind) {
    visit(id)
    const check = checks.get(id)
    requireThat(check.phase === 'verify' || input.release, `${id}: ${check.phase} requires release context`)
    requireThat(browserAllowed(check), `${id}: secondary-browser functional coverage needs its own browser-specific trigger; split aggregate commands`)
    requireThat(!(originKind === 'documentation' && !['documentation', 'static'].includes(check.kind)), `documentation cannot select ${check.kind} check ${id}`)
    requireThat(input.mode === 'full' || !check.full_only, `${id}: full-only command requires an objective full-regression trigger`)
    for (const dependency of check.depends_on ?? []) {
      requireThat(checks.get(dependency).phase === check.phase, `${id}: prerequisites must run in the same phase`)
      select(dependency, `prerequisite of ${id}: ${reason}`, originKind)
    }
    const reasons = selected.get(id) ?? new Set()
    reasons.add(reason)
    selected.set(id, reasons)
  }
  const mapped = new Set()
  for (const impact of input.impacts) {
    requireThat(changedPaths.includes(impact.path), `impact path is not changed: ${impact.path}`)
    requireThat(kinds.has(impact.kind) && nonempty(impact.reason), `${impact.path}: kind and impact reason required`)
    const ids = strings(impact.checks, `${impact.path}.checks`)
    requireThat(ids.length > 0, `${impact.path}: maintained change needs at least one check`)
    mapped.add(impact.path)
    for (const id of ids) {
      const inputs = checks.get(id)?.inputs
      requireThat(!inputs || inputs.includes(impact.path), `${id}: ${impact.path} is outside registered inputs`)
      select(id, `${impact.path}: ${impact.reason}`, impact.kind)
    }
  }
  requireThat(changedPaths.every(path => mapped.has(path)), 'every changed path needs an impact mapping')

  const ui = planUI(input)
  for (const screen of ui.screens) {
    for (const id of screen.checks) {
      requireThat(checks.get(id)?.kind === 'runtime', `${screen.id}: rendered UI check ${id} must be runtime`)
      requireThat(screen.platform !== 'web' || checks.get(id).browser_runs.length > 0, `${screen.id}: web evidence needs a registered browser run`)
      if (screen.platform === 'native') {
        requireThat([id, ...expanded.get(id)].every(key => !checks.get(key).browser_runs.length),
          `${screen.id}: native evidence requires a dedicated non-browser runner`)
      }
      select(id, `UI composition and shared consumers: ${screen.id}`, 'runtime')
    }
  }

  if (input.release) {
    requireThat(input.mode !== 'changed', 'release context cannot use changed mode')
    const { base, candidate, environment, diff_digest, baseline } = input.release
    requireThat(nonempty(base) && nonempty(diff_digest), 'release needs accepted/deployed base and complete diff digest')
    requireThat(nonempty(candidate) && candidate === input.bindings.revision, 'release candidate must match bindings')
    requireThat(nonempty(environment) && environment === input.bindings.environment, 'release target must match bindings')
    for (const [phase, purposes] of Object.entries(baselinePurposes)) {
      const entries = baseline?.[phase]
      requireThat(Array.isArray(entries), `missing ${phase} universal baseline`)
      for (const purpose of purposes) requireThat(entries.some(row => row.purpose === purpose), `missing baseline ${purpose}`)
      for (const entry of entries) {
        requireThat(purposes.includes(entry.purpose), `unknown baseline purpose ${entry.purpose}`)
        const check = checks.get(entry.check)
        requireThat(check?.phase === phase && check.binding === (phase === 'predeploy' ? 'candidate' : 'deployment'), `${entry.check}: baseline phase/binding mismatch`)
        requireThat(check.baseline_purpose === entry.purpose, `${entry.check}: not registered for baseline ${entry.purpose}`)
        select(entry.check, `universal release baseline: ${entry.purpose}`)
      }
    }
  }
  else requireThat(input.mode !== 'release', 'release context is required')
  if (input.mode === 'full') {
    for (const check of checks.values()) {
      if ((check.phase === 'verify' || input.release) && browserAllowed(check)) select(check.id, `full: ${input.full_regression.reason}`)
    }
  }

  for (const id of selected.keys()) {
    const check = checks.get(id)
    if (input.ui.cosmetic && !ui.checks.includes(id) && check.kind === 'runtime') {
      requireThat(check.inputs?.includes(input.ui.cosmetic.path),
        `${id}: additional runtime checks for a cosmetic change need a registered input`)
    }
    const missing = [...expanded.get(id)].filter(child => !selected.has(child))
    requireThat(missing.length === 0, `${id}: aggregate includes unrelated or unselected checks: ${missing.join(', ')}; split the runner or select each affected leaf independently`)
  }

  const evidence = input.evidence ?? []
  requireThat(Array.isArray(evidence), 'evidence must be an array')
  // Also validate the excluded catalog for dangling dependencies and cycles.
  checks.forEach(check => visit(check.id))
  const passedAt = new Map()
  const planned = [...ordered].filter(id => selected.has(id)).map(id => {
    const check = checks.get(id)
    const reasons = selected.get(id)
    // The context fingerprint includes toolchain, environment/config and fixtures
    // as applicable. Missing proof is never replaced with a timestamp or Git SHA.
    const { check_digest, required, independent } = proofBinding(input, check, ui, expanded)
    const applies = row => row.check === id
      && nonempty(row.bindings?.content)
      && (input.mode !== 'full' || !input.release || row.bindings.revision === input.release.candidate)
      && required.every(key => nonempty(input.bindings[key]) && row.bindings[key] === input.bindings[key])
    const latest = evidence.findLastIndex(row => row.check_digest === check_digest && applies(row))
    const proof = evidence[latest]
    // Switching input hashes on or off changes the digest. A later non-pass
    // on the current tree or the tree that supplied the proof still counts.
    const superseded = independent && proof && evidence.some((row, index) => index > latest
      && row.status !== 'passed' && applies(row)
      && (row.bindings.content === input.bindings.content || row.bindings.content === proof.bindings.content))
    const reusable = proof?.status === 'passed' && !superseded
      && prerequisites(id).every(key => (passedAt.get(key) ?? Infinity) < latest)
    if (reusable) passedAt.set(id, latest)
    return { ...check, check_digest, reasons: [...reasons], action: reusable ? 'reuse' : 'run' }
  })
  if (input.requested_checks !== undefined) {
    const requested = strings(input.requested_checks, 'requested_checks')
    requireThat(input.release || [undefined, 'verify'].includes(input.dispatch_phase), 'deployment dispatch requires release context')
    requireThat(!input.release || ['predeploy', 'postdeploy'].includes(input.dispatch_phase), 'release command dispatch requires an explicit predeploy or postdeploy phase')
    const inPhase = check => input.dispatch_phase === undefined
      || check.phase === input.dispatch_phase
      || (input.dispatch_phase === 'predeploy' && check.phase === 'verify')
    if (input.dispatch_phase === 'postdeploy') {
      requireThat(nonempty(input.bindings.deployment) && nonempty(input.bindings.image), 'postdeploy dispatch requires deployment and artifact identity')
      const missingPredeployment = planned.filter(check => check.phase !== 'postdeploy' && check.action === 'run')
      requireThat(missingPredeployment.length === 0, `postdeploy dispatch requires reusable predeployment evidence; do not rerun after deployment: ${missingPredeployment.map(check => check.id).join(', ')}`)
    }
    const dispatchable = planned.filter(check => inPhase(check) && check.action === 'run')
    requireThat(requested.every(id => selected.has(id)), 'requested command is unrelated to the reviewed impact plan')
    requireThat(requested.every(id => inPhase(checks.get(id))), 'requested command belongs to another deployment phase')
    const executing = new Set()
    const missing = new Set(dispatchable.map(check => check.id))
    for (const id of requested) {
      for (const key of [id, ...expanded.get(id)]) {
        requireThat(!executing.has(key), `requested commands repeat check ${key}`)
        requireThat(missing.has(key), `requested commands rerun reusable evidence: ${key}`)
        for (const dependency of prerequisites(key)) {
          requireThat(!missing.has(dependency) || executing.has(dependency),
            `${dependency} must run before ${key}`)
        }
        executing.add(key)
      }
    }
    requireThat(executing.size === missing.size, 'requested commands omit required missing evidence')
  }
  // Include nested rendered commands only after independent selection has been validated.
  ui.checks = [...new Set(ui.checks.flatMap(id => [id, ...expanded.get(id)]))]
  return {
    schema_version: 3, mode: input.mode, selected: planned, ui,
    browser_policy: input.browser_policy ?? null,
    excluded: [...checks.keys()].filter(id => !selected.has(id)).map(id => ({ id, reason: browserAllowed(checks.get(id))
      ? 'no changed-path dependency, release baseline or full-regression trigger'
      : 'secondary browser defaults to UI/UX compatibility; no functional expansion trigger' })),
    full_regression: input.full_regression ?? null,
    result: 'selection-valid-not-test-evidence',
  }
}

/** Always derive command freshness from the supplied export before checking UI artifacts. */
export async function verifyUI(input, artifactRoot) {
  return verifyUICases(input, artifactRoot, planVerification(input))
}

// Agent discovery links can point through another link to the pinned snapshot.
// Compare physical paths so direct invocation never silently skips verification.
const entry = process.argv[1]
if (entry && existsSync(entry) && realpathSync(entry) === realpathSync(new URL(import.meta.url))) {
  try {
    if (process.argv[2] === '--help') {
      console.log('Usage: node verification-policy.mjs <project-export.json> [--ui-complete <artifact-directory>]\nContract: GDL-080 sections 13.6.1 and 13.7.2. Planning never runs tests. --ui-complete checks rendered commands, artifacts and review records. It reports not_applicable for an empty screen scope. Only scope_complete covers selected UI cases.')
    }
    else {
      if (!process.argv[2]) throw new Error('supply the project scope-plan JSON or --help')
      requireThat(process.argv.length === 3 || (process.argv.length === 5 && process.argv[3] === '--ui-complete'), 'invalid arguments; use --help')
      const input = JSON.parse(await readFile(resolve(process.argv[2]), 'utf8'))
      if (process.argv[3] === '--ui-complete') {
        requireThat(nonempty(process.argv[4]), '--ui-complete requires an artifact directory')
        const completion = await verifyUI(input, process.argv[4])
        console.log(JSON.stringify(completion, null, 2))
        if (!['scope_complete', 'not_applicable'].includes(completion.status)) process.exitCode = 1
      } else console.log(JSON.stringify(planVerification(input), null, 2))
    }
  }
  catch (error) {
    const reason = error instanceof SyntaxError ? 'invalid project export JSON'
      : error.code ? `cannot read the project export (${error.code})` : error.message
    console.error(`Verification scope rejected: ${reason}`)
    process.exitCode = 1
  }
}
