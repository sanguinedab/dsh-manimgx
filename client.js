window.__ModuleLoader__.load({
  id: `dsh-manimgx`,
  factory: (require) => {
    var module = { exports: {} }
    var exports = module.exports
    const React = require('react')

    const FENCE = `manimgx-video`
    const MAX_PATH = 4096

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
          }
        : {
            loading: 'Loading video…',
            failed: 'Could not load the video',
            missing: 'No video path',
            workspaceOnly: 'Only workspace videos can be previewed',
            video: 'Video',
            code: 'Code',
            view: 'View',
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

    const inject = ['slots', 'remote', 'remote.workspaceFiles']

    function apply(ctx) {
      ctx.slots.inject(`conversation.chat.markdown.fence`, () =>
        ctx.slots.register(
          {
            name: `conversation.chat.markdown.fence`,
            key: FENCE,
            id: `dsh-manimgx/fence/video`,
            inject: (sessionId) => ({
              load: (path, signal) => ctx.remote.workspaceFiles.readBytes(sessionId, path, {}, signal),
            }),
          },
          VideoFence,
        ),
      )
    }

    exports.apply = apply
    exports.inject = inject
    return module.exports
  },
})
