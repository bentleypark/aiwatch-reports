#!/usr/bin/env node
// Render the 1200×630 share images with headless Chrome (aiwatch-reports#218).
// Usage: node scripts/generate-og.js 2026-11    → assets/2026-11/og.png
//        node scripts/generate-og.js --default  → assets/og-image.png
// CHROME_PATH overrides the browser.

const fs = require('fs')
const os = require('os')
const path = require('path')
const { execFileSync } = require('child_process')
const { parseMonth } = require('./update-index')

const REPO_ROOT = path.join(__dirname, '..')
const WIDTH = 1200
const HEIGHT = 630
const CHROME_CANDIDATES = [
  'google-chrome',
  'chromium',
  '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome',
]

function monthLabel(month) {
  parseMonth(month)
  return new Date(`${month}-01T00:00:00Z`).toLocaleDateString('en-US', { month: 'long', year: 'numeric', timeZone: 'UTC' })
}

function monthCopy(month, reportMd) {
  const count = reportMd.match(/^> \*\*Services monitored\*\*: (\d+)/m)?.[1]
  if (!count) throw new Error(`${month}/index.md has no "Services monitored" count`)
  return { kicker: 'AI Reliability Report', title: monthLabel(month), detail: `${count} AI services · uptime, incidents, rankings` }
}

const DEFAULT_COPY = { kicker: '', title: 'Monthly AI Reliability Reports', detail: 'Uptime, incidents, and rankings for AI services' }

function buildHtml({ kicker, title, detail }, logoSvg) {
  return `<!doctype html><meta charset="utf-8"><style>
*{box-sizing:border-box;margin:0}
body{width:${WIDTH}px;height:${HEIGHT}px;overflow:hidden;background:#080c10;color:#e6edf3;font-family:Arial,Helvetica,"Liberation Sans",sans-serif;padding:72px 80px;border-top:10px solid #3fb950;display:flex;flex-direction:column}
.brand{display:flex;align-items:center;gap:16px;font-size:32px;font-weight:700}.brand svg{width:56px;height:56px}.brand b{color:#3fb950}
.mid{margin:auto 0}.kicker{color:#3fb950;font-size:38px;font-weight:700}
h1{font-size:${title.length > 20 ? 66 : 104}px;line-height:1.1;letter-spacing:-2px;margin:14px 0 24px}
.detail{color:#9aa5b1;font-size:34px}.url{color:#9aa5b1;font-size:26px}
</style><div class="brand">${logoSvg}<span>AI<b>Watch</b></span></div>
<div class="mid"><div class="kicker">${kicker}</div><h1>${title}</h1><div class="detail">${detail}</div></div>
<div class="url">ai-watch.dev/reports</div>`
}

function findChrome() {
  const candidates = process.env.CHROME_PATH ? [process.env.CHROME_PATH] : CHROME_CANDIDATES
  for (const bin of candidates) {
    try {
      execFileSync(bin, ['--version'], { stdio: 'ignore' })
      return bin
    } catch { /* try the next one */ }
  }
  throw new Error(`no Chrome found (tried ${candidates.join(', ')}); set CHROME_PATH`)
}

function pngSize(buf) {
  if (buf.length < 24 || buf.toString('latin1', 1, 4) !== 'PNG') return null
  return { width: buf.readUInt32BE(16), height: buf.readUInt32BE(20) }
}

function render(html, outPath) {
  const tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'aiwatch-og-'))
  try {
    const page = path.join(tmp, 'og.html')
    const shot = path.join(tmp, 'og.png')
    fs.writeFileSync(page, html)
    execFileSync(findChrome(), [
      '--headless=new', '--disable-gpu', '--hide-scrollbars', '--force-device-scale-factor=1',
      `--user-data-dir=${path.join(tmp, 'profile')}`, `--window-size=${WIDTH},${HEIGHT}`,
      `--screenshot=${shot}`, `file://${page}`,
    ], { stdio: 'ignore', timeout: 60_000 })
    const png = fs.readFileSync(shot)
    const size = pngSize(png)
    if (!size || size.width !== WIDTH || size.height !== HEIGHT) throw new Error(`unexpected image size ${JSON.stringify(size)}`)
    fs.mkdirSync(path.dirname(outPath), { recursive: true })
    fs.writeFileSync(outPath, png)
  } finally {
    fs.rmSync(tmp, { recursive: true, force: true, maxRetries: 5, retryDelay: 200 })
  }
}

if (require.main === module) {
  try {
    const arg = process.argv[2]
    const isDefault = arg === '--default'
    if (!isDefault) parseMonth(arg)
    const copy = isDefault
      ? DEFAULT_COPY
      : monthCopy(arg, fs.readFileSync(path.join(REPO_ROOT, arg, 'index.md'), 'utf8'))
    const out = path.join(REPO_ROOT, 'assets', ...(isDefault ? ['og-image.png'] : [arg, 'og.png']))
    render(buildHtml(copy, fs.readFileSync(path.join(REPO_ROOT, 'assets', 'logo.svg'), 'utf8')), out)
    console.log(`[generate-og] ✓ ${path.relative(REPO_ROOT, out)}`)
  } catch (err) {
    console.error(`[generate-og] ${err.message}`)
    process.exit(1)
  }
}

module.exports = { monthLabel, monthCopy, buildHtml, pngSize, DEFAULT_COPY }
