# LumaCut

[简体中文](README.zh-CN.md) · English · Windows x64 · v0.1.0

LumaCut is a free, local editor for multitrack video, animated images and audio. Drop files onto the timeline, animate a title, mix the soundtrack and export a movie or a transparent animation. Editing requires no account or cloud service.

![LumaCut showing a coastal slideshow, keyframe controls and a multitrack timeline](docs/editor.png)

## Run the Windows build

1. Extract the **entire** Windows ZIP into a writable folder. Keep `LumaCut.exe` and `app` together. A source ZIP needs the build steps below.
2. Double-click `LumaCut.exe`. The launcher starts a loopback-only local service and opens an app window in Microsoft Edge or Google Chrome. One of these browsers needs to be installed. The Windows package includes Node.js, FFmpeg and FFprobe.
3. The first launch opens an editable 18-second demo. Choose the gear in the upper right, then **常规 → 界面语言 → English → 应用**. Choose **File → New project** to start from scratch.

The build is unsigned. Use a trusted copy. Keep an entire backup of `app/Data` before replacing a build. Do not share that folder or commit it to Git.

## Make a first cut

1. Click **Import media**. Drag video and images to V1, titles to V2, and audio to A1. The plus button on a thumbnail appends it to the main track.
2. Drag either edge to trim. Hold Ctrl to select multiple clips. Press Space to play, use the arrow keys for individual frames and press Ctrl+K to split. Shift+Delete closes the gap on the affected track.
3. Select a clip. In **Effect controls** click the diamond next to Position or Scale, move the playhead, then change that value. Select linear, smooth or hold interpolation. Drag the picture in the monitor to reposition the selected layer.
4. Use **Audio** for clip effects and **Mixer** for track gain, pan, solo and mute. Resume playback to hear a changed mix. Recording requires microphone permission.
5. Press I and O to mark a range. Ctrl+E opens export. Select **In to out only** to render the range. Leave it unchecked to render the whole sequence. For a transparent graphic, hide the background tracks and enable Alpha in APNG or animated WebP.
6. Ctrl+S packs the project and imported media into one `.lcut` file. Ctrl+O opens it. The default autosave restores the most recent editing state. The folder button in the export result opens `app/Data/Exports`.

## Supported workflows

| Area | Features |
| --- | --- |
| Video | Multitrack editing, snapping, markers, ripple delete, split, duplicate, undo/redo, trim, speed, reverse, detach audio, crop, ellipse mask, color controls, blur, compositing and transitions |
| Animation | Text, rectangles, ellipses, typewriter and motion presets, transform and color keyframes, animated GIF/APNG/WebP with variable frame delays |
| Sound | Waveforms, meters, spectrum, gain automation, fades, stereo pan, pitch, EQ, high/low pass, gate, noise reduction, compressor, loudness normalization, echo and limiting |
| Input examples | MP4, MOV, MKV, WebM, AVI, WAV, MP3, AAC, FLAC, PNG, JPEG, WebP, GIF, APNG and UTF-8 SRT. Codec support depends on the decoder. Some formats require a local proxy. |
| Output | MP4/H.264, MOV/ProRes, MKV/H.264, WebM/VP9, GIF, APNG, animated WebP, 24-bit WAV, MP3, FLAC, PNG snapshots and SRT captions |

Nine preference pages cover general options, interface, sequence, playback, timeline, audio, cache, keyboard shortcuts and export. Interface languages are Simplified Chinese, Traditional Chinese, English, Japanese, Korean, Spanish, French, German, Portuguese and Russian.

## Build and test from source

Use Windows x64 with PowerShell, Node.js x64 22+ with npm, Python 3.12 x64 with pip, the Windows .NET Framework 4.x C# compiler and Chrome or Edge. Development used Node 24.22.0. Run these commands from the project root in PowerShell.

```powershell
.\setup.ps1
.\build.ps1
node --test tests/model.mjs
node tests/smoke.cjs
.\package.ps1
```

Setup downloads pinned media tooling and development dependencies. The packaged app runs without npm or Python. The integration test starts the compiled launcher in test mode, uses a simulated microphone and writes only to the test area. Packaging compares every archived file with its source using SHA-256. Find the executable in `dist/LumaCut` and the ZIP and checksum in `dist`.

- [Launcher.cs](Launcher.cs) starts the local service. [studio.cjs](app/studio.cjs) manages the library, range requests, project archives, cached proxies and encoders.
- [app.js](app/ui/app.js) handles editing commands and the interface. [engine.js](app/ui/engine.js) maps time, samples keyframes and composites frames. [audio.cjs](app/audio.cjs) constructs the shared FFmpeg audio graph.
- [lang.js](app/ui/lang.js) contains the translation table. Each row has ten values in the order of the language selector.
- [Architecture and tests](docs/DEVELOPMENT.md) explains the time model, persistence and release checks.

## Scope and limitations

This is an early desktop editor. It does not read Adobe project files or support VST plug-ins, multicamera synchronization, spectral repair, motion tracking or vector animation formats such as Lottie. Video is rendered frame by frame on the CPU. Long projects, high resolutions and reverse audio can require substantial time, RAM and disk space. The first playback after audio edits prepares a mix. Very large filter graphs can reach Windows command-line limits. SRT export includes all visible text clips. Use trusted project files and media only.

## License

[MIT](LICENSE) applies to LumaCut code. Bundled dependencies retain their own licenses. See [third-party notices](THIRD_PARTY.md) before redistributing binaries. The source tree excludes the executables and all personal projects.
