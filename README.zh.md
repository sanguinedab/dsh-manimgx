# dsh-manimgx

[English](README.md) | **简体中文**

给 DeepSeek Harness 用的 ManimGX 插件：用最佳实践技能写出更好的场景，并在回复里直接预览渲染出的 MP4。

![ManimGX 渲染的欧拉公式动画六帧分镜](docs/demo-storyboard.png)

## 功能

- **`manimgx-best-practices` 技能** — ManimGX 场景编写、Typst 数学公式、相机、3D、渲染与检查规则。
- **回复内视频预览** — 完整的 `manimgx-video` 围栏会读取工作区中的 MP4，并用原生控件播放；可在 **视频**（默认）与 **代码** 之间切换，查看或复制带语法高亮的 Python 场景源码。
- **ManimGX 作品库** — 侧边栏入口，可搜索工作区 `.dsh-manimgx` 下生成的 MP4，并直接播放或确认删除。

插件不再封装渲染工具；Agent 直接通过 shell 调用 `manimgx`，插件只负责技能、回复内播放器和作品库。

## 环境要求

- DeepSeek Harness `0.2.2-rc.5` 或更新版本。
- 本机有可用的 [`manimgx`](https://manimgx.academa.ai) 命令行工具。Agent 会直接调用它，插件不打包渲染器。

## 安装

1. 在 DSH 侧边栏打开 **插件**，点击 **添加插件**。
2. 填 `dsh-manimgx`，或粘贴仓库地址：
   `https://github.com/sanguinedab/dsh-manimgx`
3. 安装，然后启用 **ManimGX 动画**。

本地目录路径同样支持。没有任何配置项。

## 使用

直接描述想要的动画，例如：

> 用复平面上的旋转向量演示欧拉公式，最后显示 e^(iπ) + 1 = 0。

Agent 会写出场景、调用 `manimgx`，然后把结果放进回复：

````markdown
```manimgx-video
.dsh-manimgx/20261206-120000-Euler/video.mp4
欧拉公式，由 ManimGX 渲染
```
````

- 第一行是相对工作区的 MP4 路径，可选的第二行是说明文字。
- 卡片默认显示**视频**，点击**代码**会读取视频目录中的 `scene.py` 并显示带语法高亮的 Python 源码，再点**视频**切回。
- 文件必须位于工作区内，且不超过 32 MiB。
- 更大的文件或工作区外的路径，请改用 `present` 工具。

## ManimGX 作品库

点击 DSH 侧边栏的 **ManimGX 作品库**，即可浏览工作区 `.dsh-manimgx/` 下由
ManimGX 生成的 MP4。作品库会读取视频同目录的 `video.json`，支持按标题、
简介、标签、源码文件名、文件名、路径或工作区搜索，点击标签也能直接筛选。
卡片直接展示视频中段的静音预览帧，不再使用分镜拼图作为缩略图。点击卡片任意位置即可打开播放弹窗，在弹窗里可在**视频**与
**代码**间切换，预览并复制带语法高亮的 Python 源码；点标题栏的铅笔图标可
**编辑**标题、简介和标签并写回 `video.json`。每张卡片底部集中提供**下载**、
**在 Finder 中显示**（Windows 为资源管理器，Linux 为所在文件夹）和**删除**。
删除前会要求确认，并提示删除后已有会话中的视频渲染将失败。作品库按需读取文件
系统，不维护数据库。

删除会永久移除工作区中的 MP4。只有 `.dsh-manimgx/` 内的 `.mp4` 文件会被
列出、播放或删除。

每个新视频建议保持一个目录，代码和元数据与视频放在一起：

```text
.dsh-manimgx/20261230-140106-AmgmGeometry/
  video.mp4
  scene.py
  video.json
```

`video.json` 可包含 `version`、`title`、`description`、`tags`（字符串数组）
和 `source`（目录内 `.py` 文件的相对路径，默认 `scene.py`）。缺少或损坏
`video.json` 时仍可浏览，标题会回退到去掉时间戳并整理过的目录名；新渲染
由 ManimGX 技能和插件每轮下发的输出约定写入真实标题、简介和标签。每轮
约定不依赖会话是否重新加载技能，已有会话继续生成时也能写入元数据，因此
中文主题也能搜到。

## 开发

```bash
node --check index.js && node --check client.js
node --test
```

上图对应的场景是 `examples/euler.py`。

## 说明

- 渲染全部在本机完成，不会上传。
- 回复内播放器运行在 Web 客户端，桌面应用同样可用。
- 0.2.0 已移除 `render_manim`，Agent 直接调用 `manimgx`。

## 致谢

ManimGX 由 [ManimGX 项目](https://manimgx.academa.ai) 开发。最佳实践技能改编自 chalk 的 ManimGX 技能（MIT）。详见 [THIRD_PARTY_NOTICES.md](THIRD_PARTY_NOTICES.md)。

## 许可证

MIT
