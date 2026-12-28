# Distribution notes

LumaCut application code is licensed under MIT. External programs retain their own licenses.

- Node.js for Windows x64, bundled under app/bin. See [notices](app/licenses/Node.txt) and [upstream source](https://github.com/nodejs/node).
- FFmpeg 9.0.2 essentials (Gyan build, from imageio-ffmpeg 0.8.2) and FFprobe (@ffprobe-installer/win32-x64 5.1.0, build 20230213-2296078) run as separate processes. The binaries are GPL builds. See [GPL v3](app/licenses/GPL-3.0.txt), [FFmpeg sources](https://git.ffmpeg.org/ffmpeg.git), [build materials](https://www.gyan.dev/ffmpeg/builds/) and [build scripts](https://github.com/ffmpeg/ffmpeg). For redistribution, provide corresponding sources for the exact binaries, dependencies and build scripts under their applicable terms. The source repository excludes runtime binaries.
- Lucide icons are distributed under ISC and MIT. See [notices](app/licenses/Lucide.txt).
- The demo photos were created with OpenAI image generation for this project. The ambient sound was synthesized from filtered pink noise.
