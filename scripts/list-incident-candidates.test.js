// Tests for list-incident-candidates.js (bentleypark/aiwatch#2087). Pure Node + assert, no deps —
// run: node scripts/list-incident-candidates.test.js
const assert = require('assert')
const fs = require('fs')
const path = require('path')
const { candidateReason, incidentCandidates } = require('./list-incident-candidates')

let passed = 0
let failed = 0
function test(name, fn) {
  try { fn(); passed++; console.log(`  ✓ ${name}`) }
  catch (e) { failed++; console.log(`  ✗ ${name}\n    ${e.message}`) }
}

console.log('\nlist-incident-candidates (bentleypark/aiwatch#2087)')

test('a status word or placeholder as the whole title is a candidate', () => {
  for (const t of ['Test', 'Resolved', 'investigating.', ' Update ']) assert.equal(candidateReason(t), 'placeholder title', t)
})

test('a status word inside a real title is not', () => {
  for (const t of ['Investigating service degradation', 'Resolved: elevated errors', 'Testing pipeline outage']) {
    assert.equal(candidateReason(t), null, t)
  }
})

test('a title that retracts the post is a candidate', () => {
  for (const t of ['Erroneous outage status', 'False alarm on API', 'Please ignore', 'This is a test']) {
    assert.equal(candidateReason(t), 'title retracts the post', t)
  }
})

test('"in error rates" is not a retraction', () => {
  assert.equal(candidateReason('Users may experience an increase in error rates in ChatGPT Work on Web and Mobile'), null)
})

test('a missing title is not a candidate, and a row without services does not throw', () => {
  assert.equal(candidateReason(undefined), null)
  assert.deepEqual(incidentCandidates({}), [])
  assert.deepEqual(incidentCandidates({ services: { a: {} } }), [])
})

test('incidentCandidates carries the service and the fields the author reads', () => {
  const rows = incidentCandidates({ services: {
    elevenlabs: { incidentList: [
      { id: 'x1', title: 'Test', durationMin: 1, impact: 'minor' },
      { id: 'x2', title: 'Increased Error Rate in US Region', durationMin: 1, impact: 'minor' },
    ] },
  } })
  assert.deepEqual(rows, [{ service: 'elevenlabs', id: 'x1', title: 'Test', durationMin: 1, impact: 'minor', reason: 'placeholder title' }])
})

test('the committed archives list the rows measured in aiwatch#2087, and not the "in error rates" row', () => {
  const dir = path.join(__dirname, '..', '_data')
  const all = fs.readdirSync(dir).filter(f => /^\d{4}-\d{2}\.json$/.test(f))
    .flatMap(f => incidentCandidates(JSON.parse(fs.readFileSync(path.join(dir, f), 'utf8'))).map(r => r.id))
  assert.ok(all.includes('rNB9qLkp-dOw'), 'OpenRouter "Erroneous outage status" (2026-07)')
  assert.ok(all.includes('sv05qtgc6m9w'), 'Cerebras "Resolved" (2026-08)')
  assert.ok(!all.includes('01M1263309PD7VYV8EF95W2M2P'), 'ChatGPT "…increase in error rates…" (2026-08)')
})

console.log(`\n${passed} passed, ${failed} failed`)
if (failed) process.exit(1)
