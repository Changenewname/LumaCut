'use strict'
const http = require('node:http'),
  fs = require('node:fs'),
  path = require('node:path'),
  crypto = require('node:crypto')
const { spawn } = require('node:child_process'),
  { pipeline } = require('node:stream/promises')
const { mix, clamp } = require('./audio.cjs')
const test = process.argv.includes('--test'),
  root = __dirname,
  data = path.join(root, test ? '../../../tests/runtime' : 'Data')
const cache = path.join(data, 'Cache'),
  media = path.join(data, 'Media'),
  out = path.join(data, 'Exports'),
  ui = path.join(root, 'ui')
for (const f of [data, cache, media, out]) fs.mkdirSync(f, { recursive: true })
const token = crypto.randomBytes(22).toString('hex'),
  uid = () => crypto.randomUUID(),
  bin = (n) => path.join(root, 'bin', n + '.exe')
const tmp = () => path.join(cache, uid())
// A project stores opaque library IDs. Never interpret a project value as a path
// supplied by the operating system or as an FFmpeg command-line option.
const local = (id) => {
  if (['cape.png', 'road.png', 'surf.png', 'waves.mp3'].includes(id)) return path.join(root, 'demo', id)
  if (
    !/^[\da-f-]{36}\.(mp[34]|m4[av]|wav|flac|aac|oga|ogg|opus|webm|mkv|mov|avi|wmv|wma|mpeg|mpg|m2ts|ts|flv|mts|mxf|aiff?|png|apng|webp|bmp|jpe?g|gif|tiff?|avif|heic)$/.test(
      id,
    )
  )
    throw Error('Media format')
  return path.join(media, id)
}
const safe = (s) =>
  String(s || 'LumaCut')
    .replace(/[^\p{L}\p{N} _-]/gu, '')
    .slice(0, 80)
    .trim() || 'LumaCut'
function dest(name, ext) {
  const base = path.join(
    out,
    safe(name) + ' ' + new Date().toISOString().replace(/\D/g, '').slice(0, 17),
  )
  return base + '.' + ext
}
const children = new Set()
function launch(exe, args) {
  let proc = spawn(bin(exe), args, { windowsHide: true, stdio: ['pipe', 'pipe', 'pipe'] }),
    err = ''
  children.add(proc)
  proc.stderr.on('data', (b) => (err = (err + b).slice(-1800)))
  proc.stdin.on('error', () => {})
  proc.done = new Promise((resolve, reject) => {
    proc.on('error', reject)
    proc.on('close', (code) => {
      children.delete(proc)
      code === 0 ? resolve() : reject(Error(err || 'FFmpeg ' + code))
    })
  })
  proc.done.catch(() => {})
  return proc
}
const ff = (args) => launch('ffmpeg', ['-hide_banner', '-loglevel', 'error', '-y', ...args])
async function run(proc) {
  const chunks = []
  proc.stdout.on('data', (chunk) => chunks.push(chunk))
  proc.stdin.end()
  await proc.done
  return Buffer.concat(chunks)
}
const input = (f) => ['-protocol_whitelist', 'file,pipe', '-i', f]
async function probe(id, name, repaired = false) {
  const f = local(id)
  if (/\.(png|apng|webp|gif)$/.test(id)) {
    let b = Buffer.alloc(65536),
      fd = fs.openSync(f, 'r')
    fs.readSync(fd, b)
    fs.closeSync(fd)
    if (id.endsWith('.gif') || b.includes('acTL') || b.includes('ANIM'))
      return { id, name, type: 'animation', audio: false, codec: id.split('.').pop() }
  }
  const info = JSON.parse(
    await run(
      launch('ffprobe', [
        '-v',
        'error',
        '-show_streams',
        '-show_format',
        '-print_format',
        'json',
        ...input(f),
      ]),
    ),
  )
  const v = info.streams.find((x) => x.codec_type === 'video' && !x.disposition?.attached_pic),
    a = info.streams.find((x) => x.codec_type === 'audio')
  if (!a && !v) throw Error('No media')
  const image = v && /\.(png|webp|bmp|jpe?g|tiff?|avif|heic)$/.test(id)
  const duration = +(info.format.duration || v?.duration || a?.duration) || 0
  const type = image ? 'image' : v ? 'video' : 'audio',
    codec = v?.codec_name || a?.codec_name
  const proxy =
    (type === 'video' &&
      (!/\.(mp4|webm|m4v|mov)$/.test(id) || !['h264', 'vp9', 'vp8', 'av1'].includes(codec))) ||
    (image && !/\.(png|jpe?g|webp|bmp|avif)$/.test(id))
  // MediaRecorder emits WebM streams without a duration. Remux the library
  // copy once so that trimming, reverse playback and export can seek accurately.
  if (!duration && !repaired && id.endsWith('.webm')) {
    const part = tmp() + '.webm'
    await run(ff([...input(f), '-c', 'copy', part]))
    fs.renameSync(part, f)
    return probe(id, name, true)
  }
  if (!image && (!Number.isFinite(duration) || duration <= 0)) throw Error('Duration')
  return {
    id,
    name,
    type,
    duration,
    codec,
    w: v?.width,
    h: v?.height,
    audio: !!a,
    rate: a?.sample_rate,
    proxy: !!proxy,
  }
}
// Requests from the bin and timeline can hit the same thumbnail concurrently.
// Keep one producer per output and publish only after it has closed the file.
const pending = new Map()
async function cached(f, build) {
  if (fs.existsSync(f)) return f
  if (!pending.has(f)) {
    const part = tmp() + path.extname(f)
    pending.set(
      f,
      (async () => {
        try {
          await build(part)
          fs.renameSync(part, f)
        } finally {
          pending.delete(f)
          fs.rmSync(part, { force: true })
        }
      })(),
    )
  }
  await pending.get(f)
  return f
}
async function derive(id, mode) {
  let f = local(id),
    ext = { proxy: 'mp4', still: 'png', thumb: 'jpg', wave: 'bin', sound: 'm4a' }[mode]
  return cached(path.join(cache, id + '-' + mode + '.' + ext), async (output) => {
    if (mode === 'wave') {
      const proc = ff([...input(f), '-vn', '-ac', '1', '-ar', '8000', '-f', 's16le', 'pipe:1'])
      let peaks = [],
        n = 0,
        peak = 0
      proc.stdout.on('data', (b) => {
        for (let i = 0; i + 1 < b.length; i += 2) {
          peak = Math.max(peak, Math.abs(b.readInt16LE(i)))
          if (++n === 160) {
            peaks.push(Math.min(255, Math.round(255 * Math.sqrt(peak / 32768))))
            n = peak = 0
          }
        }
      })
      proc.stdin.end()
      await proc.done
      fs.writeFileSync(output, Buffer.from(peaks))
      return
    }
    const args = {
      thumb: ['-frames:v', '1', '-vf', 'scale=420:-2', '-q:v', '3'],
      still: ['-frames:v', '1'],
      proxy: [
        '-an',
        '-vf',
        'scale=ceil(iw/2)*2:ceil(ih/2)*2',
        '-pix_fmt',
        'yuv420p',
        '-c:v',
        'libx264',
        '-preset',
        'veryfast',
        '-crf',
        '16',
        '-g',
        '30',
        '-movflags',
        '+faststart',
      ],
      sound: ['-vn', '-c:a', 'aac', '-b:a', '192k', '-movflags', '+faststart'],
    }[mode]
    await run(ff([...input(f), ...args, output]))
  })
}
const mime = {
  html: 'text/html; charset=utf-8',
  css: 'text/css',
  js: 'text/javascript',
  svg: 'image/svg+xml',
  mp4: 'video/mp4',
  m4v: 'video/mp4',
  mov: 'video/mp4',
  webm: 'video/webm',
  gif: 'image/gif',
  apng: 'image/png',
  png: 'image/png',
  jpg: 'image/jpeg',
  jpeg: 'image/jpeg',
  webp: 'image/webp',
  avif: 'image/avif',
  bmp: 'image/bmp',
  mp3: 'audio/mpeg',
  m4a: 'audio/mp4',
  wav: 'audio/wav',
}
async function serving(req, res, f) {
  const size = fs.statSync(f).size,
    range = req.headers.range?.match(/^bytes=(\d+)-(\d*)$/)
  let start = range ? +range[1] : 0,
    end = range && range[2] ? Math.min(+range[2], size - 1) : size - 1
  if (range && (start > end || start >= size)) {
    res.writeHead(416)
    return res.end()
  }
  if (range) {
    res.statusCode = 206
    res.setHeader('Content-Range', 'bytes ' + start + '-' + end + '/' + size)
  }
  res.setHeader('Content-Type', mime[path.extname(f).slice(1)] || 'application/octet-stream')
  res.setHeader('Accept-Ranges', 'bytes')
  res.setHeader('Content-Length', end - start + 1)
  if (!size || req.method === 'HEAD') return res.end()
  await pipeline(fs.createReadStream(f, { start, end }), res).catch(() => {})
}
async function body(req) {
  const chunks = []
  let n = 0
  for await (let b of req) {
    n += b.length
    if (n > 33554432) throw Error('32 MB')
    chunks.push(b)
  }
  return JSON.parse(Buffer.concat(chunks).toString())
}
function store(name, val) {
  const f = path.join(data, name + '.json')
  fs.writeFileSync(f + '.tmp', JSON.stringify(val))
  fs.renameSync(f + '.tmp', f)
}
function read(name) {
  try {
    return JSON.parse(fs.readFileSync(path.join(data, name + '.json')))
  } catch {
    return null
  }
}
// .lcut layout: eight magic bytes, ten ASCII digits (UTF-8 manifest length),
// the JSON manifest, then each original file in manifest order. File bodies are
// streamed so the project can be larger than the available JavaScript heap.
function packHeader(p) {
  const files = p.assets.map((a) => ({ id: a.id, size: fs.statSync(local(a.id)).size }))
  const json = Buffer.from(JSON.stringify({ version: 1, p, files }))
  return Buffer.concat([Buffer.from('LUMACUT1' + String(json.length).padStart(10, '0')), json])
}
async function pack(p) {
  const f = dest(p.name, 'lcut'),
    part = f + '.part'
  try {
    fs.writeFileSync(part, packHeader(p))
    for (const a of p.assets)
      await pipeline(fs.createReadStream(local(a.id)), fs.createWriteStream(part, { flags: 'a' }))
    fs.renameSync(part, f)
    return f
  } finally {
    fs.rmSync(part, { force: true })
  }
}
function validate(p) {
  if (
    p?.version !== 1 ||
    !Array.isArray(p.assets) ||
    !Array.isArray(p.tracks) ||
    !Array.isArray(p.clips) ||
    !Array.isArray(p.markers)
  )
    throw Error('Project')
  for (let a of p.assets) {
    local(a.id)
    if (!['audio', 'video', 'animation', 'image'].includes(a.type) || typeof a.name !== 'string')
      throw Error('Media')
    if (![a.w, a.h, a.duration].every((n) => n == null || Number.isFinite(n))) throw Error('Metadata')
  }
  for (const tr of p.tracks)
    if (!['audio', 'video'].includes(tr.type) || ![tr.gain, tr.pan].every(Number.isFinite))
      throw Error('Track')
  for (const c of p.clips) {
    if (
      !['audio', 'video', 'image', 'animation', 'text', 'rect', 'circle'].includes(c.type) ||
      !p.tracks.some((t) => t.id === c.track)
    )
      throw Error('Clip')
    if (c.asset && !p.assets.some((a) => a.id === c.asset)) throw Error('Missing source')
    if (
      !Object.values(c.keys).every(
        (list) =>
          Array.isArray(list) && list.every((pt) => Number.isFinite(pt.t) && Number.isFinite(pt.v)),
      )
    )
      throw Error('Keyframe')
    if (
      !Number.isFinite(c.speed) ||
      c.speed < 0.125 ||
      c.speed > 8 ||
      !Number.isFinite(c.offset) ||
      c.offset < 0
    )
      throw Error('Timing')
    if (
      Object.entries(c).some(
        ([k, v]) =>
          typeof v === 'string' &&
          !['id', 'type', 'text', 'asset', 'track', 'font', 'blend', 'mask', 'ease', 'fill'].includes(k),
      )
    )
      throw Error('Parameter')
  }
  if (!Number.isFinite(p.master) || !p.markers.every(Number.isFinite)) throw Error('Sequence')
  for (let i of [...p.tracks, ...p.clips]) if (!/^[a-z0-9_-]{1,64}$/i.test(i.id)) throw Error('ID')
  if (
    !Number.isFinite(p.fps) ||
    p.fps < 1 ||
    p.fps > 120 ||
    ![p.w, p.h].every((n) => Number.isInteger(n) && n > 0 && n <= 7680)
  )
    throw Error('Sequence')
  for (let c of p.clips)
    if (
      !Number.isFinite(c.len) ||
      !Number.isFinite(c.start) ||
      c.len <= 0 ||
      c.start < 0 ||
      c.start + c.len > 86400
    )
      throw Error('Timeline')
  return p
}
async function unpack(req) {
  // Stream the archive into the library, remapping media IDs on import.
  const it = req[Symbol.asyncIterator]()
  let buf = Buffer.alloc(0)
  async function take(n) {
    while (buf.length < n) {
      const next = await it.next()
      if (next.done) throw Error('EOF')
      buf = Buffer.concat([buf, next.value])
    }
    const val = buf.subarray(0, n)
    buf = buf.subarray(n)
    return val
  }
  let head = (await take(18)).toString()
  if (!/^LUMACUT1\d{10}$/.test(head) || +head.slice(8) > 33554432) throw Error('LumaCut')
  const { p, files } = JSON.parse((await take(+head.slice(8))).toString())
  validate(p)
  if (files.length !== p.assets.length) throw Error('Assets')
  for (let i = 0; i < files.length; i++) {
    const { id, size } = files[i]
    if (id !== p.assets[i].id || !Number.isSafeInteger(size) || size <= 0) throw Error('File')
    const next = uid() + path.extname(id),
      reuse = fs.existsSync(local(id)) && fs.statSync(local(id)).size === size
    let fd = reuse ? null : fs.openSync(local(next), 'wx')
    try {
      for (let left = size; left > 0;) {
        let n = Math.min(left, 65536),
          b = await take(n)
        if (fd !== null) fs.writeFileSync(fd, b)
        left -= n
      }
    } finally {
      if (fd !== null) fs.closeSync(fd)
    }
    if (!reuse) {
      p.assets[i].id = next
      for (let c of p.clips) if (c.asset === id) c.asset = next
    }
  }
  return p
}
// A render owns its intermediate audio and unfinished output. Only rename the
// output to a user-facing filename when FFmpeg reports success.
const jobs = new Map()
async function render({ p, start, length, format, w, h, fps, crf, preset, bitrate }) {
  validate(p)
  if (!['wav', 'mp3', 'flac', 'mp4', 'mov', 'webm', 'mkv', 'gif', 'webp', 'apng'].includes(format))
    throw Error('Format')
  start = clamp(start, 0, 86400)
  length = clamp(length, 0.001, 86400)
  fps = clamp(fps, 1, 120, 30)
  const f = dest(p.name, format),
    id = uid(),
    part = path.join(out, '.' + id + '.' + format),
    wav = tmp() + '.wav'
  let audio =
    !['gif', 'webp', 'apng'].includes(format) &&
    mix(p, local, start, length, clamp(p.rate, 22050, 96000, 48000))
  const job = { part, wav, f, id }
  jobs.set(id, job)
  try {
    const kb = clamp(bitrate, 64, 320, 256) + 'k'
    const audioOnly = ['wav', 'mp3', 'flac'].includes(format)
    if (audioOnly && !audio) throw Error('NO_AUDIO')
    if (audio) {
      const args = audioOnly
        ? {
            wav: ['-c:a', 'pcm_s24le', '-rf64', 'auto'],
            flac: ['-c:a', 'flac'],
            mp3: ['-c:a', 'libmp3lame', '-b:a', kb],
          }[format]
        : ['-c:a', 'pcm_s24le', '-rf64', 'auto']
      job.proc = ff([...audio, ...args, audioOnly ? part : wav])
      await run(job.proc)
    }
    if (audioOnly) {
      fs.renameSync(part, f)
      jobs.delete(id)
      return { f }
    }
    const speed = ['ultrafast', 'veryfast', 'medium', 'slow'].includes(preset) ? preset : 'veryfast'
    const quality = '' + clamp(crf, 12, 38, 18)
    const codec = {
      mp4: [
        '-c:v',
        'libx264',
        '-crf',
        quality,
        '-preset',
        speed,
        '-pix_fmt',
        'yuv420p',
        '-movflags',
        '+faststart',
        '-c:a',
        'aac',
        '-b:a',
        kb,
      ],
      webm: [
        '-c:v',
        'libvpx-vp9',
        '-b:v',
        '0',
        '-crf',
        quality,
        '-cpu-used',
        '5',
        '-row-mt',
        '1',
        '-pix_fmt',
        'yuv420p',
        '-c:a',
        'libopus',
        '-b:a',
        kb,
      ],
      mov: ['-c:v', 'prores_ks', '-profile:v', '2', '-pix_fmt', 'yuv422p10le', '-c:a', 'pcm_s24le'],
      mkv: [
        '-c:v',
        'libx264',
        '-crf',
        quality,
        '-preset',
        speed,
        '-pix_fmt',
        'yuv420p',
        '-c:a',
        'aac',
        '-b:a',
        kb,
      ],
      webp: ['-c:v', 'libwebp_anim', '-quality', '88', '-loop', '0'],
      apng: ['-c:v', 'apng', '-plays', '0', '-f', 'apng'],
      gif: [
        '-vf',
        'split[x][z];[x]palettegen=stats_mode=single[y];[z][y]paletteuse=new=1',
        '-loop',
        '0',
      ],
    }[format]
    job.proc = ff([
      '-f',
      'image2pipe',
      '-framerate',
      '' + fps,
      '-vcodec',
      'png',
      '-i',
      'pipe:0',
      ...(audio ? ['-i', wav] : []),
      ...codec,
      '-t',
      '' + length,
      part,
    ])
    return { id }
  } catch (err) {
    clearJob(job)
    throw err
  }
}
function clearJob(j) {
  if (!j) return
  jobs.delete(j.id)
  j.proc?.kill()
  const clean = () => {
    for (const f of [j.wav, j.part]) fs.rm(f, { force: true }, () => {})
  }
  if (j.proc) j.proc.done.then(clean, clean)
  else clean()
}
let base,
  last = Date.now(),
  ready = false,
  server = http.createServer(async (req, res) => {
    try {
      if (
        req.headers.host !== base.slice(7) ||
        !req.url.startsWith('/' + token + '/') ||
        (req.headers.origin && req.headers.origin !== base)
      ) {
        res.writeHead(403)
        res.end()
        return
      }
      last = Date.now()
      ready = true
      res.setHeader('X-Content-Type-Options', 'nosniff')
      res.setHeader('Referrer-Policy', 'no-referrer')
      res.setHeader(
        'Content-Security-Policy',
        "default-src 'self'; img-src 'self' blob: data:; media-src 'self' blob:; style-src 'self' 'unsafe-inline'; frame-ancestors 'none'; base-uri 'none'; object-src 'none'",
      )
      const url = new URL(req.url, base),
        q = url.searchParams,
        [op, id] = url.pathname.slice(token.length + 2).split('/')
      const json = (x) => {
        res.setHeader('Content-Type', 'application/json')
        res.end(JSON.stringify(x ?? true))
      }
      if (
        [
          '',
          'index.html',
          'style.css',
          'app.js',
          'icons.js',
          'lang.js',
          'engine.js',
          'logo.svg',
        ].includes(op)
      )
        return await serving(req, res, path.join(ui, op || 'index.html'))
      if (op === 'media') return await serving(req, res, local(id))
      if (['wave', 'thumb', 'proxy', 'still', 'sound'].includes(op))
        return await serving(req, res, await derive(id, op))
      if (op === 'preview' && /^[0-9a-f]{64}$/.test(id))
        return await serving(req, res, path.join(cache, id + '.m4a'))
      if (req.method !== 'POST') throw Error('POST')
      switch (op) {
        case 'quit':
          if (test) {
            json(true)
            setTimeout(() => process.exit(), 100)
            return
          }
          throw Error('Mode')
        case 'ping':
          return json(true)
        case 'init':
          return json({ prefs: read('prefs'), p: read('autosave'), out, data })
        case 'save': {
          const { p, prefs } = await body(req)
          if (p) store('autosave', validate(p))
          if (prefs) store('prefs', prefs)
          return json(true)
        }
        case 'open':
          return json(await unpack(req))
        case 'snapshot':
        case 'captions': {
          const f = dest(q.get('name'), op === 'snapshot' ? 'png' : 'srt')
          await pipeline(req, fs.createWriteStream(f, { flags: 'wx' }))
          return json(f)
        }
        case 'pack':
          return json(await pack(validate(await body(req))))
        case 'folder':
          if (!test)
            spawn('explorer.exe', [id === 'data' ? data : out], {
              windowsHide: true,
              detached: true,
              stdio: 'ignore',
            }).unref()
          return json(true)
        case 'cache': {
          const clear = q.has('clear')
          let size = 0
          for (const file of fs.readdirSync(cache)) {
            const f = path.join(cache, file)
            if (clear && !jobs.size && !pending.size && /\.(jpg|bin|mp4|png|m4a|wav)$/.test(file)) {
              try {
                fs.unlinkSync(f)
              } catch {}
            }
            if (fs.existsSync(f)) size += fs.statSync(f).size
          }
          return json(size)
        }
        case 'upload': {
          const name = q.get('name'),
            mid = uid() + path.extname(name).toLowerCase(),
            f = local(mid)
          try {
            await pipeline(req, fs.createWriteStream(f, { flags: 'wx' }))
            return json(await probe(mid, name))
          } catch (e) {
            fs.rm(f, { force: true }, () => {})
            throw e
          }
        }
        case 'mix': {
          const { p, start, length } = await body(req)
          validate(p)
          const args = mix(
            p,
            local,
            clamp(start, 0, 86400),
            clamp(length, 0.01, 86400),
            clamp(p.rate, 22050, 96000, 48000),
          )
          if (!args) return json(false)
          const key = crypto.createHash('sha256').update(JSON.stringify(args)).digest('hex')
          await cached(path.join(cache, key + '.m4a'), (part) =>
            run(ff([...args, '-c:a', 'aac', '-b:a', '192k', part])),
          )
          return json('preview/' + key)
        }
        case 'render':
          return json(await render(await body(req)))
        case 'frames': {
          const j = jobs.get(id)
          if (!j) throw Error('Session')
          for await (const b of req) {
            // Wait for the encoder to consume each chunk before reading more PNGs.
            await new Promise((resolve, reject) =>
              j.proc.stdin.write(b, (err) => (err ? reject(err) : resolve())),
            )
          }
          return json(true)
        }
        case 'finish': {
          const j = jobs.get(id)
          try {
            j.proc.stdin.end()
            await j.proc.done
            fs.renameSync(j.part, j.f)
            return json(j.f)
          } finally {
            clearJob(j)
          }
        }
        case 'cancel':
          for (const j of jobs.values()) clearJob(j)
          return json(true)
        default:
          res.writeHead(404)
          res.end()
      }
    } catch (e) {
      if (!res.headersSent) res.writeHead(400)
      res.end(String(e.message).slice(-1200))
    }
  })
// Large imports can run for several minutes. Only the local app knows the
// random path prefix; requests from other web origins are rejected above.
server.requestTimeout = 0
server.listen(0, '127.0.0.1', () => {
  base = 'http://127.0.0.1:' + server.address().port
  const url = base + '/' + token + '/'
  if (test) return console.log(url)
  const browser = [
    process.env['ProgramFiles(x86)'] + '\\Microsoft\\Edge\\Application\\msedge.exe',
    process.env.ProgramFiles + '\\Google\\Chrome\\Application\\chrome.exe',
    process.env.LOCALAPPDATA + '\\Google\\Chrome\\Application\\chrome.exe',
  ].find((f) => fs.existsSync(f))
  if (!browser) throw Error('Microsoft Edge / Chrome')
  const args = [
    '--app=' + url,
    '--no-first-run',
    '--no-default-browser-check',
    '--start-maximized',
    '--disable-background-timer-throttling',
    '--disable-renderer-backgrounding',
    '--user-data-dir=' + path.join(data, 'Browser'),
  ]
  spawn(browser, args, { detached: true, windowsHide: false, stdio: 'ignore' }).unref()
  setInterval(() => {
    if (Date.now() - last > 180000) for (const j of jobs.values()) clearJob(j)
    if (Date.now() - last > (ready ? 95000 : 180000) && !jobs.size && !children.size) process.exit()
  }, 5000)
})
process.on('exit', () => {
  for (const proc of children) proc.kill()
})
