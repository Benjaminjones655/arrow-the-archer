// Optional real-browser regression run. Start tools/serve.py first.
// Requires Chrome and Playwright on Node's module path. No persistent browser data.
const assert = require('node:assert/strict')
const { chromium } = require('playwright')
const { next } = require('../tests/player.js')
const { CONTENT } = require('../src/content.js')
const keys = { a: 'z', b: 'x', left: 'ArrowLeft', right: 'ArrowRight', up: 'ArrowUp', down: 'ArrowDown' }

async function campaign (team) {
  const mode = team ? 'co-op' : 'solo'
  const browser = await chromium.launch({ channel: 'chrome', headless: true })
  try {
    const context = await browser.newContext({ viewport: { width: 720, height: 480 } })
    const page = await context.newPage()
    const origin = 'http://127.0.0.1:' + Number(process.argv[2] || 8336)
    const problems = []
    let offline = false
    page.on('request', r => {
      if (offline || new URL(r.url()).origin !== origin) problems.push(r.url())
    })
    page.on('requestfailed', r => problems.push(r.url()))
    page.on('response', r => { if (!r.ok() && r.status() !== 304) problems.push(r.url()) })
    page.on('pageerror', e => problems.push(e.message))
    await page.goto(origin + '/?bare&capture', { waitUntil: 'networkidle' })
    await page.waitForFunction(() => window.game && game.state.running && game.state.screen === 'title')
    await page.evaluate(() => game.audio.ready)
    await context.setOffline(true)
    offline = true
    assert.equal(await page.evaluate(() => navigator.onLine), false)
    await page.keyboard.press('z')
    if (team) await page.keyboard.press('ArrowDown')
    await page.keyboard.press('z')
    await page.keyboard.press('z')
    const rooms = new Set()
    const rescued = new Set()
    const deadline = Date.now() + 600000
    while (Date.now() < deadline) {
      const state = await page.evaluate(() => {
        const { screen, paused, play, ended } = game.state
        return { screen, paused, play, ended }
      })
      if (state.ended) break
      const g = state.play
      assert.equal(g.team, team)
      rooms.add(g.row)
      if (CONTENT.find(c => c.id === g.row)?.word === g.letters && !rescued.has(g.letters)) {
        rescued.add(g.letters)
        console.log(mode, g.row, g.letters)
      }
      const key = next(state)
      if (key) await page.keyboard.press(keys[key])
      await page.waitForTimeout(key ? 110 : 65)
    }
    const final = await page.evaluate(() => ({
      won: game.state.ended && game.state.play.phase === 'win',
      offline: !navigator.onLine,
      errors: [...kitErrors, ...game.audio.missing],
      spoken: game.audio.log.filter(e => e.name?.startsWith('say-')).map(e => e.name.slice(4))
    }))
    assert.ok(final.won && final.offline)
    assert.deepEqual([...rooms], CONTENT.map(c => c.id))
    assert.deepEqual([...rescued], CONTENT.map(c => c.word))
    assert.deepEqual([...problems, ...final.errors], [])
    assert.deepEqual(final.spoken, CONTENT.flatMap(({ word, decoys }) => [...(decoys ? [word] : []), ...word, ...word, word]))
    console.log(mode, 'passed offline')
  } finally {
    await browser.close()
  }
}

Promise.all([campaign(false), campaign(true)]).catch(error => {
  console.error(error)
  process.exitCode = 1
})
