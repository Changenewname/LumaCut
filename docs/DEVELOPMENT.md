# Editing model and release checks

## Timeline coordinates

A clip has three clocks. The playhead and `start` use sequence seconds. A keyframe uses seconds since clip start. Source time starts at `offset` and advances by `speed` source seconds per timeline second. For a forward clip that starts at 10 s, has a 2 s offset and runs at 1.5×, the playhead at 12 s reads source time 5 s.

Intervals include the start and exclude the end. At a cut, the incoming shot owns the frame. During a split, sample the original curve at the edit point before translating the remaining keyframes. The renderer evaluates the entire stack from the lowest video track to the highest. Transform coordinates use a design width of 1920, so a 192-unit change moves the layer by 10% of the output width.

## Preview and export

The monitor can reuse live HTML video playback. Export requests exact source positions and waits for seeks. Both paths use the same canvas compositor. Frames are timestamped by sequence time and sent to FFmpeg in bounded PNG batches. Animation delays are cumulative, measured in seconds. Uploading individual layers with different frame rates does not change the sequence frame rate.

The audio graph converts each input to a common sample rate, applies clip processing and gain, aligns it to the requested range, then mixes and optionally limits the master. Monitoring uses a cached AAC mix. Export renders a separate mix from original media. Monitoring volume never changes the exported master gain.

## Storage

The desktop launcher resolves files relative to its own directory. An editing session runs on a random loopback port with a per-launch URL prefix. No runtime dependencies are fetched from a CDN.

- `app/Data/Media` stores imported copies. Removing a bin entry retains the copy for undo.
- `app/Data/Cache` stores reproducible previews, proxies, waveforms and thumbnails.
- `app/Data/autosave.json` references the library. It is a recovery record, not a portable archive.
- A portable archive starts with the ASCII string `LUMACUT1`, then a ten-digit ASCII byte count, a UTF-8 JSON manifest of that size and the uncompressed source files in manifest order. Version 1 has no encryption or integrity signature. Use trusted archives.

## Before a release

Use the commands in the README. The model suite does not need a browser. The smoke suite uses a fresh browser context, a generated test pattern and a simulated microphone. It checks the compiled launcher, preferences, languages, archive round trip, editing, captions, media export, transparency, re-import and recovery. Artifacts live in `tests/artifacts` and `tests/runtime`. Neither belongs in the distribution. A passing smoke test does not establish performance on hour-long 4K projects or compatibility with every codec.

The package script verifies decompressed file hashes against the local build. Runtime executables are excluded from Git. Review the source availability and redistribution requirements for the exact third-party builds before publishing any binary release.
