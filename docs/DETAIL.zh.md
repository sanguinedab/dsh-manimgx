# ManimGX 动画

简体中文 | [English](https://github.com/sanguinedab/dsh-manimgx/blob/main/docs/DETAIL.md)

在 **DeepSeek Harness** 里用 ManimGX 制作数学动画：让 Agent 直接调用本机 `manimgx` CLI 写出场景、渲染 MP4，并在回复里用原生播放器观看，或切换到带语法高亮的 Python 源码。所有渲染与素材都留在本机。

![ManimGX 渲染的欧拉公式动画六帧分镜](demo-storyboard.png)

## 它能做什么

- **场景写作技能** — 随插件提供 `manimgx-best-practices`，覆盖 ManimGX 场景结构、Typst 公式、相机与 3D、渲染和检查流程，让 Agent 一次写出更可靠的动画。
- **回复内视频卡片** — `manimgx-video` 围栏直接把工作区里的 MP4 变成可播放卡片，无需打开文件管理器。可在**视频**与**代码**视图之间切换，阅读或复制同目录的 `scene.py`。
- **ManimGX 作品库** — 侧边栏中的独立入口，按标题、简介、标签、文件名或路径搜索工作区 `.dsh-manimgx/` 下的全部历史作品，点开即可播放、查看源码或确认删除。
- **可调播放体验** — 在插件设置里选择默认视图，开关自动播放、循环、字幕和代码标签页，并实时预览效果。

## 使用方式

直接描述想要的动画即可，例如：

> 用复平面上的旋转向量演示欧拉公式，最后显示 e^(iπ) + 1 = 0。

Agent 会写好场景并调用 `manimgx` 渲染，然后把结果放回回复：

````markdown
```manimgx-video
.dsh-manimgx/20261230-160000-Euler/video.mp4
欧拉公式，由 ManimGX 渲染
```
````

第一行是相对工作区的 MP4 路径，可选的第二行是卡片说明。文件需要位于工作区内且不超过 32 MiB；更大的文件或工作区外的路径请改用 `present` 工具。

每个新作品保持一个目录，源码、视频和元数据放在一起：

```text
.dsh-manimgx/20261230-160000-Euler/
  video.mp4
  scene.py
  video.json
```

作品库会读取 `video.json` 中的 `title`、`description`、`tags` 和 `source`，因此中文主题同样可以被搜到。

## 设置

打开 **插件 → ManimGX 动画 → 设置**，即可调整所有回复内视频卡片的默认行为：

| 设置 | 默认值 | 说明 |
| --- | --- | --- |
| 默认显示 | 视频 | 新卡片打开时显示视频或代码 |
| 自动播放 | 关 | 卡片出现后静音自动播放视频 |
| 循环播放 | 关 | 播放结束后从头循环 |
| 显示标题说明 | 开 | 在视频下方显示围栏中的说明文字 |
| 提供源码页 | 开 | 关闭后只保留视频视图 |

修改会立即反映在页面预览中，点击**保存**后写入当前 DSH profile，已打开的视频卡片也会同步更新。选择**恢复默认**或**放弃更改**可以随时回到安全状态。

## 环境与范围

- 需要 DeepSeek Harness `0.2.2-rc.5` 或更新版本，以及本机可用的 [`manimgx`](https://manimgx.academa.ai) 命令行工具。
- 插件不再封装渲染工具，Agent 直接通过 shell 调用 `manimgx`；插件只负责技能、回复内播放器、作品库和设置。
- 渲染、播放与作品库都在本机进行，不会上传内容。
- 作品库按需读取工作区的 `.dsh-manimgx/`，不维护数据库，也不生成缩略图；删除会永久移除工作区中的对应 MP4。

## 更多

- [项目仓库](https://github.com/sanguinedab/dsh-manimgx)
- [完整中文说明](https://github.com/sanguinedab/dsh-manimgx/blob/main/README.zh.md)
- [更新日志](https://github.com/sanguinedab/dsh-manimgx/blob/main/CHANGELOG.md)
