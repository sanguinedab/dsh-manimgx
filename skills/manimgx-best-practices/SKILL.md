---
name: manimgx-best-practices
description: |
  Trigger when: (1) User mentions "manimgx" or "ManimGX", (2) Code contains `import manimgx` or `from manimgx import *`, (3) User runs `manimgx` CLI commands, (4) Working with Scene, MathTex, Text, or ManimGX's render/inspect workflow.

  Best practices for ManimGX — a Rust + wgpu animation engine that speaks Manim CE's API but decides how that code behaves. Covers the `manimgx` import, Typst text and math, per-frame timing, the always-moving camera, 3D, and the `manimgx render` / `manimgx inspect` loop.

  NOT for Manim Community Edition (`from manim import *`, the `manim` CLI) and NOT for ManimGL (`from manimlib import *`).
---

## How to use

Read individual rule files for detailed explanations and code examples:

### Core Concepts
- [rules/scenes.md](rules/scenes.md) - Scene, ThreeDScene, construct, play/wait/add, sections
- [rules/animations.md](rules/animations.md) - Animation classes, `.animate`, timing and groups
- [rules/differences.md](rules/differences.md) - ManimGX vs Manim CE: imports, names, Typst, frame, time

### Text & Math
- [rules/text.md](rules/text.md) - Text, fonts, CJK, Paragraph, BulletedList
- [rules/latex.md](rules/latex.md) - MathTex, Tex, Typst, coloring parts, multi-line equations

### Layout & Appearance
- [rules/positioning.md](rules/positioning.md) - move_to, next_to, align_to, shift, edge/corner
- [rules/shapes.md](rules/shapes.md) - Circle, Square, Rectangle, Polygon, Line, Arrow, Brace
- [rules/axes.md](rules/axes.md) - Axes, NumberPlane, FunctionGraph, plotting
- [rules/updaters.md](rules/updaters.md) - ValueTracker, always_redraw, `dt` updaters

### Camera, 3D & Rendering
- [rules/camera.md](rules/camera.md) - camera.frame, zoom/pan, ThreeDScene, 3D objects
- [rules/cli.md](rules/cli.md) - `manimgx render` / `inspect` / `present` flags, `m.config`
- [rules/inspect.md](rules/inspect.md) - storyboard, layout checks, the fix-and-re-inspect loop
- [rules/errors.md](rules/errors.md) - common errors, rename hints, repair strategy

## In DeepSeek Harness

The agent calls the `manimgx` CLI directly. There is no wrapper tool; installation
and CLI examples live in the [official documentation](https://manimgx.academa.ai).
Use `-r 854x480 --fps 15` while iterating and `-r 1920x1080 --fps 60` for the final render.

### Preview the MP4 inline

`dsh-manimgx` renders a `manimgx-video` fence in two ways: while streaming it
shows the code, and when complete it loads the workspace file and shows a
`<video controls>` player. Emit the path relative to the workspace on the first
line; an optional second line becomes the caption:

````markdown
```manimgx-video
.dsh-manimgx/20261206-120000-Euler/video.mp4
Euler's formula, rendered with ManimGX
```
````

The path must stay inside the workspace and the file must be at most 32 MiB.
Do not use `file://`, `http://`, or `data:` URLs in the fence. If the video is
larger than 32 MiB, lower the resolution, shorten the scene, or offer it with
the `present` tool instead.

### Library metadata and source

Keep one finished video per directory under `.dsh-manimgx/`, with its scene
source and a small metadata file next to it:

```text
.dsh-manimgx/20261206-120000-Euler/
  video.mp4
  scene.py
  video.json
```

Save the final scene source inside the video directory — even if you drafted it
elsewhere. Keep the code in `scene.py` (or another `.py` file), not embedded in
JSON. The **ManimGX Library / ManimGX 作品库** scans each MP4's directory for
`video.json` so videos can be found by their real title instead of a timestamped
folder name:

```json
{
  "version": 1,
  "title": "Euler's formula",
  "description": "A short visual explanation of Euler's identity.",
  "tags": ["Euler", "complex numbers", "geometry"],
  "source": "scene.py"
}
```

- `title`: human-readable title; shown on the card and searchable.
- `description`: optional one-sentence explanation; searchable.
- `tags`: optional string array; include topics and synonyms in the user's
  language, not just the English slug.
- `source`: optional workspace-local `.py` path inside the video directory.

The chat's **Code** tab reads this saved source file, so `scene.py` must be the
actual ManimGX scene code, not the fence payload. The fence itself still keeps
only the relative MP4 path and a short caption.
  Omit it to use `scene.py`. Only list files that actually exist.

Write `video.json` for every new render. If it is missing or malformed, the
library still works and falls back to the folder name, but a real title and
tags are what make Chinese and topic-based search reliable.

### Reply recipe

1. Save the final scene source in `.dsh-manimgx/<timestamp>-<Scene>/scene.py`.
2. Render `video.mp4` into that same directory with `manimgx render`.
3. Write `video.json` beside them with a real `title`, optional `description`
   and `tags`, and `source: "scene.py"`.
4. Optionally embed `video.storyboard.png` to show the keyframes.
5. Add the `manimgx-video` fence with the relative MP4 path and a short caption.
   Its **Code** tab will show the saved `scene.py`; do not paste Python into the fence.
6. Mention the scene file and render command so the result is reproducible.

## Working Examples

Complete, tested example files demonstrating common patterns:

- [examples/basic_animations.py](examples/basic_animations.py) - Shapes, text, lagged animations, transforms
- [examples/math_visualization.py](examples/math_visualization.py) - Equations, color-coded derivations
- [examples/graph_plotting.py](examples/graph_plotting.py) - Axes, functions, areas
- [examples/three_d.py](examples/three_d.py) - ThreeDScene, 3D axes and surfaces, camera

## Scene Templates

Copy and modify these templates to start new projects:

- [templates/basic_scene.py](templates/basic_scene.py) - Standard 2D scene template
- [templates/graph_scene.py](templates/graph_scene.py) - Axes and a plotted function
- [templates/threed_scene.py](templates/threed_scene.py) - 3D scene with a moving camera

## Quick Reference

### Basic Scene Structure
```python
import manimgx as m

class MyScene(m.Scene):
    def construct(self) -> None:
        # Create mobjects
        circle = m.Circle()

        # Add to scene (static)
        self.add(circle)

        # Or animate
        self.play(m.Create(circle))

        # Wait
        self.wait(1)
```

### Render Command
```bash
# The video (MP4) and a storyboard
manimgx render scene.py MyScene

# A quick draft
manimgx render scene.py -r 1280x720 --fps 30

# Inspect first: timeline + 2D layout checks, no video
manimgx inspect scene.py
```

### Key Differences from ManimCE

| Feature | ManimGX | Manim Community |
|---------|---------|-----------------|
| Import | `import manimgx as m` / `from manimgx import *` | `from manim import *` |
| CLI | `manimgx render` / `inspect` / `present` | `manim` |
| Math text | `MathTex(r"\pi")` → Typst | `MathTex(r"\pi")` → LaTeX |
| Scene | `Scene` (camera always moves) | `Scene` / `MovingCameraScene` |
| Create anim | `Create` | `Create` |
| Camera | `self.camera.frame` | `self.camera.frame` |
| Frame width | short side 8 units (16:9 ≈ 14.2 × 8) | 16:9 ≈ 14.2 × 8, tall 4.5 × 8 |
| NumPy | import it yourself | re-exported by star import |
| LaTeX packages | not supported (Typst) | supported |

### Common Pitfalls to Avoid

1. **`from manim import *`** - That is Manim CE. Use `import manimgx as m` or `from manimgx import *`.
2. **`manim -ql` / `manim.cfg` / plugins** - ManimGX has `manimgx render -r --fps`; no config files or plugins.
3. **CJK inside `MathTex`** - Use `Text` for prose and put it next to the formula.
4. **`MovingCameraScene`** - Every `Scene`'s camera moves; use `Scene`.
5. **`\usepackage` / `\def` / `TexTemplate`** - LaTeX is translated to Typst; packages and macros do not convert.
6. **Counting frames in updaters** - Derive state from time; `dt` updaters are frame-rate independent.
