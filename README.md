# dsh-manimgx

**English** | [简体中文](README.zh.md)

ManimGX for DeepSeek Harness: author better scenes with the best-practices skill, and preview the rendered MP4 right in the reply.

![Six frames from an Euler's formula animation rendered with ManimGX](docs/demo-storyboard.png)

## What you get

- **`manimgx-best-practices` skill** — ManimGX scene authoring, Typst math, camera, 3D, rendering, and inspection rules.
- **Inline video preview** — a completed `manimgx-video` fence loads the workspace MP4 and plays it with native controls. Switch between **Video** (default) and **Code** to inspect or copy the saved, syntax-highlighted Python scene source.
- **ManimGX Library** — a sidebar entry opens a searchable library of MP4s under `.dsh-manimgx` in your workspaces, with in-place playback and confirmed deletion.

There is no wrapper tool. The agent calls `manimgx` directly through the shell, and the plugin only supplies the best-practices skill, the inline player, and the library.

## Requirements

- DeepSeek Harness `0.2.2-rc.5` or newer.
- A working [`manimgx`](https://manimgx.academa.ai) CLI on the machine. The agent runs it directly; the plugin does not bundle it.

## Install

1. Open **Plugins** in the DSH sidebar and choose **Add plugin**.
2. Paste `dsh-manimgx`, or the repository URL:
   `https://github.com/sanguinedab/dsh-manimgx`
3. Install, then enable **ManimGX videos**.

A local checkout path also works. There is nothing to configure.

## Use

Ask for an animation, for example:

> Animate Euler's formula with a rotating vector on the complex plane, then reveal e^(iπ) + 1 = 0.

The agent writes the scene, runs `manimgx`, and puts the result in the reply as a `manimgx-video` fence:

````markdown
```manimgx-video
.dsh-manimgx/20261206-120000-Euler/video.mp4
Euler's formula, rendered with ManimGX
```
````

- The first line is a workspace-relative path to the MP4; the optional second line is the caption.
- The card defaults to the video; use **Code** to read the syntax-highlighted Python `scene.py` from the video directory and **Video** to switch back.
- The file must stay inside the workspace and be at most 32 MiB.
- For larger files or paths outside the workspace, use the `present` tool instead.

## ManimGX Library

Open **ManimGX Library** in the DSH sidebar to browse the MP4 files ManimGX
rendered under `.dsh-manimgx/` in your workspaces. The library reads the
`video.json` next to each video and searches title, description, tags, source
filename, filename, path, and workspace; clicking a tag filters by it. Cards
show a muted preview frame from the middle of the video itself; there is no poster image
to maintain. Clicking anywhere on a card opens the
player modal; switch between **Video** and **Code** to preview or copy the
syntax-highlighted Python source, and use the pencil icon in the header to edit
the title, description, and tags and write them back to `video.json`. Each card
has its own action row grouping download, reveal in Finder (Explorer on Windows,
the containing folder on Linux), and delete. Delete requires confirmation and
warns that video renders in existing conversations will fail afterward. The
library reads the filesystem on demand; it does not keep a database.

Deletion permanently removes the MP4 from the workspace. Only `.mp4` files
inside `.dsh-manimgx/` are listed, played, or removable.

Keep one finished video per directory, with its source and metadata alongside:

```text
.dsh-manimgx/20261230-140106-AmgmGeometry/
  video.mp4
  scene.py
  video.json
```

`video.json` may contain `version`, `title`, `description`, `tags` (an array of
strings), and `source` (a `.py` path inside the video directory, defaulting to
`scene.py`). A missing or malformed file is non-fatal: the title falls back to
the folder name with the timestamp prefix and separators cleaned up. The
ManimGX skill and a plugin-level per-turn output contract ask the agent to
write real titles, descriptions, and tags for every new render. Because the
contract is assembled on every model step, existing conversations receive it
even when their earlier skill snapshot was older, so topic and Chinese-language
searches work without starting a new chat.

## Development

```bash
node --check index.js && node --check client.js
node --test
```

`examples/euler.py` is the scene behind the image above.

## Notes

- Rendering happens locally; nothing is uploaded.
- The inline player runs in the Web client, including the desktop app.
- `render_manim` was removed in 0.2.0 — the agent uses `manimgx` directly.

## Credits

ManimGX is by the [ManimGX project](https://manimgx.academa.ai). The best-practices skill is adapted from the chalk ManimGX skill (MIT). See [THIRD_PARTY_NOTICES.md](THIRD_PARTY_NOTICES.md).

## License

MIT
