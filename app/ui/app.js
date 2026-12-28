import { icons } from './icons.js'
import { languages, t, setLang } from './lang.js'
import {
  clamp,
  uid,
  project,
  asset,
  track,
  visual,
  active,
  clip,
  newTrack,
  end,
  frame,
  defaults,
  audioDefaults,
  demo,
  value,
  setKey,
  trimKeys,
  src,
  animation,
  purge,
  pauseVideos,
  compose,
  makeCanvas,
  png,
} from './engine.js'
const $ = (s) => document.querySelector(s),
  $$ = (s) => Array.from(document.querySelectorAll(s)),
  el = (id) => document.getElementById(id)
const html = (id, s) => (el(id).innerHTML = s),
  esc = (s) =>
    String(s ?? '').replace(
      /[&<>"']/g,
      (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c],
    )
const clone = structuredClone,
  round = (n) => +n.toFixed(3),
  wait = (ms) => new Promise((r) => setTimeout(r, ms))
const icon = (n) =>
  '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' +
  (icons[n] || icons.circle) +
  '</svg>'
const btn = (act, ic, label = '', cls = '', tip = '') =>
  '<button type="button" data-act="' +
  esc(act) +
  '" title="' +
  esc(t(tip || act.split(':')[0])) +
  '" class="' +
  (label ? '' : 'i ') +
  cls +
  '">' +
  (ic ? icon(ic) : '') +
  label +
  '</button>'
const b = (a, i, l = a, cls = '') => btn(a, i, t(l), cls, l),
  ib = (a, i, k = a, on = false) => btn(a, i, '', on ? 'on' : '', k)
const sep = '<span class="sep"></span>',
  grow = '<span class="grow"></span>',
  cut = (s) => '<span class="cut">' + esc(s) + '</span>'
const options = (vs, v) =>
  vs
    .map((o) => {
      let [x, l] = Array.isArray(o) ? o : [o, t(o)]
      return (
        '<option value="' +
        esc(x) +
        '" ' +
        (String(x) === String(v) ? 'selected' : '') +
        '>' +
        esc(l) +
        '</option>'
      )
    })
    .join('')
const tab = (k, l, active) => btn(k + ':' + l, '', t(l), l === active ? 'on' : '', l)
const mediaIcon = {
  image: 'image',
  animation: 'clapperboard',
  audio: 'audio-lines',
  video: 'film',
  text: 'type',
  circle: 'circle',
  rect: 'rectangle-horizontal',
}
const formats = ['MP4', 'MOV', 'MKV', 'WEBM', 'GIF', 'APNG', 'WEBP', 'WAV', 'MP3', 'FLAC'].map((k) => [
  k.toLowerCase(),
  k,
])
const resolutions = [
  '3840×2160',
  '2560×1440',
  '1920×1080',
  '1280×720',
  '960×540',
  '640×360',
  '1080×1920',
  '720×1280',
  '1080×1080',
  '1080×1350',
  '2048×858',
]
const rates = [23.976, 24, 25, 29.97, 30, 50, 59.94, 60, 120]
const baseKeys = {
  play: 'Space',
  split: 'Ctrl+K',
  razor: 'C',
  select: 'V',
  snap: 'S',
  marker: 'M',
  in: 'I',
  out: 'O',
  clear: 'Alt+X',
  prev: 'ArrowLeft',
  next: 'ArrowRight',
  home: 'Home',
  end: 'End',
  fit: 'F',
  del: 'Delete',
  ripple: 'Shift+Delete',
  undo: 'Ctrl+Z',
  redo: 'Ctrl+Shift+Z',
  copy: 'Ctrl+C',
  paste: 'Ctrl+V',
  duplicate: 'Ctrl+D',
  import: 'Ctrl+I',
  save: 'Ctrl+S',
  open: 'Ctrl+O',
  export: 'Ctrl+E',
  settings: 'Ctrl+,',
  title: 'T',
  full: 'F11',
}
const basePref = {
  lang: 0,
  auto: true,
  interval: 2,
  history: 80,
  accent: '#91aaff',
  fontSize: 13,
  left: 24,
  right: 23,
  bottom: 42,
  quality: 2,
  guides: false,
  thirds: false,
  follow: true,
  still: 5,
  snap: true,
  snapPx: 9,
  trackH: innerHeight < 790 ? 47 : 59,
  thumb: true,
  wave: true,
  monitor: 80,
  fft: 2048,
  crf: 18,
  bitrate: 256,
  format: 'mp4',
  preset: 'veryfast',
  keys: baseKeys,
}
let p,
  pref,
  info,
  time = 0,
  selected = [],
  chosen = '',
  workspace = 'edit',
  bin = 'project',
  ins = 'controls',
  list = false,
  search = '',
  zoom = 50,
  tool = 'select',
  loop = false,
  dirty = false,
  revision = 0
let history = [],
  future = [],
  clipboard = [],
  autoTimer,
  toastTimer,
  playing = false,
  preparing = false,
  busy = false,
  recorder
const sel = () => p.clips.find((c) => c.id === selected.at(-1)),
  getA = (id) => p.assets.find((a) => a.id === id),
  locked = (c) => track(p, c)?.lock
const clipName = (c) => c.text || asset(p, c)?.name || t(c.type),
  duration = () => end(p),
  snapTime = (v) => frame(p, Math.max(0, v)),
  fr = () => 1 / p.fps
const scaleHeight = () => (workspace === 'audio' ? Math.round(pref.trackH * 1.4) : pref.trackH)
async function api(path, data = {}, raw = false) {
  const res = await fetch(path, { method: 'POST', body: raw ? data : JSON.stringify(data) })
  if (!res.ok) throw Error(await res.text())
  return res.json()
}
function toast(msg, ms = 3000) {
  const x = el('toast')
  x.textContent = msg
  x.hidden = !msg
  clearTimeout(toastTimer)
  toastTimer = setTimeout(() => (x.hidden = true), ms)
}
function fail(e) {
  console.error(e)
  const msg = t('error') + ' · ' + (e.message === 'NO_AUDIO' ? t('silent') : e.message || e)
  if (el('dialog').open) message(msg)
  else toast(msg, 6500)
}
window.addEventListener('unhandledrejection', (e) => {
  e.preventDefault()
  fail(e.reason)
})
const pad = (n) => String(n).padStart(2, '0')
function tc(sec, short = false) {
  const fps = Math.round(p.fps),
    frames = Math.round(Math.max(0, sec) * p.fps),
    s = Math.floor(frames / fps)
  return (
    (s >= 3600 || !short ? pad(Math.floor(s / 3600)) + ':' : '') +
    pad(Math.floor(s / 60) % 60) +
    ':' +
    pad(s % 60) +
    (short ? '' : ':' + pad(frames % fps))
  )
}
const trackName = (tr) => {
  const a = p.tracks.filter((t) => t.type === tr.type)
  return tr.type === 'audio' ? 'A' + (a.indexOf(tr) + 1) : 'V' + (a.length - a.indexOf(tr))
}
// Keep only serializable editing state in undo history. Media files, decoded
// frames and browser handles are shared across revisions through their IDs.
const snapshot = () => JSON.stringify([p, selected, time])
function remember(before = snapshot()) {
  if (history.at(-1) !== before) history.push(before)
  while (history.length > pref.history) history.shift()
  future = []
}
function undo(redo) {
  const from = redo ? future : history,
    to = redo ? history : future
  if (!from.length) return
  pause()
  to.push(snapshot())
  ;[p, selected, time] = JSON.parse(from.pop())
  changed()
}
function mark() {
  dirty = true
  revision++
  stateLabel()
  clearTimeout(autoTimer)
  if (pref.auto) autoTimer = setTimeout(() => saveAuto().catch(fail), pref.interval * 1000)
}
function stateLabel() {
  if (el('saveState'))
    el('saveState').innerHTML =
      icon(dirty ? 'pencil' : 'cloud-check') + ' ' + t(dirty ? 'change' : 'done')
}
async function saveAuto() {
  const n = revision
  await api('save', { p, prefs: pref })
  if (n === revision) {
    dirty = false
    stateLabel()
  }
}
const savePref = () => api('save', { prefs: pref }).catch(fail)
function changed() {
  pause()
  mark()
  render()
  purge(p)
}
function edit(fn) {
  pause()
  remember()
  fn()
  changed()
}
function initProject(obj, isDemo = false) {
  pause()
  p = obj
  history = []
  future = []
  clipboard = []
  selected = isDemo ? [p.clips[0].id] : []
  chosen = ''
  time = isDemo ? 2.2 : 0
  bin = 'project'
  ins = 'controls'
  workspace = 'edit'
  search = ''
  layout()
  fit()
  render()
  purge(p)
}
function render() {
  setLang(pref.lang)
  layout()
  header()
  library()
  program()
  inspector()
  toolbar()
  timeline()
  preview()
}
function layout() {
  let s = document.documentElement.style
  for (const [key, v] of Object.entries({
    accent: pref.accent,
    font: pref.fontSize + 'px',
    track: scaleHeight() + 'px',
    left: pref.left + '%',
    right: pref.right + '%',
    bottom: (workspace === 'audio' && pref.bottom < 48 ? 48 : pref.bottom) + '%',
  }))
    s.setProperty('--' + key, v)
}
function header() {
  document.title = p.name + ' · LumaCut'
  html(
    'topbar',
    '<img src="logo.svg"><strong>LumaCut</strong>' +
      btn('file', '', t('file') + icon('chevron-down')) +
      sep +
      btn('rename', '', cut(p.name), '', 'name').replace('<button', '<button id="projectName"') +
      '<span id="saveState"></span><div id="workspace">' +
      [
        ['edit', 'clapperboard'],
        ['color', 'palette'],
        ['audio', 'audio-lines'],
        ['motion', 'diamond'],
      ]
        .map(([k, i]) => b('workspace:' + k, i, k, workspace === k ? 'on' : ''))
        .join('') +
      '</div>' +
      ib('save', 'save') +
      ib('settings', 'settings') +
      sep +
      b('export', 'upload', 'export', 'primary'),
  )
  stateLabel()
}
function library() {
  html(
    'binTabs',
    ['project', 'fx', 'title'].map((k) => tab('bin', k, bin)).join('') +
      grow +
      ib('view', list ? 'grid-2x2' : 'list', list ? 'grid' : 'list'),
  )
  if (bin === 'project') {
    html(
      'library',
      '<div class="row actions">' +
        b('import', 'plus', 'import', 'sub') +
        '<label class="search row">' +
        icon('search') +
        '<input id="search" placeholder="' +
        t('search') +
        '" value="' +
        esc(search) +
        '"></label></div><div id="assets" class="' +
        (list ? 'list' : '') +
        '"></div><div class="foot row"><span class="dim">' +
        t('project') +
        ' · ' +
        p.assets.length +
        '</span>' +
        grow +
        ib('source', 'monitor-play') +
        ib('add', 'square-plus') +
        ib('remove', 'trash') +
        '</div>',
    )
    assets()
    el('search').oninput = (e) => {
      search = e.target.value
      assets()
    }
  } else {
    const group = (key, items) =>
      '<div class="sectionLabel">' +
      t(key) +
      '</div><div class="presetBox">' +
      items
        .map(([k, i, action, filter]) =>
          btn(
            (action || 'preset') + ':' + k,
            i,
            (filter ? '<img class="sample" src="thumb/cape.png" style="filter:' + filter + '">' : '') +
              t(k),
            '',
            k,
          ),
        )
        .join('') +
      '</div>'
    html(
      'library',
      '<div class="presets">' +
        (bin === 'fx'
          ? group('transition', [
              ['dissolve', 'blend'],
              ['wipe', 'panels-top-left'],
              ['fadeIn', 'sun'],
              ['fadeOut', 'contrast'],
            ]) +
            group('motion', [
              ['pushIn', 'zoom-in'],
              ['slide', 'move-horizontal'],
              ['spin', 'rotate-cw'],
              ['reset', 'rotate-ccw'],
            ]) +
            group('color', [
              ['vivid', '', '', 'saturate(1.6)'],
              ['cinema', '', '', 'contrast(1.24) saturate(.72)'],
              ['monoFX', '', '', 'grayscale(1)'],
              ['sepia', '', '', 'sepia(.9)'],
            ]) +
            group('audio', [
              ['voice', 'mic'],
              ['denoise', 'audio-lines'],
              ['norm', 'gauge'],
              ['echo', 'repeat'],
            ])
          : group('title', [
              ['title', 'type', 'make'],
              ['subtitle', 'captions', 'make'],
              ['typewriter', 'keyboard', 'make'],
              ['rect', 'rectangle-horizontal', 'make'],
              ['circle', 'circle', 'make'],
            ]) +
            group('subtitle', [
              ['import', 'file-up', 'srt'],
              ['export', 'file-down', 'srt'],
            ])) +
        '</div>',
    )
  }
}
const waves = new Map()
function waveform(canvas, a, c) {
  if (!waves.has(a.id))
    waves.set(
      a.id,
      fetch('wave/' + a.id)
        .then((res) => (res.ok ? res.arrayBuffer() : new ArrayBuffer(0)))
        .then((b) => new Uint8Array(b)),
    )
  waves
    .get(a.id)
    .then((data) => {
      if (!canvas.isConnected || !data.length) return
      const w = (canvas.width = clamp(Math.round(canvas.clientWidth * 1.5), 4, 8000)),
        h = (canvas.height = 100),
        ctx = canvas.getContext('2d')
      ctx.fillStyle = '#73dfbb'
      for (let x = 0; x < w; x++) {
        const v = c ? c.offset + c.len * c.speed * (c.reverse ? 1 - x / w : x / w) : (x / w) * a.duration
        let amp = data[Math.min(data.length - 1, Math.floor(v * 50))] || 0
        let step = Math.min(120, Math.floor(((c ? c.len * c.speed : a.duration) * 50) / w))
        for (let i = 1; i < step; i++) amp = Math.max(amp, data[Math.floor(v * 50) + i] || 0)
        const size = Math.min(h, (amp / 255) * h * (c ? 1.5 : 1.25))
        ctx.fillRect(x, (h - size) / 2, 1, Math.max(1, size))
      }
    })
    .catch(() => {})
}
function assets() {
  const a = p.assets.filter((a) => a.name.toLowerCase().includes(search.toLowerCase()))
  html(
    'assets',
    a
      .map(
        (a) =>
          '<div class="asset ' +
          (a.id === chosen ? 'chosen' : '') +
          '" draggable="true" data-asset="' +
          a.id +
          '" title="' +
          esc(a.name) +
          '"><div class="thumb ' +
          a.type +
          '">' +
          (a.type === 'audio'
            ? '<canvas></canvas>'
            : '<img draggable="false" src="' +
              (a.type === 'animation' ? src(a) : 'thumb/' + a.id) +
              '">') +
          '<span class="kind">' +
          icon(mediaIcon[a.type]) +
          '</span><span class="num">' +
          (a.type === 'image' ? a.w + '×' + a.h : tc(a.duration, true)) +
          '</span>' +
          ib('add:' + a.id, 'plus', 'add') +
          '</div><div class="cut">' +
          esc(a.name) +
          '</div></div>',
      )
      .join('') ||
      '<div class="empty" style="grid-column:1/-1">' + icon('folder-input') + t('drop') + '</div>',
  )
  $$('.asset').forEach((d) => {
    const a = getA(d.dataset.asset)
    if (a.type === 'audio') waveform(d.querySelector('canvas'), a)
    d.ondragstart = (e) => {
      e.dataTransfer.setData('text/plain', a.id)
      e.dataTransfer.effectAllowed = 'copy'
    }
    d.ondblclick = (e) => {
      if (!e.target.closest('button')) source(a)
    }
    d.onclick = () => {
      chosen = a.id
      $$('.asset').forEach((x) => x.classList.toggle('chosen', x === d))
    }
  })
}
function program() {
  html(
    'program',
    '<button class="on">' +
      t('program') +
      '</button>' +
      grow +
      btn('sequence', '', p.w + '×' + p.h + '  ·  ' + p.fps + ' fps ' + icon('chevron-down'), 'dim') +
      ib('guides', 'scan', 'guides', pref.guides) +
      ib('full', 'maximize'),
  )
  html(
    'transport',
    '<div class="time"><span class="now"></span><i class="dim">/</i><span class="dim">' +
      tc(duration()) +
      '</span></div><div class="row">' +
      ib('home', 'skip-back') +
      ib('prev', 'step-back') +
      '<button class="i" id="play" data-act="play" title="' +
      t('play') +
      '">' +
      icon(playing ? 'pause' : 'play') +
      '</button>' +
      ib('next', 'step-forward') +
      ib('end', 'skip-forward') +
      '</div><div class="row">' +
      ib('loop', 'repeat', 'loop', loop) +
      ib('snapshot', 'camera') +
      '<select id="quality" title="' +
      t('quality') +
      '">' +
      options(
        [1, 2, 4].map((n) => [n, '1/' + n]),
        pref.quality,
      ) +
      '</select></div>',
  )
  el('quality').onchange = (e) => {
    pref.quality = +e.target.value
    savePref()
    preview()
  }
  resize()
}
function resize() {
  if (!p) return
  const box = el('stage'),
    s = Math.min((box.clientWidth - 18) / p.w, (box.clientHeight - 16) / p.h)
  const screen = el('screen')
  screen.style.width = Math.max(1, p.w * s) + 'px'
  screen.style.height = Math.max(1, p.h * s) + 'px'
  el('guides').hidden = !pref.guides
  el('thirds').hidden = !pref.thirds
}
new ResizeObserver(resize).observe(el('stage'))
const animationKeys = [
  'gain',
  'x',
  'y',
  'scale',
  'rotation',
  'opacity',
  'brightness',
  'contrast',
  'saturation',
  'hue',
  'blur',
  'sepia',
]
function keyTime(c) {
  return clamp(time - c.start, 0, c.len)
}
function param(c, k, min, max, unit = '', step = 1, label = k) {
  const v = round(value(c, k, keyTime(c)))
  const attrs =
    ' data-prop="' + k + '" min="' + min + '" max="' + max + '" step="' + step + '" value="' + v + '"'
  return (
    '<div class="param" title="' +
    esc(t(label)) +
    ' ' +
    unit +
    '"><label>' +
    t(label) +
    (unit ? ' <small>' + unit + '</small>' : '') +
    '</label><input type="range"' +
    attrs +
    '><input type="number"' +
    attrs +
    '>' +
    (animationKeys.includes(k)
      ? ib('key:' + k, 'diamond', 'key')
      : ib('propReset:' + k, 'rotate-ccw', 'reset')) +
    '</div>'
  )
}
function field(label, k, v, opts = null, attr = 'data-prop') {
  const attrs = attr + '="' + k + '"'
  return (
    '<label class="field"><span>' +
    t(label) +
    '</span>' +
    (opts
      ? '<select ' + attrs + '>' + options(opts, v) + '</select>'
      : typeof v === 'boolean'
        ? '<input type="checkbox" ' + attrs + (v ? ' checked' : '') + '>'
        : '<input type="' +
          (String(v).startsWith('#') ? 'color' : typeof v === 'number' ? 'number' : 'text') +
          '" ' +
          attrs +
          ' value="' +
          esc(v) +
          '">') +
    '</label>'
  )
}
const folds = new Map()
function group(k, content, open = true) {
  return (
    '<details class="group" data-group="' +
    k +
    '" ' +
    ((folds.get(k) ?? open) ? 'open' : '') +
    '><summary>' +
    icon('chevron-down') +
    t(k) +
    '</summary><div class="params">' +
    content +
    '</div></details>'
  )
}
function inspector() {
  const c = sel()
  html(
    'insTabs',
    ['controls', 'audio', 'mixer'].map((k) => tab('ins', k, ins)).join('') +
      grow +
      ib('reset', 'rotate-ccw'),
  )
  const props = el('props'),
    scroll = props.scrollTop
  if (ins === 'mixer') {
    mixer()
    return
  }
  if (!c) {
    html('props', '<div class="empty">' + icon('sliders-horizontal') + t('empty') + '</div>')
    return
  }
  const r = (...args) => param(c, ...args),
    f = (k, opts = null, label = k) => field(label, k, c[k] ?? false, opts)
  let s =
    '<div class="label row">' +
    icon(mediaIcon[c.type]) +
    cut(clipName(c)) +
    grow +
    '<small class="num">' +
    tc(c.len) +
    '</small></div>'
  const timing = group(
    'clip',
    r('start', 0, 86400, 's', 0.01, 'home') +
      r('len', fr(), 86400, 's', 0.01, 'duration') +
      (asset(p, c)?.duration ? r('speed', 0.125, 8, '×', 0.025) + f('reverse') : '') +
      (c.type === 'video' && asset(p, c).audio ? b('detach', 'link-broken', 'detach', 'sub') : ''),
    false,
  )
  if (ins === 'audio' || c.type === 'audio') {
    if (asset(p, c)?.audio) {
      s += group(
        'audio',
        f('mute') +
          r('gain', -80, 18, 'dB', 0.1) +
          r('pan', -100, 100) +
          r('pitch', -12, 12) +
          r('fadeA', 0, c.len, 's', 0.05, 'fadeIn') +
          r('fadeB', 0, c.len, 's', 0.05, 'fadeOut') +
          f('ease', ['linear', 'smooth', 'hold']),
      )
      s += group(
        'dynamic',
        r('denoise', 0, 48, 'dB') +
          r('gate', -80, 0, 'dB') +
          r('comp', -48, 0, 'dB') +
          r('ratio', 1, 20, '∶1', 0.1) +
          f('norm', [[0, t('none')], ...[-23, -18, -16, -14, -12].map((k) => [k, k + ' LUFS'])]),
      )
      s += group(
        'eq',
        r('bass', -18, 18, 'dB') +
          r('mid', -18, 18, 'dB') +
          r('treble', -18, 18, 'dB') +
          r('hp', 0, 2000, 'Hz') +
          r('lp', 0, 20000, 'Hz'),
      )
      s += group('echo', r('echo', 0, 90, '%') + r('delay', 10, 1000, 'ms')) + timing
    } else s += '<div class="empty">' + icon('volume-x') + t('silent') + '</div>'
  } else {
    if (c.type === 'text')
      s += group(
        'title',
        '<textarea data-prop="text">' +
          esc(c.text) +
          '</textarea>' +
          f('font', [
            'Microsoft YaHei',
            'SimSun',
            'KaiTi',
            'SimHei',
            'Arial',
            'Georgia',
            'Segoe UI',
            'Consolas',
            'Impact',
            'Times New Roman',
            'Yu Gothic',
            'Malgun Gothic',
          ]) +
          r('size', 8, 650, 'px') +
          f('fill') +
          f('bold') +
          f('shadow') +
          r('stroke', 0, 22, 'px') +
          r('typewriter', 0, c.len, 's', 0.05),
      )
    if (['rect', 'circle'].includes(c.type))
      s += group(c.type, f('fill') + r('width', 1, 5000, 'px') + r('height', 1, 5000, 'px'))
    const transform = group(
      'transform',
      r('x', -3000, 3000, 'X', 1, 'position') +
        r('y', -3800, 3800, 'Y', 1, 'position') +
        r('scale', 0, 600, '%', 0.1) +
        r('rotation', -720, 720, '°', 0.1) +
        r('opacity', 0, 100, '%') +
        f('blend', [['source-over', t('normal')], 'screen', 'multiply', 'overlay']) +
        f('ease', ['linear', 'smooth', 'hold']) +
        '<div class="row">' +
        ib('prevKey', 'chevron-left', 'prev') +
        b('allKey', 'diamond-plus', 'key', 'sub grow') +
        ib('nextKey', 'chevron-right', 'next') +
        '</div>',
    )
    const color = c.asset
      ? group(
          'color',
          r('brightness', 0, 250, '%') +
            r('contrast', 0, 250, '%') +
            r('saturation', 0, 300, '%') +
            r('hue', -180, 180, '°') +
            r('sepia', 0, 100, '%') +
            r('blur', 0, 60, 'px', 0.1),
          workspace === 'color',
        )
      : ''
    s += workspace === 'color' ? color + transform : transform + color
    s += group(
      'transition',
      r('fadeIn', 0, c.len, 's', 0.05) +
        r('fadeOut', 0, c.len, 's', 0.05) +
        r('wipe', 0, c.len, 's', 0.05) +
        b('preset:dissolve', 'blend', 'dissolve', 'sub'),
      false,
    )
    if (c.asset)
      s += group(
        'crop',
        f('mask', ['none', 'circle']) +
          f('flipX') +
          f('flipY') +
          f('cover', null, 'fill') +
          ['left', 'right', 'top', 'bottom'].map((k) => r(k, 0, 100, '%')).join(''),
        false,
      )
    s += timing
  }
  html('props', s)
  props.scrollTop = scroll
  $$('#props details').forEach(
    (d) =>
      (d.ontoggle = () => {
        if (d.isConnected) folds.set(d.dataset.group, d.open)
      }),
  )
  $$('#props [data-prop]').forEach((input) => {
    if (locked(c)) {
      input.disabled = true
      return
    }
    let prev
    input.oninput = () => {
      if (input.value === '' && input.type === 'number') return
      pause()
      if (!prev) {
        remember()
        prev = clone(c)
      }
      const k = input.dataset.prop
      let v = readInput(input)
      if (k === 'norm') v = +v
      if (input.max) v = clamp(v, +input.min, +input.max)
      if (k === 'start') c.start = snapTime(Math.min(v, 86400 - c.len))
      else if (k === 'speed') {
        c.speed = v
        c.len = Math.max(fr(), (prev.len * prev.speed) / c.speed)
        c.keys = clone(prev.keys)
        for (let a of Object.values(c.keys)) a.forEach((m) => (m.t *= prev.speed / c.speed))
      } else if (k === 'len') {
        const a = asset(p, c)
        c.len = Math.max(
          fr(),
          Math.min(snapTime(v), a?.duration ? (a.duration - c.offset) / c.speed : 86400 - c.start),
        )
        trimKeys(c, prev, 0, c.len)
      } else writeProp(c, k, v)
      syncProps(c, input)
      preview()
      mark()
    }
    input.onchange = () => {
      prev = null
      timeline()
      if (['speed', 'start', 'len', 'reverse'].includes(input.dataset.prop)) inspector()
    }
  })
  syncProps(c)
}
function readInput(input) {
  return input.type === 'checkbox'
    ? input.checked
    : ['number', 'range'].includes(input.type)
      ? +input.value
      : input.value
}
// Before the first diamond is set, a slider changes the constant property.
// Once animation is enabled, editing the slider writes at the playhead.
function writeProp(c, k, v) {
  if (c.keys[k]?.length && typeof v === 'number') setKey(c, k, keyTime(c), v, fr() * 0.49)
  else c[k] = v
}
function syncProps(c = sel(), skip) {
  if (!c) return
  $$('#props .param input').forEach((input) => {
    if (input !== skip && input !== document.activeElement)
      input.value = round(value(c, input.dataset.prop, keyTime(c)))
  })
  $$('#props [data-act^="key:"]').forEach((btn) => {
    const a = c.keys[btn.dataset.act.split(':')[1]] || []
    btn.classList.toggle('keyed', !!a.length)
    btn.classList.toggle(
      'on',
      a.some((m) => Math.abs(m.t - keyTime(c)) < fr() * 0.5),
    )
  })
}
function mixer() {
  const channel = (tr) => {
    const master = tr === p,
      gain = master ? p.master : tr.gain
    return (
      '<div class="mix" data-channel="' +
      (master ? 'master' : tr.id) +
      '"><b>' +
      (master ? t('master') : trackName(tr)) +
      '</b>' +
      (master
        ? '<div style="height:16px"></div>'
        : '<input title="' +
          t('pan') +
          '" class="pan" type="range" min="-100" max="100" value="' +
          tr.pan +
          '">') +
      '<small class="num">' +
      gain +
      ' dB</small><input type="range" class="vertical" min="-60" max="12" step=".5" value="' +
      gain +
      '" title="' +
      t('gain') +
      '"><div class="mBtns">' +
      (master
        ? ib('limit', 'gauge', 'limit', p.limit)
        : btn('mute:' + tr.id, '', 'M', tr.mute ? 'on' : '', 'mute') +
          btn('solo:' + tr.id, '', 'S', tr.solo ? 'on' : '', 'solo')) +
      '</div></div>'
    )
  }
  html(
    'props',
    '<div class="sectionLabel">' +
      t('spectrum') +
      '</div><canvas id="scope" width="540" height="238"></canvas><div class="mixRow">' +
      [
        ...p.tracks.filter(
          (tr) => tr.type === 'audio' || p.clips.some((c) => c.track === tr.id && asset(p, c)?.audio),
        ),
        p,
      ]
        .map(channel)
        .join('') +
      '</div>',
  )
  $$('.mix input').forEach((input) => {
    const tr = p.tracks.find((t) => t.id === input.parentElement.dataset.channel) || p
    const k = input.classList.contains('pan') ? 'pan' : tr === p ? 'master' : 'gain'
    let start = false
    input.oninput = () => {
      if (!start) {
        pause()
        remember()
        start = true
      }
      tr[k] = +input.value
      input.parentElement.querySelector('small').textContent = input.value + (k === 'pan' ? '' : ' dB')
      mark()
    }
    input.onchange = () => {
      start = false
      input.parentElement.querySelector('small').textContent = (tr === p ? p.master : tr.gain) + ' dB'
    }
  })
}
function preset(k) {
  const c = sel()
  if (!c || locked(c)) return toast(t('empty'))
  const audio = ['voice', 'denoise', 'norm', 'echo'].includes(k)
  if (audio ? !asset(p, c)?.audio : !visual(c)) return toast(t('empty'))
  const tr = p.clips
    .filter((o) => o.id !== c.id && o.track === c.track && o.start < c.start)
    .sort((a, b) => b.start - a.start)[0]
  if (k === 'dissolve' && !tr) return toast(t('noPrev'))
  edit(() => {
    ins = audio ? 'audio' : 'controls'
    const span = Math.min(c.len, 1)
    const key = (k, a, b, l = span) =>
      (c.keys[k] = [
        { t: 0, v: a },
        { t: l, v: b },
      ])
    if (k === 'dissolve') {
      let d = Math.min(1, c.len * 0.45, tr.len * 0.45)
      c.start = Math.max(0, tr.start + tr.len - d)
      c.fadeIn = d
      c.fadeA = d
      tr.fadeB = d
      p.clips = p.clips.filter((x) => x !== c)
      p.clips.push(c)
      time = c.start + d / 2
    } else if (k === 'pushIn') key('scale', 100, 125, c.len)
    else if (k === 'slide') key('x', -1920, 0)
    else if (k === 'spin') {
      key('rotation', -180, 0)
      key('scale', 0, 100)
    } else if (k === 'reset') {
      for (let k of ['x', 'y', 'rotation', 'opacity', 'scale']) {
        delete c.keys[k]
        c[k] = defaults[k]
      }
    } else if (['fadeIn', 'fadeOut', 'wipe'].includes(k)) c[k] = span
    else if (audio)
      Object.assign(
        c,
        {
          voice: { hp: 90, mid: 3, treble: 3, comp: -18, denoise: 8 },
          denoise: { denoise: 16 },
          norm: { norm: -16 },
          echo: { echo: 38, delay: 230 },
        }[k],
      )
    else
      for (const [prop, v] of Object.entries({
        brightness: 100,
        contrast: 100,
        saturation: 100,
        sepia: 0,
        ...{
          vivid: { saturation: 160 },
          monoFX: { saturation: 0 },
          cinema: { saturation: 72, contrast: 124 },
          sepia: { sepia: 90 },
        }[k],
      }))
        writeProp(c, prop, v)
  })
}
function toolbar() {
  const toolBtn = (a, i, on = false) => ib(a, i, a, on)
  html(
    'toolbar',
    icon('layers') +
      '<b class="cut">' +
      t('timeline') +
      '</b>' +
      sep +
      toolBtn('undo', 'undo-2') +
      toolBtn('redo', 'redo-2') +
      sep +
      toolBtn('select', 'mouse-pointer-2', tool === 'select') +
      toolBtn('razor', 'scissors', tool === 'razor') +
      toolBtn('split', 'split') +
      toolBtn('duplicate', 'copy-plus') +
      toolBtn('del', 'trash') +
      sep +
      toolBtn('snap', 'magnet', pref.snap) +
      toolBtn('marker', 'bookmark-plus') +
      btn('in', '', '[', 'i', 'in') +
      btn('out', '', ']', 'i', 'out') +
      toolBtn('clear', 'brackets') +
      sep +
      toolBtn('title', 'type') +
      toolBtn(
        'record',
        recorder?.state === 'recording' ? 'square' : 'mic',
        recorder?.state === 'recording',
      ) +
      grow +
      toolBtn('videoTrack', 'video') +
      toolBtn('audioTrack', 'audio-lines') +
      sep +
      ib('less', 'minus', 'zoom') +
      '<input type="range" id="zoom" min="-3" max="9" step=".01" title="' +
      t('zoom') +
      '" value="' +
      Math.log2(zoom) +
      '">' +
      ib('more', 'plus', 'zoom') +
      toolBtn('fit', 'maximize-2'),
  )
  el('zoom').oninput = (e) => zoomTo(2 ** +e.target.value)
  html(
    'levels',
    '<b>' + t('level') + '</b><canvas id="meter"></canvas><div class="dim num">L &nbsp; R</div>',
  )
}
const margin = 12,
  px = (t) => t * zoom + margin,
  scroll = el('scroll')
function fit() {
  zoom = clamp((scroll.clientWidth - 30) / (duration() || 20), 0.125, 300)
  scroll.scrollLeft = 0
}
function zoomTo(z) {
  const x = clamp(px(time) - scroll.scrollLeft, 0, scroll.clientWidth)
  zoom = clamp(z, 0.125, 512)
  timeline()
  scroll.scrollLeft = px(time) - x
}
function timeline() {
  const W = Math.max(
    scroll.clientWidth,
    px(Math.max(duration(), time, p.out || 0, ...p.markers, 1)) + scroll.clientWidth * 0.18,
  )
  el('lanes').style.width = W + 'px'
  el('ticks').style.width = W + 'px'
  html('corner', '<span class="now num"></span>' + ib('tracks', 'plus', 'videoTrack'))
  html(
    'heads',
    p.tracks
      .map(
        (tr) =>
          '<div class="trackHead" data-tr="' +
          tr.id +
          '"><span class="tag ' +
          tr.type +
          '">' +
          trackName(tr) +
          '</span>' +
          ib('lock:' + tr.id, tr.lock ? 'lock' : 'lock-open', 'lock', tr.lock) +
          (tr.type === 'video'
            ? ib('hide:' + tr.id, tr.hide ? 'eye-off' : 'eye', 'hide', tr.hide)
            : icon('audio-lines')) +
          btn('mute:' + tr.id, '', 'M', 'i ' + (tr.mute ? 'on' : ''), 'mute') +
          btn('solo:' + tr.id, '', 'S', 'i ' + (tr.solo ? 'on' : ''), 'solo') +
          '</div>',
      )
      .join('') + '<div style="height:25px"></div>',
  )
  html(
    'lanes',
    p.tracks
      .map(
        (tr) =>
          '<div data-track="' +
          tr.id +
          '" class="lane ' +
          (tr.lock ? 'locked' : '') +
          '">' +
          p.clips
            .filter((c) => c.track === tr.id)
            .map((c) => {
              const a = asset(p, c)
              let bar =
                '<div class="caption">' +
                icon(mediaIcon[c.type]) +
                cut(clipName(c)) +
                (c.speed !== 1 ? '<small>' + round(c.speed) + '×</small>' : '') +
                '</div>'
              if (pref.thumb && visual(c) && a)
                bar +=
                  '<div class="strip" style="background-image:url(' +
                  (a.type === 'animation' ? src(a) : 'thumb/' + a.id) +
                  ')"></div>'
              if (pref.wave && a?.audio && !c.mute) bar += '<canvas></canvas>'
              const keys = [...new Set(Object.values(c.keys).flatMap((a) => a.map((k) => k.t)))]
              bar += keys
                .map((t) => '<span class="kdot" style="left:' + t * zoom + 'px"></span>')
                .join('')
              return (
                '<div class="clip ' +
                c.type +
                (selected.includes(c.id) ? ' sel' : '') +
                '" data-id="' +
                c.id +
                '" style="left:' +
                px(c.start) +
                'px;width:' +
                Math.max(3, c.len * zoom) +
                'px" title="' +
                esc(clipName(c) + ' · ' + tc(c.len)) +
                '">' +
                bar +
                '<span class="handle l"></span><span class="handle r"></span></div>'
              )
            })
            .join('') +
          '</div>',
      )
      .join(''),
  )
  $$('.clip canvas').forEach((cv) => {
    let c = p.clips.find((c) => c.id === cv.parentNode.dataset.id)
    waveform(cv, asset(p, c), c)
  })
  el('lanes').classList.toggle('razor', tool === 'razor')
  el('playhead').style.height = Math.max(el('lanes').offsetHeight, scroll.clientHeight) + 'px'
  if (el('zoom')) el('zoom').value = Math.log2(zoom)
  $('#transport .time span.dim').textContent = tc(duration())
  ticks()
  syncScroll()
  cursor()
}
function ticks() {
  let step = [
    1 / p.fps,
    2 / p.fps,
    5 / p.fps,
    0.5,
    1,
    2,
    5,
    10,
    15,
    30,
    60,
    120,
    300,
    600,
    1800,
    3600,
  ].find((s) => s * zoom >= 82)
  const first = Math.floor(scroll.scrollLeft / zoom / step),
    last = first + Math.ceil(scroll.clientWidth / zoom / step) + 2
  let s = ''
  for (let n = first; n <= last; n++) {
    let t = n * step
    s +=
      '<div class="tick major" style="left:' +
      px(t) +
      'px"><span>' +
      (step < 1 ? tc(t) : tc(t, true)) +
      '</span></div>'
    for (let i = 1; i < 5; i++)
      s += '<div class="tick" style="left:' + px(t + (step * i) / 5) + 'px"></div>'
  }
  if (p.in != null || p.out != null)
    s +=
      '<div id="range" style="left:' +
      px(p.in || 0) +
      'px;width:' +
      Math.max(0, ((p.out ?? duration()) - (p.in || 0)) * zoom) +
      'px"></div>'
  s += p.markers
    .map(
      (v, i) =>
        '<div class="flag" data-mark="' +
        i +
        '" title="' +
        tc(v) +
        '" style="left:' +
        px(v) +
        'px"></div>',
    )
    .join('')
  html('ticks', s + '<div id="headTip"></div><div id="headStem"></div>')
  cursor()
}
function syncScroll() {
  el('heads').scrollTop = scroll.scrollTop
  el('ruler').scrollLeft = scroll.scrollLeft
}
scroll.onscroll = () => {
  syncScroll()
  ticks()
}
scroll.onwheel = (e) => {
  if (e.ctrlKey || e.altKey) {
    e.preventDefault()
    zoomTo(zoom * (e.deltaY < 0 ? 1.2 : 0.833333))
  }
}
function cursor() {
  for (let id of ['playhead', 'headTip', 'headStem']) if (el(id)) el(id).style.left = px(time) + 'px'
  $$('.now').forEach((e) => (e.textContent = tc(time)))
  if (
    playing &&
    pref.follow &&
    (px(time) > scroll.scrollLeft + scroll.clientWidth - 4 || px(time) < scroll.scrollLeft)
  )
    scroll.scrollLeft = px(time) - 30
}
function seek(t, follow = false) {
  pause()
  time = snapTime(clamp(t, 0, Math.max(duration(), (scroll.scrollWidth - margin) / zoom)))
  if (follow && (px(time) > scroll.scrollLeft + scroll.clientWidth || px(time) < scroll.scrollLeft))
    scroll.scrollLeft = Math.max(0, px(time) - scroll.clientWidth / 2)
  cursor()
  syncProps()
  preview()
}
function pick(c, multi = false) {
  if (!multi) selected = []
  if (c) selected = selected.includes(c.id) ? selected.filter((id) => id !== c.id) : [...selected, c.id]
  $$('.clip').forEach((e) => e.classList.toggle('sel', selected.includes(e.dataset.id)))
  ins = c?.type === 'audio' ? 'audio' : 'controls'
  inspector()
}
function addTrack(type) {
  const tr = newTrack(type)
  if (type === 'audio') p.tracks.push(tr)
  else p.tracks.unshift(tr)
  return tr
}
function freeTrack(type, start, len, preferTop = false) {
  let tracks = p.tracks.filter((tr) => tr.type === type && !tr.lock)
  if (type === 'video' && !preferTop) tracks.reverse()
  return (
    tracks.find(
      (tr) =>
        !p.clips.some(
          (c) => c.track === tr.id && c.start < start + len - 0.001 && c.start + c.len > start + 0.001,
        ),
    ) || addTrack(type)
  )
}
function insert(c, jump = true) {
  p.clips.push(c)
  selected = [c.id]
  if (jump) time = c.start
  ins = c.type === 'audio' ? 'audio' : 'controls'
}
function add(a, tr = null, start = null) {
  if (!a) return toast(t('drop'))
  const type = a.type === 'audio' ? 'audio' : 'video'
  if (tr && (tr.lock || tr.type !== type))
    return toast(t(tr.lock ? 'lock' : type === 'audio' ? 'audioTrack' : 'videoTrack'))
  edit(() => {
    tr ??=
      p.tracks.filter((t) => t.type === type && !t.lock).at(type === 'audio' ? 0 : -1) || addTrack(type)
    start ??= p.clips.filter((c) => c.track === tr.id).reduce((s, c) => Math.max(s, c.start + c.len), 0)
    const len = a.type === 'image' ? pref.still : Math.max(fr(), a.duration)
    insert(clip(a.type, tr, snapTime(start), len, { asset: a.id }))
  })
  visible()
}
function visible() {
  const c = sel()
  if (!c) return
  const y = p.tracks.findIndex((t) => t.id === c.track) * scaleHeight()
  if (y < scroll.scrollTop || y + scaleHeight() > scroll.scrollTop + scroll.clientHeight)
    scroll.scrollTop = y
  if (px(time) > scroll.scrollLeft + scroll.clientWidth - 20 || px(time) < scroll.scrollLeft)
    scroll.scrollLeft = Math.max(0, px(time) - 30)
}
function make(k) {
  edit(() => {
    const text = !['circle', 'rect'].includes(k),
      sub = k === 'subtitle'
    const c = clip(
      text ? 'text' : k,
      freeTrack('video', time, pref.still, true),
      time,
      pref.still,
      text
        ? {
            text: t(sub ? 'subtitle' : 'title'),
            size: sub ? 56 : 110,
            y: sub ? (p.h / p.w) * 750 : 0,
            stroke: sub ? 3 : 0,
            typewriter: k === 'typewriter' ? 1.5 : 0,
          }
        : { fill: pref.accent },
    )
    insert(c)
  })
  visible()
  $('#props textarea')?.select()
}
// For reverse clips the first timeline segment reads the end of the source.
// Move its offset forward; the second segment retains the old offset.
function split(target = null) {
  const affected = p.clips.filter(
    (c) =>
      !locked(c) &&
      (!target ? !selected.length || selected.includes(c.id) : c === target) &&
      time - c.start >= fr() * 0.99 &&
      c.start + c.len - time >= fr() * 0.99,
  )
  if (!affected.length) return
  edit(() => {
    selected = []
    for (let c of affected) {
      const orig = clone(c),
        l = time - c.start,
        r = c.len - l
      const second = { ...clone(c), id: uid(), start: time, len: r, fadeIn: 0, fadeA: 0 }
      if (c.reverse) c.offset += r * c.speed
      else second.offset += l * c.speed
      c.len = l
      c.fadeOut = c.fadeB = 0
      trimKeys(c, orig, 0, l)
      trimKeys(second, orig, l, r)
      p.clips.push(second)
      selected.push(second.id)
    }
  })
}
function removeClips(ripple) {
  const removing = p.clips.filter((c) => selected.includes(c.id) && !locked(c))
  if (!removing.length) return
  edit(() => {
    p.clips = p.clips.filter((c) => !removing.includes(c))
    if (ripple)
      for (let d of removing.sort((a, b) => b.start - a.start))
        for (let c of p.clips)
          if (c.track === d.track && c.start >= d.start + d.len - 0.001)
            c.start = Math.max(0, c.start - d.len)
    selected = []
    time = Math.min(time, duration())
  })
}
function duplicate(dup = false) {
  const clips = dup ? p.clips.filter((c) => selected.includes(c.id)) : clipboard
  if (!clips.length) return
  edit(() => {
    const first = Math.min(...clips.map((c) => c.start)),
      to = dup ? Math.max(...clips.map((c) => c.start + c.len)) : time
    selected = []
    for (let c of clips)
      if (!locked(c) && (!c.asset || getA(c.asset))) {
        let x = { ...clone(c), id: uid(), start: to + c.start - first }
        if (!track(p, x)) x.track = freeTrack(visual(c) ? 'video' : 'audio', x.start, c.len).id
        p.clips.push(x)
        selected.push(x.id)
      }
    time = to
  })
  visible()
}
function detach() {
  const c = sel()
  if (!c || locked(c) || !asset(p, c)?.audio || c.type !== 'video') return
  edit(() => {
    const audio = {
      ...clone(c),
      type: 'audio',
      id: uid(),
      track: freeTrack('audio', c.start, c.len).id,
      mute: false,
    }
    c.mute = true
    insert(audio, false)
  })
  visible()
}
function pointer(e, move, up = () => {}) {
  const x = e.clientX,
    y = e.clientY
  const update = (ev) => move(ev.clientX - x, ev.clientY - y, ev)
  function stop(ev) {
    window.removeEventListener('pointermove', update)
    window.removeEventListener('pointerup', stop)
    window.removeEventListener('pointercancel', stop)
    up(ev)
  }
  window.addEventListener('pointermove', update)
  window.addEventListener('pointerup', stop)
  window.addEventListener('pointercancel', stop)
}
function pointerTime(e) {
  return snapTime((e.clientX - el('lanes').getBoundingClientRect().left - margin) / zoom)
}
// Compare both edges of the dragged selection against potential targets.
// Convert the pixel tolerance to seconds so snapping feels stable at any zoom.
function snap(v, ignore = [], len = 0) {
  if (!pref.snap) return snapTime(v)
  let best = pref.snapPx / zoom,
    result = v
  for (let pt of [
    0,
    time,
    ...p.markers,
    ...p.clips.filter((c) => !ignore.includes(c.id)).flatMap((c) => [c.start, c.start + c.len]),
  ]) {
    for (let edge of [pt, pt - len])
      if (Math.abs(v - edge) < best) {
        best = Math.abs(v - edge)
        result = edge
      }
  }
  return snapTime(result)
}
function scrub(e) {
  if (e.button !== 0) return
  e.preventDefault()
  seek(pointerTime(e))
  pointer(e, (x, y, ev) => seek(pointerTime(ev)))
}
el('ruler').onpointerdown = (e) => {
  if (e.target.dataset.mark != null) {
    let n = +e.target.dataset.mark
    if (e.button === 2 || e.shiftKey) edit(() => p.markers.splice(n, 1))
    else seek(p.markers[n])
    return
  }
  scrub(e)
}
el('lanes').onpointerdown = (e) => {
  const d = e.target.closest('.clip')
  if (e.button !== 0) return
  if (!d) {
    pick()
    scrub(e)
    return
  }
  e.preventDefault()
  pause()
  const c = p.clips.find((c) => c.id === d.dataset.id)
  const toggle = e.ctrlKey || e.shiftKey
  if (toggle || !selected.includes(c.id)) pick(c, toggle)
  if (locked(c) || toggle) return
  if (tool === 'razor') {
    seek(pointerTime(e))
    split(c)
    return
  }
  const l = e.target.matches('.handle.l'),
    r = e.target.matches('.handle.r'),
    orig = clone(c),
    before = snapshot()
  const group = p.clips.filter((o) => selected.includes(o.id) && !locked(o)).map((o) => [o, o.start])
  const a = asset(p, c),
    max = a?.duration || 86400
  let moved = false
  pointer(
    e,
    (x, y, ev) => {
      if (!moved && Math.abs(x) < 3 && Math.abs(y) < 3) return
      moved = true
      if (l || r) {
        const delta = x / zoom
        if (l) {
          const min =
            orig.start -
            (a?.duration
              ? (orig.reverse ? max - orig.offset - orig.len * orig.speed : orig.offset) / orig.speed
              : orig.start)
          c.start = clamp(
            snap(orig.start + delta, [c.id]),
            Math.max(0, min),
            orig.start + orig.len - fr(),
          )
          c.len = orig.len + orig.start - c.start
          if (!orig.reverse && a?.duration)
            c.offset = Math.max(0, orig.offset + (c.start - orig.start) * c.speed)
        } else {
          c.len = clamp(
            snap(orig.start + orig.len + delta, [c.id]) - orig.start,
            fr(),
            orig.reverse && a?.duration
              ? orig.len + orig.offset / c.speed
              : (max - orig.offset) / c.speed,
          )
          if (orig.reverse && a?.duration) c.offset = orig.offset + (orig.len - c.len) * c.speed
        }
        trimKeys(c, orig, c.start - orig.start, c.len)
      } else {
        const delta = Math.max(
          -Math.min(...group.map((x) => x[1])),
          snap(orig.start + x / zoom, selected, c.len) - orig.start,
        )
        for (let [o, start] of group) o.start = start + delta
        if (group.length === 1) {
          const idx = Math.floor((ev.clientY - el('lanes').getBoundingClientRect().top) / scaleHeight()),
            tr = p.tracks[idx]
          if (tr && !tr.lock && tr.type === track(p, c).type) c.track = tr.id
        }
      }
      for (let [o] of group) {
        const node = $('.clip[data-id="' + o.id + '"]')
        node.style.left = px(o.start) + 'px'
        node.style.width = o.len * zoom + 'px'
        if (node.parentNode.dataset.track !== o.track)
          $('.lane[data-track="' + o.track + '"]').append(node)
      }
      preview()
    },
    () => {
      if (moved) {
        remember(before)
        changed()
      } else if (selected.length > 1) pick(c)
    },
  )
}
el('screen').onpointerdown = (e) => {
  if (e.button !== 0) return
  const layers = active(p, time),
    c = layers.includes(sel()) ? sel() : layers.at(-1)
  if (!c || locked(c)) return
  pause()
  pick(c)
  const ratio = 1920 / el('screen').clientWidth,
    ox = value(c, 'x', keyTime(c)),
    oy = value(c, 'y', keyTime(c)),
    before = snapshot()
  pointer(
    e,
    (x, y) => {
      writeProp(c, 'x', Math.round(ox + x * ratio))
      writeProp(c, 'y', Math.round(oy + y * ratio))
      syncProps()
      preview()
    },
    () => {
      if (snapshot() !== before) {
        remember(before)
        mark()
        timeline()
      }
    },
  )
}
$$('.divider').forEach(
  (d) =>
    (d.onpointerdown = (e) => {
      const k = d.dataset.resize,
        v = pref[k]
      pointer(
        e,
        (x, y) => {
          pref[k] =
            k === 'bottom'
              ? clamp(v - (y / innerHeight) * 100, 24, 65)
              : clamp(v + (x / innerWidth) * 100 * (k === 'left' ? 1 : -1), 17, 34)
          layout()
        },
        () => {
          savePref()
          timeline()
        },
      )
    }),
)
// While a seek is pending, coalesce further requests into one redraw at the
// latest playhead position. The export loop owns its own canvas and clock.
let drawing = false,
  again = false,
  rendering = false,
  lastError = ''
async function preview() {
  if (rendering) return
  if (drawing) {
    again = true
    return
  }
  drawing = true
  try {
    do {
      again = false
      const cv = el('canvas'),
        w = Math.round(p.w / pref.quality),
        h = Math.round(p.h / pref.quality)
      if (cv.width !== w || cv.height !== h) {
        cv.width = w
        cv.height = h
      }
      await compose(cv, p, Math.min(time, Math.max(0, duration() - 0.0001)), playing)
      lastError = ''
    } while (again && !rendering)
  } catch (e) {
    if (e.message !== lastError) {
      fail(e)
      lastError = e.message
    }
  } finally {
    drawing = false
  }
}
const sound = new Audio()
let ac,
  meterL,
  meterR,
  spectrum,
  playId = 0
async function audioInit() {
  if (!ac) {
    ac = new AudioContext()
    const node = ac.createMediaElementSource(sound),
      split = ac.createChannelSplitter(2)
    meterL = ac.createAnalyser()
    meterR = ac.createAnalyser()
    spectrum = ac.createAnalyser()
    node.connect(spectrum)
    spectrum.connect(ac.destination)
    node.connect(split)
    split.connect(meterL, 0)
    split.connect(meterR, 1)
  }
  spectrum.fftSize = pref.fft
  await ac.resume()
}
function pause() {
  playId++
  sound.pause()
  pauseVideos()
  if (preparing) toast('')
  playing = false
  preparing = false
  if (el('play')) html('play', icon('play'))
}
// Use audio time when a mix exists. The generation number prevents a slow
// response from restarting playback after a pause or another seek.
async function play() {
  if (playing || preparing) return pause()
  if (!duration()) return toast(t('drop'))
  const start = loop && p.in != null ? p.in : 0,
    stop = loop && p.out != null ? Math.min(duration(), p.out) : duration()
  if (stop <= start) return toast(t('range'))
  if (time >= stop - 0.001 || time < start) time = start
  const id = ++playId
  preparing = true
  toast(t('previewMix') + '…', 60000)
  html('play', icon('pause'))
  try {
    await audioInit()
    const url = await api('mix', { p, start: 0, length: duration() })
    if (id !== playId) return
    if (url) {
      if (sound.getAttribute('src') !== url) sound.src = url
      sound.currentTime = time
      sound.volume = pref.monitor / 100
      await sound.play()
      if (id !== playId) return
    }
    const origin = performance.now() / 1000 - time
    playing = true
    preparing = false
    toast('')
    let last = -1
    function step() {
      if (!playing || id !== playId) return
      const n = url && !sound.ended ? sound.currentTime : performance.now() / 1000 - origin
      if (n >= stop || (url && sound.ended)) {
        pause()
        time = loop ? start : stop
        cursor()
        preview()
        if (loop) play()
        return
      }
      const f = Math.floor(n * p.fps)
      if (f !== last) {
        time = f / p.fps
        last = f
        cursor()
        preview()
        syncProps()
      }
      requestAnimationFrame(step)
    }
    step()
  } catch (e) {
    if (id === playId) {
      pause()
      fail(e)
    }
  }
}
function drawMeter() {
  const cv = el('meter')
  if (!cv) return
  const ctx = cv.getContext('2d')
  const w = (cv.width = cv.clientWidth * 2),
    h = (cv.height = cv.clientHeight * 2)
  const gradient = ctx.createLinearGradient(0, h, 0, 0)
  for (let [t, c] of [
    [0, '#3ac19a'],
    [0.68, '#62d8a1'],
    [0.84, '#dfd562'],
    [0.94, '#ff9258'],
    [1, '#ff5867'],
  ])
    gradient.addColorStop(t, c)
  ctx.font = '20px Consolas'
  ctx.textAlign = 'right'
  for (let i = 0; i <= 10; i++) {
    const y = 12 + ((h - 24) * i) / 10
    ctx.fillStyle = '#999da7'
    ctx.fillText(i === 0 ? '0' : '−' + 6 * i, w - 2, y + 6)
    ctx.fillStyle = '#454953'
    ctx.fillRect(3, y, w - 39, 1)
  }
  for (let i = 0; i < 2; i++) {
    const meter = i ? meterR : meterL,
      x = 5 + ((w - 55) / 2) * i,
      bw = (w - 64) / 2
    let peak = 0.001
    if (playing && meter) {
      let a = new Float32Array(meter.fftSize)
      meter.getFloatTimeDomainData(a)
      for (let v of a) peak = Math.max(peak, Math.abs(v))
    }
    ctx.fillStyle = '#111315'
    ctx.fillRect(x, 12, bw, h - 24)
    const v = clamp(1 + (20 * Math.log10(peak)) / 60, 0, 1)
    ctx.fillStyle = gradient
    ctx.fillRect(x, h - 12, bw, -(h - 24) * v)
    for (let y = 12; y < h - 12; y += 6) {
      ctx.fillStyle = '#20242b88'
      ctx.fillRect(x, y, bw, 1)
    }
  }
  const scope = el('scope')
  if (!scope) return
  const g = scope.getContext('2d'),
    bins = new Uint8Array(spectrum?.frequencyBinCount || 1024)
  spectrum?.getByteFrequencyData(bins)
  g.clearRect(0, 0, 540, 238)
  g.font = '17px Consolas'
  for (let i = 0; i < 5; i++) {
    g.fillStyle = '#32343a'
    g.fillRect(0, i * 43 + 12, 540, 1)
    g.fillStyle = '#8d91a0'
    g.fillText(['50', '200', '1k', '4k', '16k Hz'][i], i * 116 + 12, 226)
  }
  g.fillStyle = pref.accent
  for (let i = 0; i < 88; i++) {
    let n = Math.floor(2 ** ((i / 88) * Math.log2(bins.length)))
    g.fillRect(i * 6 + 5, 200, 4, -bins[n] * 0.75)
  }
}
setInterval(drawMeter, 60)
async function record() {
  if (recorder?.state === 'recording') {
    recorder.stop()
    return
  }
  pause()
  const start = time,
    stream = await navigator.mediaDevices.getUserMedia({
      audio: { echoCancellation: false, autoGainControl: false, noiseSuppression: false },
    })
  const chunks = []
  recorder = new MediaRecorder(stream)
  recorder.ondataavailable = (e) => chunks.push(e.data)
  recorder.onstop = async () => {
    stream.getTracks().forEach((t) => t.stop())
    toolbar()
    const a = await upload(
      new Blob(chunks, { type: 'audio/webm' }),
      t('record') + ' ' + Date.now() + '.webm',
    )
    edit(() => {
      p.assets.push(a)
      insert(clip('audio', freeTrack('audio', start, a.duration), start, a.duration, { asset: a.id }))
    })
  }
  recorder.start()
  toolbar()
}
async function upload(f, name = f.name) {
  const a = await api('upload?name=' + encodeURIComponent(name), f, true)
  if (a.type === 'animation') await animation(a)
  return a
}
async function importFiles(files) {
  if (busy || !files.length) return
  pause()
  busy = true
  const successful = [],
    errors = []
  for (let f of files) {
    try {
      toast(t('working') + ' · ' + f.name, 180000)
      if (f.name.toLowerCase().endsWith('.srt')) importSrt(await f.text())
      else successful.push(await upload(f))
    } catch (e) {
      errors.push(f.name + ' · ' + e.message)
    }
  }
  busy = false
  if (successful.length)
    edit(() => {
      p.assets.push(...successful)
      chosen = successful[0].id
      bin = 'project'
      search = ''
    })
  toast(errors.join(' · '), 8500)
}
function importSrt(text) {
  const toSec = (t) => {
    let [h, m, s] = t.replace(',', '.').split(':')
    return +h * 3600 + m * 60 + +s
  }
  const arr = text
    .replaceAll('\r', '')
    .trim()
    .split(/\n\s*\n/)
    .map((block) => {
      const m = block.match(/(\d+:\d\d:\d\d[,.]\d+)\s*-->\s*(\d+:\d\d:\d\d[,.]\d+).*\n([\s\S]*)/)
      return m && { start: toSec(m[1]), len: toSec(m[2]) - toSec(m[1]), text: m[3].trim() }
    })
    .filter((x) => x?.len > 0)
  if (!arr.length) throw Error('SRT')
  edit(() => {
    const tr = addTrack('video')
    for (let s of arr)
      p.clips.push(
        clip('text', tr, s.start, s.len, { text: s.text, size: 54, y: (p.h / p.w) * 750, stroke: 3 }),
      )
  })
  fit()
  timeline()
}
function srtTime(s) {
  let ms = Math.round(s * 1000)
  return (
    pad(Math.floor(ms / 3600000)) +
    ':' +
    pad(Math.floor(ms / 60000) % 60) +
    ':' +
    pad(Math.floor(ms / 1000) % 60) +
    ',' +
    String(ms % 1000).padStart(3, '0')
  )
}
async function exportSrt() {
  const texts = p.clips
    .filter((c) => c.type === 'text' && !track(p, c).hide)
    .sort((a, b) => a.start - b.start)
  if (!texts.length) return toast(t('empty'))
  const file = texts
    .map((c, i) =>
      [i + 1, srtTime(c.start) + ' --> ' + srtTime(c.start + c.len), c.text, ''].join('\r\n'),
    )
    .join('\r\n')
  result(await api('captions?name=' + encodeURIComponent(p.name), '\ufeff' + file, true))
}
el('mediaInput').onchange = (e) => {
  importFiles([...e.target.files])
  e.target.value = ''
}
el('projectInput').onchange = async (e) => {
  const f = e.target.files[0]
  e.target.value = ''
  if (!f || !confirm(t('replace'))) return
  pause()
  working('open')
  try {
    const obj = await api('open', f, true)
    initProject(obj)
    mark()
    close()
  } finally {
    busy = false
  }
}
window.ondragover = (e) => {
  e.preventDefault()
  const l = e.target.closest('.lane')
  $$('.drop').forEach((x) => x.classList.remove('drop'))
  if (l) l.classList.add('drop')
}
window.ondrop = async (e) => {
  e.preventDefault()
  $$('.drop').forEach((x) => x.classList.remove('drop'))
  if (el('dialog').open) return
  if (e.dataTransfer.files.length) return importFiles([...e.dataTransfer.files])
  const a = getA(e.dataTransfer.getData('text/plain')),
    tr = p.tracks.find((t) => t.id === e.target.closest('.lane')?.dataset.track)
  if (a && tr) add(a, tr, snap(pointerTime(e)))
}
const dlg = el('dialog')
let dialogType = '',
  stopExport = false
function modal(title, ic, body, foot = '', type = title, canClose = true) {
  pause()
  el('menu').hidden = true
  dialogType = type
  dlg.innerHTML =
    '<div class="row dialogHead">' +
    icon(ic) +
    t(title) +
    grow +
    (canClose ? ib('cancel', 'x') : '') +
    '</div>' +
    body +
    (foot ? '<div class="dialogFoot row">' + foot + '</div>' : '')
  if (!dlg.open) dlg.showModal()
}
function close() {
  dlg.close()
  dlg.replaceChildren()
  dialogType = ''
}
dlg.oncancel = (e) => {
  e.preventDefault()
  if (!busy) close()
}
function message(msg) {
  busy = false
  modal(
    'error',
    'info',
    '<div class="dialogBody path">' + esc(msg) + '</div>',
    b('ok', '', 'ok', 'primary'),
  )
}
function result(f) {
  busy = false
  modal(
    'done',
    'circle-check',
    '<div class="dialogBody path">' + esc(f) + '</div>',
    b('folder', 'folder-open') + b('ok', '', 'ok', 'primary'),
  )
}
function working(k, cancel = false) {
  busy = true
  modal(
    k,
    'timer',
    '<div class="dialogBody"><div class="row"><span id="progressLabel">' +
      t('working') +
      '…</span>' +
      grow +
      '<span id="pct" class="num"></span></div><progress class="progress" max="1"></progress></div>',
    cancel ? b('abort', '', 'cancel', 'sub') : '',
    'progress',
    false,
  )
}
function source(a) {
  if (!a) return
  let s =
    a.type === 'image' || a.type === 'animation'
      ? '<img src="' + src(a) + '">'
      : a.type === 'audio'
        ? '<audio controls src="sound/' + a.id + '"></audio>'
        : '<video controls src="' + src(a) + '"></video>'
  modal(
    'source',
    'monitor-play',
    '<div class="dialogBody">' +
      s +
      '<b>' +
      esc(a.name) +
      '</b><span class="dim">' +
      [
        a.w ? a.w + '×' + a.h : '',
        a.codec,
        a.rate ? a.rate + ' Hz' : '',
        a.duration ? tc(a.duration) : '',
      ]
        .filter(Boolean)
        .join(' · ') +
      '</span></div>',
    b('add:' + a.id, 'plus', 'add', 'primary'),
  )
}
async function pack() {
  working('save')
  try {
    await saveAuto()
    result(await api('pack', p))
  } finally {
    busy = false
  }
}
async function saveFrame() {
  pause()
  const cv = makeCanvas(p)
  await compose(cv, p, Math.min(time, Math.max(0, duration() - 0.0001)), false, true)
  result(await api('snapshot?name=' + encodeURIComponent(p.name), await png(cv), true))
}
const pages = {
  general: 'settings-2',
  interface: 'palette',
  sequence: 'clapperboard',
  playback: 'monitor-play',
  timeline: 'layers',
  audio: 'audio-lines',
  cache: 'hard-drive',
  keys: 'keyboard',
  export: 'upload',
}
let pendingPref, pendingSeq
const formatSettings = (f) =>
  f('format', formats) +
  f('crf', [12, 14, 16, 18, 20, 23, 26, 30, 34]) +
  f('preset', ['ultrafast', 'veryfast', 'medium', 'slow']) +
  f(
    'bitrate',
    [96, 128, 160, 192, 256, 320].map((n) => [n, n + ' kbps']),
  )
function sequenceFields(obj) {
  return (
    field('resolution', 'resolution', obj.w + '×' + obj.h, resolutions, 'data-seq') +
    field('fps', 'fps', obj.fps, rates, 'data-seq') +
    field('bg', 'bg', obj.bg, null, 'data-seq')
  )
}
function prefsPage(page = 'general', init = false) {
  if (init) {
    pendingPref = clone(pref)
    pendingSeq = { w: p.w, h: p.h, fps: p.fps, bg: p.bg, mono: p.mono, limit: p.limit, rate: p.rate }
  }
  const x = pendingPref,
    y = pendingSeq
  const f = (k, opts) => field(k, k, x[k], opts, 'data-pref'),
    seq = (k, opts) => field(k, k, y[k], opts, 'data-seq')
  const section = (s) => '<h3>' + t(s) + '</h3>',
    unit = (a, u) => a.map((v) => [v, v + ' ' + u])
  let content = ''
  if (page === 'general')
    content =
      field(
        'language',
        'lang',
        x.lang,
        languages.map((v, i) => [i, v]),
        'data-pref',
      ) +
      f('history', [10, 20, 40, 60, 80, 100, 150, 200]) +
      section('auto') +
      f('auto') +
      f('interval', unit([1, 2, 5, 10, 15, 30, 60], 's')) +
      section('project') +
      '<div class="path">' +
      esc(info.data) +
      '</div>'
  if (page === 'interface')
    content =
      f('accent') +
      f('fontSize', unit([11, 12, 13, 14, 15, 16], 'px')) +
      f('thumb') +
      f('wave') +
      section('interface') +
      b('layout', 'panels-top-left', 'layout', 'sub')
  if (page === 'sequence') content = sequenceFields(y)
  if (page === 'playback')
    content =
      f('quality', [
        [1, '1/1'],
        [2, '1/2'],
        [4, '1/4'],
      ]) +
      f('follow') +
      section('program') +
      f('guides') +
      f('thirds') +
      f(
        'monitor',
        unit(
          Array.from({ length: 11 }, (_, i) => i * 10),
          '%',
        ),
      )
  if (page === 'timeline')
    content =
      f('still', unit([1, 2, 3, 4, 5, 6, 8, 10, 15, 20, 30], 's')) +
      f('trackH', unit([38, 44, 47, 52, 59, 64, 72, 86, 100], 'px')) +
      f('snap') +
      f('snapPx', unit([3, 5, 7, 9, 12, 16, 24], 'px')) +
      f('wave') +
      f('thumb')
  if (page === 'audio')
    content =
      seq('rate', unit([32000, 44100, 48000, 88200, 96000], 'Hz')) +
      seq('mono') +
      seq('limit') +
      section('playback') +
      f('fft', [512, 1024, 2048, 4096, 8192, 16384]) +
      f(
        'monitor',
        unit(
          Array.from({ length: 11 }, (_, i) => i * 10),
          '%',
        ),
      )
  if (page === 'cache') {
    content =
      '<p class="path">' +
      esc(info.data) +
      '</p><p>' +
      t('autoHint') +
      '</p><div class="field"><span>' +
      t('cache') +
      '</span><b class="num" id="cacheSize">…</b></div><br><div class="row">' +
      b('folder:data', 'folder-open', 'folder', 'sub') +
      b('clean', 'trash', 'clean', 'sub') +
      '</div>' +
      section('export') +
      '<div class="path">' +
      esc(info.out) +
      '</div>'
    cacheSize()
  }
  if (page === 'keys')
    content = Object.entries(x.keys)
      .map(
        ([k, v]) =>
          '<div class="field"><span>' +
          t(k) +
          '</span><button class="hotkey" data-hotkey="' +
          k +
          '">' +
          esc(v) +
          '</button></div>',
      )
      .join('')
  if (page === 'export')
    content = formatSettings(f) + section('folder') + '<div class="path">' + esc(info.out) + '</div>'
  modal(
    'settings',
    'settings',
    '<div class="pref"><nav>' +
      Object.entries(pages)
        .map(([k, i]) => b('page:' + k, i, k, k === page ? 'on' : ''))
        .join('') +
      '</nav><div class="page"><h2>' +
      t(page) +
      '</h2>' +
      content +
      '</div></div>',
    b('resetPref', 'rotate-ccw', 'reset') +
      grow +
      b('cancel', '', 'cancel', 'sub') +
      b('apply', '', 'apply', 'primary'),
    'settings',
  )
  $$('[data-pref]').forEach(
    (input) =>
      (input.onchange = () => {
        const k = input.dataset.pref
        x[k] = typeof x[k] === 'number' ? +input.value : readInput(input)
      }),
  )
  seqInputs(y)
  $$('[data-hotkey]').forEach((btn) => {
    btn.onfocus = () => (btn.textContent = '…')
    btn.onblur = () => (btn.textContent = x.keys[btn.dataset.hotkey])
    btn.onkeydown = (e) => {
      e.preventDefault()
      e.stopPropagation()
      if (['Control', 'Alt', 'Shift', 'Meta'].includes(e.key)) return
      const key = chord(e),
        k = btn.dataset.hotkey,
        other = Object.keys(x.keys).find((a) => x.keys[a] === key)
      if (key !== 'Escape') {
        if (other) {
          x.keys[other] = x.keys[k]
          $('[data-hotkey="' + other + '"]').textContent = x.keys[k]
        }
        x.keys[k] = key
      }
      btn.blur()
    }
  })
}
async function cacheSize(clear = false) {
  const size = await api('cache' + (clear ? '?clear' : ''))
  if (el('cacheSize')) el('cacheSize').textContent = (size / 1048576).toFixed(1) + ' MB'
}
function seqInputs(obj) {
  $$('[data-seq]').forEach(
    (input) =>
      (input.onchange = () => {
        if (input.dataset.seq === 'resolution') [obj.w, obj.h] = input.value.split('×').map(Number)
        else {
          const k = input.dataset.seq
          obj[k] = typeof obj[k] === 'number' ? +input.value : readInput(input)
        }
      }),
  )
}
async function applyPreferences() {
  if (Object.keys(pendingSeq).some((k) => pendingSeq[k] !== p[k])) {
    remember()
    Object.assign(p, pendingSeq)
    mark()
  }
  pref = pendingPref
  close()
  render()
  if (pref.auto && dirty) mark()
  else clearTimeout(autoTimer)
  await savePref()
}
let exportOptions
function exportBox(init = false) {
  if (!duration()) return toast(t('drop'))
  if (init)
    exportOptions = {
      format: pref.format,
      crf: pref.crf,
      preset: pref.preset,
      bitrate: pref.bitrate,
      range: false,
      quality: 1,
      fps: p.fps,
      alpha: false,
    }
  const x = exportOptions,
    video = ['mp4', 'mov', 'mkv', 'webm'].includes(x.format),
    anim = ['webp', 'apng', 'gif'].includes(x.format),
    f = (k, o, l = k) => field(l, k, x[k], o, 'data-enc')
  const start = x.range ? p.in || 0 : 0,
    stop = x.range ? Math.min(duration(), p.out ?? duration()) : duration()
  let s = f('format', formats)
  if (video || anim)
    s +=
      f(
        'quality',
        [1, 2, 4].map((n) => [n, Math.round(p.w / n / 2) * 2 + ' × ' + Math.round(p.h / n / 2) * 2]),
        'resolution',
      ) + f('fps', rates)
  if (['mp4', 'mkv', 'webm'].includes(x.format)) s += f('crf', [12, 14, 16, 18, 20, 23, 26, 30, 34])
  if (['mp4', 'mkv'].includes(x.format)) s += f('preset', ['ultrafast', 'veryfast', 'medium', 'slow'])
  if (['mp3', 'mp4', 'webm', 'mkv'].includes(x.format))
    s += f(
      'bitrate',
      [96, 128, 160, 192, 256, 320].map((n) => [n, n + ' kbps']),
    )
  if (anim) s += f('alpha', null, 'Alpha')
  if (p.in != null || p.out != null) s += f('range')
  s +=
    '<div class="field"><span>' +
    t('duration') +
    '</span><span class="num">' +
    tc(Math.max(0, stop - start)) +
    '</span></div><p class="path">' +
    esc(info.out) +
    '</p>'
  modal(
    'export',
    'upload',
    '<div class="dialogBody">' + s + '</div>',
    b('folder', 'folder-open') +
      grow +
      b('cancel', '', 'cancel', 'sub') +
      b('encode', 'upload', 'export', 'primary'),
    'export',
  )
  $$('[data-enc]').forEach(
    (input) =>
      (input.onchange = () => {
        let k = input.dataset.enc
        x[k] = typeof x[k] === 'number' ? +input.value : readInput(input)
        if (k === 'format' || k === 'range') exportBox()
      }),
  )
}
async function encode() {
  if (busy) return
  const x = exportOptions,
    start = x.range ? p.in || 0 : 0,
    stop = x.range ? Math.min(duration(), p.out ?? duration()) : duration(),
    length = stop - start
  if (length <= 0) return message(t('range'))
  stopExport = false
  rendering = true
  working('export', true)
  let id
  try {
    while (drawing) await wait(30)
    const cv = makeCanvas(p, 1 / x.quality),
      fCount = Math.ceil(length * x.fps - 0.000001)
    const job = await api('render', { p, start, length, w: cv.width, h: cv.height, ...x })
    id = job.id
    if (stopExport) return
    if (job.f) return result(job.f)
    // Export from frame indices instead of wall time. Slow machines take
    // longer but never skip frames. Bound each request to a small batch.
    let batch = [],
      size = 0
    for (let i = 0; i < fCount; i++) {
      if (stopExport) return
      await compose(
        cv,
        p,
        start + i / x.fps,
        false,
        true,
        x.alpha && ['gif', 'apng', 'webp'].includes(x.format),
      )
      const b = await png(cv)
      batch.push(b)
      size += b.size
      if (size > 6000000 || batch.length === 10 || i === fCount - 1) {
        await api('frames/' + id, new Blob(batch), true)
        batch = []
        size = 0
      }
      el('progressLabel').textContent =
        t('export') + ' · ' + x.format.toUpperCase() + '   ' + (i + 1) + ' / ' + fCount
      el('pct').textContent = Math.floor(((i + 1) / fCount) * 100) + '%'
      $('.progress').value = (i + 1) / fCount
    }
    el('progressLabel').textContent = t('working') + '…'
    const f = await api('finish/' + id)
    id = null
    result(f)
  } catch (e) {
    if (!stopExport) throw e
  } finally {
    if (id) await api('cancel')
    if (stopExport) close()
    rendering = false
    busy = false
    preview()
  }
}
function rename(create = false) {
  const obj = create ? project(t('untitled')) : p
  modal(
    create ? 'new' : 'name',
    'pencil',
    '<div class="dialogBody"><input id="nameField" maxlength="90" value="' +
      esc(obj.name) +
      '">' +
      (create ? sequenceFields(obj) + '<small>' + t('replace') + '</small>' : '') +
      '</div>',
    b('cancel', '', 'cancel', 'sub') + b('nameApply', '', 'ok', 'primary'),
    'rename',
  )
  seqInputs(obj)
  el('nameField').select()
  $('[data-act=nameApply]').onclick = () => {
    obj.name = el('nameField').value.trim() || t('untitled')
    close()
    if (create) initProject(obj)
    else header()
    mark()
  }
}
function chord(e) {
  let key =
    e.code === 'Space'
      ? 'Space'
      : e.code.startsWith('Key')
        ? e.code.slice(3)
        : e.key.length === 1
          ? e.key.toUpperCase()
          : e.key
  return (e.ctrlKey ? 'Ctrl+' : '') + (e.altKey ? 'Alt+' : '') + (e.shiftKey ? 'Shift+' : '') + key
}
function menu(e, entries) {
  const menu = el('menu')
  menu.innerHTML = entries
    .map((item) => {
      if (!item) return '<div class="rule"></div>'
      const [k, ic, l = k] = item
      return btn(k, ic, t(l) + grow + '<small>' + esc(pref.keys[k] || '') + '</small>', '', l)
    })
    .join('')
  menu.hidden = false
  menu.style.top = Math.max(4, Math.min(e.clientY, innerHeight - menu.offsetHeight - 6)) + 'px'
  menu.style.left = Math.min(e.clientX, innerWidth - menu.offsetWidth - 5) + 'px'
}
// Buttons, the context menu and keyboard shortcuts share the same commands.
// A suffix identifies the target, e.g. "mute:<track id>" or "key:opacity".
async function command(action, e) {
  const [k, arg] = action.split(':'),
    c = sel()
  if (busy && k !== 'abort') return
  switch (k) {
    case 'file':
      return menu(e, [
        ['new', 'file-plus'],
        ['open', 'folder-open'],
        ['save', 'save'],
        ['demo', 'clapperboard'],
        null,
        ['import', 'folder-input'],
        ['export', 'upload'],
        ['snapshot', 'camera'],
        null,
        ['keys', 'keyboard'],
        ['settings', 'settings'],
      ])
    case 'workspace':
      workspace = arg
      ins = arg === 'audio' ? 'mixer' : 'controls'
      bin = arg === 'motion' || arg === 'color' ? 'fx' : 'project'
      folds.set('color', arg === 'color')
      folds.set('transform', true)
      render()
      return
    case 'new':
    case 'rename':
      return rename(k === 'new')
    case 'open':
      return el('projectInput').click()
    case 'save':
      return pack()
    case 'demo':
      if (confirm(t('replace'))) {
        initProject(demo(), true)
        mark()
      }
      return
    case 'bin':
      bin = arg
      library()
      return
    case 'ins':
      ins = arg
      inspector()
      return
    case 'view':
      list = !list
      bin = 'project'
      library()
      return
    case 'source':
      return source(getA(chosen) || p.assets[0])
    case 'add':
      if (dlg.open) close()
      return add(getA(arg || chosen) || p.assets[0])
    case 'remove':
      if (p.clips.some((c) => c.asset === chosen)) return toast(t('used'))
      if (chosen)
        edit(() => {
          p.assets = p.assets.filter((a) => a.id !== chosen)
          chosen = ''
        })
      return
    case 'import':
      el('mediaInput').accept =
        'video/*,audio/*,image/*,.apng,.mkv,.mxf,.mts,.m2ts,.flv,.wma,.aif,.aiff,.heic,.srt'
      return el('mediaInput').click()
    case 'srt':
      if (arg === 'export') return exportSrt()
      el('mediaInput').accept = '.srt'
      return el('mediaInput').click()
    case 'title':
    case 'make':
      return make(arg || k)
    case 'preset':
      return preset(arg)
    case 'play':
      return play()
    case 'loop':
      loop = !loop
      program()
      cursor()
      return
    case 'prev':
      return seek(time - fr(), true)
    case 'next':
      return seek(time + fr(), true)
    case 'home':
      return seek(0, true)
    case 'end':
      return seek(duration(), true)
    case 'full':
      return document.fullscreenElement ? document.exitFullscreen() : el('preview').requestFullscreen()
    case 'snapshot':
      return saveFrame()
    case 'guides':
    case 'snap':
      pref[k] = !pref[k]
      savePref()
      program()
      toolbar()
      cursor()
      return
    case 'select':
    case 'razor':
      tool = k
      toolbar()
      timeline()
      return
    case 'split':
      return split()
    case 'del':
    case 'ripple':
      return removeClips(k === 'ripple')
    case 'duplicate':
    case 'paste':
      return duplicate(k === 'duplicate')
    case 'copy':
      clipboard = clone(p.clips.filter((c) => selected.includes(c.id)))
      return
    case 'detach':
      return detach()
    case 'undo':
    case 'redo':
      return undo(k === 'redo')
    case 'record':
      return record()
    case 'in':
    case 'out':
      return edit(() => {
        p[k] = time
        if (p.in >= p.out) delete p[k === 'in' ? 'out' : 'in']
      })
    case 'clear':
      return edit(() => {
        delete p.in
        delete p.out
      })
    case 'marker':
      return edit(() => {
        let i = p.markers.findIndex((m) => Math.abs(m - time) < fr() / 2)
        if (i < 0) p.markers.push(time)
        else p.markers.splice(i, 1)
      })
    case 'less':
    case 'more':
      return zoomTo(zoom * (k === 'less' ? 0.8 : 1.25))
    case 'fit':
      fit()
      timeline()
      return
    case 'tracks':
      return menu(e, [
        ['videoTrack', 'video'],
        ['audioTrack', 'audio-lines'],
      ])
    case 'audioTrack':
    case 'videoTrack':
      return edit(() => addTrack(k === 'audioTrack' ? 'audio' : 'video'))
    case 'limit':
      return edit(() => (p.limit = !p.limit))
    case 'lock':
    case 'mute':
    case 'hide':
    case 'solo':
      return edit(() => {
        let tr = p.tracks.find((t) => t.id === arg)
        tr[k] = !tr[k]
      })
    case 'reset':
      if (c && !locked(c))
        edit(() => {
          const defs = ins === 'audio' || c.type === 'audio' ? audioDefaults : defaults
          Object.assign(c, defs)
          for (const prop of Object.keys(defs)) delete c.keys[prop]
          if (defs === defaults) c.flipX = c.flipY = c.cover = false
        })
      return
    case 'propReset':
      if (c && !locked(c))
        edit(() => {
          let v = clip(c.type, track(p, c), 0, asset(p, c)?.duration || pref.still)[arg]
          if (arg === 'len')
            v = Math.max(fr(), ((asset(p, c)?.duration || pref.still) - c.offset) / c.speed)
          if (arg === 'speed') c.len *= c.speed
          c[arg] = v
        })
      return
    case 'key':
    case 'allKey':
      if (c && !locked(c))
        edit(() => {
          for (let prop of arg ? [arg] : ['x', 'y', 'scale', 'opacity', 'rotation']) {
            const local = keyTime(c),
              v = value(c, prop, local),
              remove = arg && c.keys[prop]?.some((pt) => Math.abs(pt.t - local) < fr() * 0.49)
            setKey(c, prop, local, remove ? undefined : v, fr() * 0.49)
            if (!c.keys[prop].length) c[prop] = v
          }
        })
      return
    case 'prevKey':
    case 'nextKey':
      if (c) {
        const times = Object.values(c.keys)
          .flatMap((a) => a.map((pt) => pt.t + c.start))
          .sort((a, b) => a - b)
        const target =
          k === 'prevKey'
            ? times.findLast((n) => n < time - fr() / 2)
            : times.find((n) => n > time + fr() / 2)
        if (target != null) seek(target, true)
      }
      return
    case 'settings':
    case 'sequence':
    case 'keys':
      return prefsPage(k === 'settings' ? 'general' : k, true)
    case 'page':
      return prefsPage(arg)
    case 'resetPref':
      pendingPref = clone(basePref)
      return prefsPage()
    case 'layout':
      for (let a of ['left', 'right', 'bottom']) pendingPref[a] = basePref[a]
      return
    case 'apply':
      return applyPreferences()
    case 'clean':
      waves.clear()
      return cacheSize(true)
    case 'export':
      return exportBox(true)
    case 'encode':
      return encode()
    case 'abort':
      stopExport = true
      return api('cancel')
    case 'folder':
      return api('folder/' + (arg || 'out'))
    case 'cancel':
    case 'ok':
      return close()
  }
}
document.addEventListener('click', (e) => {
  const button = e.target.closest('[data-act]')
  el('menu').hidden = true
  if (button) command(button.dataset.act, e).catch(fail)
})
document.addEventListener('contextmenu', (e) => {
  const d = e.target.closest('.clip')
  if (!d) return
  e.preventDefault()
  const c = p.clips.find((c) => c.id === d.dataset.id)
  if (!selected.includes(c.id)) pick(c)
  menu(e, [
    ['split', 'split'],
    ['duplicate', 'copy-plus'],
    ['copy', 'copy'],
    ['paste', 'clipboard-paste'],
    ...(c.type === 'video' && asset(p, c)?.audio ? [['detach', 'link-broken']] : []),
    null,
    ['del', 'trash'],
    ['ripple', 'delete'],
  ])
})
window.onkeydown = (e) => {
  if (e.key === 'Escape') el('menu').hidden = true
  if (dlg.open) {
    if (dialogType === 'rename' && e.key === 'Enter') $('[data-act=nameApply]').click()
    return
  }
  if (e.target.matches('input,textarea,select') || !pref) return
  const key = chord(e),
    cmd = Object.keys(pref.keys).find((cmd) => pref.keys[cmd] === key)
  if (cmd) {
    e.preventDefault()
    command(cmd, e).catch(fail)
  }
}
window.addEventListener('pagehide', () => {
  if (dirty && pref?.auto) navigator.sendBeacon('save', JSON.stringify({ p, prefs: pref }))
})
window.addEventListener('beforeunload', (e) => {
  if (busy || recorder?.state === 'recording' || (dirty && !pref.auto)) {
    e.preventDefault()
    e.returnValue = true
  }
})
window.onresize = () => {
  if (p) timeline()
}
async function start() {
  info = await api('init')
  pref = { ...clone(basePref), ...info.prefs }
  initProject(info.p || demo(), !info.p)
  setInterval(() => api('ping').catch(() => toast(t('error'))), 15000)
}
start().catch(fail)
