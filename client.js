window.__ModuleLoader__.load({
  id: `dsh-manimgx`,
  factory: (require) => {
    var module = { exports: {} }
    var exports = module.exports
    const React = require('react')
    let useCodeHighlighter
    try {
      ;({ useCodeHighlighter } = require('@deepseek-ai/dsh-client-ui-primitives'))
    } catch {}
    const highlighterFor = typeof useCodeHighlighter === 'function' ? useCodeHighlighter : () => () => undefined

    const FENCE = `manimgx-video`
    const MAX_PATH = 4096
    const GALLERY_PANEL_ID = `dsh-manimgx-gallery`
    const GALLERY_API_ROUTE = `/dsh-manimgx/gallery`
    const GALLERY_VIDEO_ROUTE = `/dsh-manimgx/gallery/video`
    const GALLERY_SOURCE_ROUTE = `/dsh-manimgx/gallery/source`
    const GALLERY_REVEAL_ROUTE = `/dsh-manimgx/gallery/reveal`
    const DEMO_VIDEO_ROUTE = `/dsh-manimgx/demo.mp4`
    const SETTINGS_NAMESPACE = `dsh-manimgx`
    const SETTINGS_PAGE_KEY = `dsh-manimgx`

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
            codeLoading: '正在加载 Python 源码…',
            codeFailed: '源码加载失败',
            copyCode: '复制代码',
            copy: '复制',
            codeCopied: '已复制',
            codeCopyFailed: '复制失败',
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
            galleryDeleteWarning: '删除后，已有会话中引用这个视频的渲染区域会加载失败。',
            galleryCancel: '取消',
            galleryPlay: '播放',
            galleryOpen: '打开',
            galleryActions: '视频操作',
            galleryClose: '关闭',
            galleryVideoError: '视频无法播放',
            galleryNoSource: '这个视频没有关联源码。',
            gallerySource: '源码',
            galleryDownload: '下载',
            galleryReveal: '在 Finder 中显示',
            galleryRevealFailed: '无法打开所在文件夹',
            galleryEdit: '编辑信息',
            galleryEditTitle: '标题',
            galleryEditDescription: '简介',
            galleryEditTags: '标签',
            galleryEditTagsHint: '用逗号分隔，例如：线性代数, 特征值',
            gallerySave: '保存',
            gallerySaving: '正在保存…',
            gallerySaveFailed: '保存失败',
            galleryCount: (count) => `${count} 个视频`,
            settingsTitle: '播放与展示',
            settingsDesc: '这些设置只影响对话中的内联视频卡片。保存后对当前 DSH profile 生效，已打开的卡片也会立即更新。',
            settingsDefaultView: '默认显示',
            settingsViewHint: '视频卡片首次出现时展示视频还是 Python 源码。',
            settingsAutoplay: '自动播放',
            settingsAutoplayHint: '加载完成后静音播放，仍可手动暂停。',
            settingsLoop: '循环播放',
            settingsLoopHint: '播放到结尾后从头重新播放。',
            settingsCaption: '显示标题说明',
            settingsCaptionHint: '在视频下方显示围栏里的标题；未填写时显示文件名。',
            settingsCode: '提供源码页',
            settingsCodeHint: '保留「代码」页，可查看并复制 scene.py。关闭后只显示视频。',
            settingsPreviewTitle: '效果预览',
            settingsPreviewCaption: '特征值与特征向量',
            settingsSaved: '已保存的设置',
            settingsDirty: '有未保存的更改',
            settingsSaving: '正在保存…',
            settingsSavedOk: '已保存。对话中的内联视频卡片会立即使用新设置。',
            settingsSaveFailed: '保存失败，草稿已保留；请检查权限或配置冲突。',
            settingsDiscard: '放弃更改',
            settingsDefaults: '恢复默认',
            settingsSave: '保存',
            settingsLoading: '正在读取设置…',
            settingsUnavailable: '当前宿主无法提供设置表单，仍可编辑 profile 配置文件。',
            settingsReadOnly: '当前连接不能保存 profile 设置。',
            settingsConflict: '编辑期间宿主配置已发生变化，当前草稿已保留。请先放弃更改加载最新值，再重新编辑。',
            settingsDirtyStatus: '有未保存的更改。点击保存后生效。',
            settingsSavedStatus: '已保存的设置',
          }
        : {
            loading: 'Loading video…',
            failed: 'Could not load the video',
            missing: 'No video path',
            workspaceOnly: 'Only workspace videos can be previewed',
            video: 'Video',
            code: 'Code',
            view: 'View',
            codeLoading: 'Loading Python source…',
            codeFailed: 'Could not load the source',
            copyCode: 'Copy code',
            copy: 'Copy',
            codeCopied: 'Copied',
            codeCopyFailed: 'Copy failed',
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
            galleryDeleteWarning: 'After deletion, video renders that reference this file in existing conversations will fail to load.',
            galleryCancel: 'Cancel',
            galleryPlay: 'Play',
            galleryOpen: 'Open',
            galleryActions: 'Video actions',
            galleryClose: 'Close',
            galleryVideoError: 'The video could not be played',
            galleryNoSource: 'This video has no linked source.',
            gallerySource: 'Source',
            galleryDownload: 'Download',
            galleryReveal: 'Show in Finder',
            galleryRevealFailed: 'Could not open the containing folder',
            galleryEdit: 'Edit info',
            galleryEditTitle: 'Title',
            galleryEditDescription: 'Description',
            galleryEditTags: 'Tags',
            galleryEditTagsHint: 'Comma-separated, e.g. linear algebra, eigenvalues',
            gallerySave: 'Save',
            gallerySaving: 'Saving…',
            gallerySaveFailed: 'Save failed',
            galleryCount: (count) => `${count} video${count === 1 ? '' : 's'}`,
            settingsTitle: 'Playback & display',
            settingsDesc: 'These settings only affect inline video cards in conversations. Saving applies to the current DSH profile and updates cards already on screen.',
            settingsDefaultView: 'Default view',
            settingsViewHint: 'What a video card shows first: the video or its Python source.',
            settingsAutoplay: 'Autoplay',
            settingsAutoplayHint: 'Starts muted after loading; you can still pause it manually.',
            settingsLoop: 'Loop playback',
            settingsLoopHint: 'Restarts from the beginning after the end.',
            settingsCaption: 'Show title caption',
            settingsCaptionHint: 'Shows the fence title under the video, or the file name when no title is given.',
            settingsCode: 'Offer source tab',
            settingsCodeHint: 'Keeps the Code tab so scene.py can be viewed and copied. Turn off to show video only.',
            settingsPreviewTitle: 'Preview',
            settingsPreviewCaption: 'Eigenvalues and eigenvectors',
            settingsSaved: 'Saved settings',
            settingsDirty: 'Unsaved changes',
            settingsSaving: 'Saving…',
            settingsSavedOk: 'Saved. Inline video cards in conversations use the new settings right away.',
            settingsSaveFailed: 'Save failed; your draft is retained. Check permissions or configuration conflicts.',
            settingsDiscard: 'Discard changes',
            settingsDefaults: 'Restore defaults',
            settingsSave: 'Save',
            settingsLoading: 'Loading settings…',
            settingsUnavailable: 'Settings are unavailable on this host. You can still edit the profile configuration file.',
            settingsReadOnly: 'This connection cannot save profile settings.',
            settingsConflict: 'The host configuration changed while you were editing. Your draft is retained. Discard changes to load the latest values before editing again.',
            settingsDirtyStatus: 'You have unsaved changes. Save to apply them.',
            settingsSavedStatus: 'Saved settings',
          }
    }

    const SETTINGS_DEFAULTS = Object.freeze({
      defaultView: 'video',
      autoplay: false,
      loop: false,
      showCaption: true,
      showCode: true,
    })

    function normalizeSettings(value) {
      const source = value !== null && typeof value === 'object' ? value : {}
      const showCode = source.showCode !== false
      return {
        defaultView: showCode && source.defaultView === 'code' ? 'code' : 'video',
        autoplay: source.autoplay === true,
        loop: source.loop === true,
        showCaption: source.showCaption !== false,
        showCode,
      }
    }

    function sameSettings(left, right) {
      return (
        left.defaultView === right.defaultView &&
        left.autoplay === right.autoplay &&
        left.loop === right.loop &&
        left.showCaption === right.showCaption &&
        left.showCode === right.showCode
      )
    }

    let liveSettings = SETTINGS_DEFAULTS
    const liveSettingsListeners = new Set()

    function getLiveSettings() {
      return liveSettings
    }

    function setLiveSettings(value) {
      const next = normalizeSettings(value)
      if (sameSettings(next, liveSettings)) return
      liveSettings = next
      liveSettingsListeners.forEach((listener) => listener())
    }

    function subscribeLiveSettings(listener) {
      liveSettingsListeners.add(listener)
      return () => liveSettingsListeners.delete(listener)
    }

    function createConfigStore(ctx) {
      const form = ctx.configForms.get(SETTINGS_NAMESPACE)
      const described = ctx.configForms.describe()
      const compute = () => {
        const view = described.getSnapshot()?.view
        const namespace = view?.namespaces?.find((entry) => entry.ns === SETTINGS_NAMESPACE)
        return {
          status: namespace ? 'ready' : view ? 'unavailable' : 'loading',
          writable: !!view?.writable,
          value: namespace?.value,
          revision: namespace?.revision,
        }
      }
      let current = compute()
      return {
        getSnapshot: () => current,
        subscribe(listener) {
          return described.subscribe(() => {
            current = compute()
            listener()
          })
        },
        async mutate(ops, revision) {
          const result = await form.mutate(ops, revision)
          current = compute()
          return result
        },
      }
    }

    function SettingsSwitch({ checked, onChange, disabled, label }) {
      return React.createElement(
        'button',
        {
          type: 'button',
          role: 'switch',
          'aria-checked': checked,
          'aria-label': label,
          disabled,
          className: `dsh-manimgx-settings-switch${checked ? ' is-on' : ''}`,
          onClick: () => onChange(!checked),
        },
        React.createElement('span', { className: 'dsh-manimgx-settings-knob' }),
      )
    }

    const SETTINGS_SAMPLE_CODE = `import manimgx as m


class Eigen(m.Scene):
    def construct(self):
        title = m.Text("特征值与特征向量")
        self.play(m.Write(title))
        self.wait()
`

    function SettingsPreview({ settings, t }) {
      const videoRef = React.useRef(null)
      const codeView = settings.showCode && settings.defaultView === 'code'

      React.useEffect(() => {
        const video = videoRef.current
        if (!video || !settings.autoplay || codeView) return
        video.muted = true
        const played = video.play?.()
        if (played && typeof played.catch === 'function') played.catch(() => {})
      }, [settings.autoplay, settings.defaultView, settings.showCode, codeView])

      const tabs = settings.showCode
        ? React.createElement(
            'div',
            { className: 'dsh-manimgx-settings-tabs', 'aria-hidden': 'true' },
            React.createElement('span', { className: codeView ? '' : 'is-active' }, t.video),
            React.createElement('span', { className: codeView ? 'is-active' : '' }, t.code),
          )
        : null

      const body = codeView
        ? React.createElement('pre', { className: 'dsh-manimgx-settings-code' }, SETTINGS_SAMPLE_CODE)
        : [
            React.createElement('video', {
              key: 'video',
              ref: videoRef,
              className: 'dsh-manimgx-settings-video',
              controls: true,
              playsInline: true,
              preload: 'metadata',
              muted: settings.autoplay,
              loop: settings.loop,
              src: DEMO_VIDEO_ROUTE,
              'aria-label': settings.showCaption ? t.settingsPreviewCaption : t.video,
            }),
            settings.showCaption
              ? React.createElement('div', { key: 'caption', className: 'dsh-manimgx-settings-caption' }, t.settingsPreviewCaption)
              : null,
          ]

      return React.createElement('div', { className: 'dsh-manimgx-settings-preview-frame' }, tabs, body)
    }

    function createSettingsPage(ctx) {
      const store = createConfigStore(ctx)
      return function ManimGXSettingsPage() {
        const snapshot = React.useSyncExternalStore(store.subscribe, store.getSnapshot, store.getSnapshot)
        const t = labels()
        const el = React.createElement
        const [draft, setDraft] = React.useState(() => normalizeSettings(snapshot.value))
        const [dirty, setDirty] = React.useState(false)
        const [saving, setSaving] = React.useState(false)
        const [status, setStatus] = React.useState('idle')
        const [conflict, setConflict] = React.useState(false)
        const initializedRef = React.useRef(false)
        const savedRef = React.useRef(normalizeSettings(snapshot.value))
        const revisionRef = React.useRef(snapshot.revision)
        const dirtyRef = React.useRef(false)
        const savingRef = React.useRef(false)
        dirtyRef.current = dirty
        savingRef.current = saving

        React.useEffect(() => {
          if (snapshot.status !== 'ready') return
          const latest = normalizeSettings(snapshot.value)
          if (!initializedRef.current) {
            initializedRef.current = true
            savedRef.current = latest
            revisionRef.current = snapshot.revision
            setDraft(latest)
            setDirty(false)
            return
          }
          if (savingRef.current) return
          if (!dirtyRef.current) {
            savedRef.current = latest
            revisionRef.current = snapshot.revision
            setDraft(latest)
            setConflict(false)
          } else if (revisionRef.current !== snapshot.revision) {
            setConflict(true)
          }
        }, [snapshot])

        const readOnly = snapshot.status !== 'ready' || !snapshot.writable

        function update(patch) {
          if (readOnly || saving) return
          const next = normalizeSettings({ ...draft, ...patch })
          setDraft(next)
          setDirty(true)
          dirtyRef.current = true
          setStatus('idle')
        }

        function discard() {
          if (saving) return
          const latest = store.getSnapshot()
          const saved = normalizeSettings(latest.status === 'ready' ? latest.value : savedRef.current)
          savedRef.current = saved
          revisionRef.current = latest.revision
          setDraft(saved)
          setDirty(false)
          dirtyRef.current = false
          setConflict(false)
          setStatus('idle')
        }

        function restoreDefaults() {
          if (readOnly || saving) return
          setDraft(normalizeSettings(SETTINGS_DEFAULTS))
          setDirty(true)
          dirtyRef.current = true
          setStatus('idle')
        }

        async function save() {
          if (readOnly || saving || !dirtyRef.current) return
          const value = normalizeSettings(draft)
          savingRef.current = true
          setSaving(true)
          setStatus('saving')
          try {
            await store.mutate([{ op: 'set', path: [], value }], revisionRef.current)
            const latest = store.getSnapshot()
            const applied = normalizeSettings(latest.value)
            if (latest.status !== 'ready' || !sameSettings(applied, value)) {
              setStatus('failed')
              return
            }
            savedRef.current = applied
            revisionRef.current = latest.revision
            setDraft(applied)
            setDirty(false)
            dirtyRef.current = false
            setConflict(false)
            setStatus('saved')
          } catch {
            setStatus('failed')
          } finally {
            savingRef.current = false
            setSaving(false)
          }
        }

        let statusText = t.settingsSaved
        let statusClass = ''
        if (snapshot.status === 'loading') statusText = t.settingsLoading
        else if (snapshot.status === 'unavailable') {
          statusText = t.settingsUnavailable
          statusClass = ' is-error'
        } else if (!snapshot.writable) {
          statusText = t.settingsReadOnly
          statusClass = ' is-error'
        } else if (saving) statusText = t.settingsSaving
        else if (status === 'failed') {
          statusText = t.settingsSaveFailed
          statusClass = ' is-error'
        } else if (conflict) {
          statusText = t.settingsConflict
          statusClass = ' is-error'
        } else if (dirty) statusText = t.settingsDirtyStatus
        else if (status === 'saved') {
          statusText = t.settingsSavedOk
          statusClass = ' is-ok'
        }

        const disabled = readOnly || saving
        const copy = (label, hint) =>
          el(
            'div',
            { className: 'dsh-manimgx-settings-row-copy' },
            el('span', { className: 'dsh-manimgx-settings-label' }, label),
            el('span', { className: 'dsh-manimgx-settings-hint' }, hint),
          )
        const switchRow = (key, label, hint) =>
          el(
            'div',
            { className: 'dsh-manimgx-settings-row' },
            copy(label, hint),
            el(SettingsSwitch, {
              checked: draft[key],
              label,
              disabled,
              onChange: (checked) => update({ [key]: checked }),
            }),
          )
        const viewButton = (view, label) =>
          el(
            'button',
            {
              key: view,
              type: 'button',
              role: 'radio',
              'aria-checked': draft.defaultView === view,
              'aria-label': label,
              disabled: disabled || (view === 'code' && !draft.showCode),
              className: `dsh-manimgx-settings-segment${draft.defaultView === view ? ' is-active' : ''}`,
              onClick: () => update({ defaultView: view }),
            },
            label,
          )

        return el(
          'div',
          { className: 'dsh-manimgx-settings' },
          el(
            'header',
            { className: 'dsh-manimgx-settings-head' },
            el('h3', { className: 'dsh-manimgx-settings-title' }, t.settingsTitle),
            el('p', { className: 'dsh-manimgx-settings-desc' }, t.settingsDesc),
          ),
          el(
            'section',
            { className: 'dsh-manimgx-settings-card' },
            el(
              'div',
              { className: 'dsh-manimgx-settings-row' },
              copy(t.settingsDefaultView, t.settingsViewHint),
              el(
                'div',
                { className: 'dsh-manimgx-settings-segments', role: 'radiogroup', 'aria-label': t.settingsDefaultView },
                viewButton('video', t.video),
                viewButton('code', t.code),
              ),
            ),
            switchRow('autoplay', t.settingsAutoplay, t.settingsAutoplayHint),
            switchRow('loop', t.settingsLoop, t.settingsLoopHint),
            switchRow('showCaption', t.settingsCaption, t.settingsCaptionHint),
            switchRow('showCode', t.settingsCode, t.settingsCodeHint),
          ),
          el(
            'section',
            { className: 'dsh-manimgx-settings-card dsh-manimgx-settings-preview' },
            el(
              'div',
              { className: 'dsh-manimgx-settings-card-head' },
              el('h4', { className: 'dsh-manimgx-settings-card-title' }, t.settingsPreviewTitle),
            ),
            el(SettingsPreview, { settings: draft, t }),
          ),
          el(
            'div',
            { className: 'dsh-manimgx-settings-footer' },
            el(
              'p',
              { className: `dsh-manimgx-settings-status${statusClass}`, role: 'status', 'aria-live': 'polite' },
              statusText,
            ),
            el(
              'div',
              { className: 'dsh-manimgx-settings-actions' },
              el(
                'button',
                { type: 'button', className: 'dsh-manimgx-settings-btn', disabled: disabled, onClick: restoreDefaults },
                t.settingsDefaults,
              ),
              el(
                'button',
                { type: 'button', className: 'dsh-manimgx-settings-btn', disabled: disabled || !dirty, onClick: discard },
                t.settingsDiscard,
              ),
              el(
                'button',
                {
                  type: 'button',
                  className: 'dsh-manimgx-settings-btn is-primary',
                  disabled: disabled || !dirty,
                  onClick: () => {
                    void save()
                  },
                },
                t.settingsSave,
              ),
            ),
          ),
        )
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
    const codeBlockStyle = {
      margin: '0',
      padding: '12px 14px',
      maxHeight: '60vh',
      overflow: 'auto',
      border: '1px solid var(--dsw-alias-border-l1)',
      borderRadius: '10px',
      background: 'var(--dsw-alias-bg-layer-1)',
      color: 'var(--dsw-alias-label-primary)',
      fontFamily: 'ui-monospace, SFMono-Regular, Menlo, Consolas, monospace',
      fontSize: '12px',
      lineHeight: '1.6',
      tabSize: 4,
      whiteSpace: 'pre',
    }
    const copyButtonStyle = {
      appearance: 'none',
      display: 'inline-flex',
      alignItems: 'center',
      justifyContent: 'center',
      flexShrink: 0,
      width: '28px',
      height: '28px',
      padding: '0',
      border: '1px solid var(--dsw-alias-border-l1)',
      borderRadius: '6px',
      background: 'var(--dsw-alias-bg-base)',
      color: 'var(--dsw-alias-label-secondary)',
      cursor: 'pointer',
    }

    function PythonCode({ code, ariaLabel, style }) {
      const highlight = highlighterFor('python')
      const lines = highlight(code)
      let children = code
      if (lines) {
        children = []
        lines.forEach((line, lineIndex) => {
          if (lineIndex > 0) children.push('\n')
          line.forEach((span, spanIndex) => {
            children.push(React.createElement('span', { key: `${lineIndex}-${spanIndex}`, style: span.style }, span.text))
          })
        })
      }
      return React.createElement(
        'pre',
        { style, 'aria-label': ariaLabel },
        React.createElement('code', null, ...(Array.isArray(children) ? children : [children])),
      )
    }

    function CopyCodeButton({ code, t }) {
      const [status, setStatus] = React.useState('idle')
      const timerRef = React.useRef(null)

      React.useEffect(() => () => clearTimeout(timerRef.current), [])

      function setStatusForAWhile(next) {
        setStatus(next)
        clearTimeout(timerRef.current)
        timerRef.current = setTimeout(() => setStatus('idle'), 1600)
      }

      async function copy() {
        try {
          if (navigator.clipboard?.writeText) {
            await navigator.clipboard.writeText(code)
          } else {
            const area = document.createElement('textarea')
            area.value = code
            area.setAttribute('readonly', '')
            area.style.position = 'fixed'
            area.style.opacity = '0'
            document.body?.appendChild?.(area)
            area.select?.()
            const ok = typeof document.execCommand === 'function' && document.execCommand('copy')
            area.remove?.()
            if (!ok) throw new Error('copy failed')
          }
          setStatusForAWhile('copied')
        } catch {
          setStatusForAWhile('failed')
        }
      }

      const label = status === 'copied' ? t.codeCopied : status === 'failed' ? t.codeCopyFailed : t.copy
      const Icon = status === 'copied' ? CheckIcon : status === 'failed' ? CloseIcon : CopyIcon
      return React.createElement(
        'button',
        {
          type: 'button',
          className: 'dsh-manimgx-code-copy',
          'aria-label': label,
          title: status === 'idle' ? t.copyCode : label,
          style: copyButtonStyle,
          onClick: () => {
            void copy()
          },
        },
        React.createElement(Icon, { size: 15 }),
      )
    }

    function VideoFence({ code, streaming, children, load, loadSource }) {
      const t = labels()
      const parsed = parseFence(code)
      const src = parsed?.src ?? null
      const initialSettings = getLiveSettings()
      const [state, setState] = React.useState({ kind: 'idle' })
      const [codeState, setCodeState] = React.useState({ kind: 'idle' })
      const [view, setView] = React.useState(initialSettings.defaultView)
      const [settings, setSettings] = React.useState(initialSettings)
      const [poster, setPoster] = React.useState(null)
      const videoRef = React.useRef(null)
      const chosenViewRef = React.useRef(false)
      const loadRef = React.useRef(load)
      const loadSourceRef = React.useRef(loadSource)
      loadRef.current = load
      loadSourceRef.current = loadSource

      function showCode() {
        videoRef.current?.pause()
        chosenViewRef.current = true
        setView('code')
      }

      function showVideo() {
        chosenViewRef.current = true
        setView('video')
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
        setCodeState({ kind: 'loading' })
        setPoster(null)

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

        Promise.resolve()
          .then(() => {
            if (typeof loadSourceRef.current !== 'function') throw new Error('Source loader unavailable')
            return loadSourceRef.current(src, controller.signal)
          })
          .then((result) => {
            if (cancelled) return
            if (result === null || typeof result !== 'object' || typeof result.code !== 'string') {
              throw new Error('Unexpected source payload')
            }
            setCodeState({
              kind: 'ready',
              code: result.code,
              source: typeof result.source === 'string' && result.source !== '' ? result.source : 'scene.py',
            })
          })
          .catch((error) => {
            if (cancelled || error?.name === 'AbortError') return
            setCodeState({ kind: 'error', message: error instanceof Error ? error.message : String(error) })
          })

        return () => {
          cancelled = true
          controller.abort()
          if (url !== undefined) URL.revokeObjectURL(url)
        }
      }, [streaming, src])

      const readyUrl = state.kind === 'ready' ? state.url : null
      React.useEffect(() => {
        if (readyUrl === null || settings.autoplay) return undefined
        let cancelled = false
        capturePreviewPoster(readyUrl).then((captured) => {
          if (!cancelled && captured !== null) setPoster(captured)
        })
        return () => {
          cancelled = true
        }
      }, [readyUrl, settings.autoplay])

      React.useEffect(
        () =>
          subscribeLiveSettings(() => {
            const next = getLiveSettings()
            setSettings(next)
            if (!chosenViewRef.current || !next.showCode) {
              setView(next.showCode && next.defaultView === 'code' ? 'code' : 'video')
            }
          }),
        [],
      )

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
            autoPlay: settings.autoplay,
            muted: settings.autoplay,
            loop: settings.loop,
            ref: videoRef,
            src: state.url,
            poster: settings.autoplay ? undefined : poster ?? undefined,
            'aria-label': caption,
            style: videoStyle,
          }),
          settings.showCaption ? React.createElement('figcaption', { style: captionStyle }, caption) : null,
        )
      } else {
        viewer = React.createElement(
          'div',
          { style: boxStyle },
          React.createElement('div', { style: statusStyle }, state.kind === 'error' ? `${t.failed}: ${state.message}` : t.loading),
          React.createElement('div', { style: captionStyle }, basename(src)),
        )
      }

      let codeViewer
      if (codeState.kind === 'ready') {
        codeViewer = [
          React.createElement(
            'div',
            { key: 'source', style: { ...captionStyle, display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: '10px' } },
            React.createElement('span', null, codeState.source),
            React.createElement(CopyCodeButton, { code: codeState.code, t }),
          ),
          React.createElement(
            PythonCode,
            { key: 'code', style: codeBlockStyle, ariaLabel: `${t.code}: ${codeState.source}`, code: codeState.code },
          ),
        ]
      } else {
        codeViewer = React.createElement(
          'div',
          { style: boxStyle },
          React.createElement(
            'div',
            { style: statusStyle },
            codeState.kind === 'error' ? `${t.codeFailed}: ${codeState.message}` : t.codeLoading,
          ),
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
            { type: 'button', 'aria-pressed': view === 'video', style: tabStyle(view === 'video'), onClick: showVideo },
            t.video,
          ),
          settings.showCode
            ? React.createElement(
                'button',
                { type: 'button', 'aria-pressed': view === 'code', style: tabStyle(view === 'code'), onClick: showCode },
                t.code,
              )
            : null,
        ),
        React.createElement(
          'div',
          { style: { display: view === 'code' ? 'none' : 'flex', flexDirection: 'column', gap: '6px' } },
          viewer,
        ),
        React.createElement(
          'div',
          { style: { display: view === 'code' ? 'flex' : 'none', flexDirection: 'column', gap: '6px' } },
          codeViewer,
        ),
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

    function EditIcon({ size = 16 }) {
      return svgIcon(size, [
        React.createElement('path', { key: 'body', d: 'M12 20h9' }),
        React.createElement('path', { key: 'pencil', d: 'M16.5 3.5a2.12 2.12 0 0 1 3 3L7 19l-4 1 1-4Z' }),
      ])
    }

    function DownloadIcon({ size = 16 }) {
      return svgIcon(size, [
        React.createElement('path', { key: 'arrow', d: 'M12 3v12m0 0 4.5-4.5M12 15l-4.5-4.5' }),
        React.createElement('path', { key: 'tray', d: 'M4 19h16' }),
      ])
    }

    function RevealIcon({ size = 16 }) {
      return svgIcon(size, [
        React.createElement('path', { key: 'folder', d: 'M3 7a2 2 0 0 1 2-2h4l2 2h8a2 2 0 0 1 2 2v8a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2Z' }),
      ])
    }

    function CloseIcon({ size = 18 }) {
      return svgIcon(size, [React.createElement('path', { key: 'x', d: 'm6 6 12 12M18 6 6 18' })])
    }

    function CopyIcon({ size = 15 }) {
      return svgIcon(size, [
        React.createElement('rect', { key: 'back', x: 9, y: 9, width: 11, height: 11, rx: 2 }),
        React.createElement('path', { key: 'front', d: 'M5 15H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v1' }),
      ])
    }

    function CheckIcon({ size = 15 }) {
      return svgIcon(size, [React.createElement('path', { key: 'check', d: 'm5 12 4.5 4.5L19 7' })])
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

    const previewSeekedVideos = new WeakMap()

    function seekPreviewFrame(video) {
      if (!Number.isFinite(video.duration) || video.duration <= 0) return
      const key = typeof video.src === 'string' && video.src !== '' ? video.src : null
      if (key !== null) {
        if (previewSeekedVideos.get(video) === key) return
        previewSeekedVideos.set(video, key)
      }
      video.currentTime = video.duration * 0.45
    }

    function capturePreviewPoster(url) {
      if (typeof document === 'undefined' || typeof document.createElement !== 'function') return Promise.resolve(null)
      return new Promise((resolve) => {
        const video = document.createElement('video')
        if (video === null) {
          resolve(null)
          return
        }
        video.muted = true
        video.playsInline = true
        video.preload = 'auto'
        let settled = false
        const finish = (poster) => {
          if (settled) return
          settled = true
          video.onerror = null
          video.onloadeddata = null
          video.onseeked = null
          try {
            video.removeAttribute('src')
            video.load?.()
          } catch {}
          resolve(poster)
        }
        video.onerror = () => finish(null)
        video.onloadeddata = () => {
          if (settled) return
          if (!Number.isFinite(video.duration) || video.duration <= 0) {
            finish(null)
            return
          }
          video.onseeked = () => {
            if (settled) return
            try {
              if (!video.videoWidth || !video.videoHeight) return finish(null)
              const canvas = document.createElement('canvas')
              if (canvas === null) return finish(null)
              canvas.width = video.videoWidth
              canvas.height = video.videoHeight
              const context = canvas.getContext('2d')
              if (context === null) return finish(null)
              context.drawImage(video, 0, 0, canvas.width, canvas.height)
              finish(canvas.toDataURL('image/jpeg', 0.85))
            } catch {
              finish(null)
            }
          }
          video.currentTime = video.duration * 0.45
        }
        video.src = url
        video.load?.()
      })
    }

    function gallerySourceUrl(item) {
      return `${GALLERY_SOURCE_ROUTE}?workspaceId=${encodeURIComponent(item.workspaceId)}&path=${encodeURIComponent(item.path)}`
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

    function PlayerModal({ item, t, chinese, onClose, onUpdated, onTagClick }) {
      const [failed, setFailed] = React.useState(false)
      const [view, setView] = React.useState('video')
      const [codeState, setCodeState] = React.useState({ kind: 'idle' })
      const [meta, setMeta] = React.useState({
        title: item.title,
        description: item.description,
        tags: Array.isArray(item.tags) ? item.tags : [],
      })
      const [editing, setEditing] = React.useState(false)
      const [draft, setDraft] = React.useState({ title: '', description: '', tags: '' })
      const [saving, setSaving] = React.useState(false)
      const [saveError, setSaveError] = React.useState('')
      const closeRef = React.useRef(null)
      const videoRef = React.useRef(null)

      function showCode() {
        videoRef.current?.pause?.()
        setView('code')
      }

      function startEdit() {
        setDraft({ title: meta.title, description: meta.description, tags: meta.tags.join(', ') })
        setSaveError('')
        setEditing(true)
      }

      function saveEdit() {
        if (saving) return
        setSaving(true)
        setSaveError('')
        const patch = {
          title: draft.title,
          description: draft.description,
          tags: draft.tags.split(/[,，]/).map((tag) => tag.trim()).filter(Boolean),
        }
        Promise.resolve()
          .then(() =>
            galleryRequest(
              `${GALLERY_API_ROUTE}?workspaceId=${encodeURIComponent(item.workspaceId)}&path=${encodeURIComponent(item.path)}`,
              {
                method: `PUT`,
                headers: { 'Content-Type': `application/json` },
                body: JSON.stringify(patch),
              },
            ),
          )
          .then((result) => {
            const next = {
              title: typeof result?.title === 'string' ? result.title : patch.title.trim(),
              description: typeof result?.description === 'string' ? result.description : patch.description.trim(),
              tags: Array.isArray(result?.tags) ? result.tags : patch.tags,
            }
            setMeta(next)
            setEditing(false)
            onUpdated?.(next)
          })
          .catch((error) => setSaveError(`${t.gallerySaveFailed}: ${errorMessage(error)}`))
          .finally(() => setSaving(false))
      }

      React.useEffect(() => {
        if (view !== 'code') return undefined
        let cancelled = false
        if (typeof item.source !== 'string' || item.source === '') {
          setCodeState({ kind: 'error', message: t.galleryNoSource })
          return undefined
        }
        setCodeState({ kind: 'loading' })
        Promise.resolve()
          .then(() => galleryRequest(gallerySourceUrl(item)))
          .then((result) => {
            if (cancelled) return
            if (result === null || typeof result !== 'object' || typeof result.code !== 'string') {
              throw new Error('Unexpected source payload')
            }
            setCodeState({
              kind: 'ready',
              code: result.code,
              source: typeof result.source === 'string' && result.source !== '' ? result.source : item.source,
            })
          })
          .catch((error) => {
            if (cancelled) return
            setCodeState({ kind: 'error', message: errorMessage(error) })
          })
        return () => {
          cancelled = true
        }
      }, [view, item])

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
      }, [onClose])

      let videoPane = failed
        ? React.createElement(
            'div',
            { className: 'dsh-manimgx-gallery-video-failed', role: 'alert' },
            React.createElement(FilmIcon, { size: 28 }),
            React.createElement('span', null, t.galleryVideoError),
          )
        : React.createElement('video', {
            ref: videoRef,
            className: 'dsh-manimgx-gallery-video',
            controls: true,
            autoPlay: true,
            playsInline: true,
            preload: 'metadata',
            src: galleryVideoUrl(item),
            'aria-label': item.title,
            onError: () => setFailed(true),
          })
      videoPane = React.createElement(
        'div',
        { className: 'dsh-manimgx-gallery-pane', style: { display: view === 'video' ? 'block' : 'none' } },
        videoPane,
      )
      let codePane
      if (codeState.kind === 'ready') {
        codePane = React.createElement(
          'div',
          { className: 'dsh-manimgx-gallery-code-pane' },
          React.createElement(
            'div',
            { className: 'dsh-manimgx-gallery-code-head' },
            React.createElement('span', null, codeState.source),
            React.createElement(CopyCodeButton, { code: codeState.code, t }),
          ),
          React.createElement(PythonCode, {
            style: { ...codeBlockStyle, maxHeight: '56vh' },
            ariaLabel: `${t.code}: ${codeState.source}`,
            code: codeState.code,
          }),
        )
      } else {
        codePane = React.createElement(
          'div',
          { className: 'dsh-manimgx-gallery-code-state' },
          codeState.kind === 'error' ? `${t.codeFailed}: ${codeState.message}` : t.codeLoading,
        )
      }
      codePane = React.createElement(
        'div',
        { className: 'dsh-manimgx-gallery-pane', style: { display: view === 'code' ? 'block' : 'none' } },
        codePane,
      )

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
            React.createElement('h2', { id: `dsh-manimgx-player-title`, className: 'dsh-manimgx-gallery-modal-title' }, meta.title),
            React.createElement(
              'div',
              { className: 'dsh-manimgx-gallery-modal-head-actions' },
              editing
                ? null
                : React.createElement(
                    'button',
                    {
                      type: 'button',
                      className: 'dsh-manimgx-gallery-iconbtn',
                      'aria-label': t.galleryEdit,
                      title: t.galleryEdit,
                      onClick: startEdit,
                    },
                    React.createElement(EditIcon),
                  ),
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
          ),
          React.createElement(
            'div',
            { className: 'dsh-manimgx-gallery-modal-body' },
            React.createElement(
              'div',
              { className: 'dsh-manimgx-gallery-viewtabs', role: 'group', 'aria-label': t.view },
              React.createElement(
                'button',
                {
                  type: 'button',
                  className: `dsh-manimgx-gallery-viewtab${view === 'video' ? ' is-active' : ''}`,
                  'aria-pressed': view === 'video',
                  onClick: () => setView('video'),
                },
                t.video,
              ),
              React.createElement(
                'button',
                {
                  type: 'button',
                  className: `dsh-manimgx-gallery-viewtab${view === 'code' ? ' is-active' : ''}`,
                  'aria-pressed': view === 'code',
                  onClick: showCode,
                },
                t.code,
              ),
            ),
            videoPane,
            codePane,
            React.createElement(
              'div',
              { className: 'dsh-manimgx-gallery-video-meta' },
              [item.workspaceTitle, formatBytes(item.size), formatGalleryDate(item.mtime, chinese)].filter(Boolean).join(' · '),
            ),
            editing
              ? React.createElement(
                  'div',
                  { className: 'dsh-manimgx-gallery-editform' },
                  React.createElement('label', { className: 'dsh-manimgx-gallery-field' }, t.galleryEditTitle),
                  React.createElement('input', {
                    type: 'text',
                    className: 'dsh-manimgx-gallery-field-input',
                    value: draft.title,
                    maxLength: 200,
                    onChange: (event) => setDraft({ ...draft, title: event.target.value }),
                  }),
                  React.createElement('label', { className: 'dsh-manimgx-gallery-field' }, t.galleryEditDescription),
                  React.createElement('textarea', {
                    className: 'dsh-manimgx-gallery-field-input',
                    rows: 3,
                    value: draft.description,
                    maxLength: 2000,
                    onChange: (event) => setDraft({ ...draft, description: event.target.value }),
                  }),
                  React.createElement('label', { className: 'dsh-manimgx-gallery-field' }, t.galleryEditTags),
                  React.createElement('input', {
                    type: 'text',
                    className: 'dsh-manimgx-gallery-field-input',
                    value: draft.tags,
                    placeholder: t.galleryEditTagsHint,
                    onChange: (event) => setDraft({ ...draft, tags: event.target.value }),
                  }),
                  saveError === ''
                    ? null
                    : React.createElement('div', { className: 'dsh-manimgx-gallery-banner', role: 'alert' }, saveError),
                  React.createElement(
                    'div',
                    { className: 'dsh-manimgx-gallery-actions' },
                    React.createElement(
                      'button',
                      {
                        type: 'button',
                        className: 'dsh-manimgx-gallery-button',
                        disabled: saving,
                        onClick: () => setEditing(false),
                      },
                      t.galleryCancel,
                    ),
                    React.createElement(
                      'button',
                      {
                        type: 'button',
                        className: 'dsh-manimgx-gallery-button is-primary',
                        disabled: saving,
                        onClick: saveEdit,
                      },
                      saving ? t.gallerySaving : t.gallerySave,
                    ),
                  ),
                )
              : React.createElement(
                  'div',
                  { className: 'dsh-manimgx-gallery-detail' },
                  meta.description
                    ? React.createElement('p', { className: 'dsh-manimgx-gallery-video-desc' }, meta.description)
                    : null,
                  meta.tags.length > 0
                    ? React.createElement(
                        'div',
                        { className: 'dsh-manimgx-gallery-tags' },
                        ...meta.tags.map((tag) =>
                          React.createElement(
                            'button',
                            {
                              key: tag,
                              type: 'button',
                              className: 'dsh-manimgx-gallery-tag',
                              title: `${t.gallerySearch}: ${tag}`,
                              onClick: () => onTagClick?.(tag),
                            },
                            tag,
                          ),
                        ),
                      )
                    : null,
                ),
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
            React.createElement(
              'h2',
              { id: `dsh-manimgx-confirm-title`, className: 'dsh-manimgx-gallery-modal-title' },
              t.galleryDeleteTitle,
            ),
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
            React.createElement(
              'p',
              { className: 'dsh-manimgx-gallery-confirm-copy' },
              t.galleryDeleteBody,
            ),
            React.createElement(
              'p',
              { className: 'dsh-manimgx-gallery-confirm-warning', role: 'note' },
              t.galleryDeleteWarning,
            ),
            React.createElement('div', { className: 'dsh-manimgx-gallery-confirm-file' }, item.path),
          ),
          React.createElement(
            'div',
            { className: 'dsh-manimgx-gallery-confirm-actions' },
            React.createElement(
              'button',
              {
                type: 'button',
                className: 'dsh-manimgx-gallery-button',
                disabled: deleting,
                onClick: onCancel,
              },
              t.galleryCancel,
            ),
            React.createElement(
              'button',
              {
                type: 'button',
                className: 'dsh-manimgx-gallery-button is-danger',
                disabled: deleting,
                onClick: onConfirm,
              },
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
      const [revealingKey, setRevealingKey] = React.useState('')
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

      function updateItem(updated) {
        if (selected === null) return
        setState((previous) => ({
          ...previous,
          items: previous.items.map((item) =>
            item.workspaceId === selected.workspaceId && item.path === selected.path ? { ...item, ...updated } : item,
          ),
        }))
      }

      function revealItem(target) {
        const key = `${target.workspaceId}:${target.path}`
        if (revealingKey === key) return
        setRevealingKey(key)
        setActionError('')
        Promise.resolve()
          .then(() =>
            galleryRequest(
              `${GALLERY_REVEAL_ROUTE}?workspaceId=${encodeURIComponent(target.workspaceId)}&path=${encodeURIComponent(target.path)}`,
              { method: `POST` },
            ),
          )
          .catch((error) => {
            if (alive.current) setActionError(`${t.galleryRevealFailed}: ${errorMessage(error)}`)
          })
          .finally(() => {
            if (alive.current) setRevealingKey('')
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
                  className: 'dsh-manimgx-gallery-card-open',
                  'aria-label': `${t.galleryOpen}: ${item.title}`,
                  onClick: () => setSelected(item),
                },
              ),
              React.createElement(
                'div',
                { className: 'dsh-manimgx-gallery-thumb' },
                React.createElement('video', {
                  className: 'dsh-manimgx-gallery-preview',
                  src: `${galleryVideoUrl(item)}#t=1.0`,
                  muted: true,
                  playsInline: true,
                  preload: 'auto',
                  tabIndex: -1,
                  'aria-hidden': 'true',
                  onLoadedData: (event) => seekPreviewFrame(event.currentTarget),
                  onCanPlay: (event) => seekPreviewFrame(event.currentTarget),
                }),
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
                      ...tags.slice(0, 3).map((tag) =>
                        React.createElement(
                          'button',
                          {
                            key: tag,
                            type: 'button',
                            className: 'dsh-manimgx-gallery-tag',
                            title: `${t.gallerySearch}: ${tag}`,
                            onClick: () => setQuery(tag),
                          },
                          tag,
                        ),
                      ),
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
              React.createElement(
                'div',
                {
                  className: 'dsh-manimgx-gallery-card-actions',
                  role: 'group',
                  'aria-label': t.galleryActions,
                },
                React.createElement(
                  'a',
                  {
                    className: 'dsh-manimgx-gallery-card-action',
                    href: `${galleryVideoUrl(item)}&download=1`,
                    download: basename(item.path),
                    'aria-label': `${t.galleryDownload}: ${item.title}`,
                    title: t.galleryDownload,
                  },
                  React.createElement(DownloadIcon),
                ),
                React.createElement(
                  'button',
                  {
                    type: 'button',
                    className: 'dsh-manimgx-gallery-card-action',
                    'aria-label': `${t.galleryReveal}: ${item.title}`,
                    title: t.galleryReveal,
                    disabled: revealingKey === key,
                    onClick: () => revealItem(item),
                  },
                  React.createElement(RevealIcon),
                ),
                React.createElement(
                  'button',
                  {
                    type: 'button',
                    className: 'dsh-manimgx-gallery-card-action is-danger',
                    'aria-label': `${t.galleryDelete}: ${item.title}`,
                    title: t.galleryDelete,
                    onClick: () => setPendingDelete(item),
                  },
                  React.createElement(TrashIcon),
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
            onUpdated: updateItem,
            onTagClick: (tag) => {
              setQuery(tag)
              setSelected(null)
            },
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
.dsh-manimgx-gallery-iconbtn:focus-visible,.dsh-manimgx-gallery-button:focus-visible,.dsh-manimgx-gallery-card-action:focus-visible,.dsh-manimgx-gallery-card-open:focus-visible,.dsh-manimgx-gallery-input:focus-visible{outline:2px solid var(--dsw-alias-border-l2);outline-offset:2px}
.dsh-manimgx-gallery-toolbar{display:flex;align-items:center;gap:16px;margin-bottom:22px}
.dsh-manimgx-gallery-search{position:relative;display:flex;align-items:center;flex:1;max-width:560px;min-width:0}
.dsh-manimgx-gallery-search>svg{position:absolute;left:13px;color:var(--dsw-alias-label-secondary);pointer-events:none}
.dsh-manimgx-gallery-input{box-sizing:border-box;width:100%;height:40px;padding:0 14px 0 38px;border:1px solid var(--dsw-alias-border-l1);border-radius:10px;background:var(--dsw-alias-bg-layer-1);color:var(--dsw-alias-label-primary);font:inherit;font-size:13px;outline:none;transition:border-color .15s}
.dsh-manimgx-gallery-input::placeholder{color:var(--dsw-alias-label-secondary);opacity:.75}
.dsh-manimgx-gallery-input:focus{border-color:var(--dsw-alias-border-l2)}
.dsh-manimgx-gallery-count{margin-left:auto;flex:none;font-size:12px;color:var(--dsw-alias-label-secondary);white-space:nowrap}
.dsh-manimgx-gallery-banner{display:flex;align-items:center;gap:8px;margin-bottom:16px;padding:10px 12px;border:1px solid rgba(201,55,44,.35);border-radius:10px;background:rgba(201,55,44,.08);color:#c9372c;font-size:12px;line-height:1.5}
.dsh-manimgx-gallery-grid{display:grid;grid-template-columns:repeat(auto-fill,minmax(250px,1fr));gap:20px}
.dsh-manimgx-gallery-card{position:relative;display:flex;flex-direction:column;min-width:0;overflow:hidden;border:1px solid var(--dsw-alias-border-l1);border-radius:14px;background:var(--dsw-alias-bg-layer-1);transition:transform .16s,border-color .16s,box-shadow .16s}
.dsh-manimgx-gallery-card:hover{transform:translateY(-2px);border-color:var(--dsw-alias-border-l2);box-shadow:0 10px 28px rgba(0,0,0,.10)}
.dsh-manimgx-gallery-card-open{position:absolute;inset:0;z-index:1;box-sizing:border-box;padding:0;border:0;border-radius:inherit;background:transparent;cursor:pointer}
.dsh-manimgx-gallery-thumb{position:relative;display:flex;align-items:center;justify-content:center;width:100%;aspect-ratio:16/9;padding:0;border:0;overflow:hidden;background:radial-gradient(circle at 72% 24%,rgba(99,102,241,.45),transparent 48%),linear-gradient(140deg,#17153a 0%,#0d1226 52%,#0a2a36 100%);color:#fff;cursor:pointer}
.dsh-manimgx-gallery-preview{position:absolute;inset:0;width:100%;height:100%;object-fit:cover;pointer-events:none}
.dsh-manimgx-gallery-thumb::before{content:"";position:absolute;inset:0;background-image:linear-gradient(rgba(255,255,255,.05) 1px,transparent 1px),linear-gradient(90deg,rgba(255,255,255,.05) 1px,transparent 1px);background-size:28px 28px;mask-image:linear-gradient(135deg,rgba(0,0,0,.55),transparent 72%);pointer-events:none}
.dsh-manimgx-gallery-play{position:relative;z-index:1;display:flex;align-items:center;justify-content:center;width:48px;height:48px;padding-left:2px;border:1px solid rgba(255,255,255,.28);border-radius:50%;background:rgba(255,255,255,.16);color:#fff;backdrop-filter:blur(6px);transition:transform .16s,background .16s;pointer-events:none}
.dsh-manimgx-gallery-card:hover .dsh-manimgx-gallery-play,.dsh-manimgx-gallery-card:focus-within .dsh-manimgx-gallery-play{transform:scale(1.08);background:rgba(255,255,255,.26)}
.dsh-manimgx-gallery-badge{position:absolute;right:10px;bottom:10px;padding:3px 7px;border-radius:6px;background:rgba(3,7,18,.58);color:rgba(255,255,255,.9);font-size:11px;line-height:16px;backdrop-filter:blur(8px)}
.dsh-manimgx-gallery-card-meta{display:flex;flex-direction:column;gap:6px;min-width:0;padding:14px 14px 10px}
.dsh-manimgx-gallery-card-title-row{display:flex;align-items:flex-start;gap:8px;min-width:0}
.dsh-manimgx-gallery-card-title{flex:1;min-width:0;margin:1px 0 0;overflow:hidden;color:var(--dsw-alias-label-primary);font-size:14px;font-weight:600;line-height:1.45;text-overflow:ellipsis;white-space:nowrap}
.dsh-manimgx-gallery-card-desc{margin:0;overflow:hidden;color:var(--dsw-alias-label-secondary);font-size:12px;line-height:1.5;text-overflow:ellipsis;white-space:nowrap}
.dsh-manimgx-gallery-tags{position:relative;z-index:2;display:flex;flex-wrap:wrap;gap:6px;min-width:0}
.dsh-manimgx-gallery-tags.is-card{flex-wrap:nowrap;overflow:hidden}
.dsh-manimgx-gallery-tag{display:inline-flex;flex:none;align-items:center;max-width:100%;overflow:hidden;padding:1px 7px;border:0;border-radius:999px;background:var(--dsw-alias-bg-base);color:var(--dsw-alias-label-secondary);font:inherit;font-size:11px;line-height:17px;text-overflow:ellipsis;white-space:nowrap;cursor:pointer;transition:color .15s,background .15s}
.dsh-manimgx-gallery-tag:hover{color:var(--dsw-alias-label-primary);background:var(--dsw-alias-bg-layer-1)}
.dsh-manimgx-gallery-tag:focus-visible{outline:2px solid var(--dsw-alias-border-l2);outline-offset:1px}
.dsh-manimgx-gallery-workspace{align-self:flex-start;max-width:100%;overflow:hidden;padding:2px 8px;border:1px solid var(--dsw-alias-border-l1);border-radius:999px;color:var(--dsw-alias-label-secondary);font-size:11px;line-height:17px;text-overflow:ellipsis;white-space:nowrap}
.dsh-manimgx-gallery-card-sub{overflow:hidden;color:var(--dsw-alias-label-secondary);font-size:11px;line-height:1.45;opacity:.88;text-overflow:ellipsis;white-space:nowrap}
.dsh-manimgx-gallery-card-actions{position:relative;z-index:2;display:flex;align-items:center;gap:4px;padding:6px 10px 8px;border-top:1px solid var(--dsw-alias-border-l1)}
.dsh-manimgx-gallery-card-action{box-sizing:border-box;display:inline-flex;align-items:center;justify-content:center;width:30px;height:30px;flex:none;padding:0;border:0;border-radius:8px;background:transparent;color:var(--dsw-alias-label-secondary);text-decoration:none;cursor:pointer;transition:color .15s,background .15s}
.dsh-manimgx-gallery-card-action:hover:not(:disabled){background:var(--dsw-alias-bg-layer-2);color:var(--dsw-alias-label-primary)}
.dsh-manimgx-gallery-card-action:disabled{opacity:.5;cursor:default}
.dsh-manimgx-gallery-card-action.is-danger:hover:not(:disabled){background:rgba(201,55,44,.10);color:#c9372c}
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
.dsh-manimgx-gallery-modal-head-actions{display:flex;align-items:center;gap:8px;flex:none}
.dsh-manimgx-gallery-modal-body{display:flex;flex-direction:column;gap:12px;min-height:0;padding:16px 18px 18px;overflow:auto}
.dsh-manimgx-gallery-video{display:block;width:100%;max-height:68vh;border-radius:10px;background:#000;outline:none}
.dsh-manimgx-gallery-video-meta{color:var(--dsw-alias-label-secondary);font-size:12px;line-height:1.5;overflow-wrap:anywhere}
.dsh-manimgx-gallery-video-desc{margin:0;color:var(--dsw-alias-label-primary);font-size:13px;line-height:1.65;overflow-wrap:anywhere}
.dsh-manimgx-gallery-detail{display:flex;flex-direction:column;gap:12px;min-width:0}
.dsh-manimgx-gallery-actions{display:flex;flex-wrap:wrap;align-items:center;gap:8px}
.dsh-manimgx-gallery-actions .dsh-manimgx-gallery-button{height:32px;padding:0 12px;font-size:12px;text-decoration:none}
.dsh-manimgx-gallery-editform{display:flex;flex-direction:column;gap:6px;min-width:0}
.dsh-manimgx-gallery-field{color:var(--dsw-alias-label-secondary);font-size:12px;line-height:1.4}
.dsh-manimgx-gallery-field-input{box-sizing:border-box;width:100%;padding:8px 10px;border:1px solid var(--dsw-alias-border-l1);border-radius:8px;background:var(--dsw-alias-bg-base);color:var(--dsw-alias-label-primary);font:inherit;font-size:13px;line-height:1.5;outline:none;resize:vertical}
.dsh-manimgx-gallery-field-input:focus{border-color:var(--dsw-alias-border-l2)}
.dsh-manimgx-gallery-modal .dsh-manimgx-gallery-banner{margin-bottom:0}
.dsh-manimgx-gallery-video-path{color:var(--dsw-alias-label-secondary);font-family:ui-monospace,SFMono-Regular,Menlo,Consolas,monospace;font-size:11px;line-height:1.5;overflow-wrap:anywhere;opacity:.82}
.dsh-manimgx-gallery-video-source{color:var(--dsw-alias-label-secondary);font-size:12px;line-height:1.5;overflow-wrap:anywhere}
.dsh-manimgx-gallery-video-failed{display:flex;flex-direction:column;align-items:center;justify-content:center;gap:10px;min-height:240px;padding:24px;border-radius:10px;background:#05070d;color:rgba(255,255,255,.86);font-size:13px;text-align:center}
.dsh-manimgx-gallery-viewtabs{display:flex;align-items:center;align-self:flex-start;gap:2px;padding:4px;border:1px solid var(--dsw-alias-border-l1);border-radius:8px;background:var(--dsw-alias-bg-layer-1)}
.dsh-manimgx-gallery-viewtab{appearance:none;min-height:32px;padding:5px 10px;border:1px solid transparent;border-radius:5px;background:transparent;color:var(--dsw-alias-label-secondary);font:inherit;font-size:12px;font-weight:400;line-height:18px;cursor:pointer}
.dsh-manimgx-gallery-viewtab.is-active{border-color:var(--dsw-alias-border-l2);background:var(--dsw-alias-bg-base);color:var(--dsw-alias-label-primary);font-weight:600}
.dsh-manimgx-gallery-code-pane{display:flex;flex-direction:column;gap:8px;min-width:0}
.dsh-manimgx-gallery-code-head{display:flex;align-items:center;justify-content:space-between;gap:12px;color:var(--dsw-alias-label-secondary);font-family:ui-monospace,SFMono-Regular,Menlo,Consolas,monospace;font-size:12px;line-height:1.5}
.dsh-manimgx-gallery-code-state{display:flex;align-items:center;justify-content:center;min-height:240px;padding:24px;border:1px solid var(--dsw-alias-border-l1);border-radius:10px;background:var(--dsw-alias-bg-layer-1);color:var(--dsw-alias-label-secondary);font-size:13px;line-height:1.6;text-align:center}
.dsh-manimgx-gallery-confirm-copy{margin:0;color:var(--dsw-alias-label-secondary);font-size:13px;line-height:1.65}
.dsh-manimgx-gallery-confirm-warning{margin:0;padding:10px 12px;border:1px solid color-mix(in srgb,var(--dsw-alias-state-error-primary,#c9372c) 35%,transparent);border-radius:9px;background:color-mix(in srgb,var(--dsw-alias-state-error-primary,#c9372c) 9%,transparent);color:var(--dsw-alias-state-error-primary,#c9372c);font-size:13px;font-weight:500;line-height:1.65}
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
  .dsh-manimgx-gallery-card,.dsh-manimgx-gallery-play,.dsh-manimgx-gallery-iconbtn,.dsh-manimgx-gallery-button{transition:none}
  .dsh-manimgx-gallery-card:hover{transform:none}
  .dsh-manimgx-gallery-spinner,.dsh-manimgx-gallery-iconbtn .is-spinning{animation-duration:2.4s}
}
.dsh-manimgx-settings{display:flex;flex-direction:column;gap:18px;max-width:760px;color:var(--dsw-alias-label-primary,inherit);font-family:inherit}
.dsh-manimgx-settings-head{display:flex;flex-direction:column;gap:6px}
.dsh-manimgx-settings-title{margin:0;font-size:16px;font-weight:600;line-height:1.4}
.dsh-manimgx-settings-desc{margin:0;font-size:13px;line-height:1.6;color:var(--dsw-alias-label-secondary,inherit);opacity:.86}
.dsh-manimgx-settings-card{box-sizing:border-box;border:1px solid var(--dsw-alias-border-l1,rgba(128,128,128,.22));border-radius:14px;padding:2px 16px}
.dsh-manimgx-settings-row{display:flex;align-items:center;justify-content:space-between;gap:20px;padding:13px 0;border-bottom:1px solid var(--dsw-alias-border-l1,rgba(128,128,128,.16))}
.dsh-manimgx-settings-row:last-child{border-bottom:none}
.dsh-manimgx-settings-row-copy{display:flex;flex-direction:column;gap:3px;min-width:0}
.dsh-manimgx-settings-label{font-size:14px;font-weight:500;line-height:1.45}
.dsh-manimgx-settings-hint{font-size:12.5px;line-height:1.55;color:var(--dsw-alias-label-secondary,inherit);opacity:.78}
.dsh-manimgx-settings-switch{display:inline-flex;align-items:center;flex:none;box-sizing:border-box;width:38px;height:22px;padding:2px;border:0;border-radius:999px;background:rgba(128,128,128,.35);cursor:pointer;transition:background .16s ease}
.dsh-manimgx-settings-switch.is-on{background:var(--dsw-alias-button-primary-fill,#4c6ef5)}
.dsh-manimgx-settings-switch:disabled{opacity:.5;cursor:not-allowed}
.dsh-manimgx-settings-switch:focus-visible{outline:2px solid var(--dsw-alias-button-primary-fill,#4c6ef5);outline-offset:2px}
.dsh-manimgx-settings-knob{display:block;width:18px;height:18px;border-radius:50%;background:#fff;box-shadow:0 1px 3px rgba(0,0,0,.25);transition:transform .16s ease}
.dsh-manimgx-settings-switch.is-on .dsh-manimgx-settings-knob{transform:translateX(16px)}
.dsh-manimgx-settings-segments{display:inline-flex;flex:none;gap:2px;padding:3px;border-radius:9px;background:rgba(128,128,128,.14)}
.dsh-manimgx-settings-segment{box-sizing:border-box;border:0;padding:5px 14px;border-radius:7px;background:transparent;color:inherit;font:inherit;font-size:13px;line-height:1.4;cursor:pointer;opacity:.72;transition:background .16s ease,opacity .16s ease}
.dsh-manimgx-settings-segment.is-active{background:rgba(128,128,128,.24);opacity:1;font-weight:500}
.dsh-manimgx-settings-segment:disabled{opacity:.38;cursor:not-allowed}
.dsh-manimgx-settings-segment:focus-visible{outline:2px solid var(--dsw-alias-button-primary-fill,#4c6ef5);outline-offset:1px}
.dsh-manimgx-settings-preview{display:flex;flex-direction:column;gap:12px;padding:16px}
.dsh-manimgx-settings-card-head{display:flex;align-items:center;justify-content:space-between;gap:12px}
.dsh-manimgx-settings-card-title{margin:0;font-size:14px;font-weight:600;line-height:1.4}
.dsh-manimgx-settings-preview-frame{display:flex;flex-direction:column;overflow:hidden;border:1px solid rgba(128,128,128,.22);border-radius:12px;background:#0d1117;color:#e6edf3}
.dsh-manimgx-settings-tabs{display:flex;gap:4px;padding:8px 10px;border-bottom:1px solid rgba(255,255,255,.08);background:rgba(255,255,255,.04)}
.dsh-manimgx-settings-tabs span{padding:3px 10px;border-radius:6px;font-size:12px;line-height:1.5;color:rgba(255,255,255,.58)}
.dsh-manimgx-settings-tabs span.is-active{background:rgba(255,255,255,.14);color:#fff}
.dsh-manimgx-settings-video{display:block;width:100%;max-height:340px;background:#000;object-fit:contain}
.dsh-manimgx-settings-code{margin:0;padding:16px;overflow-x:auto;background:transparent;color:#e6edf3;font:12px/1.7 var(--ds-font-family-code,ui-monospace,SFMono-Regular,Menlo,monospace);tab-size:2}
.dsh-manimgx-settings-caption{padding:10px 14px;border-top:1px solid rgba(255,255,255,.08);background:rgba(255,255,255,.04);font-size:13px;line-height:1.5;color:rgba(255,255,255,.8)}
.dsh-manimgx-settings-note{margin:0;font-size:12.5px;line-height:1.6;color:var(--dsw-alias-label-secondary,inherit);opacity:.78}
.dsh-manimgx-settings-draft-hint{margin:0;font-size:12.5px;line-height:1.6;color:var(--dsw-alias-label-secondary,inherit);opacity:.78}
.dsh-manimgx-settings-footer{display:flex;flex-wrap:wrap;align-items:center;justify-content:space-between;gap:12px}
.dsh-manimgx-settings-status{margin:0;font-size:13px;line-height:1.5;color:var(--dsw-alias-label-secondary,inherit)}
.dsh-manimgx-settings-status.is-error{color:var(--dsw-alias-state-error-primary,#d33)}
.dsh-manimgx-settings-status.is-ok{color:#1a7f37}
.dsh-manimgx-settings-actions{display:flex;flex-wrap:wrap;gap:8px}
.dsh-manimgx-settings-btn{box-sizing:border-box;height:34px;padding:0 14px;border:1px solid var(--dsw-alias-border-l1,rgba(128,128,128,.32));border-radius:9px;background:transparent;color:inherit;font:inherit;font-size:13px;font-weight:500;cursor:pointer;transition:background .16s ease,filter .16s ease}
.dsh-manimgx-settings-btn:hover:not(:disabled){background:rgba(128,128,128,.12)}
.dsh-manimgx-settings-btn:disabled{opacity:.45;cursor:not-allowed}
.dsh-manimgx-settings-btn:focus-visible{outline:2px solid var(--dsw-alias-button-primary-fill,#4c6ef5);outline-offset:2px}
.dsh-manimgx-settings-btn.is-primary{border-color:transparent;background:var(--dsw-alias-button-primary-fill,#4c6ef5);color:#fff}
.dsh-manimgx-settings-btn.is-primary:hover:not(:disabled){background:var(--dsw-alias-button-primary-fill,#4c6ef5);filter:brightness(1.08)}
@media (max-width:560px){
  .dsh-manimgx-settings-row{gap:12px}
  .dsh-manimgx-settings-footer{align-items:flex-start;flex-direction:column}
}
@media (prefers-reduced-motion:reduce){
  .dsh-manimgx-settings-switch,.dsh-manimgx-settings-knob,.dsh-manimgx-settings-segment,.dsh-manimgx-settings-btn{transition:none}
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

      if (typeof ctx.inject === 'function' && typeof ctx.effect === 'function') {
        ctx.inject(['slots', 'configForms'], (child) => {
          if (
            typeof child.configForms?.whileServed !== 'function' ||
            typeof child.configForms?.describe !== 'function'
          ) {
            return
          }
          child.effect(
            () =>
              child.configForms.whileServed([SETTINGS_NAMESPACE], () => {
                const described = child.configForms.describe()
                const sync = () => {
                  const view = described.getSnapshot()?.view
                  setLiveSettings(view?.namespaces?.find((entry) => entry.ns === SETTINGS_NAMESPACE)?.value)
                }
                sync()
                const stop = described.subscribe(sync)
                const page = child.slots.inject('plugins.bundle.config', () =>
                  child.slots.register(
                    { name: 'plugins.bundle.config', key: SETTINGS_PAGE_KEY },
                    createSettingsPage(child),
                  ),
                )
                return () => {
                  stop()
                  page?.()
                }
              }),
            'dsh-manimgx: settings page',
          )
        })
      }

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
              loadSource: (path, signal) =>
                galleryRequest(`${GALLERY_SOURCE_ROUTE}?path=${encodeURIComponent(resolveVideoPath(sessionId, path))}`, {
                  signal,
                }),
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
