// Exercise the actual Windows launcher, bundled runtime and local HTTP server.
// The --test switch keeps browser state and rendered media outside the package.
const { chromium } = require('../tools/node_modules/playwright-core')
const { spawn, execFileSync } = require('node:child_process')
const { once } = require('node:events')
const fs = require('node:fs'),
  path = require('node:path'),
  assert = require('node:assert/strict')
const packageDir = path.resolve(__dirname, '../dist/LumaCut')
const dir = path.resolve(__dirname, 'artifacts')
fs.mkdirSync(dir, { recursive: true })
const launcher = spawn(path.join(packageDir, 'LumaCut.exe'), ['--test'], { windowsHide: true })
launcher.stderr.on('data', (b) => console.error(b.toString()))
const browserPath = [
  'C:/Program Files/Google/Chrome/Application/chrome.exe',
  'C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe',
].find((f) => fs.existsSync(f))
const timeout = (ms) => new Promise((r) => setTimeout(r, ms))
const bad = []
let url, browser, page
const media = (program, args) =>
  execFileSync(path.join(packageDir, 'app/bin', program + '.exe'), args, { windowsHide: true })
const ff = (...args) => media('ffmpeg', ['-v', 'error', '-y', ...args])
const probe = (f) =>
  JSON.parse(media('ffprobe', ['-v', 'error', '-of', 'json', '-show_format', '-show_streams', f]))
async function run() {
  const [buf] = await Promise.race([
    once(launcher.stdout, 'data'),
    once(launcher, 'exit').then(() => {
      throw Error('Launcher failed')
    }),
  ])
  url = buf.toString().trim()
  console.log('Launcher OK')
  const post = async (op, data = {}) => {
    let res = await fetch(url + op, { method: 'POST', body: JSON.stringify(data) })
    assert.ok(res.ok)
    return res.json()
  }
  // Reuse test assets on subsequent runs without reusing the previous edit.
  let init = await post('init')
  if (init.p || init.prefs) {
    for (const name of ['autosave.json', 'prefs.json']) {
      const f = path.join(init.data, name)
      if (fs.existsSync(f) && path.resolve(init.data) === path.resolve(__dirname, 'runtime'))
        fs.renameSync(f, path.join(dir, Date.now() + name))
    }
  }
  browser = await chromium.launch({
    executablePath: browserPath,
    headless: true,
    args: ['--use-fake-device-for-media-stream', '--use-fake-ui-for-media-stream'],
  })
  page = await browser.newPage({ viewport: { width: 1480, height: 920 } })
  page.setDefaultTimeout(12000)
  page.on('pageerror', (e) => {
    console.error(e.message)
    bad.push(e.message)
  })
  page.on('console', (m) => {
    if (m.type() === 'error') {
      console.log(m.text().replaceAll(url, ''))
      bad.push(m.text())
    }
  })
  page.on('dialog', (d) => d.accept())
  page.on('response', async (r) => {
    if (r.status() >= 400)
      console.log(
        'HTTP',
        r.status(),
        r.url().replace(url, ''),
        (await r.text().catch(() => '')).slice(-300),
      )
  })
  const act = (k) =>
    page
      .locator('[data-act="' + k + '"]')
      .first()
      .click()
  const shot = (name) => page.screenshot({ path: path.join(dir, name + '.png') })
  const savePath = async () => {
    await page.waitForSelector('dialog .path', { timeout: 60000 })
    const file = await page.locator('dialog .path').innerText()
    assert.ok(fs.existsSync(file), file)
    await act('ok')
    return file
  }
  await page.goto(url)
  await page.waitForSelector('.clip')
  await page.waitForLoadState('networkidle')
  await timeout(350)
  await shot('editor')
  assert.equal(await page.locator('.clip').count(), 7)
  await act('play')
  await page.waitForFunction(() => document.querySelector('.now').textContent > '00:00:02:15')
  await act('play')
  await act('settings')
  await shot('preferences')
  assert.equal(await page.locator('.pref nav button').count(), 9)
  for (const name of [
    'interface',
    'sequence',
    'playback',
    'timeline',
    'audio',
    'cache',
    'keys',
    'export',
    'general',
  ])
    await act('page:' + name)
  for (let i = 1; i <= 10; i++) {
    if (i !== 1) await act('settings')
    await page.selectOption('[data-pref=lang]', String(i % 10))
    await act('apply')
    console.log(
      'Language',
      await page.locator('html').getAttribute('lang'),
      await page.locator('[data-act=export]').innerText(),
    )
  }
  await act('workspace:audio')
  await shot('mixer')
  await act('workspace:edit')
  await act('split')
  assert.equal(await page.locator('.clip').count(), 8)
  await act('undo')
  assert.equal(await page.locator('.clip').count(), 7)
  await act('redo')
  await act('undo')
  await act('key:x')
  assert.ok(await page.locator('[data-act="key:x"]').evaluate((e) => e.classList.contains('on')))
  await act('save')
  const archive = await savePath()
  await page.setInputFiles('#projectInput', archive)
  await page.waitForFunction(
    () =>
      !document.querySelector('dialog').open &&
      document.querySelector('.now').textContent === '00:00:00:00',
  )
  assert.equal(await page.locator('.clip').count(), 7)
  await act('snapshot')
  console.log('Snapshot', path.extname(await savePath()))
  await act('bin:title')
  await act('srt:export')
  assert.match(fs.readFileSync(await savePath(), 'utf8'), /N O R T H/)
  await act('bin:project')
  console.log('Playback, history, keyframes, archive and SRT OK')
  if (process.argv.includes('--quick')) return
  const input = path.join(dir, 'input.mp4')
  ff(
    '-f',
    'lavfi',
    '-i',
    'testsrc2=size=480x270:rate=24:duration=1',
    '-f',
    'lavfi',
    '-i',
    'sine=frequency=440:duration=1',
    '-c:v',
    'libx264',
    '-pix_fmt',
    'yuv420p',
    '-c:a',
    'aac',
    input,
  )
  async function blank() {
    await act('file')
    await act('new')
    await page.selectOption('[data-seq=resolution]', '640×360')
    await page.selectOption('[data-seq=fps]', '24')
    await act('nameApply')
  }
  await blank()
  await page.setInputFiles('#mediaInput', input)
  await page.waitForSelector('.asset')
  await act('add')
  await act('fit')
  await page.waitForSelector('.clip.video')
  if (!(await page.locator('[data-group=clip]').evaluate((d) => d.open)))
    await page.locator('[data-group=clip] summary').click()
  await act('detach')
  await page.waitForSelector('.clip.audio')
  await act('bin:fx')
  await act('preset:voice')
  await act('play')
  await page.waitForFunction(() => document.querySelector('.now').textContent > '00:00:00:03')
  await act('play')
  await act('home')
  console.log('Video import, detach, speech processing OK')
  async function output(fmt, alpha = false) {
    await act('export')
    await page.selectOption('[data-enc=format]', fmt)
    if (alpha) await page.check('[data-enc=alpha]')
    await act('encode')
    const f = await savePath()
    assert.equal(path.extname(f), '.' + fmt)
    console.log(fmt, fs.statSync(f).size)
    return f
  }
  for (let fmt of ['mp4', 'mov', 'mkv', 'webm', 'wav', 'flac', 'mp3']) {
    const file = await output(fmt)
    const data = probe(file)
    assert.ok(Math.abs(+data.format.duration - 1) < 0.1)
    assert.ok(data.streams.some((s) => s.codec_type === 'audio'))
    if (!['wav', 'mp3', 'flac'].includes(fmt)) {
      const video = data.streams.find((s) => s.codec_type === 'video')
      assert.equal(video.width, 640)
      assert.equal(video.height, 360)
    }
  }
  await blank()
  await act('bin:title')
  await act('make:circle')
  await act('bin:fx')
  await act('preset:slide')
  await page.locator('[data-group=clip] summary').click()
  if (!(await page.locator('[data-group=clip]').evaluate((d) => d.open)))
    await page.locator('[data-group=clip] summary').click()
  const length = page.locator('input[type=number][data-prop=len]')
  await length.fill('1')
  await length.press('Tab')
  const animated = []
  for (let fmt of ['gif', 'apng', 'webp']) animated.push(await output(fmt, true))
  await blank()
  await page.setInputFiles('#mediaInput', animated)
  await page.waitForFunction(() => document.querySelectorAll('.thumb.animation').length === 3)
  for (let i = 0; i < 3; i++) {
    await page.locator('.asset').nth(i).click()
    await act('add')
  }
  await act('fit')
  await page.waitForTimeout(350)
  assert.equal(await page.locator('#transport .time span.dim').textContent(), '00:00:03:00')
  for (const f of animated) {
    const alpha = ff(
      '-i',
      f,
      '-vf',
      'alphaextract,scale=32:18',
      '-pix_fmt',
      'gray',
      '-f',
      'rawvideo',
      'pipe:1',
    )
    assert.ok(alpha.includes(0) && alpha.includes(255), 'Transparent and opaque pixels expected')
    assert.ok(alpha.length / 576 >= 22, 'Expected animation frames')
  }
  console.log('Animated round trip and transparency OK')
  await act('record')
  await page.waitForSelector('[data-act=record].on')
  await timeout(700)
  await act('record')
  await page.waitForSelector('.clip.audio')
  console.log('Microphone OK (simulated)')
  await act('save')
  await savePath()
  await page.reload()
  await page.waitForSelector('.clip.audio')
  assert.equal(await page.locator('.clip.animation').count(), 3)
  assert.equal(bad.length, 0)
  console.log('All checks passed')
}
run()
  .catch(async (e) => {
    console.error(e.message?.replaceAll(url, ''))
    if (page) {
      console.error(
        await page
          .locator('#toast')
          .textContent()
          .catch(() => ''),
      )
      await page.screenshot({ path: path.join(dir, 'failure.png') }).catch(() => {})
    }
    process.exitCode = 1
  })
  .finally(async () => {
    await browser?.close()
    if (url) await fetch(url + 'quit', { method: 'POST' }).catch(() => {})
    else launcher.kill()
  })
