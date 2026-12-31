/**
 * dsh-manimgx — ManimGX skills for DeepSeek Harness.
 *
 * The bundle stays thin: it adds a ManimGX authoring best-practices skill and
 * lets the agent call the `manimgx` CLI directly. Rendered MP4s are shown
 * inline by the client-side `manimgx-video` fence.
 *
 * @module dsh-manimgx
 */

import { createReadStream, readFileSync, readdirSync } from 'node:fs'
import { lstat, readFile, readdir, realpath, rename, stat, unlink, writeFile } from 'node:fs/promises'
import { basename, dirname, isAbsolute, join, relative, resolve, sep } from 'node:path'
import { pipeline } from 'node:stream/promises'
import { execFile } from 'node:child_process'
import { fileURLToPath } from 'node:url'
import Schema from '@deepseek-ai/schemastery'

/** Stable loader identity. */
export const name = 'dsh-manimgx'

/** The only host service this plugin needs is the skill registry. */
export const inject = ['skills']

/** Profile configuration; the settings page edits this namespace directly. */
export const Config = Schema.object({
  defaultView: Schema.union(['video', 'code']).default('video').description('内联视频卡片的默认显示视图'),
  autoplay: Schema.boolean().default(false).description('视频加载后静音自动播放'),
  loop: Schema.boolean().default(false).description('播放结束后循环播放'),
  showCaption: Schema.boolean().default(true).description('在视频下方显示标题或文件名'),
  showCode: Schema.boolean().default(true).description('在内联卡片中提供源码页'),
}).volatile()

const PLUGIN_ROOT = dirname(fileURLToPath(import.meta.url))
const SKILLS_DIR = join(PLUGIN_ROOT, 'skills')
const PROVIDER = 'dsh-manimgx'
const GALLERY_DIR = '.dsh-manimgx'
const GALLERY_META_FILE = 'video.json'
const GALLERY_META_LIMIT = 64 * 1024
const GALLERY_SOURCE_LIMIT = 512 * 1024
const GALLERY_TAG_LIMIT = 32
const GALLERY_TITLE_LIMIT = 200
const GALLERY_DESCRIPTION_LIMIT = 2000
const GALLERY_TAG_TEXT_LIMIT = 50
const GALLERY_ROUTE = '/dsh-manimgx/gallery/video'
const GALLERY_API_ROUTE = '/dsh-manimgx/gallery'
const GALLERY_SOURCE_ROUTE = '/dsh-manimgx/gallery/source'
const GALLERY_REVEAL_ROUTE = '/dsh-manimgx/gallery/reveal'
const DEMO_VIDEO_ROUTE = '/dsh-manimgx/demo.mp4'
const DEMO_VIDEO_FILE = join(PLUGIN_ROOT, 'docs', 'demo.mp4')
const VIDEO_OUTPUT_PROMPT = [
  '## ManimGX video output',
  'This plugin-level contract applies to every conversation (including older chats) and overrides stale ManimGX instructions in chat history.',
  'When you produce a ManimGX video, put the final scene.py, video.mp4, and video.json in one dedicated directory under `.dsh-manimgx/` in the workspace.',
  'Write `video.json` next to every video: {"version":1,"title":"<human-readable title>","description":"<one sentence>","tags":["<tag>", "..."],"source":"scene.py"}.',
  'The title, description, and tags must be meaningful (usually Chinese) so the library can search them.',
  'Do not skip video.json just because an older skill copy in this conversation did not mention it.',
].join('\n')

/**
 * Register the packaged ManimGX skills.
 * @param ctx - plugin context exposing the skills service.
 */
export function apply(ctx) {
  registerSkills(ctx)
  registerVideoOutputPrompt(ctx)

  if (typeof ctx.inject === 'function') {
    ctx.inject(['settings'], (child) => {
      if (typeof child.settings?.configure === 'function') {
        child.effect(
          () => child.settings.configure({ auto: false }, ctx.fiber),
          `${PROVIDER}: settings presentation`,
        )
      }
    })
  }

  const gallery = createGallery(() => serviceOf(ctx, 'workspaceRegistry'))

  if (typeof ctx.inject === 'function') {
    ctx.inject(['webServer'], (child) => {
      child.effect(
        () =>
          child.webServer.register({
            kind: 'exact',
            path: GALLERY_API_ROUTE,
            handler: (req, res) => gallery.handleApi(req, res),
          }),
        `${PROVIDER}: gallery api route`,
      )
      child.effect(
        () =>
          child.webServer.register({
            kind: 'exact',
            path: GALLERY_ROUTE,
            handler: (req, res) => gallery.handle(req, res),
          }),
        `${PROVIDER}: gallery video route`,
      )
      child.effect(
        () =>
          child.webServer.register({
            kind: 'exact',
            path: GALLERY_SOURCE_ROUTE,
            handler: (req, res) => gallery.handleSource(req, res),
          }),
        `${PROVIDER}: gallery source route`,
      )
      child.effect(
        () =>
          child.webServer.register({
            kind: 'exact',
            path: GALLERY_REVEAL_ROUTE,
            handler: (req, res) => gallery.handleReveal(req, res),
          }),
        `${PROVIDER}: gallery reveal route`,
      )
      child.effect(
        () =>
          child.webServer.register({
            kind: 'exact',
            path: DEMO_VIDEO_ROUTE,
            handler: serveDemoVideo,
          }),
        `${PROVIDER}: demo video route`,
      )
    })
  }
}

let demoVideo
async function serveDemoVideo(req, res) {
  if (req.method !== 'GET' && req.method !== 'HEAD') {
    res.writeHead(405, { Allow: 'GET, HEAD', 'Content-Type': 'text/plain; charset=utf-8' })
    res.end('Method Not Allowed')
    return
  }
  if (demoVideo === undefined) demoVideo = readFileSync(DEMO_VIDEO_FILE)
  const size = demoVideo.byteLength
  const headers = {
    'Content-Type': 'video/mp4',
    'Accept-Ranges': 'bytes',
    'Cache-Control': 'public, max-age=3600',
  }
  const rangeHeader = req.headers?.range
  const range = typeof rangeHeader === 'string' ? parseGalleryRange(rangeHeader, size) : 'invalid'
  if (range === 'invalid' && typeof rangeHeader === 'string') {
    res.writeHead(416, { ...headers, 'Content-Range': `bytes */${size}` })
    res.end()
    return
  }
  if (range !== 'invalid') {
    const chunk = demoVideo.subarray(range.start, range.end + 1)
    res.writeHead(206, {
      ...headers,
      'Content-Range': `bytes ${range.start}-${range.end}/${size}`,
      'Content-Length': chunk.byteLength,
    })
    res.end(req.method === 'HEAD' ? undefined : chunk)
    return
  }
  res.writeHead(200, { ...headers, 'Content-Length': size })
  res.end(req.method === 'HEAD' ? undefined : demoVideo)
}

function registerVideoOutputPrompt(ctx) {
  if (typeof ctx.inject !== 'function') return
  ctx.inject(['systemPrompt'], (child) => {
    const prompt = serviceOf(child, 'systemPrompt')
    if (typeof prompt?.section !== 'function') return
    child.effect(
      () =>
        prompt.section({
          name: 'dsh-manimgx:video-output',
          order: 160,
          text: VIDEO_OUTPUT_PROMPT,
        }),
      `${PROVIDER}: per-turn video metadata contract`,
    )
  })
}

function serviceOf(ctx, name) {
  try {
    return ctx.get?.(name) ?? ctx[name]
  } catch {
    return undefined
  }
}

/* ------------------------------------------------------------------ */
/* Gallery                                                            */
/* ------------------------------------------------------------------ */

function workspacePathOf(workspace, registry) {
  if (typeof workspace?.path === 'string' && workspace.path.trim() !== '') return workspace.path
  const environmentId = workspace?.defaultEnvironmentId
  if (typeof environmentId !== 'string' || environmentId.trim() === '') return undefined
  try {
    const path = registry?.environments?.mainDirectory?.(environmentId)
    return typeof path === 'string' && path.trim() !== '' ? path : undefined
  } catch {
    return undefined
  }
}

function workspaceTitleOf(workspace, directory) {
  if (typeof workspace?.title === 'string' && workspace.title.trim() !== '') return workspace.title.trim()
  if (typeof workspace?.name === 'string' && workspace.name.trim() !== '') return workspace.name.trim()
  return basename(directory, sep) || directory
}

function isInside(base, target, allowEqual = false) {
  const rel = relative(base, target)
  if (isAbsolute(rel)) return false
  if (rel === '') return allowEqual
  return rel !== '..' && !rel.startsWith(`..${sep}`)
}

async function galleryRootsOf(directory) {
  try {
    const realWorkspace = await realpath(directory)
    const root = join(directory, GALLERY_DIR)
    const realRoot = await realpath(root)
    if (!isInside(realWorkspace, realRoot)) return undefined
    if (!(await stat(realRoot)).isDirectory()) return undefined
    return { root, realRoot }
  } catch {
    return undefined
  }
}

function cleanGalleryPath(input) {
  if (typeof input !== 'string') return undefined
  if (input === '' || input.includes('\0')) return undefined
  const normalized = input.replace(/\\/g, '/')
  if (!normalized.startsWith(`${GALLERY_DIR}/`)) return undefined
  if (!/\.mp4$/i.test(normalized)) return undefined
  const segments = normalized.split('/')
  if (segments.length < 2 || segments.some((segment) => segment === '' || segment === '.' || segment === '..')) return undefined
  return segments.join('/')
}

function cleanMetadataText(value) {
  return typeof value === 'string' ? value.trim() : ''
}

function cleanMetadataTags(value) {
  if (!Array.isArray(value)) return []
  const tags = []
  const seen = new Set()
  for (const raw of value) {
    const tag = cleanMetadataText(raw)
    if (tag === '') continue
    const key = tag.toLowerCase()
    if (seen.has(key)) continue
    seen.add(key)
    tags.push(tag)
    if (tags.length >= GALLERY_TAG_LIMIT) break
  }
  return tags
}

function cleanSourcePath(input) {
  if (typeof input !== 'string') return undefined
  if (input === '' || input.includes('\0')) return undefined
  const normalized = input.replace(/\\/g, '/')
  if (normalized.startsWith('/') || !/\.py$/i.test(normalized)) return undefined
  const segments = normalized.split('/')
  if (segments.some((segment) => segment === '' || segment === '.' || segment === '..')) return undefined
  return segments.join('/')
}

async function gallerySourceOf(directory, input) {
  const normalized = cleanSourcePath(input)
  if (normalized === undefined) return undefined
  try {
    const realDirectory = await realpath(directory)
    const candidate = resolve(directory, normalized)
    if (!isInside(directory, candidate)) return undefined
    const realFile = await realpath(candidate)
    if (!isInside(realDirectory, realFile)) return undefined
    if (!/\.py$/i.test(realFile)) return undefined
    if (!(await stat(realFile)).isFile()) return undefined
    return normalized
  } catch {
    return undefined
  }
}

async function gallerySourceTextOf(directory, input) {
  const normalized = await gallerySourceOf(directory, input)
  if (normalized === undefined) return undefined
  try {
    const filePath = resolve(directory, normalized)
    const info = await stat(filePath)
    if (!info.isFile() || info.size > GALLERY_SOURCE_LIMIT) return undefined
    return { source: normalized, code: await readFile(filePath, 'utf8') }
  } catch {
    return undefined
  }
}

async function galleryMetadataOf(videoPath) {
  const directory = dirname(videoPath)
  let data = {}
  try {
    const metadataPath = join(directory, GALLERY_META_FILE)
    const info = await lstat(metadataPath)
    if (info.isFile() && info.size <= GALLERY_META_LIMIT) {
      const parsed = JSON.parse(await readFile(metadataPath, 'utf8'))
      if (parsed !== null && typeof parsed === 'object' && !Array.isArray(parsed)) data = parsed
    }
  } catch {
    // Missing or malformed metadata is non-fatal; the folder name is still usable.
  }
  const source =
    data.source === undefined
      ? await gallerySourceOf(directory, 'scene.py')
      : await gallerySourceOf(directory, data.source)
  return {
    title: cleanMetadataText(data.title),
    description: cleanMetadataText(data.description),
    tags: cleanMetadataTags(data.tags),
    source,
  }
}

async function findGallerySource(getRegistry, inputPath, workspaceId = '') {
  if (typeof workspaceId === 'string' && workspaceId !== '') {
    const video = await resolveGalleryVideo(getRegistry, workspaceId, inputPath)
    if (video === undefined) return undefined
    const metadata = await galleryMetadataOf(video.fullPath)
    if (metadata.source === undefined) return undefined
    return gallerySourceTextOf(dirname(video.fullPath), metadata.source)
  }
  if (
    typeof inputPath !== 'string' ||
    inputPath === '' ||
    inputPath.includes('\0') ||
    !isAbsolute(inputPath) ||
    !/\.mp4$/i.test(inputPath)
  ) {
    return undefined
  }
  const registry = getRegistry()
  if (registry === undefined || typeof registry.list !== 'function') return undefined
  let workspaces
  try {
    workspaces = await registry.list()
  } catch {
    return undefined
  }
  for (const workspace of Array.isArray(workspaces) ? workspaces : []) {
    const directory = workspacePathOf(workspace, registry)
    if (directory === undefined) continue
    const roots = await galleryRootsOf(directory)
    if (roots === undefined) continue
    const relativePath = relative(directory, inputPath).split(sep).join('/')
    if (cleanGalleryPath(relativePath) === undefined) continue
    try {
      const info = await lstat(inputPath)
      if (!info.isFile()) continue
      if (!isInside(roots.realRoot, await realpath(inputPath))) continue
    } catch {
      continue
    }
    const metadata = await galleryMetadataOf(inputPath)
    if (metadata.source === undefined) continue
    const source = await gallerySourceTextOf(dirname(inputPath), metadata.source)
    if (source !== undefined) return source
  }
  return undefined
}

function galleryFallbackTitle(stem, parent) {
  if (stem.toLowerCase() !== 'video' || parent === GALLERY_DIR) return stem
  const cleaned = parent
    .replace(/^\d{8}[-_]\d{6}[-_]+/, '')
    .replace(/[-_]+/g, ' ')
    .trim()
  return cleaned === '' ? parent : cleaned
}

async function listGalleryVideos(getRegistry) {
  const registry = getRegistry()
  if (registry === undefined || typeof registry.list !== 'function') return []

  let workspaces
  try {
    workspaces = await registry.list()
  } catch {
    return []
  }

  const seen = new Set()
  const videos = []

  for (const workspace of Array.isArray(workspaces) ? workspaces : []) {
    const directory = workspacePathOf(workspace, registry)
    if (directory === undefined) continue
    const roots = await galleryRootsOf(directory)
    if (roots === undefined) continue
    const { root } = roots
    const workspaceId = String(workspace.id)
    const workspaceTitle = workspaceTitleOf(workspace, directory)

    const walk = async (current, depth) => {
      let entries
      try {
        entries = await readdir(current, { withFileTypes: true })
      } catch {
        return
      }
      for (const entry of entries) {
        const full = join(current, entry.name)
        if (entry.isDirectory()) {
          if (depth < 5) await walk(full, depth + 1)
          continue
        }
        if (!entry.isFile() || !entry.name.toLowerCase().endsWith('.mp4')) continue
        let info
        try {
          info = await stat(full)
        } catch {
          continue
        }
        const path = relative(directory, full).split(sep).join('/')
        if (cleanGalleryPath(path) === undefined) continue
        const key = `${workspaceId}|${path}`
        if (seen.has(key)) continue
        seen.add(key)
        const stem = entry.name.replace(/\.mp4$/i, '')
        const parent = basename(dirname(full))
        const metadata = await galleryMetadataOf(full)
        videos.push({
          workspaceId,
          workspaceTitle,
          path,
          title: metadata.title || galleryFallbackTitle(stem, parent),
          description: metadata.description,
          tags: metadata.tags,
          source: metadata.source,
          name: entry.name,
          size: info.size,
          mtime: info.mtime.toISOString(),
        })
      }
    }

    await walk(root, 0)
  }

  return videos.sort((left, right) => Date.parse(right.mtime) - Date.parse(left.mtime))
}

async function resolveGalleryVideo(getRegistry, workspaceId, inputPath) {
  if (typeof workspaceId !== 'string' || workspaceId === '') return undefined
  const normalized = cleanGalleryPath(inputPath)
  if (normalized === undefined) return undefined

  const registry = getRegistry()
  if (registry === undefined) return undefined

  let workspace
  try {
    workspace = typeof registry.get === 'function' ? registry.get(workspaceId) : undefined
    if (workspace === undefined && typeof registry.list === 'function') {
      workspace = (await registry.list()).find((candidate) => String(candidate.id) === workspaceId)
    }
  } catch {
    return undefined
  }
  if (workspace === undefined) return undefined

  const directory = workspacePathOf(workspace, registry)
  if (directory === undefined) return undefined
  const roots = await galleryRootsOf(directory)
  if (roots === undefined) return undefined
  const { root, realRoot } = roots
  const candidate = resolve(directory, normalized)
  if (!isInside(root, candidate)) return undefined

  let realFile
  try {
    realFile = await realpath(candidate)
  } catch {
    return undefined
  }
  if (!isInside(realRoot, realFile)) return undefined
  if (!/\.mp4$/i.test(realFile)) return undefined

  let info
  try {
    info = await stat(realFile)
  } catch {
    return undefined
  }
  if (!info.isFile()) return undefined

  return {
    workspaceId,
    workspaceTitle: workspaceTitleOf(workspace, directory),
    path: normalized,
    fullPath: realFile,
    deletePath: candidate,
    size: info.size,
    mtime: info.mtime.toISOString(),
  }
}

function galleryNotFound() {
  return Object.assign(new Error('Video not found'), { code: 'ENOENT' })
}

async function removeGalleryVideo(getRegistry, workspaceId, inputPath) {
  const video = await resolveGalleryVideo(getRegistry, workspaceId, inputPath)
  if (video === undefined) throw galleryNotFound()
  let info
  try {
    info = await lstat(video.deletePath)
  } catch (error) {
    if (error?.code === 'ENOENT') throw galleryNotFound()
    throw error
  }
  if (!info.isFile()) throw galleryNotFound()
  await unlink(video.deletePath)
  return { deleted: true }
}

function invalidInput(message) {
  return Object.assign(new Error(message), { code: 'EINVAL' })
}

async function updateGalleryMetadata(getRegistry, workspaceId, inputPath, patch) {
  const video = await resolveGalleryVideo(getRegistry, workspaceId, inputPath)
  if (video === undefined) throw galleryNotFound()
  if (patch === null || typeof patch !== 'object' || Array.isArray(patch)) throw invalidInput('Invalid metadata')
  const title = cleanMetadataText(patch.title)
  if (title === '' || title.length > GALLERY_TITLE_LIMIT) throw invalidInput('Invalid title')
  const description = cleanMetadataText(patch.description)
  if (description.length > GALLERY_DESCRIPTION_LIMIT) throw invalidInput('Invalid description')
  if (!Array.isArray(patch.tags)) throw invalidInput('Invalid tags')
  const unique = new Set()
  for (const raw of patch.tags) {
    if (typeof raw !== 'string') throw invalidInput('Invalid tags')
    const tag = raw.trim()
    if (tag === '') continue
    if (tag.length > GALLERY_TAG_TEXT_LIMIT) throw invalidInput('Invalid tags')
    unique.add(tag.toLowerCase())
  }
  if (unique.size > GALLERY_TAG_LIMIT) throw invalidInput('Too many tags')
  const tags = cleanMetadataTags(patch.tags)

  const directory = dirname(video.fullPath)
  const metadataPath = join(directory, GALLERY_META_FILE)
  let data = {}
  try {
    const info = await lstat(metadataPath)
    if (!info.isFile() || info.size > GALLERY_META_LIMIT) throw Object.assign(new Error('Metadata is not writable'), { code: 'EEXIST' })
    const parsed = JSON.parse(await readFile(metadataPath, 'utf8'))
    if (parsed !== null && typeof parsed === 'object' && !Array.isArray(parsed)) data = parsed
  } catch (error) {
    if (error?.code === 'EEXIST') throw error
    // Missing or malformed metadata is replaced with a fresh object.
  }
  const next = { ...data, version: data.version ?? 1, title, description, tags }
  const tempPath = join(
    directory,
    `.${GALLERY_META_FILE}.${process.pid}.${Date.now()}.${Math.random().toString(36).slice(2)}.tmp`,
  )
  await writeFile(tempPath, `${JSON.stringify(next, null, 2)}\n`, { flag: 'wx', mode: 0o644 })
  try {
    await rename(tempPath, metadataPath)
  } catch (error) {
    await unlink(tempPath).catch(() => {})
    throw error
  }
  return { title, description, tags }
}

async function revealGalleryVideo(getRegistry, workspaceId, inputPath) {
  const video = await resolveGalleryVideo(getRegistry, workspaceId, inputPath)
  if (video === undefined) throw galleryNotFound()
  const target = video.deletePath
  const { command, args } =
    process.platform === 'darwin'
      ? { command: 'open', args: ['-R', target] }
      : process.platform === 'win32'
        ? { command: 'explorer', args: ['/select,', target] }
        : { command: 'xdg-open', args: [dirname(target)] }
  await new Promise((resolvePromise, rejectPromise) => {
    execFile(command, args, (error) => (error ? rejectPromise(error) : resolvePromise()))
  })
  return { revealed: true }
}

export function parseGalleryRange(header, size) {
  if (typeof header !== 'string' || !header.startsWith('bytes=')) return 'invalid'
  const match = /^bytes=(\d*)-(\d*)$/.exec(header.trim())
  if (match === null || size <= 0) return 'invalid'
  const [, first, last] = match
  if (first === '' && last === '') return 'invalid'
  if (first === '') {
    const suffix = Number(last)
    if (!Number.isSafeInteger(suffix) || suffix <= 0) return 'invalid'
    return { start: Math.max(0, size - suffix), end: size - 1 }
  }
  const start = Number(first)
  if (!Number.isSafeInteger(start) || start < 0 || start >= size) return 'invalid'
  let end = last === '' ? size - 1 : Number(last)
  if (!Number.isSafeInteger(end) || end < start) return 'invalid'
  if (end >= size) end = size - 1
  return { start, end }
}

async function serveGalleryVideo(req, res, getRegistry) {
  if (req.method !== 'GET' && req.method !== 'HEAD') {
    res.writeHead(405, { Allow: 'GET, HEAD', 'Content-Type': 'text/plain; charset=utf-8' })
    res.end('Method Not Allowed')
    return
  }

  let url
  try {
    url = new URL(req.url ?? '', 'http://localhost')
  } catch {
    res.writeHead(400, { 'Content-Type': 'text/plain; charset=utf-8' })
    res.end('Bad Request')
    return
  }

  const video = await resolveGalleryVideo(
    getRegistry,
    url.searchParams.get('workspaceId') ?? '',
    url.searchParams.get('path') ?? '',
  )
  if (video === undefined) {
    res.writeHead(404, { 'Content-Type': 'text/plain; charset=utf-8' })
    res.end('Not Found')
    return
  }

  const headers = {
    'Content-Type': 'video/mp4',
    'Accept-Ranges': 'bytes',
    'Cache-Control': 'no-store',
    'X-Content-Type-Options': 'nosniff',
  }
  if (url.searchParams.get('download') === '1') {
    const name = basename(video.path).replace(/[^\x20-\x7e]|["\\]/g, '_') || 'video.mp4'
    headers['Content-Disposition'] = `attachment; filename="${name}"; filename*=UTF-8''${encodeURIComponent(basename(video.path))}`
  }
  const range = req.headers.range === undefined ? null : parseGalleryRange(req.headers.range, video.size)
  if (range === 'invalid') {
    res.writeHead(416, { ...headers, 'Content-Range': `bytes */${video.size}` })
    res.end()
    return
  }

  const isHead = req.method === 'HEAD'
  if (range === null) {
    res.writeHead(200, { ...headers, 'Content-Length': String(video.size) })
    if (isHead) {
      res.end()
      return
    }
    await pipeline(createReadStream(video.fullPath), res)
    return
  }

  res.writeHead(206, {
    ...headers,
    'Content-Range': `bytes ${range.start}-${range.end}/${video.size}`,
    'Content-Length': String(range.end - range.start + 1),
  })
  if (isHead) {
    res.end()
    return
  }
  await pipeline(createReadStream(video.fullPath, { start: range.start, end: range.end }), res)
}

async function serveGallerySource(req, res, getRegistry) {
  const headers = {
    'Content-Type': 'application/json; charset=utf-8',
    'Cache-Control': 'no-store',
    'X-Content-Type-Options': 'nosniff',
  }
  if (req.method !== 'GET') {
    res.writeHead(405, { ...headers, Allow: 'GET' })
    res.end(JSON.stringify({ error: 'Method Not Allowed' }))
    return
  }
  let url
  try {
    url = new URL(req.url ?? '', 'http://localhost')
  } catch {
    res.writeHead(400, headers)
    res.end(JSON.stringify({ error: 'Bad Request' }))
    return
  }
  const source = await findGallerySource(
    getRegistry,
    url.searchParams.get('path') ?? '',
    url.searchParams.get('workspaceId') ?? '',
  )
  if (source === undefined) {
    res.writeHead(404, headers)
    res.end(JSON.stringify({ error: 'Source not found' }))
    return
  }
  res.writeHead(200, headers)
  res.end(JSON.stringify(source))
}

async function serveGalleryReveal(req, res, getRegistry) {
  const headers = {
    'Content-Type': 'application/json; charset=utf-8',
    'Cache-Control': 'no-store',
    'X-Content-Type-Options': 'nosniff',
  }
  if (req.method !== 'POST') {
    res.writeHead(405, { ...headers, Allow: 'POST' })
    res.end(JSON.stringify({ error: 'Method Not Allowed' }))
    return
  }
  let url
  try {
    url = new URL(req.url ?? '', 'http://localhost')
  } catch {
    res.writeHead(400, headers)
    res.end(JSON.stringify({ error: 'Bad Request' }))
    return
  }
  const workspaceId = url.searchParams.get('workspaceId') ?? ''
  const path = url.searchParams.get('path') ?? ''
  if (cleanGalleryPath(path) === undefined) {
    res.writeHead(400, headers)
    res.end(JSON.stringify({ error: 'Invalid video path' }))
    return
  }
  try {
    const result = await revealGalleryVideo(getRegistry, workspaceId, path)
    res.writeHead(200, headers)
    res.end(JSON.stringify(result))
  } catch (error) {
    const code = error?.code
    const status = code === 'ENOENT' ? 404 : code === 'EACCES' || code === 'EPERM' ? 403 : 500
    res.writeHead(status, headers)
    res.end(JSON.stringify({ error: code === 'ENOENT' ? 'Video not found' : 'Unable to reveal video' }))
  }
}

function readJsonBody(req, limit) {
  return new Promise((resolve, reject) => {
    if (typeof req.on !== 'function') {
      reject(invalidInput('Missing request body'))
      return
    }
    let size = 0
    const chunks = []
    let settled = false
    const fail = (error) => {
      if (settled) return
      settled = true
      reject(error)
    }
    req.on('data', (chunk) => {
      size += chunk.length
      if (size > limit) {
        fail(Object.assign(new Error('Payload too large'), { code: 'E2BIG' }))
        return
      }
      chunks.push(chunk)
    })
    req.on('end', () => {
      if (settled) return
      settled = true
      try {
        resolve(JSON.parse(Buffer.concat(chunks).toString('utf8')))
      } catch {
        reject(invalidInput('Invalid JSON'))
      }
    })
    req.on('error', fail)
  })
}

async function handleGalleryApi(req, res, getRegistry) {
  const headers = {
    'Content-Type': 'application/json; charset=utf-8',
    'Cache-Control': 'no-store',
    'X-Content-Type-Options': 'nosniff',
  }

  if (req.method === 'GET') {
    res.writeHead(200, headers)
    res.end(JSON.stringify({ videos: await listGalleryVideos(getRegistry) }))
    return
  }

  if (req.method === 'DELETE') {
    let url
    try {
      url = new URL(req.url ?? '', 'http://localhost')
    } catch {
      res.writeHead(400, headers)
      res.end(JSON.stringify({ error: 'Bad Request' }))
      return
    }
    const workspaceId = url.searchParams.get('workspaceId') ?? ''
    const path = url.searchParams.get('path') ?? ''
    if (cleanGalleryPath(path) === undefined) {
      res.writeHead(400, headers)
      res.end(JSON.stringify({ error: 'Invalid video path' }))
      return
    }
    try {
      const result = await removeGalleryVideo(getRegistry, workspaceId, path)
      res.writeHead(200, headers)
      res.end(JSON.stringify(result))
    } catch (error) {
      const code = error?.code
      const status = code === 'ENOENT' ? 404 : code === 'EACCES' || code === 'EPERM' ? 403 : code === 'EBUSY' ? 409 : 500
      const message =
        code === 'ENOENT'
          ? 'Video not found'
          : code === 'EACCES' || code === 'EPERM'
            ? 'Permission denied'
            : code === 'EBUSY'
              ? 'Video is in use'
              : 'Unable to delete video'
      res.writeHead(status, headers)
      res.end(JSON.stringify({ error: message }))
    }
    return
  }

  if (req.method === 'PUT') {
    let url
    try {
      url = new URL(req.url ?? '', 'http://localhost')
    } catch {
      res.writeHead(400, headers)
      res.end(JSON.stringify({ error: 'Bad Request' }))
      return
    }
    const workspaceId = url.searchParams.get('workspaceId') ?? ''
    const path = url.searchParams.get('path') ?? ''
    if (cleanGalleryPath(path) === undefined) {
      res.writeHead(400, headers)
      res.end(JSON.stringify({ error: 'Invalid video path' }))
      return
    }
    try {
      const patch = await readJsonBody(req, GALLERY_META_LIMIT)
      const result = await updateGalleryMetadata(getRegistry, workspaceId, path, patch)
      res.writeHead(200, headers)
      res.end(JSON.stringify(result))
    } catch (error) {
      const code = error?.code
      const status =
        code === 'EINVAL'
          ? 400
          : code === 'ENOENT'
            ? 404
            : code === 'EEXIST'
              ? 409
              : code === 'E2BIG'
                ? 413
                : code === 'EACCES' || code === 'EPERM'
                  ? 403
                  : 500
      const message =
        code === 'EINVAL'
          ? error.message
          : code === 'ENOENT'
            ? 'Video not found'
            : code === 'EEXIST'
              ? 'Metadata is not writable'
              : code === 'E2BIG'
                ? 'Metadata is too large'
                : code === 'EACCES' || code === 'EPERM'
                  ? 'Permission denied'
                  : 'Unable to update metadata'
      res.writeHead(status, headers)
      res.end(JSON.stringify({ error: message }))
    }
    return
  }

  res.writeHead(405, { ...headers, Allow: 'GET, DELETE, PUT' })
  res.end(JSON.stringify({ error: 'Method Not Allowed' }))
}

/**
 * Build the gallery operations shared by the Remote service and the video route.
 * `getRegistry` is a function so the service can appear after this plugin loads.
 */
export function createGallery(getRegistry) {
  const registryOf = typeof getRegistry === 'function' ? getRegistry : () => getRegistry
  return {
    list: () => listGalleryVideos(registryOf),
    resolve: (workspaceId, path) => resolveGalleryVideo(registryOf, workspaceId, path),
    remove: (workspaceId, path) => removeGalleryVideo(registryOf, workspaceId, path),
    update: (workspaceId, path, patch) => updateGalleryMetadata(registryOf, workspaceId, path, patch),
    reveal: (workspaceId, path) => revealGalleryVideo(registryOf, workspaceId, path),
    async handle(req, res) {
      try {
        await serveGalleryVideo(req, res, registryOf)
      } catch (error) {
        if (res.headersSent) {
          res.destroy?.(error)
          return
        }
        res.writeHead(500, { 'Content-Type': 'text/plain; charset=utf-8' })
        res.end('Internal Server Error')
      }
    },
    async handleSource(req, res) {
      try {
        await serveGallerySource(req, res, registryOf)
      } catch {
        if (res.headersSent) {
          res.destroy?.()
          return
        }
        res.writeHead(500, { 'Content-Type': 'application/json; charset=utf-8' })
        res.end(JSON.stringify({ error: 'Internal Server Error' }))
      }
    },
    async handleApi(req, res) {
      try {
        await handleGalleryApi(req, res, registryOf)
      } catch {
        if (res.headersSent) {
          res.destroy?.()
          return
        }
        res.writeHead(500, { 'Content-Type': 'application/json; charset=utf-8' })
        res.end(JSON.stringify({ error: 'Internal Server Error' }))
      }
    },
    async handleReveal(req, res) {
      try {
        await serveGalleryReveal(req, res, registryOf)
      } catch {
        if (res.headersSent) {
          res.destroy?.()
          return
        }
        res.writeHead(500, { 'Content-Type': 'application/json; charset=utf-8' })
        res.end(JSON.stringify({ error: 'Internal Server Error' }))
      }
    },
  }
}

/* ------------------------------------------------------------------ */
/* Skills                                                             */
/* ------------------------------------------------------------------ */

/** Split a SKILL.md into its YAML frontmatter subset and markdown body. */
function parseSkillMarkdown(text) {
  const normalized = text.replace(/\r\n/g, '\n')
  const meta = {}
  if (!normalized.startsWith('---\n')) return { meta, body: normalized }
  const close = normalized.indexOf('\n---', 4)
  if (close === -1) return { meta, body: normalized }
  const frontmatter = normalized.slice(4, close)
  const body = normalized.slice(close + 4).replace(/^\n+/, '')
  const lines = frontmatter.split('\n')
  let key
  for (let index = 0; index < lines.length; index += 1) {
    const line = lines[index]
    if (line.trim() === '' || line.trimStart().startsWith('#')) continue
    if (!line.startsWith(' ') && !line.startsWith('\t')) {
      const match = /^([A-Za-z0-9_-]+):\s*(.*)$/.exec(line)
      if (match === null) {
        key = undefined
        continue
      }
      const [, name, rest] = match
      if (rest === '|' || rest === '|-' || rest === '>' || rest === '>-') {
        key = name
        const block = []
        for (index += 1; index < lines.length; index += 1) {
          if (lines[index].trim() === '') {
            block.push('')
            continue
          }
          if (!/^\s/.test(lines[index])) {
            index -= 1
            break
          }
          block.push(lines[index].replace(/^\s{1,4}/, ''))
        }
        meta[name] = block.join('\n').trim()
      } else {
        key = undefined
        meta[name] = rest.trim()
      }
    } else if (key !== undefined) {
      meta[key] = `${meta[key] ?? ''}\n${line.trim()}`.trim()
    }
  }
  return { meta, body }
}

/** Read every skill bundle from the packaged `skills/` directory. */
function collectSkills() {
  const skills = []
  let entries
  try {
    entries = readdirSync(SKILLS_DIR, { withFileTypes: true })
  } catch {
    return skills
  }
  for (const entry of entries) {
    if (!entry.isDirectory()) continue
    const dir = join(SKILLS_DIR, entry.name)
    const file = join(dir, 'SKILL.md')
    let parsed
    try {
      parsed = parseSkillMarkdown(readFileSync(file, 'utf8'))
    } catch {
      continue
    }
    const name = typeof parsed.meta.name === 'string' && parsed.meta.name.trim() !== '' ? parsed.meta.name.trim() : entry.name
    const description = typeof parsed.meta.description === 'string' ? parsed.meta.description.trim() : ''
    if (description === '' || parsed.body.trim() === '') continue
    skills.push({
      name,
      description,
      ...typeof parsed.meta.whenToUse === 'string' && parsed.meta.whenToUse !== undefined ? { whenToUse: parsed.meta.whenToUse } : {},
      invocation: { modelInvocable: true, userInvocable: true },
      source: 'custom',
      provider: PROVIDER,
      resourceBase: { kind: 'directory', path: dir },
      path: file,
      content: parsed.body,
    })
  }
  return skills
}

function registerSkills(ctx) {
  const skills = collectSkills()
  if (skills.length === 0) {
    ctx.logger?.warn?.(`${PROVIDER}: no packaged skills found under ${SKILLS_DIR}`)
    return
  }
  for (const skill of skills) {
    ctx.skills.register(skill)
  }
}
