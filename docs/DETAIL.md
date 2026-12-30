# ManimGX Animation

[简体中文](https://github.com/sanguinedab/dsh-manimgx/blob/main/docs/DETAIL.zh.md) | English

Create mathematical animations with ManimGX inside **DeepSeek Harness**: let the agent call your local `manimgx` CLI to write scenes and render MP4s, then watch them in chat with a native video card or switch to syntax-highlighted Python source. Rendering and assets stay on your machine.

![Six storyboard frames from an Euler's formula animation rendered by ManimGX](demo-storyboard.png)

## What you get

- **Scene-authoring skill** — The bundled `manimgx-best-practices` skill covers ManimGX scenes, Typst math, cameras and 3D, rendering, and inspection so the agent writes reliable animations on the first try.
- **Inline video cards** — A `manimgx-video` fence turns a workspace MP4 into a playable card without leaving the conversation. Toggle between **Video** and **Code** to read or copy the matching `scene.py`.
- **ManimGX library** — A dedicated sidebar panel for every clip under the workspace `.dsh-manimgx/` folder. Search by title, description, tags, filename, or path, then play a clip, inspect its source, or delete it after confirmation.
- **Playback preferences** — Choose the default view and toggle autoplay, looping, captions, and the code tab, with a live preview in the plugin settings.

## How it works

Just describe the animation you want:

> Show Euler's formula with a rotating vector in the complex plane, ending on e^(iπ) + 1 = 0.

The agent writes the scene, renders it with `manimgx`, and puts the result back in the reply:

````markdown
```manimgx-video
.dsh-manimgx/20261230-160000-Euler/video.mp4
Euler's formula, rendered by ManimGX
```
````

The first line is the workspace-relative MP4 path; the optional second line is the card caption. Files must stay inside the workspace and be at most 32 MiB. For larger files or paths outside the workspace, use the `present` tool instead.

Keep each clip in its own folder with its source and metadata:

```text
.dsh-manimgx/20261230-160000-Euler/
  video.mp4
  scene.py
  video.json
```

The library reads `title`, `description`, `tags`, and `source` from `video.json`, so clips stay searchable by topic.

## Settings

Open **Plugins → ManimGX Animation → Settings** to control the defaults for inline video cards:

| Setting | Default | Purpose |
| --- | --- | --- |
| Default view | Video | Whether a new card opens on video or code |
| Autoplay | Off | Start playing muted when a card appears |
| Loop | Off | Restart the clip when it ends |
| Show title caption | On | Display the fence caption under the video |
| Offer source tab | On | Hide the code view when turned off |

Changes are previewed immediately. Click **Save** to store them in the current DSH profile; open video cards update as well. **Restore defaults** and **Discard changes** are always available.

## Requirements and scope

- DeepSeek Harness `0.2.2-rc.5` or newer, plus a local [`manimgx`](https://manimgx.academa.ai) CLI.
- The plugin does not wrap rendering tools; the agent calls `manimgx` through the shell. The plugin provides the skill, inline player, library, and settings.
- Rendering, playback, and the library run entirely on your machine.
- The library reads `.dsh-manimgx/` on demand, keeps no database, and generates no thumbnails. Deleting a clip permanently removes its MP4 from the workspace.

## Links

- [Repository](https://github.com/sanguinedab/dsh-manimgx)
- [English README](https://github.com/sanguinedab/dsh-manimgx/blob/main/README.md)
- [Changelog](https://github.com/sanguinedab/dsh-manimgx/blob/main/CHANGELOG.md)
