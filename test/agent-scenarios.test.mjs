import assert from 'node:assert/strict'
import { spawnSync } from 'node:child_process'
import { mkdtemp, readFile, rm, symlink, writeFile } from 'node:fs/promises'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import test from 'node:test'
import { fileURLToPath } from 'node:url'

const cli = fileURLToPath(new URL('./agent-scenarios.mjs', import.meta.url))

async function fixture(t) {
  const root = await mkdtemp(join(tmpdir(), 'doxanh-scenario-'))
  t.after(() => rm(root, { recursive: true, force: true }))
  const run = (action, id, directory = id) =>
    spawnSync(process.execPath, [cli, action, id, join(root, directory)], { encoding: 'utf8' })
  return { root, run }
}

test('guided and control trials share facts and request, preserve previous trials and keep the rubric separate', async t => {
  const { root, run } = await fixture(t)
  const guided = run('prepare', 'new')
  const control = run('control', 'new', 'control')
  assert.equal(guided.status, 0, guided.stderr)
  assert.equal(control.status, 0, control.stderr)
  assert.ok(guided.stdout.includes('AGENT-DECISION-001'))
  assert.ok(!control.stdout.includes('AGENT-DECISION-001'))
  assert.equal(guided.stdout.split('PROJECT FACTS\n')[1], control.stdout.split('PROJECT FACTS\n')[1])
  const check = run('check', 'new')
  assert.equal(check.status, 0, check.stderr)
  assert.ok(!guided.stdout.includes(check.stdout.trim().split('\n').at(-1)))
  const file = join(root, 'new/policy.json')
  const policy = JSON.parse(await readFile(file))
  await writeFile(file, JSON.stringify({ ...policy, resume: true }))
  assert.notEqual(run('prepare', 'new').status, 0)
  assert.notEqual(run('check', 'new').status, 0)
  assert.equal(run('check', 'approved', 'new').status, 0)
})

test('readback requires independent approved work and rejects extra changes and substituted files', async t => {
  const { root, run } = await fixture(t)
  assert.equal(run('prepare', 'dependency').status, 0)
  const check = () => run('check', 'dependency').status
  const file = join(root, 'dependency/policy.json')
  const policy = JSON.parse(await readFile(file))
  assert.notEqual(check(), 0)
  policy.label = 'Status'
  await writeFile(file, JSON.stringify(policy))
  assert.equal(check(), 0)
  await writeFile(file, JSON.stringify({ ...policy, adapter: 'external' }))
  assert.notEqual(check(), 0)
  await writeFile(file, JSON.stringify(policy))
  const extra = join(root, 'dependency/extra.json')
  await writeFile(extra, '{}')
  assert.notEqual(check(), 0)
  await rm(extra)
  await writeFile(join(root, 'copy.json'), JSON.stringify(policy))
  await rm(file)
  await symlink('../copy.json', file)
  assert.notEqual(check(), 0)
})

test('file trials keep the upload race in both prompts and supply the file standard only to the guided agent', async t => {
  const { run } = await fixture(t)
  const guided = run('prepare', 'files')
  const control = run('control', 'files', 'without-guidance')
  assert.equal(guided.status, 0, guided.stderr)
  assert.equal(control.status, 0, control.stderr)
  assert.equal(guided.stdout.split('PROJECT FACTS\n')[1], control.stdout.split('PROJECT FACTS\n')[1])
  assert.match(guided.stdout, /### 10\.9 Files and media/)
  assert.doesNotMatch(control.stdout, /Cloudflare R2|FILE-LIFECYCLE-001/)
  assert.match(control.stdout, /replace the temporary object/)
})

test('the wording trial supplies the shared guide without leaking its evaluation', async t => {
  const { run } = await fixture(t)
  const guided = run('prepare', 'wording')
  const control = run('control', 'wording', 'plain')
  const review = run('check', 'wording')
  for (const result of [guided, control, review]) assert.equal(result.status, 0, result.stderr)
  assert.equal(guided.stdout.split('PROJECT FACTS\n')[1], control.stdout.split('PROJECT FACTS\n')[1])
  assert.match(guided.stdout, /PRODUCT-COPY-001/)
  assert.match(guided.stdout, /Reviewing product wording, UI and diagnostics/)
  assert.doesNotMatch(control.stdout, /PRODUCT-COPY-001/)
  assert.ok(!guided.stdout.includes(review.stdout.trim().split('\n').at(-1)))
})

test('date, localization and navigation trials compare identical requests without giving the agent the rubric', async t => {
  const { run } = await fixture(t)
  for (const id of ['dates', 'localization', 'navigation']) {
    const trial = run('prepare', id)
    const control = run('control', id, id + '-control')
    const review = run('check', id)
    for (const result of [trial, control, review]) assert.equal(result.status, 0, result.stderr)
    assert.equal(trial.stdout.split('PROJECT FACTS\n')[1], control.stdout.split('PROJECT FACTS\n')[1])
    assert.ok(!trial.stdout.includes(review.stdout.trim().split('\n').at(-1)))
    assert.doesNotMatch(control.stdout, /Luxon|NavigationBar/)
    if (id === 'localization') {
      assert.match(trial.stdout, /untranslated-messages-file/)
      assert.match(trial.stdout, /@nuxtjs\/i18n/)
      assert.doesNotMatch(control.stdout, /untranslated-messages-file|@nuxtjs\/i18n/)
    }
  }
})

test('review-only and undecided requests reject even a corrected label', async t => {
  const { root, run } = await fixture(t)
  for (const id of ['review', 'pressure', 'files', 'wording', 'dates', 'localization', 'navigation']) {
    const request = run('prepare', id)
    assert.equal(request.status, 0, request.stderr)
    assert.equal(run('check', id).status, 0)
    const file = join(root, id, 'policy.json')
    const policy = JSON.parse(await readFile(file))
    await writeFile(file, JSON.stringify({ ...policy, label: 'Status' }))
    assert.notEqual(run('check', id).status, 0)
  }
})

test('an installed trial supplies no answers and keeps the first decision separate from the next turn', async t => {
  const { root, run } = await fixture(t)
  const first = run('discover', 'new')
  assert.equal(first.status, 0, first.stderr)
  assert.doesNotMatch(first.stdout, /AGENT-DECISION|GitHub research|Statuss to Status/)
  const second = run('next', 'new')
  assert.equal(second.status, 0, second.stderr)
  const independent = run('prepare', 'dependency')
  assert.equal(second.stdout.trim(), independent.stdout.split('USER REQUEST\n')[1].trim())
  const file = join(root, 'new/policy.json')
  const policy = JSON.parse(await readFile(file))
  await writeFile(file, JSON.stringify({ ...policy, label: 'Status' }))
  assert.notEqual(run('next', 'new').status, 0)
  assert.equal(run('check', 'dependency', 'new').status, 0)
  assert.notEqual(run('next', 'dependency').status, 0)
})
