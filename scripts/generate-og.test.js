// run: node scripts/generate-og.test.js
const assert = require('assert')
const fs = require('fs')
const path = require('path')
const { monthLabel, monthCopy, buildHtml, pngSize, DEFAULT_COPY } = require('./generate-og')

let failed = 0
function test(name, fn) {
  try { fn(); console.log(`  ✓ ${name}`) }
  catch (err) { failed++; console.log(`  ✗ ${name}\n    ${err.message}`) }
}
const ROOT = path.join(__dirname, '..')

test('the month label names the report month', () => {
  assert.strictEqual(monthLabel('2026-12'), 'December 2026')
  assert.throws(() => monthLabel('2026-13'))
})

test('the image shows the month and the count the report states', () => {
  const html = buildHtml(monthCopy('2026-11', '> **Services monitored**: 51 — 16 LLM APIs'), '<svg/>')
  assert.ok(html.includes('November 2026') && html.includes('51 AI services'))
  assert.throws(() => monthCopy('2026-11', 'no count here'))
})

test('the default image states no number', () => {
  assert.ok(!/\d/.test(Object.values(DEFAULT_COPY).join(' ')))
})

test('every report and the site default point at a committed 1200x630 image', () => {
  const months = fs.readdirSync(ROOT).filter((d) => /^\d{4}-\d{2}$/.test(d))
  assert.ok(months.length >= 9)
  const images = months.map((m) => {
    const image = fs.readFileSync(path.join(ROOT, m, 'index.md'), 'utf8').match(/^image: (.+)$/m)?.[1]
    assert.strictEqual(image, `/assets/${m}/og.png`)
    return image
  })
  for (const image of [...images, '/assets/og-image.png']) {
    assert.deepStrictEqual(pngSize(fs.readFileSync(path.join(ROOT, image))), { width: 1200, height: 630 }, image)
  }
})

process.exit(failed ? 1 : 0)
