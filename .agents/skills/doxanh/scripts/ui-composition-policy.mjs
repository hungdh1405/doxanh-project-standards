import { createHash } from 'node:crypto'
import { lstat, readFile, realpath } from 'node:fs/promises'
import { resolve, relative, dirname } from 'node:path'

export const UI_RULES = ['UI-VISUAL-001', 'UI-DENSITY-001', 'UI-RESP-001',
  'UI-ACTION-001', 'UI-COPY-001', 'UI-CONTROL-001', 'UI-COLLECTION-001',
  'UI-STATE-001', 'UI-ACCESS-001']
const text = value => typeof value === 'string' && value.trim().length > 0
const hash = value => createHash('sha256').update(value).digest('hex')
const digest = value => hash(JSON.stringify(value))
function need(value, message) { if (!value) throw new Error(`UI composition: ${message}`) }
function list(value, name) { need(Array.isArray(value), `${name} must be an array`); return value }
function unique(rows, name) {
  const map = new Map()
  for (const row of list(rows, name)) {
    need(text(row.id) && !map.has(row.id), `${name} IDs must be unique and nonempty`)
    map.set(row.id, row)
  }
  return map
}
export function pathOK(path) {
  return text(path) && !/^(?:\/|[a-z]:)/iu.test(path) && !path.includes('\\') && !path.includes('\0')
    && !path.split('/').some(part => ['', '.', '..'].includes(part))
}
function fields(object, names, label) {
  need(object && names.every(name => text(object[name])), `${label}: missing ${names.join('/')}`)
}

const contentFixtures = ['representative', 'maximum-values', 'long-labels-errors']
const maxPhoneWidth = 430
const viewportKinds = {
  phone: (width) => width >= 320 && width <= maxPhoneWidth,
  'phone-landscape': (width, height) => width > height && height >= 320 && height <= maxPhoneWidth,
  tablet: (width) => width > maxPhoneWidth && width < 1280,
  desktop: (width) => width >= 1280 && width < 1920,
  'wide-desktop': (width) => width >= 1920,
}

// Sample across the existing matrix. A short landscape case cannot stand in
// for the tablet composition at the same width.
const webSamples = [
  ['phone', 320], ['phone', 375], ['tablet', 768], ['tablet', 1024], ['desktop', 1440],
]

const webPresentation = /\.(vue|jsx|tsx|css|scss|html)$/u
const nuxtCatalog = /(?:^|\/)i18n\/locales\/.+\.(?:json5?|ya?ml|[cm]?[jt]s)$/u
// Recognize Flutter UI conventions without treating every Dart library as a view.
function flutterPresentation(path) {
  if (path.endsWith('.arb')) return /(?:^|\/)(lib|l10n)\//u.test(path)
  const source = path.match(/(?:^|\/)lib\/(.+)\.dart$/u)?.[1]
  if (!source) return false
  return /^(?:app\/shell\/|(?:app\/)?app$)/u.test(source)
    || /(?:^|\/)(views|widgets|pages|screens)\//u.test(source)
    || /(?:^|\/)presentation\/[^/]+_(view|widget|page|screen)$/u.test(source)
}

// Filter the execution list only after the entire registered catalog passed.
// A small diff cannot establish cosmetic intent. The adapter must inspect it.
function cosmeticCases(scope, screen, cases) {
  fields(scope, ['kind', 'reason', 'reference', 'locale'], 'cosmetic change')
  need(['copy', 'color', 'spacing'].includes(scope.kind), 'cosmetic change requires an isolated presentation fix')
  const ids = list(scope.case_ids, 'cosmetic case_ids')
  need(ids.length && new Set(ids).size === ids.length && ids.every(id => cases.has(id)),
    'cosmetic case_ids must be unique registered cases')
  const rows = ids.map(id => cases.get(id))
  need(rows.every(row => row.locale === scope.locale), 'cosmetic cases must show the affected locale')
  for (const state of screen.states) {
    need(rows.some(row => row.state === state), `cosmetic cases miss state ${state}`)
  }
  for (const theme of ['light', 'dark']) {
    need(rows.some(row => row.theme === theme), `cosmetic cases miss ${theme}`)
  }
  const narrow = Math.min(...[...cases.values()].filter(row => row.viewport.kind === 'phone').map(row => row.viewport.width))
  need(rows.some(row => row.viewport.kind === 'phone' && row.viewport.width === narrow
    && row.fixture === 'long-labels-errors'), 'cosmetic cases require long labels/errors on the narrowest phone')
  need(rows.some(row => row.fixture === 'representative'
    && row.viewport.kind === (screen.desktop_supported ? 'desktop' : 'phone')),
  'cosmetic cases require a representative supported layout')
  return rows
}

/** The project adapter supplies source-derived ownership, including shared consumers.
 * This guard validates that mapping; it cannot infer arbitrary framework imports. */
export function planUI(input) {
  const ui = input.ui
  need(ui?.schema_version === 1, 'export ui schema_version 1, paths and screens; migrate the project adapter')
  const screens = unique(ui.screens, 'screens')
  const web = [...screens.values()].some(screen => screen.platform === 'web')
  function presentationPlatform(path) {
    if (flutterPresentation(path)) return 'native'
    if (web && nuxtCatalog.test(path)) return 'web'
  }
  const paths = new Map()
  for (const row of list(ui.paths, 'paths')) {
    need(pathOK(row.path) && !paths.has(row.path), 'path mappings must be unique project-relative paths')
    fields(row, ['reason'], row.path)
    list(row.screens, `${row.path}.screens`).forEach(id => need(screens.has(id), `unknown screen ${id}`))
    list(row.consumers, `${row.path}.consumers`)
    paths.set(row.path, row)
  }
  for (const row of paths.values()) {
    row.consumers.forEach(path => need(paths.has(path), `unmapped shared consumer ${path}`))
  }
  for (const screen of screens.values()) {
    if (!Object.hasOwn(screen, 'scope_sources')) continue
    const scope = list(screen.scope_sources, `${screen.id}.scope_sources`)
    need(scope.length && new Set(scope).size === scope.length
      && scope.every(path => pathOK(path) && paths.has(path)),
    `${screen.id}: scope_sources must name unique mapped source paths`)
  }
  const roots = new Set([
    ...input.impacts.filter(row => row.kind === 'runtime').map(row => row.path),
    // A documentation label cannot erase known screen consumers of localized content.
    ...input.changed_paths.filter(path => paths.has(path) || webPresentation.test(path) || presentationPlatform(path)),
    ...list(input.review_paths, 'review_paths'),
  ])
  const selected = new Set()
  function visit(path, root, visited) {
    need(paths.has(path), `missing applicability mapping for ${path}`)
    if (visited.has(path)) return
    const row = paths.get(path)
    const eligible = row.screens.filter(id => {
      const scope = screens.get(id).scope_sources
      return !scope || (input.mode !== 'full' && scope.includes(root))
    })
    need(!row.screens.length || eligible.length,
      `${path}: scoped evidence does not cover ${root}; map the complete affected composition`)
    visited.set(path, eligible)
    eligible.forEach(id => selected.add(id))
    row.consumers.forEach(consumer => visit(consumer, root, visited))
  }
  if (input.mode === 'full') {
    paths.forEach(row => { if (row.screens.length || presentationPlatform(row.path)) roots.add(row.path) })
    screens.forEach((_, id) => selected.add(id))
  }
  // Check each source independently. A covered sibling cannot stand in for
  // another consumer with no route to evidence on its own platform.
  for (const root of roots) {
    const visited = new Map()
    visit(root, root, visited)
    if (webPresentation.test(root)) {
      need([...visited.values()].some(ids => ids.length),
        `${root}: presentation source cannot silently opt out of rendered evidence`)
    }
    function reachesScreen(path, platform, seen) {
      if (seen.has(path)) return false
      seen.add(path)
      return visited.get(path).some(id => screens.get(id).platform === platform)
        || paths.get(path).consumers.some(consumer => reachesScreen(consumer, platform, seen))
    }
    for (const path of visited.keys()) {
      const platform = presentationPlatform(path)
      if (platform) need(reachesScreen(path, platform, new Set()),
        `${path}: presentation source requires ${platform} screen evidence`)
    }
  }
  if (ui.cosmetic !== undefined) {
    const path = ui.cosmetic?.path
    need(input.mode === 'changed' && !input.release && !input.review_paths.length
      && input.changed_paths.length === 1 && input.changed_paths[0] === path
      && selected.size === 1 && paths.get(path)?.screens.length === 1
      && paths.get(path).consumers.length === 0,
    'cosmetic selection requires one changed source directly owned by one screen, without shared consumers, reviews or release')
  }
  const result = [...selected].sort().map(id => {
    const screen = screens.get(id)
    fields(screen, ['route', 'actor', 'task', 'width_strategy', 'hierarchy', 'primary_action'], id)
    need(['web', 'native'].includes(screen.platform), `${id}: platform must be web or native`)
    need(typeof screen.desktop_supported === 'boolean', `${id}: desktop_supported is required`)
    need(screen.platform !== 'web' || screen.desktop_supported, `${id}: web requires desktop evidence`)
    unique(screen.supporting_regions, `${id}.supporting_regions`)
      .forEach(region => fields(region, ['purpose', 'sizing'], `${id} region`))
    const controls = unique(screen.fields, `${id}.fields`)
    for (const field of controls.values()) {
      fields(field, ['meaning', 'value_kind', 'value_limit', 'format', 'unit', 'width_strategy', 'inspection'], `${id}.${field.id}`)
    }
    if (Object.hasOwn(screen, 'format_examples')) {
      const examples = unique(screen.format_examples, `${id}.format_examples`)
      for (const example of examples.values()) {
        need(controls.has(example.id), `${id}: format example must reference a registered field`)
        fields(example, ['key', 'reason'], `${id} format example`)
      }
    }
    const cases = unique(screen.cases, `${id}.cases`)
    need(cases.size, `${id}: rendered cases required`)
    const states = list(screen.states, `${id}.states`)
    need(states.length && states.every(text) && new Set(states).size === states.length,
      `${id}: relevant states must be explicit and unique`)
    for (const scenario of cases.values()) {
      fields(scenario, ['state', 'fixture', 'theme', 'locale'], `${id}.${scenario.id}`)
      need(states.includes(scenario.state), `${id}: unregistered case state`)
      need(['light', 'dark'].includes(scenario.theme), `${id}: unknown theme`)
      const vp = scenario.viewport
      need(vp && text(vp.kind) && Object.hasOwn(viewportKinds, vp.kind)
        && Number.isFinite(vp.width) && Number.isFinite(vp.height) && vp.height > 0,
      `${id}: invalid viewport`)
      need(viewportKinds[vp.kind](vp.width, vp.height),
      `${id}: viewport dimensions do not match its kind`)
      if (screen.platform === 'native' && vp.kind === 'phone') {
        need(vp.height > vp.width, `${id}: native phone cases require portrait dimensions`)
      }
      const ranges = scenario.field_widths
      const hidden = list(scenario.hidden_fields, `${id}.hidden_fields`)
      need(hidden.every(key => controls.has(key)) && new Set(hidden).size === hidden.length,
        `${id}: hidden fields must name unique registered fields`)
      if (hidden.length) fields(scenario, ['visibility_reason'], `${id} conditional fields`)
      need(ranges && Object.keys(ranges).length + hidden.length === controls.size,
        `${id}: width budgets and explicit hidden fields must cover every field`)
      for (const [key, range] of Object.entries(ranges)) {
        need(controls.has(key) && !hidden.includes(key) && Number.isFinite(range.min) && Number.isFinite(range.max)
          && range.min > 0 && range.max >= range.min && range.max <= vp.width,
        `${id}.${key}: invalid per-case field width budget`)
      }
      need(Number.isFinite(scenario.max_content_width) && scenario.max_content_width > 0
        && scenario.max_content_width <= vp.width, `${id}: content width budget required`)
    }
    const rows = [...cases.values()]
    states.forEach(state => need(rows.some(row => row.state === state), `${id}: missing state ${state}`))
    for (const kind of screen.desktop_supported ? ['phone', 'desktop', 'wide-desktop'] : ['phone']) {
      for (const theme of ['light', 'dark']) {
        for (const fixture of contentFixtures) {
          need(rows.some(row => row.viewport.kind === kind && row.theme === theme && row.fixture === fixture),
            `${id}: missing ${kind}/${theme}/${fixture}`)
        }
      }
    }
    if (screen.platform === 'web') {
      const missing = webSamples.filter(([kind, width]) =>
        !rows.some(({ viewport }) => viewport.kind === kind && viewport.width === width
          && (kind !== 'tablet' || viewport.height > maxPhoneWidth)))
      need(!missing.length, `${id}: missing web samples: ${missing.map(pair => pair.join('/')).join(', ')}`)
    } else {
      const widths = new Set(rows.filter(row => row.viewport.kind === 'phone' && contentFixtures.includes(row.fixture))
        .map(row => row.viewport.width))
      need(widths.size >= 2, `${id}: native content fixtures require two distinct phone widths`)
    }
    const checks = list(screen.checks, `${id}.checks`)
    need(checks.length && checks.every(text) && new Set(checks).size === checks.length, `${id}: checks required`)
    const exceptions = unique(screen.exceptions, `${id}.exceptions`)
    const targetCases = new Set()
    for (const exception of exceptions.values()) {
      fields(exception, ['criterion', 'target', 'reason', 'approval', 'reviewer', 'contract_ref', 'alternative'], `${id} exception`)
      need(exception.status === 'approved', `${id}: exception approval must be explicit and current`)
      need(cases.has(exception.case_id), `${id}: exception must name an exact case`)
      need(['field-width', 'content-width', 'touch-target'].includes(exception.criterion), `${id}: exception cannot waive review or evidence`)
      need(exception.criterion === 'field-width' ? controls.has(exception.target) : exception.target === 'screen', `${id}: unknown exception target`)
      if (exception.criterion === 'touch-target') {
        need(Number.isFinite(exception.min_touch_target) && exception.min_touch_target > 0,
          `${id}: touch-target exception requires a positive numeric min_touch_target`)
        need(!targetCases.has(exception.case_id), `${id}: ambiguous touch-target exceptions for ${exception.case_id}`)
        targetCases.add(exception.case_id)
      }
    }
    const contract = { ...screen, rules: [...UI_RULES], contract_digest: digest(screen) }
    if (ui.cosmetic) {
      contract.cases = cosmeticCases(ui.cosmetic, screen, cases)
      contract.contract_digest = digest([screen, ui.cosmetic])
    }
    return contract
  })
  return { screens: result, rules: result.length ? [...UI_RULES] : [], checks: [...new Set(result.flatMap(row => row.checks))] }
}

const measuredCriteria = ['labels_readable', 'values_inspectable', 'errors_readable',
  'keyboard_operable', 'focus_order_correct', 'actions_order_correct', 'no_overlap']
const visualCriteria = ['field_sizing', 'hierarchy', 'supporting_regions', 'empty_space',
  'copy_relevance', 'action_meaning', 'grouping', 'typography_density']

// Evidence files are bounded local artifacts, never fetched URLs or symlink escapes.
async function artifact(root, entry) {
  need(entry && pathOK(entry.path) && /^[a-f0-9]{64}$/u.test(entry.sha256 ?? ''), 'invalid artifact reference')
  const base = await realpath(root)
  const target = resolve(base, entry.path)
  let cursor = target
  while (cursor !== base) {
    need(!(await lstat(cursor)).isSymbolicLink(), 'artifact must not use symlinks')
    cursor = dirname(cursor)
  }
  need((await lstat(target)).isFile() && !relative(base, await realpath(target)).startsWith('..'), 'artifact must be a regular contained file')
  const bytes = await readFile(target)
  need(bytes.length && hash(bytes) === entry.sha256, 'empty artifact or artifact hash mismatch')
  return bytes
}

// Detect misplaced JSON, error text and incomplete captures before accepting
// review metadata. The reviewer still has to open the image and inspect it.
function screenshotContainer(bytes) {
  if (bytes.length < 24) return false
  const tag = offset => bytes.toString('latin1', offset, offset + 4)
  if (bytes.toString('hex', 0, 8) === '89504e470d0a1a0a') {
    return bytes.length >= 58 && bytes.readUInt32BE(8) === 13 && tag(12) === 'IHDR'
      && bytes.readUInt32BE(16) > 0 && bytes.readUInt32BE(20) > 0
      && bytes.includes('IDAT', 33) && bytes.toString('hex', bytes.length - 12) === '0000000049454e44ae426082'
  }
  if (bytes.readUInt16BE(0) === 0xffd8) {
    return bytes[2] === 0xff && bytes.includes(Buffer.from([0xff, 0xda]))
      && bytes.readUInt16BE(bytes.length - 2) === 0xffd9
  }
  return tag(0) === 'RIFF' && bytes.readUInt32LE(4) === bytes.length - 8 && tag(8) === 'WEBP'
    && ['VP8 ', 'VP8L', 'VP8X'].includes(tag(12)) && bytes.readUInt32LE(16) <= bytes.length - 20
}

/** Internal case validation for verifyUI. The plan comes from the verification policy. */
export async function verifyUICases(input, artifactRoot, { ui: plan, selected }) {
  if (!plan.screens.length) {
    return { status: 'not_applicable', screens: [], failures: [], format_examples: [],
      reason: 'No screen selected by the supplied scope and UI mappings.',
      activation_trigger: 'A changed or reviewed path reaches a screen, or full mode includes a registered screen.' }
  }
  const failures = []
  const coverage = []
  if (input.release && !['predeploy', 'postdeploy'].includes(input.dispatch_phase)) {
    failures.push('release UI completion requires an explicit predeploy or postdeploy phase')
  }
  // Reuse the planner's binding, latest-result and prerequisite checks.
  // Only commands backing the selected screens belong to this verdict.
  const required = new Set(plan.checks)
  for (const check of selected) {
    if (input.dispatch_phase === 'predeploy' && check.phase === 'postdeploy') required.delete(check.id)
    if (required.has(check.id) && check.action !== 'reuse') {
      failures.push(`Rendered check ${check.id} needs current passing evidence`)
    }
  }
  for (const screen of plan.screens) {
    if (!screen.checks.some(id => required.has(id))) {
      failures.push(`${screen.id}: no rendered check before deployment`)
    }
    const examplesChecked = { screen: screen.id, compared: 0, manual_only: 0 }
    coverage.push(examplesChecked)
    for (const scenario of screen.cases) {
      const label = `${screen.id}/${scenario.id}`
      try {
        const evidence = list(input.ui.evidence, 'evidence').filter(row => row.screen === screen.id && row.case_id === scenario.id)
        need(evidence.length === 1, `expected exactly one evidence record, found ${evidence.length}`)
        const row = evidence[0]
        need(row.status === 'passed', 'case has no passing result')
        need(row.contract_digest === screen.contract_digest, 'screen contract changed since capture')
        const keys = !input.release ? ['content', 'context', 'environment']
          : ['content', 'context', 'environment', 'revision', 'image', ...(input.dispatch_phase === 'postdeploy' ? ['deployment'] : [])]
        need(keys.every(key => text(input.bindings[key]) && row.bindings?.[key] === input.bindings[key]), 'candidate/environment binding mismatch')
        need(row.route === screen.route && row.actor === screen.actor && row.state === scenario.state
          && row.fixture === scenario.fixture && row.locale === scenario.locale && row.theme === scenario.theme
          && digest(row.viewport) === digest(scenario.viewport), 'rendered context mismatch')
        fields(row, ['runner', 'recorded_at'], 'capture')
        need(Number.isFinite(Date.parse(row.recorded_at)), 'invalid timestamp')
        const measurements = JSON.parse((await artifact(artifactRoot, row.measurement_artifact)).toString('utf8'))
        need(screenshotContainer(await artifact(artifactRoot, row.screenshot)),
          'screenshot must contain a PNG, JPEG or WebP image')
        need(measurements.schema_version === 1, 'measurement schema required')
        // An allowlist permits a cue, it never requires filling an optional slot.
        const compareExamples = Object.hasOwn(screen, 'format_examples') || Object.hasOwn(measurements, 'format_examples')
        if (compareExamples) {
          const examples = unique(measurements.format_examples, 'measured format_examples')
          for (const example of examples.values()) {
            need(Object.hasOwn(scenario.field_widths, example.id), 'format example on a hidden or unknown field')
            need(screen.format_examples?.some(item => item.id === example.id && item.key === example.key),
              'unapproved format example')
            need(example.visible_while_editing === true, 'format example disappears while editing')
          }
        }
        const applied = list(row.applied_exceptions ?? [], 'applied_exceptions')
        need(new Set(applied).size === applied.length, 'duplicate applied exception')
        for (const id of applied) need(screen.exceptions.some(item => item.id === id && item.case_id === scenario.id), 'unapproved exception')
        const except = (criterion, target) => screen.exceptions.find(item => item.case_id === scenario.id
          && item.criterion === criterion && item.target === target && applied.includes(item.id))
        need(Number.isFinite(measurements.content_width) && measurements.content_width > 0
          && (measurements.content_width <= scenario.max_content_width || except('content-width', 'screen')), 'content exceeds width budget')
        need(measurements.page_overflow_px === 0, 'page overflow')
        const hidden = list(measurements.hidden_fields, 'measured hidden_fields')
        need(hidden.length === scenario.hidden_fields.length && scenario.hidden_fields.every(id => hidden.includes(id))
          && Object.keys(measurements.field_widths ?? {}).every(id => Object.hasOwn(scenario.field_widths, id)),
        'conditional field visibility mismatch')
        for (const [id, range] of Object.entries(scenario.field_widths)) {
          const width = measurements.field_widths?.[id]
          need(Number.isFinite(width) && width > 0 && ((width >= range.min && width <= range.max)
            || except('field-width', id)), `field-width ${id} outside approved budget`)
        }
        const unmet = measuredCriteria.filter(key => measurements[key] !== true)
        need(!unmet.length, `missing or failed measurements: ${unmet.join(', ')}`)
        const size = measurements.min_touch_target
        const minimum = except('touch-target', 'screen')?.min_touch_target ?? (screen.platform === 'native' ? 48 : 44)
        need(Number.isFinite(size) && size >= minimum, `touch-target must be measurable and at least ${minimum}`)
        const review = row.visual_review
        fields(review, ['reviewer', 'reviewer_kind', 'reviewed_at', 'notes'], 'visual review')
        need(['human', 'agent'].includes(review.reviewer_kind) && Number.isFinite(Date.parse(review.reviewed_at)), 'named visual reviewer required')
        need(Date.parse(review.reviewed_at) >= Date.parse(row.recorded_at), 'visual review predates capture')
        const unresolved = visualCriteria.filter(key => review.criteria?.[key] !== 'passed')
        need(!unresolved.length, `visual composition review needs attention: ${unresolved.join(', ')}`)
        need(review.status === 'passed', 'visual composition review incomplete or failed')
        need(review.measurement_sha256 === row.measurement_artifact.sha256 && review.screenshot_sha256 === row.screenshot.sha256,
          'visual review must bind the inspected artifacts')
        if (compareExamples) examplesChecked.compared++
        else examplesChecked.manual_only++
      } catch (error) {
        // Parser messages can quote raw input. Filesystem errors can expose local paths.
        const reason = error instanceof SyntaxError ? 'invalid measurement JSON'
          : error.code ? `cannot read the evidence file (${error.code})` : error.message
        failures.push(`${label}: ${reason}`)
      }
    }
  }
  return { status: failures.length ? 'not_verified' : 'scope_complete', screens: plan.screens.map(row => row.id), format_examples: coverage, failures }
}
