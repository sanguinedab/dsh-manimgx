# Changelog

All notable changes to this project are documented here. The format follows
[Keep a Changelog](https://keepachangelog.com/en/1.1.0/) and this project adheres
to [Semantic Versioning](https://semver.org/).

## [0.4.1] - 2027-01-01

### Added

- Gallery cards now show a muted preview frame taken from the middle of the
  video; clicking anywhere on a card opens the player, and clicking a tag
  filters the gallery by it.
- The gallery player header has an edit action for the title, description and
  tags, written back to `video.json`.
- Each gallery card has its own action row: download, reveal in the file
  manager (Finder / Explorer / containing folder), and delete with
  confirmation.
- Settings and plugin overview pages redesigned, with updated English and
  Chinese docs and a rendered demo video.

### Changed

- Added `@deepseek-ai/schemastery` as a dependency; CI and publish workflows
  install plugin dependencies before running tests.

### Fixed

- Inline video previews seek only once per source and restart from zero;
  gallery playback starts from the preview frame and card play clicks are no
  longer blocked.

## [0.3.0] - 2026-12-23

### Added

- Completed `manimgx-video` cards now have **Video** / **Code** buttons. Video is
  the default; Code shows the original fence source without unmounting the
  player. Labels follow the chat language (视频 / 代码 in Chinese).

## [0.4.0-rc.1] - 2026-12-30

### Added

- Completed `manimgx-video` cards now load the saved `scene.py` Python source
  for the **Code** view instead of showing only the fence path and caption;
  Python source is syntax-highlighted with DSH's built-in code highlighter and
  can be copied with one click.
- **ManimGX Library / ManimGX 作品库**: a sidebar page that scans `.dsh-manimgx`
  in DSH workspaces for MP4s, searches by title, description, tags, filename,
  path, or workspace, streams playback inline with HTTP range requests, and
  deletes files after confirmation that warns existing conversation renders
  will fail. Only `.mp4` files inside `.dsh-manimgx` are exposed.
- Each video can carry a `video.json` with a human title, description, tags, and
  a linked `.py` source in the same directory. The library searches those
  fields, displays description/tags, and opens a **Video** / **Code** player
  with a copyable, syntax-highlighted source view. It falls back to a cleaned
  folder name when metadata is absent or malformed.
- The ManimGX skill now requires saving the final scene source and `video.json`
  inside each video directory.
- A per-turn system prompt contract now requires `video.json` on every ManimGX
  render, so existing conversations receive the updated metadata rule without
  starting a new chat.

### Fixed

- Resolve workspace-relative `manimgx-video` paths against the Session's working
  directory and pass the location object expected by the current
  `workspaceFiles.readBytes` Remote, restoring inline video playback.
- Reject `.dsh-manimgx` roots that resolve outside their workspace, refuse to
  delete symlinked videos, and report permission or busy-file failures instead
  of treating them as missing files.
- Restore gallery loading after a StrictMode effect replay, show sub-kilobyte
  sizes in bytes, and keep delete-dialog focus stable while deletion is running.
- Replace stale `draft` / `high` quality advice in the ManimGX skill with explicit
  `-r` and `--fps` flags that the CLI accepts.

## [0.2.1] - 2026-12-06

### Fixed

- Unwrap the `RemoteResult` returned by `workspaceFiles.readBytes` before
  decoding video bytes. The 0.2.0 player passed `{ ok, value }` to the byte
  decoder and failed with "Unexpected video payload" for every real video.
- Report the remote failure message when a read is rejected instead of showing
  a generic load error.

## [0.2.0] - 2026-12-06

### Added

- `manimgx-video` fence: a completed code fence whose first line is a
  workspace-relative MP4 path now renders a native `<video>` player inline in
  the reply. The second line is an optional caption. Files are read through
  `workspaceFiles.readBytes`, capped at 32 MiB.
- Client bundle (`client.js`) with `dsh.client` metadata, so the Web client and
  desktop app can load the player.

### Changed

- The best-practices skill now calls `manimgx` directly and explains the
  `manimgx-video` fence.
- Rewrote both READMEs around the two remaining pieces: the authoring
  best-practices skill and inline video preview.
- Bumped the package to 0.2.0 and simplified the plugin row to no configuration.
- Renamed the package and repository to `dsh-manimgx` to avoid the generic
  `dsh-manim` name used by another plugin.
- Replaced the sparse 720p demo storyboard with a six-frame 1080p Euler's
  formula scene (`examples/euler.py`).
- Redrew the plugin detail preview as a three-frame storyboard with a player
  timeline, and updated the English and Chinese alt text to match it.

### Removed

- **Breaking:** the `render_manim` tool, its `quality`/`resolution`/`fps`
  overrides, and the `manimgxPath` / `outputDir` / `timeoutMs` config keys. The
  agent runs the `manimgx` CLI itself.
- **Breaking:** the `manim-composer` planning skill and its third-party notice.

## [0.1.0] - 2026-12-06

### Added

- `render_manim` tool: renders a ManimGX scene through the local `manimgx` CLI,
  with `draft` (960x540/30/ultrafast), `standard` (1280x720/30/fast) and `high`
  (1920x1080/60/medium) presets, per-call `resolution` / `fps` overrides, timeout
  and abort handling, and a log tail in the error response so the agent can fix a
  scene and retry in the same turn. Writes `scene.py`, `video.mp4` and
  `video.storyboard.png` under `.dsh-manimgx/<timestamp>-<Scene>/`.
- `manimgx-best-practices` skill: 14 authoring rules plus examples and templates,
  adapted from the ManimGX skill built for chalk (MIT).
- `manim-composer` skill: scene-by-scene planning before code, adapted from
  [manim_skill](https://github.com/adithya-s-k/manim_skill) by Adithya S Kolavi (MIT).
- Plugin detail page: icon, localized `meta.title`/`meta.description`, and a
  one-image `docs/DETAIL.md` (English) with `docs/DETAIL.zh.md` for Chinese.
- Configuration keys `manimgxPath` (auto-detected when empty), `outputDir`,
  `timeoutMs`; local installs are linked so edits reload with the plugin row.
- Unit tests (`node --test`), a CI matrix (Node 20/22/24) and a
  trusted-publishing workflow for npm releases with provenance.
- `examples/welcome.py` and `scripts/make-gif.sh` for regenerating the demo media.
