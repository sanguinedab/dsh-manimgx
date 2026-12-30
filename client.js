window.__ModuleLoader__.load({
  id: `dsh-manimgx`,
  factory: (require) => {
    var module = { exports: {} }
    var exports = module.exports
    const React = require('react')

    const FENCE = `manimgx-video`
    const MAX_PATH = 4096
    const GALLERY_PANEL_ID = `dsh-manimgx-gallery`
    const GALLERY_API_ROUTE = `/dsh-manimgx/gallery`
    const GALLERY_VIDEO_ROUTE = `/dsh-manimgx/gallery/video`

    function isChinese() {
      const lang = (document.documentElement.lang || navigator.language || '').toLowerCase()
      return lang.startsWith('zh')
    }

    function labels() {
      return isChinese()
        ? {
            loading: '正在加载视频…',
            failed: '视频加载失败',
            missing: '没有视频路径',
            workspaceOnly: '只能预览工作区内的视频',
            video: '视频',
            code: '代码',
            view: '显示方式',
            gallery: 'ManimGX 作品库',
            gallerySubtitle: '浏览、搜索和管理工作区里由 ManimGX 生成的视频。',
            gallerySearch: '搜索作品',
            gallerySearchPlaceholder: '按标题、简介、标签或工作区搜索…',
            galleryRefresh: '刷新',
            galleryRefreshing: '正在刷新…',
            galleryLoading: '正在读取 ManimGX 作品库…',
            galleryLoadFailed: 'ManimGX 作品库加载失败',
            galleryRetry: '重试',
            galleryEmptyTitle: '还没有生成视频',
            galleryEmptyHint: '让 ManimGX 渲染一个场景后，视频会自动出现在这里。',
            galleryNoResultsTitle: '没有匹配的视频',
            galleryNoResultsHint: '换个关键词，或清除搜索条件再试。',
            galleryClearSearch: '清除搜索',
            galleryDelete: '删除',
            galleryDeleting: '正在删除…',
            galleryDeleteFailed: '删除失败',
            galleryDeleteTitle: '删除这个视频？',
            galleryDeleteBody: '文件会从工作区中永久移除，无法恢复。',
            galleryCancel: '取消',
            galleryPlay: '播放',
            galleryClose: '关闭',
            galleryVideoError: '视频无法播放',
            gallerySource: '源码',
            galleryCount: (count) => `${count} 个视频`,
          }
        : {
            loading: 'Loading video…',
            failed: 'Could not load the video',
            missing: 'No video path',
            workspaceOnly: 'Only workspace videos can be previewed',
            video: 'Video',
            code: 'Code',
            view: 'View',
            gallery: 'ManimGX Library',
            gallerySubtitle: 'Browse, search and manage videos rendered by ManimGX in your workspaces.',
            gallerySearch: 'Search videos',
            gallerySearchPlaceholder: 'Search by title, description, tags or workspace…',
            galleryRefresh: 'Refresh',
            galleryRefreshing: 'Refreshing…',
            galleryLoading: 'Reading your ManimGX library…',
            galleryLoadFailed: 'Could not load the ManimGX library',
            galleryRetry: 'Retry',
            galleryEmptyTitle: 'No videos yet',
            galleryEmptyHint: 'Render a scene with ManimGX and the video will show up here automatically.',
            galleryNoResultsTitle: 'No matching videos',
            galleryNoResultsHint: 'Try another keyword or clear the search.',
            galleryClearSearch: 'Clear search',
            galleryDelete: 'Delete',
            galleryDeleting: 'Deleting…',
            galleryDeleteFailed: 'Delete failed',
            galleryDeleteTitle: 'Delete this video?',
            galleryDeleteBody: 'The file will be permanently removed from the workspace. This cannot be undone.',
            galleryCancel: 'Cancel',
            galleryPlay: 'Play',
            galleryClose: 'Close',
            galleryVideoError: 'The video could not be played',
            gallerySource: 'Source',
            galleryCount: (count) => `${count} video${count === 1 ? '' : 's'}`,
          }
    }

    function parseFence(code) {
      const lines = String(code ?? '')
        .split(/\r?\n/)
        .map((line) => line.trim())
        .filter((line) => line !== '')
      if (lines.length === 0) return null
      let src = lines[0].replace(/^`+|`+$/g, '').trim()
      if (src.startsWith('src=')) src = src.slice(4).trim()
      if (src === '' || src.length > MAX_PATH) return null
      return { src, caption: lines.slice(1).join(' ').trim() }
    }

    function basename(path) {
      const parts = path.split(/[\\/]/)
      return parts[parts.length - 1] || path
    }

    function mimeOf(path) {
      const ext = (/\.([a-z0-9]+)$/i.exec(path)?.[1] ?? '').toLowerCase()
      if (ext === 'webm') return 'video/webm'
      if (ext === 'mov' || ext === 'm4v') return 'video/quicktime'
      return 'video/mp4'
    }

    function isWorkspacePath(path) {
      if (path.startsWith('/') || path.startsWith('\\') || path.startsWith('~')) return false
      if (/^[a-z]:[\\/]/i.test(path)) return false
      if (/^[a-z][a-z0-9+.-]*:\/\//i.test(path)) return false
      return !path.split(/[\\/]/).includes('..')
    }

    function unwrapRemote(result) {
      if (result !== null && typeof result === 'object' && result.ok === false) {
        const error = result.error
        const message = error && typeof error === 'object' ? error.message || error.code : error
        throw new Error(message || 'Video read failed')
      }
      if (result !== null && typeof result === 'object' && result.ok === true && 'value' in result) {
        return result.value
      }
      return result
    }

    function bytesOf(value) {
      if (value instanceof Uint8Array) return value
      if (value instanceof ArrayBuffer) return new Uint8Array(value)
      if (ArrayBuffer.isView(value)) return new Uint8Array(value.buffer, value.byteOffset, value.byteLength)
      if (Array.isArray(value)) return Uint8Array.from(value)
      if (value !== null && typeof value === 'object' && value.type === 'Buffer' && Array.isArray(value.data)) {
        return Uint8Array.from(value.data)
      }
      if (typeof value === 'string') {
        const binary = atob(value)
        const bytes = new Uint8Array(binary.length)
        for (let index = 0; index < binary.length; index += 1) bytes[index] = binary.charCodeAt(index)
        return bytes
      }
      throw new TypeError('Unexpected video payload')
    }

    const frameStyle = { margin: '0', maxWidth: '720px', display: 'flex', flexDirection: 'column', gap: '6px' }
    const figureStyle = { margin: '0', display: 'flex', flexDirection: 'column', gap: '6px' }
    const tabsStyle = {
      display: 'flex',
      alignItems: 'center',
      gap: '2px',
      alignSelf: 'flex-start',
      padding: '4px',
      border: '1px solid var(--dsw-alias-border-l1)',
      borderRadius: '8px',
      background: 'var(--dsw-alias-bg-layer-1)',
    }
    const tabStyle = (active) => ({
      appearance: 'none',
      border: `1px solid ${active ? 'var(--dsw-alias-border-l2)' : 'transparent'}`,
      borderRadius: '5px',
      padding: '5px 10px',
      minHeight: '32px',
      background: active ? 'var(--dsw-alias-bg-base)' : 'transparent',
      color: active ? 'var(--dsw-alias-label-primary)' : 'var(--dsw-alias-label-secondary)',
      font: 'inherit',
      fontSize: '12px',
      lineHeight: '18px',
      fontWeight: active ? 600 : 400,
      cursor: 'pointer',
    })
    const videoStyle = {
      display: 'block',
      width: '100%',
      maxHeight: '70vh',
      borderRadius: '10px',
      background: '#000',
      border: '1px solid rgba(127,127,127,.25)',
    }
    const captionStyle = { fontSize: '12px', lineHeight: '18px', opacity: 0.6, overflowWrap: 'anywhere' }
    const statusStyle = { ...captionStyle, opacity: 0.8 }
    const boxStyle = {
      border: '1px solid rgba(127,127,127,.25)',
      borderRadius: '10px',
      padding: '12px 14px',
      background: 'rgba(127,127,127,.06)',
      display: 'flex',
      flexDirection: 'column',
      gap: '4px',
    }

    function VideoFence({ code, streaming, children, load }) {
      const t = labels()
      const parsed = parseFence(code)
      const src = parsed?.src ?? null
      const [state, setState] = React.useState({ kind: 'idle' })
      const [view, setView] = React.useState('video')
      const videoRef = React.useRef(null)
      const loadRef = React.useRef(load)
      loadRef.current = load

      function showCode() {
        videoRef.current?.pause()
        setView('code')
      }

      React.useEffect(() => {
        if (streaming || src === null) return undefined
        if (!isWorkspacePath(src)) {
          setState({ kind: 'error', message: t.workspaceOnly })
          return undefined
        }

        let cancelled = false
        let url
        const controller = new AbortController()
        setState({ kind: 'loading' })

        Promise.resolve()
          .then(() => loadRef.current(src, controller.signal))
          .then((result) => {
            if (cancelled) return
            const payload = unwrapRemote(result)
            const bytes = bytesOf(payload && typeof payload === 'object' && 'data' in payload ? payload.data : payload)
            if (bytes.byteLength === 0) throw new Error('Empty video file')
            url = URL.createObjectURL(new Blob([bytes], { type: mimeOf(src) }))
            setState({ kind: 'ready', url, caption: parsed.caption })
          })
          .catch((error) => {
            if (cancelled || error?.name === 'AbortError') return
            setState({ kind: 'error', message: error instanceof Error ? error.message : String(error) })
          })

        return () => {
          cancelled = true
          controller.abort()
          if (url !== undefined) URL.revokeObjectURL(url)
        }
      }, [streaming, src])

      if (src === null) return streaming ? children : React.createElement('div', { style: boxStyle }, t.missing)
      if (streaming) return children

      let viewer
      if (state.kind === 'ready') {
        const caption = state.caption || basename(src)
        viewer = React.createElement(
          'figure',
          { style: figureStyle },
          React.createElement('video', {
            controls: true,
            playsInline: true,
            preload: 'metadata',
            ref: videoRef,
            src: state.url,
            'aria-label': caption,
            style: videoStyle,
          }),
          React.createElement('figcaption', { style: captionStyle }, caption),
        )
      } else {
        viewer = React.createElement(
          'div',
          { style: boxStyle },
          React.createElement('div', { style: statusStyle }, state.kind === 'error' ? `${t.failed}: ${state.message}` : t.loading),
          React.createElement('div', { style: captionStyle }, basename(src)),
        )
      }

      return React.createElement(
        'div',
        { style: frameStyle },
        React.createElement(
          'div',
          { style: tabsStyle, role: 'group', 'aria-label': t.view },
          React.createElement(
            'button',
            { type: 'button', 'aria-pressed': view === 'video', style: tabStyle(view === 'video'), onClick: () => setView('video') },
            t.video,
          ),
          React.createElement(
            'button',
            { type: 'button', 'aria-pressed': view === 'code', style: tabStyle(view === 'code'), onClick: showCode },
            t.code,
          ),
        ),
        React.createElement(
          'div',
          { style: { display: view === 'code' ? 'none' : 'flex', flexDirection: 'column', gap: '6px' } },
          viewer,
        ),
        React.createElement('div', { style: { display: view === 'code' ? 'block' : 'none' } }, children),
      )
    }

    /* ------------------------------------------------------------------ */
    /* Gallery                                                            */
    /* ------------------------------------------------------------------ */

    function svgIcon(size, children, extra) {
      return React.createElement(
        'svg',
        {
          width: size,
          height: size,
          viewBox: '0 0 24 24',
          fill: 'none',
          stroke: 'currentColor',
          strokeWidth: 1.8,
          strokeLinecap: 'round',
          strokeLinejoin: 'round',
          'aria-hidden': 'true',
          focusable: 'false',
          ...extra,
        },
        ...children,
      )
    }

    function LibraryIcon({ size = 18 }) {
      return svgIcon(size, [
        React.createElement('rect', { key: 'frame', x: 3.5, y: 4.5, width: 17, height: 15, rx: 3 }),
        React.createElement('path', { key: 'play', d: 'm10 8.8 5.2 3.2-5.2 3.2z', fill: 'currentColor', stroke: 'none' }),
      ])
    }

    function SearchIcon({ size = 16 }) {
      return svgIcon(size, [
        React.createElement('circle', { key: 'circle', cx: 10.8, cy: 10.8, r: 6.3 }),
        React.createElement('path', { key: 'handle', d: 'm15.5 15.5 4 4' }),
      ])
    }

    function TrashIcon({ size = 16 }) {
      return svgIcon(size, [
        React.createElement('path', { key: 'lid', d: 'M4.5 7h15M9.5 7V5.2c0-.7.5-1.2 1.2-1.2h2.6c.7 0 1.2.5 1.2 1.2V7' }),
        React.createElement('path', { key: 'bin', d: 'm6.5 7 .8 11.2c.1 1 .9 1.8 2 1.8h5.4c1.1 0 1.9-.8 2-1.8L17.5 7' }),
        React.createElement('path', { key: 'line', d: 'M10 11v5M14 11v5' }),
      ])
    }

    function CloseIcon({ size = 18 }) {
      return svgIcon(size, [React.createElement('path', { key: 'x', d: 'm6 6 12 12M18 6 6 18' })])
    }

    function RefreshIcon({ size = 17, className }) {
      return svgIcon(size, [
        React.createElement('path', { key: 'arc', d: 'M19.5 8.5V4.8m0 0h-3.7M19.5 4.8A8.5 8.5 0 1 0 20.5 13' }),
      ], className === undefined ? undefined : { className })
    }

    function PlayIcon({ size = 24, className }) {
      return svgIcon(size, [React.createElement('path', { key: 'triangle', d: 'M8.2 5.4v13.2L19 12z', fill: 'currentColor', stroke: 'none' })], {
        strokeWidth: 0,
        ...(className === undefined ? {} : { className }),
      })
    }

    function FilmIcon({ size = 24 }) {
      return svgIcon(size, [
        React.createElement('rect', { key: 'frame', x: 3, y: 5, width: 18, height: 14, rx: 3 }),
        React.createElement('path', { key: 'holes', d: 'M7 5v14M17 5v14M3 9h4M3 15h4M17 9h4M17 15h4' }),
      ])
    }

    function GalleryNavIcon({ size = 18 }) {
      return React.createElement(
        'span',
        { 'data-dsh-part': 'gallery-sidebar-icon', style: { display: 'inline-flex' } },
        React.createElement(LibraryIcon, { size }),
      )
    }

    function formatBytes(bytes) {
      const value = Number(bytes)
      if (!Number.isFinite(value) || value < 0) return ''
      if (value < 1024) return `${Math.round(value)} B`
      if (value < 1024 * 1024) return `${Math.max(1, Math.round(value / 1024))} KB`
      return `${(value / 1024 / 1024).toFixed(value >= 10 * 1024 * 1024 ? 0 : 1)} MB`
    }

    function gallerySearchText(item) {
      const tags = Array.isArray(item?.tags) ? item.tags : []
      return [item?.title, item?.description, ...tags, item?.source, item?.name, item?.path, item?.workspaceTitle]
        .filter(Boolean)
        .join(' ')
        .normalize('NFKC')
        .toLowerCase()
    }

    function formatGalleryDate(value, chinese) {
      const date = new Date(value)
      if (Number.isNaN(date.getTime())) return ''
      try {
        return new Intl.DateTimeFormat(chinese ? 'zh-CN' : 'en', {
          year: 'numeric',
          month: 'short',
          day: 'numeric',
          hour: '2-digit',
          minute: '2-digit',
        }).format(date)
      } catch {
        return date.toLocaleString()
      }
    }

    function galleryVideoUrl(item) {
      return `${GALLERY_VIDEO_ROUTE}?workspaceId=${encodeURIComponent(item.workspaceId)}&path=${encodeURIComponent(item.path)}`
    }

    async function galleryRequest(url, options) {
      const response = await fetch(url, {
        cache: `no-store`,
        ...options,
        headers: { Accept: `application/json`, ...(options?.headers ?? {}) },
      })
      let body
      try {
        body = await response.json()
      } catch {
        body = undefined
      }
      if (!response.ok) throw new Error(body?.error || response.statusText || `HTTP ${response.status}`)
      return body
    }

    function errorMessage(error) {
      return error instanceof Error ? error.message : String(error)
    }

    function galleryStateBox(icon, title, hint, action) {
      return React.createElement(
        'div',
        { className: 'dsh-manimgx-gallery-state', role: 'status' },
        React.createElement('span', { className: 'dsh-manimgx-gallery-state-icon' }, React.createElement(icon, { size: 24 })),
        React.createElement('h2', { className: 'dsh-manimgx-gallery-state-title' }, title),
        hint === '' ? null : React.createElement('p', { className: 'dsh-manimgx-gallery-state-hint' }, hint),
        action ?? null,
      )
    }

    function PlayerModal({ item, t, chinese, onClose }) {
      const [failed, setFailed] = React.useState(false)
      const closeRef = React.useRef(null)

      React.useEffect(() => {
        const onKeyDown = (event) => {
          if (event.key === 'Escape') onClose()
        }
        window.addEventListener('keydown', onKeyDown)
        const previous = document.activeElement
        closeRef.current?.focus?.()
        return () => {
          window.removeEventListener('keydown', onKeyDown)
          if (previous && typeof previous.focus === 'function') previous.focus()
        }
      }, [])

      return React.createElement(
        'div',
        {
          className: 'dsh-manimgx-gallery-overlay',
          role: 'presentation',
          onMouseDown: (event) => {
            if (event.target === event.currentTarget) onClose()
          },
        },
        React.createElement(
          'div',
          {
            className: 'dsh-manimgx-gallery-modal',
            role: 'dialog',
            'aria-modal': 'true',
            'aria-labelledby': `dsh-manimgx-player-title`,
          },
          React.createElement(
            'div',
            { className: 'dsh-manimgx-gallery-modal-head' },
            React.createElement('h2', { id: `dsh-manimgx-player-title`, className: 'dsh-manimgx-gallery-modal-title' }, item.title),
            React.createElement(
              'button',
              {
                type: 'button',
                ref: closeRef,
                className: 'dsh-manimgx-gallery-iconbtn',
                'aria-label': t.galleryClose,
                title: t.galleryClose,
                onClick: onClose,
              },
              React.createElement(CloseIcon),
            ),
          ),
          React.createElement(
            'div',
            { className: 'dsh-manimgx-gallery-modal-body' },
            failed
              ? React.createElement(
                  'div',
                  { className: 'dsh-manimgx-gallery-video-failed', role: 'alert' },
                  React.createElement(FilmIcon, { size: 28 }),
                  React.createElement('span', null, t.galleryVideoError),
                )
              : React.createElement('video', {
                  className: 'dsh-manimgx-gallery-video',
                  controls: true,
                  autoPlay: true,
                  playsInline: true,
                  preload: 'metadata',
                  src: galleryVideoUrl(item),
                  'aria-label': item.title,
                  onError: () => setFailed(true),
                }),
            React.createElement(
              'div',
              { className: 'dsh-manimgx-gallery-video-meta' },
              [item.workspaceTitle, formatBytes(item.size), formatGalleryDate(item.mtime, chinese)].filter(Boolean).join(' · '),
            ),
            item.description
              ? React.createElement('p', { className: 'dsh-manimgx-gallery-video-desc' }, item.description)
              : null,
            Array.isArray(item.tags) && item.tags.length > 0
              ? React.createElement(
                  'div',
                  { className: 'dsh-manimgx-gallery-tags' },
                  ...item.tags.map((tag) => React.createElement('span', { key: tag, className: 'dsh-manimgx-gallery-tag' }, tag)),
                )
              : null,
            React.createElement('div', { className: 'dsh-manimgx-gallery-video-path' }, item.path),
            item.source
              ? React.createElement(
                  'div',
                  { className: 'dsh-manimgx-gallery-video-source' },
                  `${t.gallerySource}: ${item.source}`,
                )
              : null,
          ),
        ),
      )
    }

    function ConfirmDeleteModal({ item, t, deleting, onCancel, onConfirm }) {
      const closeRef = React.useRef(null)

      React.useEffect(() => {
        const previous = document.activeElement
        closeRef.current?.focus?.()
        return () => {
          if (previous && typeof previous.focus === 'function') previous.focus()
        }
      }, [])

      React.useEffect(() => {
        const onKeyDown = (event) => {
          if (event.key === 'Escape' && !deleting) onCancel()
        }
        window.addEventListener('keydown', onKeyDown)
        return () => window.removeEventListener('keydown', onKeyDown)
      }, [deleting, onCancel])

      return React.createElement(
        'div',
        {
          className: 'dsh-manimgx-gallery-overlay',
          role: 'presentation',
          onMouseDown: (event) => {
            if (event.target === event.currentTarget && !deleting) onCancel()
          },
        },
        React.createElement(
          'div',
          {
            className: 'dsh-manimgx-gallery-modal dsh-manimgx-gallery-confirm',
            role: 'alertdialog',
            'aria-modal': 'true',
            'aria-labelledby': `dsh-manimgx-confirm-title`,
          },
          React.createElement(
            'div',
            { className: 'dsh-manimgx-gallery-modal-head' },
            React.createElement('h2', { id: `dsh-manimgx-confirm-title`, className: 'dsh-manimgx-gallery-modal-title' }, t.galleryDeleteTitle),
            React.createElement(
              'button',
              {
                type: 'button',
                ref: closeRef,
                className: 'dsh-manimgx-gallery-iconbtn',
                'aria-label': t.galleryCancel,
                title: t.galleryCancel,
                disabled: deleting,
                onClick: onCancel,
              },
              React.createElement(CloseIcon),
            ),
          ),
          React.createElement(
            'div',
            { className: 'dsh-manimgx-gallery-modal-body' },
            React.createElement('p', { className: 'dsh-manimgx-gallery-confirm-copy' }, t.galleryDeleteBody),
            React.createElement('div', { className: 'dsh-manimgx-gallery-confirm-file' }, item.path),
          ),
          React.createElement(
            'div',
            { className: 'dsh-manimgx-gallery-confirm-actions' },
            React.createElement(
              'button',
              { type: 'button', className: 'dsh-manimgx-gallery-button', disabled: deleting, onClick: onCancel },
              t.galleryCancel,
            ),
            React.createElement(
              'button',
              { type: 'button', className: 'dsh-manimgx-gallery-button is-danger', disabled: deleting, onClick: onConfirm },
              deleting ? t.galleryDeleting : t.galleryDelete,
            ),
          ),
        ),
      )
    }

    function GalleryPage() {
      const t = labels()
      const chinese = isChinese()
      const [state, setState] = React.useState({ kind: 'loading', items: [], error: '', refreshing: false })
      const [query, setQuery] = React.useState('')
      const [selected, setSelected] = React.useState(null)
      const [pendingDelete, setPendingDelete] = React.useState(null)
      const [deleting, setDeleting] = React.useState(false)
      const [actionError, setActionError] = React.useState('')
      const requestId = React.useRef(0)
      const alive = React.useRef(false)

      React.useEffect(() => {
        alive.current = true
        return () => {
          alive.current = false
          requestId.current += 1
        }
      }, [])

      async function loadLibrary() {
        const id = ++requestId.current
        setActionError('')
        setState((previous) => ({
          kind: previous.items.length > 0 ? 'ready' : 'loading',
          items: previous.items,
          error: '',
          refreshing: previous.items.length > 0,
        }))
        try {
          const result = await galleryRequest(GALLERY_API_ROUTE)
          const items = result?.videos
          if (!alive.current || id !== requestId.current) return
          setState({ kind: 'ready', items: Array.isArray(items) ? items : [], error: '', refreshing: false })
        } catch (error) {
          if (!alive.current || id !== requestId.current) return
          setState((previous) => ({
            kind: previous.items.length > 0 ? 'ready' : 'error',
            items: previous.items,
            error: errorMessage(error),
            refreshing: false,
          }))
        }
      }

      React.useEffect(() => {
        void loadLibrary()
      }, [])

      const terms = query
        .trim()
        .normalize('NFKC')
        .toLowerCase()
        .split(/\s+/)
        .filter(Boolean)
      const filtered =
        terms.length === 0
          ? state.items
          : state.items.filter((item) => {
              const haystack = gallerySearchText(item)
              return terms.every((term) => haystack.includes(term))
            })

      function confirmDelete() {
        if (pendingDelete === null || deleting) return
        const target = pendingDelete
        setDeleting(true)
        setActionError('')
        Promise.resolve()
          .then(() =>
            galleryRequest(
              `${GALLERY_API_ROUTE}?workspaceId=${encodeURIComponent(target.workspaceId)}&path=${encodeURIComponent(target.path)}`,
              { method: `DELETE` },
            ),
          )
          .then((result) => {
            if (result?.deleted !== true) throw new Error(t.galleryDeleteFailed)
            if (!alive.current) return
            setState((previous) => ({
              ...previous,
              items: previous.items.filter((item) => !(item.workspaceId === target.workspaceId && item.path === target.path)),
            }))
            setSelected((current) =>
              current && current.workspaceId === target.workspaceId && current.path === target.path ? null : current,
            )
            setPendingDelete(null)
          })
          .catch((error) => {
            if (!alive.current) return
            setActionError(`${t.galleryDeleteFailed}: ${errorMessage(error)}`)
            setPendingDelete(null)
          })
          .finally(() => {
            if (alive.current) setDeleting(false)
          })
      }

      let content
      if (state.kind === 'loading') {
        content = galleryStateBox(
          FilmIcon,
          t.galleryLoading,
          '',
          React.createElement('span', { className: 'dsh-manimgx-gallery-spinner', 'aria-hidden': 'true' }),
        )
      } else if (state.kind === 'error') {
        content = galleryStateBox(
          FilmIcon,
          t.galleryLoadFailed,
          state.error,
          React.createElement(
            'button',
            { type: 'button', className: 'dsh-manimgx-gallery-button is-primary', onClick: () => void loadLibrary() },
            t.galleryRetry,
          ),
        )
      } else if (state.items.length === 0) {
        content = galleryStateBox(FilmIcon, t.galleryEmptyTitle, t.galleryEmptyHint)
      } else if (filtered.length === 0) {
        content = galleryStateBox(
          SearchIcon,
          t.galleryNoResultsTitle,
          t.galleryNoResultsHint,
          React.createElement(
            'button',
            { type: 'button', className: 'dsh-manimgx-gallery-button', onClick: () => setQuery('') },
            t.galleryClearSearch,
          ),
        )
      } else {
        content = React.createElement(
          'div',
          { className: 'dsh-manimgx-gallery-grid' },
          ...filtered.map((item) => {
            const key = `${item.workspaceId}:${item.path}`
            const tags = Array.isArray(item.tags) ? item.tags : []
            return React.createElement(
              'article',
              { key, className: 'dsh-manimgx-gallery-card' },
              React.createElement(
                'button',
                {
                  type: 'button',
                  className: 'dsh-manimgx-gallery-thumb',
                  'aria-label': `${t.galleryPlay}: ${item.title}`,
                  onClick: () => setSelected(item),
                },
                React.createElement('span', { className: 'dsh-manimgx-gallery-play' }, React.createElement(PlayIcon, { size: 24 })),
                formatBytes(item.size) === ''
                  ? null
                  : React.createElement('span', { className: 'dsh-manimgx-gallery-badge' }, formatBytes(item.size)),
              ),
              React.createElement(
                'div',
                { className: 'dsh-manimgx-gallery-card-meta' },
                React.createElement(
                  'div',
                  { className: 'dsh-manimgx-gallery-card-title-row' },
                  React.createElement('h2', { className: 'dsh-manimgx-gallery-card-title', title: item.title }, item.title),
                  React.createElement(
                    'button',
                    {
                      type: 'button',
                      className: 'dsh-manimgx-gallery-delete',
                      'aria-label': `${t.galleryDelete}: ${item.title}`,
                      title: t.galleryDelete,
                      onClick: () => setPendingDelete(item),
                    },
                    React.createElement(TrashIcon),
                  ),
                ),
                item.description
                  ? React.createElement(
                      'p',
                      { className: 'dsh-manimgx-gallery-card-desc', title: item.description },
                      item.description,
                    )
                  : null,
                tags.length > 0
                  ? React.createElement(
                      'div',
                      { className: 'dsh-manimgx-gallery-tags is-card' },
                      ...tags.slice(0, 3).map((tag) => React.createElement('span', { key: tag, className: 'dsh-manimgx-gallery-tag' }, tag)),
                      tags.length > 3
                        ? React.createElement('span', { className: 'dsh-manimgx-gallery-tag is-more' }, `+${tags.length - 3}`)
                        : null,
                    )
                  : null,
                React.createElement('div', { className: 'dsh-manimgx-gallery-workspace', title: item.workspaceTitle }, item.workspaceTitle),
                React.createElement(
                  'div',
                  { className: 'dsh-manimgx-gallery-card-sub', title: item.path },
                  [formatGalleryDate(item.mtime, chinese), item.path].filter(Boolean).join(' · '),
                ),
              ),
            )
          }),
        )
      }

      const dialogs = []
      if (selected !== null) {
        dialogs.push(
          React.createElement(PlayerModal, {
            key: `player:${selected.workspaceId}:${selected.path}`,
            item: selected,
            t,
            chinese,
            onClose: () => setSelected(null),
          }),
        )
      }
      if (pendingDelete !== null) {
        dialogs.push(
          React.createElement(ConfirmDeleteModal, {
            key: `delete:${pendingDelete.workspaceId}:${pendingDelete.path}`,
            item: pendingDelete,
            t,
            deleting,
            onCancel: () => {
              if (!deleting) setPendingDelete(null)
            },
            onConfirm: confirmDelete,
          }),
        )
      }

      return React.createElement(
        'div',
        { className: 'dsh-manimgx-gallery-root' },
        React.createElement('div', { className: 'dsh-manimgx-gallery-drag', 'data-window-drag': 'true', 'aria-hidden': 'true' }),
        React.createElement(
          'div',
          { className: 'dsh-manimgx-gallery-scroll' },
          React.createElement(
            'section',
            { className: 'dsh-manimgx-gallery-inner', 'aria-label': t.gallery },
            React.createElement(
              'header',
              { className: 'dsh-manimgx-gallery-header' },
              React.createElement(
                'div',
                null,
                React.createElement('h1', { className: 'dsh-manimgx-gallery-title' }, t.gallery),
                React.createElement('p', { className: 'dsh-manimgx-gallery-subtitle' }, t.gallerySubtitle),
              ),
              React.createElement(
                'button',
                {
                  type: 'button',
                  className: 'dsh-manimgx-gallery-iconbtn',
                  'aria-label': t.galleryRefresh,
                  title: state.refreshing ? t.galleryRefreshing : t.galleryRefresh,
                  disabled: state.refreshing,
                  onClick: () => void loadLibrary(),
                },
                React.createElement(RefreshIcon, { className: state.refreshing ? 'is-spinning' : undefined }),
              ),
            ),
            React.createElement(
              'div',
              { className: 'dsh-manimgx-gallery-toolbar' },
              React.createElement(
                'label',
                { className: 'dsh-manimgx-gallery-search' },
                React.createElement(SearchIcon),
                React.createElement('input', {
                  type: 'search',
                  className: 'dsh-manimgx-gallery-input',
                  value: query,
                  placeholder: t.gallerySearchPlaceholder,
                  'aria-label': t.gallerySearch,
                  autoComplete: 'off',
                  spellCheck: false,
                  onChange: (event) => setQuery(event.target.value),
                }),
              ),
              state.kind === 'ready'
                ? React.createElement('span', { className: 'dsh-manimgx-gallery-count' }, t.galleryCount(filtered.length))
                : null,
            ),
            actionError === ''
              ? null
              : React.createElement('div', { className: 'dsh-manimgx-gallery-banner', role: 'alert' }, actionError),
            state.kind === 'ready' && state.error !== ''
              ? React.createElement('div', { className: 'dsh-manimgx-gallery-banner', role: 'alert' }, `${t.galleryLoadFailed}: ${state.error}`)
              : null,
            content,
          ),
        ),
        ...dialogs,
      )
    }

    const GALLERY_CSS = `
.dsh-manimgx-gallery-root{box-sizing:border-box;position:relative;display:flex;flex-direction:column;width:100%;height:100%;min-width:0;min-height:0;padding-top:var(--dsh-frame-top-clearance,0px);background:var(--dsw-alias-bg-base);color:var(--dsw-alias-label-primary);overflow:hidden}
.dsh-manimgx-gallery-drag{position:absolute;inset:0 0 auto;height:var(--dsh-frame-top-clearance,0px);z-index:3}
.dsh-manimgx-gallery-scroll{box-sizing:border-box;flex:1;min-height:0;overflow-y:auto;overscroll-behavior:contain}
.dsh-manimgx-gallery-inner{box-sizing:border-box;width:100%;max-width:1240px;margin:0 auto;padding:40px clamp(24px,5vw,56px) 72px}
.dsh-manimgx-gallery-header{display:flex;align-items:flex-start;justify-content:space-between;gap:24px;margin-bottom:26px}
.dsh-manimgx-gallery-title{margin:0 0 8px;font-size:26px;line-height:1.2;font-weight:650;letter-spacing:-.02em;color:var(--dsw-alias-label-primary)}
.dsh-manimgx-gallery-subtitle{margin:0;max-width:680px;font-size:13px;line-height:1.65;color:var(--dsw-alias-label-secondary)}
.dsh-manimgx-gallery-iconbtn{box-sizing:border-box;display:inline-flex;align-items:center;justify-content:center;width:36px;height:36px;flex:none;border:1px solid var(--dsw-alias-border-l1);border-radius:10px;background:var(--dsw-alias-bg-layer-1);color:var(--dsw-alias-label-secondary);cursor:pointer;transition:color .15s,border-color .15s,background .15s}
.dsh-manimgx-gallery-iconbtn:hover:not(:disabled){color:var(--dsw-alias-label-primary);border-color:var(--dsw-alias-border-l2)}
.dsh-manimgx-gallery-iconbtn:disabled{opacity:.55;cursor:default}
.dsh-manimgx-gallery-iconbtn:focus-visible,.dsh-manimgx-gallery-button:focus-visible,.dsh-manimgx-gallery-thumb:focus-visible,.dsh-manimgx-gallery-delete:focus-visible,.dsh-manimgx-gallery-input:focus-visible{outline:2px solid var(--dsw-alias-border-l2);outline-offset:2px}
.dsh-manimgx-gallery-toolbar{display:flex;align-items:center;gap:16px;margin-bottom:22px}
.dsh-manimgx-gallery-search{position:relative;display:flex;align-items:center;flex:1;max-width:560px;min-width:0}
.dsh-manimgx-gallery-search>svg{position:absolute;left:13px;color:var(--dsw-alias-label-secondary);pointer-events:none}
.dsh-manimgx-gallery-input{box-sizing:border-box;width:100%;height:40px;padding:0 14px 0 38px;border:1px solid var(--dsw-alias-border-l1);border-radius:10px;background:var(--dsw-alias-bg-layer-1);color:var(--dsw-alias-label-primary);font:inherit;font-size:13px;outline:none;transition:border-color .15s}
.dsh-manimgx-gallery-input::placeholder{color:var(--dsw-alias-label-secondary);opacity:.75}
.dsh-manimgx-gallery-input:focus{border-color:var(--dsw-alias-border-l2)}
.dsh-manimgx-gallery-count{margin-left:auto;flex:none;font-size:12px;color:var(--dsw-alias-label-secondary);white-space:nowrap}
.dsh-manimgx-gallery-banner{display:flex;align-items:center;gap:8px;margin-bottom:16px;padding:10px 12px;border:1px solid rgba(201,55,44,.35);border-radius:10px;background:rgba(201,55,44,.08);color:#c9372c;font-size:12px;line-height:1.5}
.dsh-manimgx-gallery-grid{display:grid;grid-template-columns:repeat(auto-fill,minmax(250px,1fr));gap:20px}
.dsh-manimgx-gallery-card{display:flex;flex-direction:column;min-width:0;overflow:hidden;border:1px solid var(--dsw-alias-border-l1);border-radius:14px;background:var(--dsw-alias-bg-layer-1);transition:transform .16s,border-color .16s,box-shadow .16s}
.dsh-manimgx-gallery-card:hover{transform:translateY(-2px);border-color:var(--dsw-alias-border-l2);box-shadow:0 10px 28px rgba(0,0,0,.10)}
.dsh-manimgx-gallery-thumb{position:relative;display:flex;align-items:center;justify-content:center;width:100%;aspect-ratio:16/9;padding:0;border:0;overflow:hidden;background:radial-gradient(circle at 72% 24%,rgba(99,102,241,.45),transparent 48%),linear-gradient(140deg,#17153a 0%,#0d1226 52%,#0a2a36 100%);color:#fff;cursor:pointer}
.dsh-manimgx-gallery-thumb::before{content:"";position:absolute;inset:0;background-image:linear-gradient(rgba(255,255,255,.05) 1px,transparent 1px),linear-gradient(90deg,rgba(255,255,255,.05) 1px,transparent 1px);background-size:28px 28px;mask-image:linear-gradient(135deg,rgba(0,0,0,.55),transparent 72%);pointer-events:none}
.dsh-manimgx-gallery-play{position:relative;z-index:1;display:flex;align-items:center;justify-content:center;width:48px;height:48px;padding-left:2px;border:1px solid rgba(255,255,255,.28);border-radius:50%;background:rgba(255,255,255,.16);color:#fff;backdrop-filter:blur(6px);transition:transform .16s,background .16s}
.dsh-manimgx-gallery-thumb:hover .dsh-manimgx-gallery-play,.dsh-manimgx-gallery-thumb:focus-visible .dsh-manimgx-gallery-play{transform:scale(1.08);background:rgba(255,255,255,.26)}
.dsh-manimgx-gallery-badge{position:absolute;right:10px;bottom:10px;padding:3px 7px;border-radius:6px;background:rgba(3,7,18,.58);color:rgba(255,255,255,.9);font-size:11px;line-height:16px;backdrop-filter:blur(8px)}
.dsh-manimgx-gallery-card-meta{display:flex;flex-direction:column;gap:6px;min-width:0;padding:14px 14px 15px}
.dsh-manimgx-gallery-card-title-row{display:flex;align-items:flex-start;gap:8px;min-width:0}
.dsh-manimgx-gallery-card-title{flex:1;min-width:0;margin:1px 0 0;overflow:hidden;color:var(--dsw-alias-label-primary);font-size:14px;font-weight:600;line-height:1.45;text-overflow:ellipsis;white-space:nowrap}
.dsh-manimgx-gallery-card-desc{margin:0;overflow:hidden;color:var(--dsw-alias-label-secondary);font-size:12px;line-height:1.5;text-overflow:ellipsis;white-space:nowrap}
.dsh-manimgx-gallery-tags{display:flex;flex-wrap:wrap;gap:6px;min-width:0}
.dsh-manimgx-gallery-tags.is-card{flex-wrap:nowrap;overflow:hidden}
.dsh-manimgx-gallery-tag{display:inline-flex;flex:none;align-items:center;max-width:100%;overflow:hidden;padding:1px 7px;border-radius:999px;background:var(--dsw-alias-bg-base);color:var(--dsw-alias-label-secondary);font-size:11px;line-height:17px;text-overflow:ellipsis;white-space:nowrap}
.dsh-manimgx-gallery-delete{box-sizing:border-box;display:inline-flex;align-items:center;justify-content:center;width:28px;height:28px;flex:none;padding:0;border:0;border-radius:8px;background:transparent;color:var(--dsw-alias-label-secondary);cursor:pointer;transition:color .15s,background .15s}
.dsh-manimgx-gallery-delete:hover{color:#c9372c;background:rgba(201,55,44,.10)}
.dsh-manimgx-gallery-workspace{align-self:flex-start;max-width:100%;overflow:hidden;padding:2px 8px;border:1px solid var(--dsw-alias-border-l1);border-radius:999px;color:var(--dsw-alias-label-secondary);font-size:11px;line-height:17px;text-overflow:ellipsis;white-space:nowrap}
.dsh-manimgx-gallery-card-sub{overflow:hidden;color:var(--dsw-alias-label-secondary);font-size:11px;line-height:1.45;opacity:.88;text-overflow:ellipsis;white-space:nowrap}
.dsh-manimgx-gallery-state{display:flex;flex-direction:column;align-items:center;justify-content:center;gap:10px;min-height:300px;padding:64px 24px;border:1px dashed var(--dsw-alias-border-l1);border-radius:16px;background:var(--dsw-alias-bg-layer-1);text-align:center}
.dsh-manimgx-gallery-state-icon{display:flex;align-items:center;justify-content:center;width:52px;height:52px;margin-bottom:2px;border:1px solid var(--dsw-alias-border-l1);border-radius:14px;background:var(--dsw-alias-bg-base);color:var(--dsw-alias-label-secondary)}
.dsh-manimgx-gallery-state-title{margin:0;color:var(--dsw-alias-label-primary);font-size:16px;font-weight:600;line-height:1.4}
.dsh-manimgx-gallery-state-hint{max-width:440px;margin:0 0 6px;color:var(--dsw-alias-label-secondary);font-size:13px;line-height:1.65;overflow-wrap:anywhere}
.dsh-manimgx-gallery-button{box-sizing:border-box;display:inline-flex;align-items:center;justify-content:center;height:36px;padding:0 16px;border:1px solid var(--dsw-alias-border-l1);border-radius:9px;background:var(--dsw-alias-bg-base);color:var(--dsw-alias-label-primary);font:inherit;font-size:13px;font-weight:500;cursor:pointer;transition:opacity .15s,border-color .15s}
.dsh-manimgx-gallery-button:hover:not(:disabled){border-color:var(--dsw-alias-border-l2)}
.dsh-manimgx-gallery-button:disabled{opacity:.58;cursor:default}
.dsh-manimgx-gallery-button.is-primary{border-color:transparent;background:var(--dsw-alias-label-primary);color:var(--dsw-alias-bg-base)}
.dsh-manimgx-gallery-button.is-danger{border-color:transparent;background:#c9372c;color:#fff}
.dsh-manimgx-gallery-spinner{box-sizing:border-box;width:22px;height:22px;margin-top:4px;border:2px solid var(--dsw-alias-border-l1);border-top-color:var(--dsw-alias-label-primary);border-radius:50%;animation:dsh-manimgx-spin .8s linear infinite}
.dsh-manimgx-gallery-iconbtn .is-spinning{animation:dsh-manimgx-spin .8s linear infinite}
@keyframes dsh-manimgx-spin{to{transform:rotate(360deg)}}
.dsh-manimgx-gallery-overlay{position:fixed;inset:0;z-index:1000;display:flex;align-items:center;justify-content:center;padding:24px;background:rgba(3,7,18,.62);backdrop-filter:blur(4px)}
.dsh-manimgx-gallery-modal{display:flex;flex-direction:column;width:min(780px,100%);max-height:calc(100vh - 48px);overflow:hidden;border:1px solid var(--dsw-alias-border-l1);border-radius:16px;background:var(--dsw-alias-bg-overlay,var(--dsw-alias-bg-layer-1));color:var(--dsw-alias-label-primary);box-shadow:0 24px 80px rgba(0,0,0,.35)}
.dsh-manimgx-gallery-confirm{width:min(430px,100%)}
.dsh-manimgx-gallery-modal-head{display:flex;align-items:center;justify-content:space-between;gap:16px;padding:14px 18px;border-bottom:1px solid var(--dsw-alias-border-l1)}
.dsh-manimgx-gallery-modal-title{min-width:0;margin:0;overflow:hidden;font-size:15px;font-weight:600;line-height:1.45;text-overflow:ellipsis;white-space:nowrap}
.dsh-manimgx-gallery-modal-body{display:flex;flex-direction:column;gap:12px;min-height:0;padding:16px 18px 18px;overflow:auto}
.dsh-manimgx-gallery-video{display:block;width:100%;max-height:68vh;border-radius:10px;background:#000;outline:none}
.dsh-manimgx-gallery-video-meta{color:var(--dsw-alias-label-secondary);font-size:12px;line-height:1.5;overflow-wrap:anywhere}
.dsh-manimgx-gallery-video-desc{margin:0;color:var(--dsw-alias-label-primary);font-size:13px;line-height:1.65;overflow-wrap:anywhere}
.dsh-manimgx-gallery-video-path{color:var(--dsw-alias-label-secondary);font-family:ui-monospace,SFMono-Regular,Menlo,Consolas,monospace;font-size:11px;line-height:1.5;overflow-wrap:anywhere;opacity:.82}
.dsh-manimgx-gallery-video-source{color:var(--dsw-alias-label-secondary);font-size:12px;line-height:1.5;overflow-wrap:anywhere}
.dsh-manimgx-gallery-video-failed{display:flex;flex-direction:column;align-items:center;justify-content:center;gap:10px;min-height:240px;padding:24px;border-radius:10px;background:#05070d;color:rgba(255,255,255,.86);font-size:13px;text-align:center}
.dsh-manimgx-gallery-confirm-copy{margin:0;color:var(--dsw-alias-label-secondary);font-size:13px;line-height:1.65}
.dsh-manimgx-gallery-confirm-file{padding:10px 12px;border:1px solid var(--dsw-alias-border-l1);border-radius:9px;background:var(--dsw-alias-bg-base);color:var(--dsw-alias-label-secondary);font-family:ui-monospace,SFMono-Regular,Menlo,Consolas,monospace;font-size:11px;line-height:1.5;overflow-wrap:anywhere}
.dsh-manimgx-gallery-confirm-actions{display:flex;align-items:center;justify-content:flex-end;gap:10px;padding:0 18px 18px}
@media (max-width:640px){
  .dsh-manimgx-gallery-inner{padding:28px 18px 56px}
  .dsh-manimgx-gallery-header{gap:14px;margin-bottom:20px}
  .dsh-manimgx-gallery-title{font-size:23px}
  .dsh-manimgx-gallery-toolbar{flex-wrap:wrap;gap:10px}
  .dsh-manimgx-gallery-search{flex-basis:100%;max-width:none}
  .dsh-manimgx-gallery-count{margin-left:0}
  .dsh-manimgx-gallery-grid{grid-template-columns:1fr;gap:16px}
  .dsh-manimgx-gallery-overlay{padding:12px}
  .dsh-manimgx-gallery-modal{max-height:calc(100vh - 24px)}
}
@media (prefers-reduced-motion:reduce){
  .dsh-manimgx-gallery-card,.dsh-manimgx-gallery-play,.dsh-manimgx-gallery-iconbtn,.dsh-manimgx-gallery-button,.dsh-manimgx-gallery-delete{transition:none}
  .dsh-manimgx-gallery-card:hover{transform:none}
  .dsh-manimgx-gallery-spinner,.dsh-manimgx-gallery-iconbtn .is-spinning{animation-duration:2.4s}
}
`

    function installGalleryStyles() {
      if (typeof document === 'undefined' || !document.head || typeof document.createElement !== 'function') {
        return () => {}
      }
      const marker = `dsh-manimgx/gallery.css`
      let style =
        typeof document.head.querySelector === 'function'
          ? document.head.querySelector(`style[data-plugin-css="${marker}"]`)
          : null
      if (style === null) {
        style = document.createElement('style')
        if (style.dataset) style.dataset.pluginCss = marker
        document.head.appendChild(style)
      }
      if (style.textContent !== GALLERY_CSS) style.textContent = GALLERY_CSS
      return () => {
        if (style.parentNode) style.parentNode.removeChild(style)
      }
    }

    const inject = ['slots', 'sessions', 'remote', 'remote.workspaceFiles']

    function apply(ctx) {
      const installStyles = () => installGalleryStyles()
      if (typeof ctx.effect === 'function') ctx.effect(installStyles, `dsh-manimgx: gallery styles`)
      else installStyles()

      function resolveVideoPath(sessionId, path) {
        const cwd = ctx.sessions?.list?.getSnapshot?.()?.byId?.[sessionId]?.cwd
        if (typeof cwd !== 'string' || cwd === '') throw new Error('Current workspace directory is unavailable')
        const separator = cwd.includes('\\') ? '\\' : '/'
        const relative = separator === '\\' ? path.replace(/\//g, '\\') : path
        return `${cwd.replace(/[\\/]+$/, '')}${separator}${relative.replace(/^[\\/]+/, '')}`
      }

      ctx.slots.inject(`conversation.chat.markdown.fence`, () =>
        ctx.slots.register(
          {
            name: `conversation.chat.markdown.fence`,
            key: FENCE,
            id: `dsh-manimgx/fence/video`,
            inject: (sessionId) => ({
              load: (path, signal) =>
                ctx.remote.workspaceFiles.readBytes(sessionId, { path: resolveVideoPath(sessionId, path) }, {}, signal),
            }),
          },
          VideoFence,
        ),
      )

      ctx.slots.inject(`main`, () =>
        ctx.slots.inject(`sidebar.panellist`, () => {
          const main = ctx.slots.register(
            {
              name: `main`,
              key: GALLERY_PANEL_ID,
            },
            GalleryPage,
          )
          let navigation
          try {
            navigation = ctx.slots.register(
              {
                name: `sidebar.panellist`,
                id: GALLERY_PANEL_ID,
                order: 32,
                label: () => labels().gallery,
              },
              GalleryNavIcon,
            )
          } catch (error) {
            main?.()
            throw error
          }
          return () => {
            navigation?.()
            main?.()
          }
        }),
      )
    }

    exports.apply = apply
    exports.inject = inject
    return module.exports
  },
})
