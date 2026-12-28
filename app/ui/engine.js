export const clamp = (n, m, M) => Math.max(m, Math.min(n, M)),
  uid = () => crypto.randomUUID()
export const asset = (p, c) => p.assets.find((a) => a.id === c.asset)
export const end = (p) => p.clips.reduce((e, c) => Math.max(e, c.start + c.len), 0)
export const frame = (p, t) => Math.round(t * p.fps) / p.fps
export const track = (p, c) => p.tracks.find((tr) => tr.id === c?.track)
export const visual = (c) => c && c.type !== 'audio'
// Track order on screen is top to bottom. Paint in reverse so V2 covers V1.
// Treat clips as half-open intervals to avoid drawing two frames at a cut.
export const active = (p, t) =>
  p.tracks
    .slice()
    .reverse()
    .flatMap((tr) =>
      tr.hide
        ? []
        : p.clips.filter(
            (c) => c.track === tr.id && visual(c) && c.start <= t + 1e-7 && c.start + c.len > t + 1e-7,
          ),
    )
export function newTrack(type = 'video') {
  return { id: uid(), type, gain: 0, pan: 0 }
}
export function project(name) {
  return {
    name,
    version: 1,
    w: 1920,
    h: 1080,
    fps: 30,
    rate: 48000,
    mono: false,
    limit: true,
    master: 0,
    bg: '#000000',
    assets: [],
    tracks: [newTrack(), newTrack(), newTrack('audio'), newTrack('audio')],
    clips: [],
    markers: [],
  }
}
export const defaults = {
  x: 0,
  y: 0,
  scale: 100,
  rotation: 0,
  opacity: 100,
  blend: 'source-over',
  ease: 'linear',
  left: 0,
  right: 0,
  top: 0,
  bottom: 0,
  mask: 'none',
  brightness: 100,
  contrast: 100,
  saturation: 100,
  hue: 0,
  sepia: 0,
  blur: 0,
  fadeIn: 0,
  fadeOut: 0,
  wipe: 0,
}
export const audioDefaults = {
  gain: 0,
  pan: 0,
  pitch: 0,
  fadeA: 0,
  fadeB: 0,
  denoise: 0,
  bass: 0,
  mid: 0,
  treble: 0,
  hp: 0,
  lp: 0,
  comp: 0,
  ratio: 4,
  gate: 0,
  echo: 0,
  delay: 240,
  norm: 0,
}
// start and len use sequence seconds. offset is measured in the source file.
// Transform coordinates are relative to a 1920-pixel-wide design surface.
export function clip(type, tr, start, len, extras = {}) {
  return {
    id: uid(),
    ...defaults,
    ...audioDefaults,
    type,
    track: tr.id,
    start,
    len,
    offset: 0,
    speed: 1,
    keys: {},
    font: 'Microsoft YaHei',
    size: 96,
    fill: '#ffffff',
    shadow: true,
    stroke: 0,
    bold: false,
    typewriter: 0,
    width: 640,
    height: 340,
    ...extras,
  }
}
export function demo() {
  const p = project('向海而行')
  p.assets = ['cape.png', 'surf.png', 'road.png', 'waves.mp3'].map((id, i) => ({
    id,
    name: ['灯塔 · 岬角.png', '黑沙滩.png', '环岛公路.png', '潮汐 · 环境声.mp3'][i],
    type: i === 3 ? 'audio' : 'image',
    duration: i === 3 ? 18 : 0,
    audio: i === 3,
    w: i === 3 ? 0 : 1672,
    h: i === 3 ? 0 : 941,
    codec: i === 3 ? 'mp3' : 'png',
  }))
  const [overlay, main, snd] = p.tracks
  for (let i = 0; i < 3; i++)
    p.clips.push(
      clip('image', main, i * 6, 6, {
        asset: p.assets[i].id,
        ease: 'smooth',
        keys: {
          scale: [
            { t: 0, v: i === 1 ? 115 : 100 },
            { t: 6, v: i === 1 ? 100 : 112 },
          ],
        },
        fadeOut: i === 2 ? 1 : 0,
      }),
    )
  p.clips.push(
    clip('text', overlay, 0.4, 4.9, {
      text: '向 海 而 行',
      size: 119,
      font: 'SimSun',
      bold: true,
      fadeIn: 0.8,
      fadeOut: 0.7,
      keys: {
        y: [
          { t: 0, v: 74 },
          { t: 1.3, v: 0 },
        ],
      },
      ease: 'smooth',
    }),
    clip('text', overlay, 7, 3.8, {
      text: 'N O R T H    A T L A N T I C',
      size: 54,
      fadeIn: 0.7,
      fadeOut: 0.8,
    }),
    clip('text', overlay, 13.1, 3.9, {
      text: '一路向北',
      font: 'SimSun',
      size: 98,
      fadeIn: 0.8,
      fadeOut: 0.8,
    }),
    clip('audio', snd, 0, 18, { asset: 'waves.mp3', gain: -4, fadeA: 0.5, fadeB: 1.5 }),
  )
  return p
}
// Key times are local to the clip, so moving the clip preserves its motion.
// Outside the keyed interval hold the closest value. Smooth uses smoothstep.
export function value(c, k, local) {
  const a = c.keys[k]
  if (!a?.length) return c[k]
  if (local <= a[0].t) return a[0].v
  const i = a.findIndex((m) => m.t > local)
  if (i < 0) return a.at(-1).v
  const l = a[i - 1],
    r = a[i]
  let f = (local - l.t) / (r.t - l.t)
  if (c.ease === 'smooth') f = f * f * (3 - 2 * f)
  if (c.ease === 'hold') f = 0
  return l.v + (r.v - l.v) * f
}
export function setKey(c, k, time, v, tolerance = 0.00001) {
  let a = (c.keys[k] ??= []),
    i = a.findIndex((m) => Math.abs(time - m.t) < tolerance)
  if (i !== -1) a.splice(i, 1)
  if (v !== undefined) a.push({ t: time, v })
  a.sort((l, r) => l.t - r.t)
  c.keys[k] = a
}
// Sample both cut boundaries before shifting the surviving keys. A split
// between keys should not cause a discontinuity at the new edit point.
export function trimKeys(c, orig, start, len) {
  c.keys = {}
  for (const k in orig.keys) {
    if (!orig.keys[k].length) continue
    c.keys[k] = orig.keys[k]
      .filter((m) => m.t > start && m.t < start + len)
      .map((m) => ({ t: m.t - start, v: m.v }))
    setKey(c, k, 0, value(orig, k, start))
    setKey(c, k, len, value(orig, k, start + len))
  }
}
const images = new Map(),
  videos = new Map(),
  animations = new Map()
function onceMedia(el, event, change = () => {}) {
  return new Promise((resolve, reject) => {
    const clear = () => {
      clearTimeout(wait)
      el.removeEventListener(event, yes)
      el.removeEventListener('error', no)
    }
    const yes = () => {
        clear()
        resolve(el)
      },
      no = () => {
        clear()
        reject(Error(el.error?.message || event))
      }
    const wait = setTimeout(no, 180000)
    el.addEventListener(event, yes)
    el.addEventListener('error', no)
    change()
  })
}
export function src(a) {
  return (a.proxy ? (a.type === 'image' ? 'still/' : 'proxy/') : 'media/') + a.id
}
// GIF, APNG and animated WebP can have uneven frame delays. ImageDecoder
// reports microseconds; store cumulative ends in seconds for timeline lookup.
export async function animation(a) {
  if (!animations.has(a.id))
    animations.set(
      a.id,
      (async () => {
        const data = await (await fetch(src(a))).arrayBuffer(),
          type = a.codec === 'gif' ? 'image/gif' : a.codec === 'webp' ? 'image/webp' : 'image/png'
        const decoder = new ImageDecoder({ data, type, preferAnimation: true })
        await decoder.tracks.ready
        let n = decoder.tracks.selectedTrack.frameCount,
          ends = [],
          time = 0
        for (let i = 0; i < n; i++) {
          const { image } = await decoder.decode({ frameIndex: i })
          time += Math.max(1, image.duration || 100000) / 1e6
          ends.push(time)
          a.w = image.displayWidth
          a.h = image.displayHeight
          image.close()
        }
        a.duration = time
        if (n === 1) a.type = 'image'
        return { decoder, ends }
      })(),
    )
  return animations.get(a.id)
}
export function purge(p) {
  const ids = new Set(p.assets.map((a) => a.id))
  for (const [k, v] of images) if (!ids.has(k)) images.delete(k)
  for (const [k, v] of animations)
    if (!ids.has(k)) {
      v.then((x) => x.decoder.close())
      animations.delete(k)
    }
  for (const [k, v] of videos)
    if (!p.clips.some((c) => c.id === k)) {
      v.pause()
      v.removeAttribute('src')
      v.load()
      videos.delete(k)
    }
}
export function pauseVideos() {
  for (const el of videos.values()) el.pause()
}
// The final source timestamp is exclusive. Pull reverse playback just inside
// the interval to avoid briefly displaying the start of the next shot.
export function sourceTime(c, lt) {
  return Math.max(0, c.offset + (c.reverse ? Math.max(0, c.len - lt - 0.0001) : lt) * c.speed)
}
// Give each clip its own video element: two clips may reference different
// positions in the same file. Live playback tolerates drift, export seeks first.
async function picture(a, c, lt, play, exact) {
  if (a.type === 'image') {
    if (!images.has(a.id)) {
      const img = new Image()
      img.src = src(a)
      images.set(
        a.id,
        img.decode().then(() => img),
      )
    }
    return images.get(a.id)
  }
  const sec = clamp(sourceTime(c, lt), 0, Math.max(0, a.duration - 0.0001))
  if (a.type === 'animation') {
    const { decoder, ends } = await animation(a)
    const ix = ends.findIndex((e) => e > sec + 0.000001)
    return (await decoder.decode({ frameIndex: ix < 0 ? ends.length - 1 : ix })).image
  }
  let v = videos.get(c.id)
  if (!v) {
    v = document.createElement('video')
    v.muted = true
    v.preload = 'auto'
    v.playsInline = true
    videos.set(c.id, v)
    v.src = src(a)
  }
  if (v.readyState < 2) {
    if (v.error) throw Error(v.error.message)
    await onceMedia(v, 'loadeddata')
  }
  const live = play && !c.reverse
  if (!live) v.pause()
  if (Math.abs(v.currentTime - sec) > (live ? 0.12 : 0.00001)) {
    if (!live || exact) await onceMedia(v, 'seeked', () => (v.currentTime = sec))
    else v.currentTime = sec
  } else if (v.seeking && exact) await onceMedia(v, 'seeked')
  if (live) {
    v.playbackRate = c.speed
    if (v.paused) v.play().catch(() => {})
  }
  return v
}
function draw(ctx, p, c, lt, img) {
  let val = (k) => value(c, k, lt),
    scale = val('scale') / 100
  const k = p.w / 1920
  ctx.save()
  let opacity = val('opacity') / 100
  if (c.fadeIn) opacity *= clamp(lt / c.fadeIn, 0, 1)
  if (c.fadeOut) opacity *= clamp((c.len - lt) / c.fadeOut, 0, 1)
  ctx.globalAlpha = clamp(opacity, 0, 1)
  ctx.globalCompositeOperation = c.blend
  if (c.wipe) {
    ctx.beginPath()
    ctx.rect(0, 0, p.w * clamp(lt / c.wipe, 0, 1), p.h)
    ctx.clip()
  }
  ctx.translate(p.w / 2 + val('x') * k, p.h / 2 + val('y') * k)
  ctx.rotate((val('rotation') * Math.PI) / 180)
  ctx.scale(scale * (c.flipX ? -1 : 1), scale * (c.flipY ? -1 : 1))
  ctx.fillStyle = c.fill
  ctx.strokeStyle = '#0b0c11'
  if (c.type === 'text') {
    ctx.scale(k, k)
    const content = c.typewriter
      ? [...c.text].slice(0, Math.ceil(([...c.text].length * lt) / c.typewriter)).join('')
      : c.text
    const lines = content.split('\n')
    ctx.font = (c.bold ? 'bold ' : '') + c.size + 'px "' + c.font + '", sans-serif'
    ctx.textAlign = 'center'
    ctx.textBaseline = 'middle'
    ctx.lineJoin = 'round'
    if (c.shadow) {
      ctx.shadowColor = '#000a'
      ctx.shadowBlur = (10 * ctx.canvas.width) / 1920
      ctx.shadowOffsetY = (3 * ctx.canvas.width) / 1920
    }
    lines.forEach((line, i) => {
      const y = (i - (lines.length - 1) / 2) * c.size * 1.35
      if (c.stroke) {
        ctx.lineWidth = c.stroke * 2
        ctx.strokeText(line, 0, y)
      }
      ctx.fillText(line, 0, y)
    })
  } else if (img) {
    let w = img.videoWidth || img.naturalWidth || img.displayWidth,
      h = img.videoHeight || img.naturalHeight || img.displayHeight
    const ratio = (c.cover ? Math.max : Math.min)(p.w / w, p.h / h)
    w *= ratio
    h *= ratio
    const x = w * (c.left / 100 - 0.5),
      y = h * (c.top / 100 - 0.5),
      cw = Math.max(0, w * (1 - (c.left + c.right) / 100)),
      ch = Math.max(0, h * (1 - (c.top + c.bottom) / 100))
    ctx.beginPath()
    if (c.mask === 'circle') ctx.ellipse(x + cw / 2, y + ch / 2, cw / 2, ch / 2, 0, 0, Math.PI * 2)
    else ctx.rect(x, y, cw, ch)
    ctx.clip()
    const filters = [
      ['brightness', 'brightness', 100, '%'],
      ['contrast', 'contrast', 100, '%'],
      ['saturation', 'saturate', 100, '%'],
      ['hue', 'hue-rotate', 0, 'deg'],
      ['sepia', 'sepia', 0, '%'],
      ['blur', 'blur', 0, 'px'],
    ]
    ctx.filter =
      filters
        .filter(([k, , d]) => val(k) !== d)
        .map(
          ([k, f, , u]) =>
            f + '(' + (k === 'blur' ? (val(k) * ctx.canvas.width) / 1920 : val(k)) + u + ')',
        )
        .join(' ') || 'none'
    ctx.drawImage(img, -w / 2, -h / 2, w, h)
  } else {
    const w = c.width * k,
      h = c.height * k
    ctx.beginPath()
    if (c.type === 'circle') ctx.ellipse(0, 0, w / 2, h / 2, 0, 0, Math.PI * 2)
    else ctx.rect(-w / 2, -h / 2, w, h)
    ctx.fill()
  }
  ctx.restore()
}
// Resolve the entire layer stack before clearing the canvas. This avoids a
// black flash while an image loads or a video seeks. Release decoded frames
// immediately after drawing; the decoder owns a limited pool of surfaces.
export async function compose(canvas, p, time, play = false, exact = false, alpha = false) {
  const layers = active(p, time)
  for (let [id, v] of videos) if (!layers.some((c) => c.id === id)) v.pause()
  const sources = await Promise.all(
    layers.map((c) => (c.asset ? picture(asset(p, c), c, time - c.start, play, exact) : null)),
  )
  const ctx = canvas.getContext('2d')
  ctx.setTransform(1, 0, 0, 1, 0, 0)
  ctx.clearRect(0, 0, canvas.width, canvas.height)
  ctx.scale(canvas.width / p.w, canvas.height / p.h)
  ctx.imageSmoothingQuality = exact ? 'high' : 'medium'
  if (!alpha) {
    ctx.fillStyle = p.bg
    ctx.fillRect(0, 0, p.w, p.h)
  }
  layers.forEach((c, i) => {
    draw(ctx, p, c, time - c.start, sources[i])
    sources[i]?.close?.()
  })
}
export function makeCanvas(p, f = 1) {
  const c = document.createElement('canvas')
  c.width = Math.round((p.w * f) / 2) * 2
  c.height = Math.round((p.h * f) / 2) * 2
  return c
}
export const png = (c) =>
  new Promise((resolve, reject) => c.toBlob((b) => (b ? resolve(b) : reject(Error('PNG'))), 'image/png'))
