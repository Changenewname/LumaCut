// One filter graph is shared by the monitor and the encoder.
const clamp = (v, min, max, d = 0) => (Number.isFinite(+v) ? Math.min(max, Math.max(min, +v)) : d)
const db = (v) => Math.pow(10, v / 20)
const fmt = (v) => Number(v.toFixed(6))
// FFmpeg evaluates this expression once per audio frame. Interpolate in dB
// just like the UI, then convert the combined clip and track gain to amplitude.
function envelope(c) {
  const points = (c.keys?.gain || [])
    .slice(0, 128)
    .map((k) => [clamp(k.t, 0, 86400), clamp(k.v, -80, 18)])
    .sort((a, b) => a[0] - b[0])
  if (!points.length) return String(clamp(c.gain, -80, 18))
  let val = points.at(-1)[1]
  for (let i = points.length - 2; i >= 0; i--) {
    const [x, y] = points[i],
      [x2, y2] = points[i + 1]
    let f = 'clip((t-' + x + ')/' + Math.max(0.000001, x2 - x) + ',0,1)'
    if (c.ease === 'smooth') f = '(' + f + '*' + f + '*(3-2*' + f + '))'
    if (c.ease === 'hold') f = '0'
    val = 'if(lt(t,' + x2 + '),' + y + '+(' + fmt(y2 - y) + ')*' + f + ',' + val + ')'
  }
  return val
}
function mix(p, file, start, length, rate) {
  let inputs = [],
    graph = [],
    labels = []
  let tracks = p.tracks,
    solo = tracks.some((t) => t.solo)
  for (const c of p.clips) {
    const a = p.assets.find((a) => a.id === c.asset),
      tr = tracks.find((t) => t.id === c.track)
    if (
      !a?.audio ||
      !tr ||
      tr.mute ||
      (solo && !tr.solo) ||
      c.mute ||
      c.start >= start + length ||
      c.start + c.len <= start
    )
      continue
    const speed = clamp(c.speed, 0.125, 8, 1),
      dur = clamp(c.len, 0.001, 86400),
      offset = clamp(c.offset, 0, 86400)
    const n = labels.length,
      pan = clamp((c.pan || 0) + (tr.pan || 0), -100, 100) / 100
    inputs.push(
      '-ss',
      '' + offset,
      '-t',
      '' + fmt(dur * speed),
      '-protocol_whitelist',
      'file,pipe',
      '-i',
      file(a.id),
    )
    const chain = [
      'asetpts=PTS-STARTPTS',
      'aresample=' + rate,
      'aformat=sample_fmts=fltp:channel_layouts=stereo',
    ]
    if (c.reverse) chain.push('areverse')
    // Changing sample rate shifts pitch and duration together. Compensate for
    // the duration with tempo stages kept within the 0.5–2.0 quality range.
    const pitch = Math.pow(2, clamp(c.pitch, -12, 12) / 12)
    if (pitch !== 1) chain.push('asetrate=' + Math.round(rate * pitch), 'aresample=' + rate)
    let tempo = speed / pitch
    while (tempo < 0.5) {
      chain.push('atempo=0.5')
      tempo *= 2
    }
    while (tempo > 2) {
      chain.push('atempo=2')
      tempo /= 2
    }
    if (tempo !== 1) chain.push('atempo=' + fmt(tempo))
    if (c.denoise) chain.push('afftdn=nr=' + clamp(c.denoise, 1, 48) + ':nf=-35:tn=1')
    if (c.gate) chain.push('agate=threshold=' + db(clamp(c.gate, -80, -6)) + ':ratio=5:release=180')
    if (c.hp) chain.push('highpass=f=' + clamp(c.hp, 20, 2000))
    if (c.lp) chain.push('lowpass=f=' + clamp(c.lp, 500, 20000))
    for (let [k, f] of [
      ['bass', 100],
      ['mid', 1000],
      ['treble', 8000],
    ])
      if (c[k]) chain.push('equalizer=f=' + f + ':t=q:w=1:g=' + clamp(c[k], -18, 18))
    if (c.comp)
      chain.push(
        'acompressor=threshold=' +
          db(clamp(c.comp, -48, -1)) +
          ':ratio=' +
          clamp(c.ratio, 1, 20, 4) +
          ':attack=10:release=160:makeup=1.5',
      )
    if (c.echo)
      chain.push(
        'aecho=0.85:0.85:' + clamp(c.delay, 10, 1000, 240) + ':' + clamp(c.echo / 100, 0.01, 0.9),
      )
    if (c.norm)
      chain.push('loudnorm=I=' + clamp(c.norm, -30, -8) + ':TP=-1.5:LRA=11', 'aresample=' + rate)
    chain.push('apad=whole_dur=' + dur, 'atrim=duration=' + dur, 'asetpts=PTS-STARTPTS')
    if (c.fadeA) chain.push('afade=t=in:d=' + clamp(c.fadeA, 0.001, dur))
    if (c.fadeB)
      chain.push(
        'afade=t=out:st=' + fmt(Math.max(0, dur - c.fadeB)) + ':d=' + clamp(c.fadeB, 0.001, dur),
      )
    chain.push(
      "volume='pow(10,((" + envelope(c) + ')+' + clamp(tr.gain, -80, 18) + ")/20)':eval=frame",
      'pan=stereo|c0=' + fmt(1 - Math.max(pan, 0)) + '*c0|c1=' + fmt(1 + Math.min(pan, 0)) + '*c1',
    )
    // All filters above run in clip time. Align each result to the export
    // range: trim clips already playing, delay clips starting later.
    const shift = clamp(c.start, 0, 86400) - start
    if (shift < 0) chain.push('atrim=start=' + fmt(-shift), 'asetpts=PTS-STARTPTS')
    if (shift > 0) chain.push('adelay=' + Math.round(shift * rate) + 'S:all=1')
    graph.push('[' + n + ':a:0]' + chain.join(',') + '[a' + n + ']')
    labels.push('[a' + n + ']')
  }
  if (!labels.length) return null
  graph.push(
    labels.join('') +
      'amix=inputs=' +
      labels.length +
      ':normalize=0:duration=longest,volume=' +
      clamp(p.master, -80, 18) +
      'dB' +
      (p.limit ? ',alimiter=limit=0.97:level=false:latency=1' : '') +
      ',apad=whole_dur=' +
      length +
      ',atrim=duration=' +
      length +
      '[out]',
  )
  return [
    ...inputs,
    '-filter_complex',
    graph.join(';'),
    '-map',
    '[out]',
    '-ar',
    '' + rate,
    '-ac',
    p.mono ? '1' : '2',
  ]
}
module.exports = { mix, clamp }
