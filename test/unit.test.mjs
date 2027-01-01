import assert from 'node:assert/strict';
import { chmod, mkdir, mkdtemp, readFile, rm, symlink, writeFile } from 'node:fs/promises';
import path from 'node:path';
import os from 'node:os';
import { PassThrough, Writable } from 'node:stream';
import { test } from 'node:test';
import { fileURLToPath } from 'node:url';
import vm from 'node:vm';

const packageRoot = path.join(path.dirname(fileURLToPath(import.meta.url)), '..');
const read = (relativePath) => readFile(path.join(packageRoot, relativePath), 'utf8');

test('manifest declares a DSH bundle with host and client entries', async () => {
  const manifest = JSON.parse(await read('package.json'));

  assert.equal(manifest.name, 'dsh-manimgx');
  assert.equal(manifest.license, 'MIT');
  assert.ok(manifest.dsh?.bundle?.patch, 'dsh.bundle.patch is declared');
  assert.equal(manifest.dsh?.client?.platform, 'web');
  assert.ok(Array.isArray(manifest.dsh.client.inject), 'client inject list is declared');
  assert.ok(manifest.exports?.['.'], 'exports "." is declared');
  assert.ok(manifest.exports?.['./client'], 'exports "./client" is declared');
  assert.ok(manifest.exports?.['./icon'], 'exports "./icon" is declared');
  assert.ok(manifest.exports?.['./locale/*.json'], 'locale exports are declared');

  await read(manifest.dsh.bundle.patch);
  for (const entry of Object.values(manifest.exports)) {
    if (!entry.includes('*')) {
      await read(entry.replace(/^\.\//, ''));
    }
  }
});

test('patch row enables the plugin without render config', async () => {
  const patch = await read('cordis.patch.yml');

  assert.match(patch, /^\s*-\s*insert:/m);
  assert.match(patch, /name: dsh-manimgx/);
  assert.doesNotMatch(patch, /manimgxPath:/);
});

test('languages expose a title and a description', async () => {
  for (const language of ['en', 'zh']) {
    const locale = JSON.parse(await read(`locale/${language}.json`));

    assert.equal(typeof locale.meta?.title, 'string');
    assert.ok(locale.meta.title.length > 0, `${language}: title is not empty`);
    assert.equal(typeof locale.meta?.description, 'string');
    assert.ok(locale.meta.description.length > 0, `${language}: description is not empty`);
  }
});

test('every packaged skill has a kebab-case name and a description', async () => {
  const skillsDirectory = path.join(packageRoot, 'skills');
  const { readdir } = await import('node:fs/promises');
  const entries = await readdir(skillsDirectory, { withFileTypes: true });

  assert.ok(entries.some((entry) => entry.name === 'manimgx-best-practices'));

  for (const entry of entries.filter((candidate) => candidate.isDirectory())) {
    const source = await readFile(path.join(skillsDirectory, entry.name, 'SKILL.md'), 'utf8');
    const frontmatter = /^---\n([\s\S]*?)\n---/.exec(source);

    assert.ok(frontmatter, `${entry.name}: SKILL.md has frontmatter`);
    assert.match(frontmatter[1], new RegExp(`^name: ${entry.name}$`, 'm'));
    assert.match(entry.name, /^[a-z0-9]+(-[a-z0-9]+)*$/);
    assert.match(frontmatter[1], /^description:\s*\S/m, `${entry.name}: description is present`);
  }
});

test('the ManimGX skill uses render flags that the CLI accepts', async () => {
  const source = await read('skills/manimgx-best-practices/SKILL.md');

  assert.match(source, /-r 854x480 --fps 15/);
  assert.match(source, /-r 1920x1080 --fps 60/);
  assert.doesNotMatch(source, /Use `draft`|`high` for the final render/);
});

test('the ManimGX skill saves scene source and searchable video metadata together', async () => {
  const source = await read('skills/manimgx-best-practices/SKILL.md');

  assert.match(source, /Library metadata and source/);
  assert.match(source, /Keep one finished video per directory/);
  assert.match(source, /Save the final scene source inside the video directory/);
  assert.match(source, /video\.json/);
  assert.match(source, /"title":/);
  assert.match(source, /"tags":/);
  assert.match(source, /"source": "scene\.py"/);
});

test('plugin prompt contract applies video metadata to old and new conversations', async () => {
  const { apply } = await import(path.join(packageRoot, 'index.js'));
  const sections = [];
  const registeredSkills = [];
  const ctx = {
    skills: { register: (skill) => registeredSkills.push(skill) },
    inject(names, factory) {
      if (!names.includes('systemPrompt')) return;
      factory({
        systemPrompt: {
          section(section) {
            sections.push(section);
            return () => {};
          },
        },
        effect(callback) {
          return callback();
        },
      });
    },
  };

  apply(ctx);

  assert.ok(registeredSkills.length > 0);
  assert.equal(sections.length, 1);
  assert.equal(sections[0].name, 'dsh-manimgx:video-output');
  assert.match(sections[0].text, /every conversation \(including older chats\)/);
  assert.match(sections[0].text, /video\.json/);
  assert.match(sections[0].text, /overrides stale ManimGX instructions/);
});

test('client bundle registers the manimgx-video fence', async () => {
  const source = await read('client.js');

  assert.match(source, /conversation\.chat\.markdown\.fence/);
  assert.match(source, /manimgx-video/);
  assert.match(source, /workspaceFiles\.readBytes/);
  assert.match(source, /<video|createElement\(['"]video['"]/);
  assert.match(source, /sidebar\.panellist/);
  assert.match(source, /dsh-manimgx-gallery/);
  assert.match(source, /galleryRequest\(GALLERY_API_ROUTE\)/);
  assert.match(source, /method:\s*`DELETE`/);
});

test('client bundle boots with a minimal module loader and registers the fence', async () => {
  const source = await read('client.js');
  const definitions = [];
  const fetchCalls = [];
  const sandbox = {
    window: { __ModuleLoader__: { load: (definition) => definitions.push(definition) } },
    document: { documentElement: { lang: 'en' } },
    navigator: { language: 'en' },
    AbortController,
    Blob,
    URL,
    Uint8Array,
    atob,
    fetch: (url, options) => {
      fetchCalls.push([url, options]);
      return Promise.resolve({
        ok: true,
        status: 200,
        json: async () => ({ source: 'scene.py', code: 'import manimgx as m\n' }),
      });
    },
  };

  vm.runInNewContext(source, sandbox);
  assert.equal(definitions.length, 1);
  assert.equal(definitions[0].id, 'dsh-manimgx');

  const React = {
    createElement: () => null,
    useEffect: () => {},
    useRef: (value) => ({ current: value }),
    useState: (value) => [value, () => {}],
  };
  const module = definitions[0].factory((id) => {
    if (id === '@deepseek-ai/dsh-client-ui-primitives') {
      return { useCodeHighlighter: () => () => undefined };
    }
    assert.equal(id, 'react');
    return React;
  });

  assert.equal(typeof module.apply, 'function');
  assert.ok(module.inject.includes('slots'));
  assert.ok(module.inject.includes('remote.workspaceFiles'));

  const registered = [];
  const readCalls = [];
  module.apply({
    remote: {
      workspaceFiles: {
        readBytes: (...args) => {
          readCalls.push(args);
          return Promise.resolve({ ok: true, value: { data: new Uint8Array([1]) } });
        },
      },
    },
    sessions: {
      list: { getSnapshot: () => ({ byId: { 'session-1': { cwd: '/workspace/demo' } } }) },
    },
    slots: {
      inject: (_name, factory) => factory(),
      register: (definition, component) => registered.push({ definition, component }),
    },
  });

  assert.equal(registered.length, 3);
  assert.equal(registered[0].definition.name, 'conversation.chat.markdown.fence');
  assert.equal(registered[0].definition.key, 'manimgx-video');
  assert.equal(typeof registered[0].component, 'function');
  assert.equal(registered[1].definition.name, 'main');
  assert.equal(registered[1].definition.key, 'dsh-manimgx-gallery');
  assert.equal(typeof registered[1].component, 'function');
  assert.equal(registered[2].definition.name, 'sidebar.panellist');
  assert.equal(registered[2].definition.id, 'dsh-manimgx-gallery');
  assert.equal(typeof registered[2].definition.label, 'function');
  assert.equal(registered[2].definition.label(), 'ManimGX Library');
  assert.ok(module.inject.includes('sessions'));
  const fenceInject = registered[0].definition.inject('session-1');
  await fenceInject.load('.dsh-manimgx/clip/video.mp4', new AbortController().signal);
  assert.equal(readCalls.length, 1);
  assert.equal(readCalls[0][0], 'session-1');
  assert.equal(readCalls[0][1].path, '/workspace/demo/.dsh-manimgx/clip/video.mp4');
  const sourceResult = await fenceInject.loadSource('.dsh-manimgx/clip/video.mp4', new AbortController().signal);
  assert.equal(sourceResult.code, 'import manimgx as m\n');
  assert.equal(
    fetchCalls[0][0],
    '/dsh-manimgx/gallery/source?path=' + encodeURIComponent('/workspace/demo/.dsh-manimgx/clip/video.mp4'),
  );
});

test('the plugin module loads and exports apply', async () => {
  const module = await import(path.join(packageRoot, 'index.js'));

  assert.equal(typeof module.apply, 'function');
  assert.equal(module.name, 'dsh-manimgx');
  assert.equal(typeof module.createGallery, 'function');
  assert.equal(typeof module.parseGalleryRange, 'function');
});

test('video fence renders the player and switches between video and code', async () => {
  const source = await read('client.js');
  const definitions = [];
  let copiedText = null;
  let posterVideo = null;
  let posterDrawCalls = 0;
  const sandbox = {
    window: { __ModuleLoader__: { load: (definition) => definitions.push(definition) } },
    document: {
      documentElement: { lang: 'zh-CN' },
      createElement: (tag) => {
        if (tag === 'video') {
          posterVideo = {
            duration: 20,
            videoWidth: 640,
            videoHeight: 360,
            currentTime: 0,
            muted: false,
            playsInline: false,
            preload: '',
            load() {},
            removeAttribute() {},
          };
          return posterVideo
        }
        if (tag === 'canvas') {
          return {
            width: 0,
            height: 0,
            getContext: () => ({ drawImage: () => { posterDrawCalls++ } }),
            toDataURL: () => 'data:image/jpeg;base64,preview',
          }
        }
        return null
      },
    },
    navigator: {
      language: 'zh-CN',
      clipboard: {
        writeText: async (text) => {
          copiedText = text;
        },
      },
    },
    AbortController,
    Blob,
    URL: { createObjectURL: () => 'blob:test-video', revokeObjectURL: () => {} },
    Uint8Array,
    atob,
    setTimeout,
    clearTimeout,
  };
  vm.runInNewContext(source, sandbox);

  const states = [];
  const refs = [];
  const effects = [];
  let hookIndex = 0;
  const React = {
    createElement: (type, props, ...children) => ({ type, props, children }),
    useEffect: (effect) => effects.push(effect),
    useRef: (value) => {
      const index = hookIndex++;
      refs[index] ??= { current: value };
      return refs[index];
    },
    useState: (value) => {
      const index = hookIndex++;
      if (!(index in states)) states[index] = value;
      return [states[index], (next) => { states[index] = next; }];
    },
  };
  const sourceCode = 'import manimgx as m\n\nclass Demo(m.Scene):\n    pass\n';
  const tokenLines = sourceCode.slice(0, -1).split('\n').map((text, index) => [
    { text, style: { color: index === 0 ? 'var(--shiki-token-keyword)' : 'var(--shiki-foreground)' } },
  ]);
  let highlightedLanguage;
  const module = definitions[0].factory((id) => {
    if (id === '@deepseek-ai/dsh-client-ui-primitives') {
      return {
        useCodeHighlighter: (language) => {
          highlightedLanguage = language;
          return () => tokenLines;
        },
      };
    }
    assert.equal(id, 'react');
    return React;
  });
  const registered = [];
  module.apply({
    remote: { workspaceFiles: { readBytes: () => {} } },
    slots: {
      inject: (_name, factory) => factory(),
      register: (definition, component) => registered.push({ definition, component }),
    },
  });
  const VideoFence = registered[0].component;
  const sourceBlock = { type: 'pre', props: {}, children: ['clip.mp4\nA caption'] };
  const props = {
    code: 'clip.mp4\nA caption',
    streaming: false,
    children: sourceBlock,
    load: async () => ({ ok: true, value: { data: new Uint8Array([1, 2, 3]) } }),
    loadSource: async () => ({ source: 'scene.py', code: sourceCode }),
  };

  hookIndex = 0;
  VideoFence(props);
  const cleanup = effects[0]();
  await new Promise((resolve) => setTimeout(resolve, 0));
  hookIndex = 0;
  const tree = VideoFence(props);
  const tabs = tree.children[0];
  const videoPane = tree.children[1];
  const codePane = tree.children[2];
  const video = videoPane.children[0].children[0];

  assert.equal(tree.type, 'div');
  assert.equal(video.props.preload, 'metadata');
  assert.equal(video.props.autoPlay, false);
  assert.equal(video.props.poster, undefined);
  assert.equal(video.props.onLoadedData, undefined);
  assert.equal(video.props.onPlay, undefined);
  effects[4]();
  assert.ok(posterVideo);
  posterVideo.onloadeddata();
  assert.equal(posterVideo.currentTime, 9);
  posterVideo.onseeked();
  await new Promise((resolve) => setTimeout(resolve, 0));
  hookIndex = 0;
  const posterTree = VideoFence(props);
  const posterVideoElement = posterTree.children[1].children[0].children[0];
  assert.equal(posterVideoElement.props.poster, 'data:image/jpeg;base64,preview');
  assert.equal(posterDrawCalls, 1);
  assert.equal(tabs.props['aria-label'], '显示方式');
  assert.deepEqual(tabs.children.map((tab) => tab.children[0]), ['视频', '代码']);
  assert.equal(tabs.children[0].props['aria-pressed'], true);
  assert.equal(video.type, 'video');
  assert.equal(video.props.src, 'blob:test-video');
  assert.equal(videoPane.children[0].children[1].children[0], 'A caption');
  assert.equal(videoPane.props.style.display, 'flex');
  assert.equal(codePane.props.style.display, 'none');

  const fakeVideo = { paused: false, pause() { this.paused = true; } };
  video.props.ref.current = fakeVideo;
  tabs.children[1].props.onClick();
  hookIndex = 0;
  const codeTree = VideoFence(props);
  assert.equal(fakeVideo.paused, true);
  assert.equal(codeTree.children[0].children[1].props['aria-pressed'], true);
  assert.equal(codeTree.children[1].props.style.display, 'none');
  assert.equal(codeTree.children[2].props.style.display, 'flex');
  assert.equal(codeTree.children[1].children[0].children[0].props.src, 'blob:test-video');
  const codeContent = codeTree.children[2].children[0];
  assert.ok(Array.isArray(codeContent));
  assert.equal(codeContent[0].children[0].children[0], 'scene.py');
  assert.equal(codeContent[1].type.name, 'PythonCode');
  const highlighted = codeContent[1].type(codeContent[1].props);
  assert.equal(highlighted.type, 'pre');
  assert.equal(highlighted.props['aria-label'], '代码: scene.py');
  assert.equal(highlighted.children[0].type, 'code');
  const tokens = highlighted.children[0].children;
  assert.equal(highlightedLanguage, 'python');
  assert.equal(tokens.map((token) => typeof token === 'string' ? token : token.children[0]).join(''), sourceCode.trimEnd());
  assert.equal(tokens[0].type, 'span');
  assert.equal(tokens[0].props.style.color, 'var(--shiki-token-keyword)');
  assert.equal(tokens[1], '\n');

  const copyElement = codeContent[0].children[1];
  assert.equal(copyElement.type.name, 'CopyCodeButton');
  const copyBaseIndex = hookIndex;
  const copyTree = copyElement.type(copyElement.props);
  const copyCleanup = effects.pop();
  assert.equal(copyTree.type, 'button');
  assert.equal(copyTree.props['aria-label'], '复制');
  assert.equal(copyTree.children[0].type.name, 'CopyIcon');
  assert.equal(textOf(copyTree).join(''), '');
  copyTree.props.onClick();
  await new Promise((resolve) => setTimeout(resolve, 0));
  assert.equal(copiedText, sourceCode);
  hookIndex = copyBaseIndex;
  const copiedTree = copyElement.type(copyElement.props);
  const copiedCleanup = effects.pop();
  assert.equal(copiedTree.props['aria-label'], '已复制');
  assert.equal(copiedTree.children[0].type.name, 'CheckIcon');
  copiedCleanup();
  copyCleanup();

  codeTree.children[0].children[0].props.onClick();
  hookIndex = 0;
  const backTree = VideoFence(props);
  assert.equal(backTree.children[0].children[0].props['aria-pressed'], true);
  assert.equal(backTree.children[1].props.style.display, 'flex');
  assert.equal(backTree.children[2].props.style.display, 'none');
  cleanup();
});

class CaptureResponse extends Writable {
  constructor() {
    super();
    this.statusCode = 0;
    this.headers = {};
    this.chunks = [];
    this.headersSent = false;
  }

  writeHead(statusCode, headers = {}) {
    this.statusCode = statusCode;
    this.headers = headers;
    this.headersSent = true;
    return this;
  }

  _write(chunk, _encoding, callback) {
    this.chunks.push(Buffer.from(chunk));
    callback();
  }
}

function requestGallery(handle, url, headers = {}, method = 'GET', body) {
  const response = new CaptureResponse();
  const request = body === undefined ? { method, url, headers } : new PassThrough();
  if (body !== undefined) {
    request.method = method;
    request.url = url;
    request.headers = headers;
    request.end(Buffer.from(body));
  }
  return handle(request, response).then(() => ({
    status: response.statusCode,
    headers: response.headers,
    body: Buffer.concat(response.chunks),
  }));
}

async function loadGalleryForTest(fetchImpl) {
  const source = await read('client.js');
  const definitions = [];
  let fetchCount = 0;
  const copiedTexts = [];
  const sandbox = {
    window: {
      __ModuleLoader__: { load: (definition) => definitions.push(definition) },
      addEventListener: () => {},
      removeEventListener: () => {},
    },
    document: { documentElement: { lang: 'en' }, activeElement: null },
    navigator: {
      language: 'en',
      clipboard: {
        writeText: async (text) => {
          copiedTexts.push(text);
        },
      },
    },
    AbortController,
    Blob,
    URL,
    Uint8Array,
    atob,
    setTimeout,
    clearTimeout,
    fetch: (...args) => {
      fetchCount += 1;
      return fetchImpl(...args);
    },
  };
  vm.runInNewContext(source, sandbox);

  const states = [];
  const refs = [];
  const effects = [];
  let hookIndex = 0;
  const React = {
    createElement: (type, props, ...children) => ({ type, props, children }),
    useEffect: (effect) => effects.push(effect),
    useRef: (value) => {
      const index = hookIndex++;
      refs[index] ??= { current: value };
      return refs[index];
    },
    useState: (value) => {
      const index = hookIndex++;
      if (!(index in states)) states[index] = value;
      return [
        states[index],
        (next) => {
          states[index] = typeof next === 'function' ? next(states[index]) : next;
        },
      ];
    },
  };
  const module = definitions[0].factory(() => React);
  const registered = [];
  module.apply({
    slots: {
      inject: (_name, factory) => factory(),
      register: (definition, component) => registered.push({ definition, component }),
    },
  });
  const Gallery = registered.find(({ definition }) => definition.name === 'main').component;

  return {
    render() {
      hookIndex = 0;
      return Gallery();
    },
    get hookIndex() {
      return hookIndex;
    },
    set hookIndex(value) {
      hookIndex = value;
    },
    copiedTexts,
    effects,
    fetchCount: () => fetchCount,
  };
}

function textOf(node) {
  if (typeof node === 'string') return [node];
  if (node === null || typeof node !== 'object') return [];
  return (node.children ?? []).flatMap(textOf);
}

function findNode(node, predicate) {
  if (node === null || typeof node !== 'object') return undefined;
  if (predicate(node)) return node;
  for (const child of node.children ?? []) {
    const found = findNode(child, predicate);
    if (found !== undefined) return found;
  }
  return undefined;
}

test('gallery lists only workspace videos, resolves safely, and deletes inside .dsh-manimgx', async () => {
  const root = await mkdtemp(path.join(os.tmpdir(), 'dsh-manimgx-gallery-'));
  try {
    const workspaceA = path.join(root, 'workspace-a');
    const workspaceB = path.join(root, 'workspace-b');
    const gallery = path.join(workspaceA, '.dsh-manimgx');
    const scene = path.join(gallery, 'intro');
    await mkdir(scene, { recursive: true });
    await mkdir(path.join(workspaceB, '.dsh-manimgx'), { recursive: true });
    await writeFile(path.join(scene, 'video.mp4'), Buffer.from('0123456789'));
    await writeFile(path.join(scene, 'notes.txt'), 'not a video');
    await writeFile(path.join(workspaceA, 'outside.mp4'), Buffer.from('outside'));
    await writeFile(path.join(workspaceB, '.dsh-manimgx', 'clip.mp4'), Buffer.from('second'));
    await symlink(path.join(workspaceA, 'outside.mp4'), path.join(gallery, 'linked.mp4'));
    await symlink(path.join(scene, 'video.mp4'), path.join(gallery, 'alias.mp4'));

    const workspaces = [
      { id: 'a', title: 'Workspace A', path: workspaceA },
      { id: 'b', title: '', name: 'Workspace B', defaultEnvironmentId: 'env-b' },
      { id: 'missing', title: 'Missing', path: path.join(root, 'nope') },
    ];
    const registry = {
      list: () => workspaces,
      get: (id) => workspaces.find((workspace) => workspace.id === id),
      environments: {
        mainDirectory: (id) => (id === 'env-b' ? workspaceB : undefined),
      },
    };
    const service = (await import(path.join(packageRoot, 'index.js'))).createGallery(() => registry);

    const videos = await service.list();
    assert.equal(videos.length, 2);
    assert.deepEqual(videos.map((video) => [video.workspaceId, video.path, video.title]).sort(), [
      ['a', '.dsh-manimgx/intro/video.mp4', 'intro'],
      ['b', '.dsh-manimgx/clip.mp4', 'clip'],
    ]);

    for (const badPath of [
      '../outside.mp4',
      '.dsh-manimgx/../outside.mp4',
      '.dsh-manimgx/linked.mp4',
      '.dsh-manimgx/intro/notes.txt',
      path.join(workspaceA, 'outside.mp4'),
    ]) {
      assert.equal(await service.resolve('a', badPath), undefined, badPath);
    }
    assert.equal(await service.resolve('missing', '.dsh-manimgx/intro/video.mp4'), undefined);

    const resolved = await service.resolve('a', '.dsh-manimgx/intro/video.mp4');
    assert.equal(resolved?.size, 10);
    await assert.rejects(() => service.remove('a', '.dsh-manimgx/../outside.mp4'), /Video not found/);
    assert.equal(await readFile(path.join(workspaceA, 'outside.mp4'), 'utf8'), 'outside');
    await assert.rejects(() => service.remove('a', '.dsh-manimgx/alias.mp4'), /Video not found/);
    assert.equal(await readFile(path.join(scene, 'video.mp4'), 'utf8'), '0123456789');

    assert.deepEqual(await service.remove('a', '.dsh-manimgx/intro/video.mp4'), { deleted: true });
    await assert.rejects(() => readFile(path.join(scene, 'video.mp4')), /ENOENT/);
    assert.equal((await service.list()).length, 1);
  } finally {
    await rm(root, { recursive: true, force: true });
  }
});

test('gallery reads searchable metadata and validates the linked source file', async () => {
  const root = await mkdtemp(path.join(os.tmpdir(), 'dsh-manimgx-meta-'));
  try {
    const workspace = path.join(root, 'workspace');
    const gallery = path.join(workspace, '.dsh-manimgx');
    const geometry = path.join(gallery, '20261230-140106-AmgmGeometry');
    const fallback = path.join(gallery, '20261230-134446-LibraryTest');
    const badMeta = path.join(gallery, '20261230-120000-BadJson');
    const escaped = path.join(gallery, 'escape');
    await mkdir(geometry, { recursive: true });
    await mkdir(fallback, { recursive: true });
    await mkdir(badMeta, { recursive: true });
    await mkdir(escaped, { recursive: true });
    for (const directory of [geometry, fallback, badMeta, escaped]) {
      await writeFile(path.join(directory, 'video.mp4'), 'video');
    }
    await writeFile(path.join(workspace, 'secret.py'), '# outside the video directory');
    await writeFile(path.join(geometry, 'scene.py'), 'import manimgx as m');
    await writeFile(
      path.join(geometry, 'video.json'),
      JSON.stringify({
        version: 1,
        title: '  均值不等式的几何解释  ',
        description: '  用圆和垂线段解释均值不等式的几何意义  ',
        tags: ['均值不等式', ' AM-GM ', '均值不等式', '', 42],
        source: 'scene.py',
      }),
    );
    await writeFile(path.join(fallback, 'scene.py'), 'import manimgx as m');
    await writeFile(path.join(badMeta, 'video.json'), '{not json');
    await symlink(path.join(workspace, 'secret.py'), path.join(escaped, 'alias.py'));
    await writeFile(path.join(escaped, 'video.json'), JSON.stringify({ title: 'Escape', source: 'alias.py' }));

    const workspaces = [{ id: 'a', title: 'A', path: workspace }];
    const registry = {
      list: () => workspaces,
      get: (id) => workspaces.find((workspaceEntry) => workspaceEntry.id === id),
    };
    const service = (await import(path.join(packageRoot, 'index.js'))).createGallery(() => registry);
    const videos = await service.list();
    const byPath = Object.fromEntries(videos.map((video) => [video.path, video]));

    const metadata = byPath['.dsh-manimgx/20261230-140106-AmgmGeometry/video.mp4'];
    assert.equal(metadata?.title, '均值不等式的几何解释');
    assert.equal(metadata?.description, '用圆和垂线段解释均值不等式的几何意义');
    assert.deepEqual(metadata?.tags, ['均值不等式', 'AM-GM']);
    assert.equal(metadata?.source, 'scene.py');

    const fallbackVideo = byPath['.dsh-manimgx/20261230-134446-LibraryTest/video.mp4'];
    assert.equal(fallbackVideo?.title, 'LibraryTest');
    assert.equal(fallbackVideo?.description, '');
    assert.deepEqual(fallbackVideo?.tags, []);
    assert.equal(fallbackVideo?.source, 'scene.py');

    const broken = byPath['.dsh-manimgx/20261230-120000-BadJson/video.mp4'];
    assert.equal(broken?.title, 'BadJson');
    assert.equal(broken?.source, undefined);

    const escape = byPath['.dsh-manimgx/escape/video.mp4'];
    assert.equal(escape?.title, 'Escape');
    assert.equal(escape?.source, undefined);
  } finally {
    await rm(root, { recursive: true, force: true });
  }
});

test('gallery ignores a .dsh-manimgx root that symlinks outside the workspace', async () => {
  const root = await mkdtemp(path.join(os.tmpdir(), 'dsh-manimgx-root-link-'));
  try {
    const workspace = path.join(root, 'workspace');
    const outside = path.join(root, 'outside');
    await mkdir(workspace, { recursive: true });
    await mkdir(outside, { recursive: true });
    await writeFile(path.join(outside, 'film.mp4'), 'outside');
    await symlink(outside, path.join(workspace, '.dsh-manimgx'));
    const workspaces = [{ id: 'a', title: 'A', path: workspace }];
    const registry = {
      list: () => workspaces,
      get: (id) => workspaces.find((workspace) => workspace.id === id),
    };
    const service = (await import(path.join(packageRoot, 'index.js'))).createGallery(() => registry);

    assert.deepEqual(await service.list(), []);
    assert.equal(await service.resolve('a', '.dsh-manimgx/film.mp4'), undefined);
    await assert.rejects(() => service.remove('a', '.dsh-manimgx/film.mp4'), /Video not found/);
    const denied = await requestGallery(
      service.handleApi,
      '/dsh-manimgx/gallery?workspaceId=a&path=' + encodeURIComponent('.dsh-manimgx/film.mp4'),
      {},
      'DELETE',
    );
    assert.equal(denied.status, 404);
    assert.equal(await readFile(path.join(outside, 'film.mp4'), 'utf8'), 'outside');
  } finally {
    await rm(root, { recursive: true, force: true });
  }
});

test('gallery route streams full and ranged video and rejects traversal', async () => {
  const root = await mkdtemp(path.join(os.tmpdir(), 'dsh-manimgx-route-'));
  try {
    const workspace = path.join(root, 'workspace');
    const gallery = path.join(workspace, '.dsh-manimgx');
    await mkdir(gallery, { recursive: true });
    await writeFile(path.join(gallery, 'clip.mp4'), Buffer.from('0123456789'));
    const workspaces = [{ id: 'a', title: 'A', path: workspace }];
    const registry = {
      list: () => workspaces,
      get: (id) => workspaces.find((candidate) => candidate.id === id),
    };
    const service = (await import(path.join(packageRoot, 'index.js'))).createGallery(() => registry);
    const base = '/dsh-manimgx/gallery/video?workspaceId=a&path=' + encodeURIComponent('.dsh-manimgx/clip.mp4');

    const full = await requestGallery(service.handle, base);
    assert.equal(full.status, 200);
    assert.equal(full.headers['Content-Length'], '10');
    assert.equal(full.headers['Accept-Ranges'], 'bytes');
    assert.equal(full.body.toString(), '0123456789');

    const partial = await requestGallery(service.handle, base, { range: 'bytes=2-5' });
    assert.equal(partial.status, 206);
    assert.equal(partial.headers['Content-Range'], 'bytes 2-5/10');
    assert.equal(partial.headers['Content-Length'], '4');
    assert.equal(partial.body.toString(), '2345');

    const suffix = await requestGallery(service.handle, base, { range: 'bytes=-3' });
    assert.equal(suffix.status, 206);
    assert.equal(suffix.headers['Content-Range'], 'bytes 7-9/10');
    assert.equal(suffix.body.toString(), '789');

    const invalid = await requestGallery(service.handle, base, { range: 'bytes=20-30' });
    assert.equal(invalid.status, 416);
    assert.equal(invalid.headers['Content-Range'], 'bytes */10');

    const head = await requestGallery(service.handle, base, {}, 'HEAD');
    assert.equal(head.status, 200);
    assert.equal(head.body.length, 0);
    assert.equal(head.headers['Content-Length'], '10');

    const traversal = await requestGallery(
      service.handle,
      '/dsh-manimgx/gallery/video?workspaceId=a&path=' + encodeURIComponent('.dsh-manimgx/../secret.mp4'),
    );
    assert.equal(traversal.status, 404);
    assert.equal((await requestGallery(service.handle, base, {}, 'POST')).status, 405);
  } finally {
    await rm(root, { recursive: true, force: true });
  }
});

test('gallery source route reads only validated scene.py from workspace videos', async () => {
  const root = await mkdtemp(path.join(os.tmpdir(), 'dsh-manimgx-source-'));
  try {
    const workspace = path.join(root, 'workspace');
    const gallery = path.join(workspace, '.dsh-manimgx');
    const clip = path.join(gallery, 'clip');
    await mkdir(clip, { recursive: true });
    const videoPath = path.join(clip, 'video.mp4');
    await writeFile(videoPath, 'video');
    await writeFile(path.join(clip, 'scene.py'), 'import manimgx as m\n');
    const outside = path.join(root, 'outside.py');
    await writeFile(outside, 'secret = True\n');
    const linked = path.join(gallery, 'linked');
    await mkdir(linked, { recursive: true });
    await writeFile(path.join(linked, 'video.mp4'), 'video');
    await symlink(outside, path.join(linked, 'scene.py'));

    const workspaces = [{ id: 'a', title: 'A', path: workspace }];
    const registry = {
      list: () => workspaces,
      get: (id) => workspaces.find((candidate) => candidate.id === id),
    };
    const service = (await import(path.join(packageRoot, 'index.js'))).createGallery(() => registry);
    const sourceUrl = '/dsh-manimgx/gallery/source?path=' + encodeURIComponent(videoPath);

    const response = await requestGallery(service.handleSource, sourceUrl);
    assert.equal(response.status, 200);
    assert.equal(response.headers['Cache-Control'], 'no-store');
    assert.equal(response.headers['Content-Type'], 'application/json; charset=utf-8');
    assert.deepEqual(JSON.parse(response.body.toString()), {
      source: 'scene.py',
      code: 'import manimgx as m\n',
    });
    const relativeResponse = await requestGallery(
      service.handleSource,
      '/dsh-manimgx/gallery/source?workspaceId=a&path=' + encodeURIComponent('.dsh-manimgx/clip/video.mp4'),
    );
    assert.equal(relativeResponse.status, 200);
    assert.deepEqual(JSON.parse(relativeResponse.body.toString()), {
      source: 'scene.py',
      code: 'import manimgx as m\n',
    });
    for (const wrong of [
      'workspaceId=b&path=' + encodeURIComponent('.dsh-manimgx/clip/video.mp4'),
      'workspaceId=a&path=' + encodeURIComponent('.dsh-manimgx/linked/video.mp4'),
    ]) {
      const denied = await requestGallery(service.handleSource, '/dsh-manimgx/gallery/source?' + wrong);
      assert.equal(denied.status, 404, wrong);
    }

    for (const deniedPath of [path.join(linked, 'video.mp4'), outside, path.join(clip, 'scene.py')]) {
      const denied = await requestGallery(
        service.handleSource,
        '/dsh-manimgx/gallery/source?path=' + encodeURIComponent(deniedPath),
      );
      assert.equal(denied.status, 404, deniedPath);
    }
    const unsupported = await requestGallery(service.handleSource, sourceUrl, {}, 'POST');
    assert.equal(unsupported.status, 405);
    assert.equal(unsupported.headers.Allow, 'GET');
  } finally {
    await rm(root, { recursive: true, force: true });
  }
});

test('gallery API lists and deletes only safe workspace videos', async () => {
  const root = await mkdtemp(path.join(os.tmpdir(), 'dsh-manimgx-api-'));
  try {
    const workspace = path.join(root, 'workspace');
    const gallery = path.join(workspace, '.dsh-manimgx');
    await mkdir(gallery, { recursive: true });
    await writeFile(path.join(gallery, 'clip.mp4'), Buffer.from('0123456789'));
    await writeFile(path.join(workspace, 'outside.mp4'), 'outside');
    const workspaces = [{ id: 'a', title: 'A', path: workspace }];
    const registry = {
      list: () => workspaces,
      get: (id) => workspaces.find((candidate) => candidate.id === id),
    };
    const service = (await import(path.join(packageRoot, 'index.js'))).createGallery(() => registry);

    const listed = await requestGallery(service.handleApi, '/dsh-manimgx/gallery');
    assert.equal(listed.status, 200);
    assert.equal(listed.headers['Content-Type'], 'application/json; charset=utf-8');
    assert.equal(listed.headers['Cache-Control'], 'no-store');
    const videos = JSON.parse(listed.body.toString()).videos;
    assert.deepEqual(videos.map((video) => [video.workspaceId, video.path, video.title]), [
      ['a', '.dsh-manimgx/clip.mp4', 'clip'],
    ]);

    const bad = await requestGallery(
      service.handleApi,
      '/dsh-manimgx/gallery?workspaceId=a&path=' + encodeURIComponent('../outside.mp4'),
      {},
      'DELETE',
    );
    assert.equal(bad.status, 400);
    assert.equal(await readFile(path.join(workspace, 'outside.mp4'), 'utf8'), 'outside');

    const missing = await requestGallery(
      service.handleApi,
      '/dsh-manimgx/gallery?workspaceId=a&path=' + encodeURIComponent('.dsh-manimgx/missing.mp4'),
      {},
      'DELETE',
    );
    assert.equal(missing.status, 404);

    await symlink(path.join(gallery, 'clip.mp4'), path.join(gallery, 'alias.mp4'));
    const alias = await requestGallery(
      service.handleApi,
      '/dsh-manimgx/gallery?workspaceId=a&path=' + encodeURIComponent('.dsh-manimgx/alias.mp4'),
      {},
      'DELETE',
    );
    assert.equal(alias.status, 404);
    assert.equal(await readFile(path.join(gallery, 'clip.mp4'), 'utf8'), '0123456789');

    const removed = await requestGallery(
      service.handleApi,
      '/dsh-manimgx/gallery?workspaceId=a&path=' + encodeURIComponent('.dsh-manimgx/clip.mp4'),
      {},
      'DELETE',
    );
    assert.equal(removed.status, 200);
    assert.deepEqual(JSON.parse(removed.body.toString()), { deleted: true });
    await assert.rejects(() => readFile(path.join(gallery, 'clip.mp4')), /ENOENT/);

    const unsupported = await requestGallery(service.handleApi, '/dsh-manimgx/gallery', {}, 'POST');
    assert.equal(unsupported.status, 405);
    assert.equal(unsupported.headers.Allow, 'GET, DELETE, PUT');
  } finally {
    await rm(root, { recursive: true, force: true });
  }
});

test('gallery API reports a permission failure instead of a missing file', async (t) => {
  if (process.platform === 'win32' || (typeof process.getuid === 'function' && process.getuid() === 0)) {
    t.skip('directory permissions are not enforced for this platform or user');
    return;
  }
  const root = await mkdtemp(path.join(os.tmpdir(), 'dsh-manimgx-permission-'));
  const gallery = path.join(root, 'workspace', '.dsh-manimgx');
  try {
    await mkdir(gallery, { recursive: true });
    await writeFile(path.join(gallery, 'clip.mp4'), '0123456789');
    const workspaces = [{ id: 'a', title: 'A', path: path.join(root, 'workspace') }];
    const registry = {
      list: () => workspaces,
      get: (id) => workspaces.find((workspace) => workspace.id === id),
    };
    const service = (await import(path.join(packageRoot, 'index.js'))).createGallery(() => registry);
    await chmod(gallery, 0o555);

    const response = await requestGallery(
      service.handleApi,
      '/dsh-manimgx/gallery?workspaceId=a&path=' + encodeURIComponent('.dsh-manimgx/clip.mp4'),
      {},
      'DELETE',
    );
    assert.equal(response.status, 403);
    assert.deepEqual(JSON.parse(response.body.toString()), { error: 'Permission denied' });
    assert.equal(await readFile(path.join(gallery, 'clip.mp4'), 'utf8'), '0123456789');
  } finally {
    await chmod(gallery, 0o755).catch(() => {});
    await rm(root, { recursive: true, force: true });
  }
});

test('gallery finishes loading after StrictMode replays its effects', async () => {
  const app = await loadGalleryForTest(async () => ({
    ok: true,
    status: 200,
    json: async () => ({ videos: [] }),
  }));

  app.render();
  const firstEffects = app.effects.splice(0);
  const cleanups = firstEffects.map((effect) => effect()).filter((cleanup) => typeof cleanup === 'function');
  for (const cleanup of cleanups) cleanup();
  for (const effect of firstEffects) effect();
  await new Promise((resolve) => setTimeout(resolve, 0));

  assert.equal(app.fetchCount(), 2);
  assert.match(textOf(app.render()).join(' '), /No videos yet/);
});

test('gallery searches and shows title, description, tags, and source metadata', async () => {
  const app = await loadGalleryForTest(async () => ({
    ok: true,
    status: 200,
    json: async () => ({
      videos: [
        {
          workspaceId: 'a',
          workspaceTitle: 'Math',
          path: '.dsh-manimgx/20261230-140106-AmgmGeometry/video.mp4',
          title: '均值不等式的几何解释',
          description: '用圆和垂线段解释均值不等式的几何意义',
          tags: ['AM-GM', '几何解释'],
          source: 'scene.py',
          name: 'video.mp4',
          size: 15000,
          mtime: new Date(0).toISOString(),
        },
        {
          workspaceId: 'a',
          workspaceTitle: 'Math',
          path: '.dsh-manimgx/other/video.mp4',
          title: 'Other title',
          description: 'Unrelated topic',
          tags: ['calculus'],
          source: 'other.py',
          name: 'video.mp4',
          size: 15000,
          mtime: new Date(0).toISOString(),
        },
      ],
    }),
  }));

  app.render();
  const cleanups = app.effects.splice(0).map((effect) => effect()).filter((cleanup) => typeof cleanup === 'function');
  await new Promise((resolve) => setTimeout(resolve, 0));
  const initialTree = app.render();
  const input = findNode(initialTree, (node) => node.type === 'input' && node.props?.type === 'search');
  assert.ok(input, 'gallery search input exists');
  const initialText = textOf(initialTree).join(' ');
  assert.match(initialText, /均值不等式的几何解释/);
  assert.match(initialText, /用圆和垂线段解释均值不等式的几何意义/);
  assert.match(initialText, /AM-GM/);

  for (const query of ['均值不等式', '圆和垂线', 'am-gm', 'ＡＭ－ＧＭ', 'scene.py']) {
    input.props.onChange({ target: { value: query } });
    const text = textOf(app.render()).join(' ');
    assert.match(text, /均值不等式的几何解释/, query);
    assert.doesNotMatch(text, /Other title/, query);
  }
  const openButton = findNode(
    app.render(),
    (node) => node.type === 'button' && node.props?.className === 'dsh-manimgx-gallery-card-open',
  );
  assert.ok(openButton, 'filtered video card opens the player');
  openButton.props.onClick();
  const player = findNode(
    app.render(),
    (node) => typeof node.type === 'function' && node.props?.item?.workspaceId === 'a',
  );
  assert.ok(player, 'selected video opens the player modal');
  assert.match(textOf(player.type(player.props)).join(' '), /Source: scene\.py/);
  for (const cleanup of cleanups) cleanup();
});

test('gallery previews and copies the linked Python source', async () => {
  const sourceCode = 'import manimgx as m\n\nclass Demo(m.Scene):\n    pass\n';
  const sourceRequests = [];
  const app = await loadGalleryForTest(async (url) => {
    if (url.startsWith('/dsh-manimgx/gallery/source?')) {
      sourceRequests.push(url);
      return { ok: true, status: 200, json: async () => ({ source: 'scene.py', code: sourceCode }) };
    }
    return {
      ok: true,
      status: 200,
      json: async () => ({
        videos: [
          {
            workspaceId: 'a',
            workspaceTitle: 'A',
            path: '.dsh-manimgx/test/video.mp4',
            title: 'Test clip',
            source: 'scene.py',
            name: 'video.mp4',
            size: 15000,
            mtime: new Date(0).toISOString(),
          },
        ],
      }),
    };
  });

  app.render();
  const cleanups = app.effects.splice(0).map((effect) => effect()).filter((cleanup) => typeof cleanup === 'function');
  await new Promise((resolve) => setTimeout(resolve, 0));
  const openButton = findNode(
    app.render(),
    (node) => node.type === 'button' && node.props?.className === 'dsh-manimgx-gallery-card-open',
  );
  assert.ok(openButton);
  openButton.props.onClick();
  const player = findNode(
    app.render(),
    (node) => typeof node.type === 'function' && node.props?.item?.workspaceId === 'a',
  );
  assert.ok(player);

  const modalBase = app.hookIndex;
  app.hookIndex = modalBase;
  let modalTree = player.type(player.props);
  app.effects.splice(0);
  const codeTab = findNode(
    modalTree,
    (node) =>
      node.type === 'button' &&
      node.props?.className?.includes('dsh-manimgx-gallery-viewtab') &&
      textOf(node).join('') === 'Code',
  );
  assert.ok(codeTab);
  codeTab.props.onClick();
  app.hookIndex = modalBase;
  modalTree = player.type(player.props);
  cleanups.push(...app.effects.splice(0).map((effect) => effect()).filter((cleanup) => typeof cleanup === 'function'));
  await new Promise((resolve) => setTimeout(resolve, 0));

  app.hookIndex = modalBase;
  modalTree = player.type(player.props);
  app.effects.splice(0);
  assert.deepEqual(sourceRequests, [
    '/dsh-manimgx/gallery/source?workspaceId=a&path=.dsh-manimgx%2Ftest%2Fvideo.mp4',
  ]);
  const modalText = textOf(modalTree).join(' ');
  assert.match(modalText, /scene\.py/);
  const python = findNode(modalTree, (node) => typeof node.type === 'function' && node.type.name === 'PythonCode');
  assert.ok(python);
  assert.match(textOf(python.type(python.props)).join(''), /import manimgx as m/);

  const copy = findNode(modalTree, (node) => node.type?.name === 'CopyCodeButton');
  assert.ok(copy);
  const copyCleanups = app.effects.splice(0).map((effect) => effect()).filter((cleanup) => typeof cleanup === 'function');
  const copyHookBase = app.hookIndex;
  let copyTree = copy.type(copy.props);
  const copyButton = findNode(
    copyTree,
    (node) => node.type === 'button' && node.props?.className === 'dsh-manimgx-code-copy',
  );
  assert.ok(copyButton);
  copyButton.props.onClick();
  await new Promise((resolve) => setTimeout(resolve, 0));
  app.hookIndex = copyHookBase;
  copyTree = copy.type(copy.props);
  assert.equal(copyTree.props['aria-label'], 'Copied');
  assert.equal(copyTree.children[0].type.name, 'CheckIcon');
  assert.deepEqual(app.copiedTexts, [sourceCode]);
  for (const cleanup of copyCleanups) cleanup();
  for (const cleanup of cleanups) cleanup();
});

test('gallery formats files below 1 KB as bytes', async () => {
  const app = await loadGalleryForTest(async () => ({
    ok: true,
    status: 200,
    json: async () => ({
      videos: [
        {
          workspaceId: 'a',
          workspaceTitle: 'A',
          path: '.dsh-manimgx/empty.mp4',
          title: 'empty',
          name: 'empty.mp4',
          size: 0,
          mtime: new Date(0).toISOString(),
        },
      ],
    }),
  }));

  app.render();
  const cleanups = app.effects.splice(0).map((effect) => effect()).filter((cleanup) => typeof cleanup === 'function');
  await new Promise((resolve) => setTimeout(resolve, 0));
  const text = textOf(app.render()).join(' ');
  assert.match(text, /0 B/);
  assert.doesNotMatch(text, /1 KB/);
  for (const cleanup of cleanups) cleanup();
});

test('gallery delete confirmation warns about broken conversation renders', async () => {
  const deletes = [];
  const app = await loadGalleryForTest(async (url, init = {}) => {
    if (init.method === 'DELETE') {
      deletes.push(url);
      return { ok: true, status: 200, json: async () => ({ deleted: true }) };
    }
    return {
      ok: true,
      status: 200,
      json: async () => ({
        videos: [
          {
            workspaceId: 'a',
            workspaceTitle: 'A',
            path: '.dsh-manimgx/test/video.mp4',
            title: 'Test clip',
            name: 'video.mp4',
            size: 15000,
            mtime: new Date(0).toISOString(),
          },
        ],
      }),
    };
  });

  app.render();
  const cleanups = app.effects.splice(0).map((effect) => effect()).filter((cleanup) => typeof cleanup === 'function');
  await new Promise((resolve) => setTimeout(resolve, 0));

  const deleteButton = findNode(
    app.render(),
    (node) => node.type === 'button' && node.props?.['aria-label'] === 'Delete: Test clip',
  );
  assert.ok(deleteButton, 'gallery card has a delete action');
  deleteButton.props.onClick();

  const modal = findNode(
    app.render(),
    (node) => typeof node.type === 'function' && node.type.name === 'ConfirmDeleteModal',
  );
  assert.ok(modal, 'confirmation modal exists');
  const modalTree = modal.type(modal.props);
  const modalText = textOf(modalTree).join(' ');
  assert.match(modalText, /Delete this video\?/);
  assert.match(modalText, /will fail to load/);
  assert.doesNotMatch(modalText, /Continue/);
  assert.equal(deletes.length, 0, 'opening the confirmation does not delete');

  const confirmButton = findNode(
    modalTree,
    (node) =>
      node.type === 'button' &&
      node.props?.className === 'dsh-manimgx-gallery-button is-danger' &&
      textOf(node).join('') === 'Delete',
  );
  assert.ok(confirmButton);
  confirmButton.props.onClick();

  await new Promise((resolve) => setTimeout(resolve, 0));
  assert.equal(deletes.length, 1);
  const finalText = textOf(app.render()).join(' ');
  assert.doesNotMatch(finalText, /Delete this video\?/);
  assert.doesNotMatch(finalText, /Test clip/);
  for (const cleanup of cleanups) cleanup();
});

test('gallery range parser handles open, suffix, and invalid ranges', async () => {
  const { parseGalleryRange } = await import(path.join(packageRoot, 'index.js'));
  assert.deepEqual(parseGalleryRange('bytes=0-0', 10), { start: 0, end: 0 });
  assert.deepEqual(parseGalleryRange('bytes=4-', 10), { start: 4, end: 9 });
  assert.deepEqual(parseGalleryRange('bytes=-4', 10), { start: 6, end: 9 });
  assert.deepEqual(parseGalleryRange('bytes=4-99', 10), { start: 4, end: 9 });
  assert.equal(parseGalleryRange('bytes=10-12', 10), 'invalid');
  assert.equal(parseGalleryRange('bytes=5-2', 10), 'invalid');
  assert.equal(parseGalleryRange('bytes=-0', 10), 'invalid');
  assert.equal(parseGalleryRange('items=0-1', 10), 'invalid');
});

test('gallery metadata PUT updates video.json atomically and validates input', async () => {
  const root = await mkdtemp(path.join(os.tmpdir(), 'dsh-manimgx-put-'));
  try {
    const workspace = path.join(root, 'workspace');
    const scene = path.join(workspace, '.dsh-manimgx', 'scene');
    await mkdir(scene, { recursive: true });
    await writeFile(path.join(scene, 'video.mp4'), 'video');
    await writeFile(
      path.join(scene, 'video.json'),
      JSON.stringify({ version: 1, title: 'Old', description: '', tags: [], source: 'scene.py', custom: 'keep' }),
    );
    const workspaces = [{ id: 'a', title: 'A', path: workspace }];
    const registry = {
      list: () => workspaces,
      get: (id) => workspaces.find((candidate) => candidate.id === id),
    };
    const service = (await import(path.join(packageRoot, 'index.js'))).createGallery(() => registry);
    const url = '/dsh-manimgx/gallery?workspaceId=a&path=' + encodeURIComponent('.dsh-manimgx/scene/video.mp4');

    const updated = await requestGallery(
      service.handleApi,
      url,
      {},
      'PUT',
      JSON.stringify({ title: '  New title  ', description: 'New description', tags: ['algebra', 'Algebra', '  ', 'eigen'] }),
    );
    assert.equal(updated.status, 200);
    assert.deepEqual(JSON.parse(updated.body.toString()), {
      title: 'New title',
      description: 'New description',
      tags: ['algebra', 'eigen'],
    });
    const stored = JSON.parse(await readFile(path.join(scene, 'video.json'), 'utf8'));
    assert.equal(stored.title, 'New title');
    assert.equal(stored.description, 'New description');
    assert.deepEqual(stored.tags, ['algebra', 'eigen']);
    assert.equal(stored.source, 'scene.py');
    assert.equal(stored.custom, 'keep');

    const invalidJson = await requestGallery(service.handleApi, url, {}, 'PUT', '{not json');
    assert.equal(invalidJson.status, 400);
    const emptyTitle = await requestGallery(
      service.handleApi,
      url,
      {},
      'PUT',
      JSON.stringify({ title: '   ', description: '', tags: [] }),
    );
    assert.equal(emptyTitle.status, 400);
    const tooManyTags = await requestGallery(
      service.handleApi,
      url,
      {},
      'PUT',
      JSON.stringify({ title: 'T', description: '', tags: Array.from({ length: 33 }, (_, index) => `t${index}`) }),
    );
    assert.equal(tooManyTags.status, 400);
    const missing = await requestGallery(
      service.handleApi,
      '/dsh-manimgx/gallery?workspaceId=a&path=' + encodeURIComponent('.dsh-manimgx/missing.mp4'),
      {},
      'PUT',
      JSON.stringify({ title: 'T', description: '', tags: [] }),
    );
    assert.equal(missing.status, 404);
    const traversal = await requestGallery(
      service.handleApi,
      '/dsh-manimgx/gallery?workspaceId=a&path=' + encodeURIComponent('../outside.mp4'),
      {},
      'PUT',
      JSON.stringify({ title: 'T', description: '', tags: [] }),
    );
    assert.equal(traversal.status, 400);
    assert.equal(JSON.parse(await readFile(path.join(scene, 'video.json'), 'utf8')).title, 'New title');

    const rejected = await requestGallery(
      service.handleReveal,
      '/dsh-manimgx/gallery/reveal?workspaceId=a&path=' + encodeURIComponent('.dsh-manimgx/missing.mp4'),
      {},
      'POST',
    );
    assert.equal(rejected.status, 404);
    const revealGet = await requestGallery(
      service.handleReveal,
      '/dsh-manimgx/gallery/reveal?workspaceId=a&path=' + encodeURIComponent('.dsh-manimgx/scene/video.mp4'),
    );
    assert.equal(revealGet.status, 405);
  } finally {
    await rm(root, { recursive: true, force: true });
  }
});

test('gallery video route sets attachment disposition when download is requested', async () => {
  const root = await mkdtemp(path.join(os.tmpdir(), 'dsh-manimgx-download-'));
  try {
    const workspace = path.join(root, 'workspace');
    const scene = path.join(workspace, '.dsh-manimgx', 'scene');
    await mkdir(scene, { recursive: true });
    await writeFile(path.join(scene, 'video.mp4'), 'video');
    const workspaces = [{ id: 'a', title: 'A', path: workspace }];
    const registry = {
      list: () => workspaces,
      get: (id) => workspaces.find((candidate) => candidate.id === id),
    };
    const service = (await import(path.join(packageRoot, 'index.js'))).createGallery(() => registry);
    const base = '/dsh-manimgx/gallery/video?workspaceId=a&path=' + encodeURIComponent('.dsh-manimgx/scene/video.mp4');
    const inline = await requestGallery(service.handle, base);
    assert.equal(inline.headers['Content-Disposition'], undefined);
    const download = await requestGallery(service.handle, `${base}&download=1`);
    assert.equal(download.status, 200);
    assert.match(download.headers['Content-Disposition'], /^attachment; filename="video\.mp4"/);
    assert.equal(download.body.toString(), 'video');
  } finally {
    await rm(root, { recursive: true, force: true });
  }
});

test('gallery shows video previews, filters by tag, and edits metadata from the player', async () => {
  const calls = [];
  const app = await loadGalleryForTest(async (url, options = {}) => {
    calls.push({ url, options });
    if (url === '/dsh-manimgx/gallery') {
      return {
        ok: true,
        status: 200,
        json: async () => ({
          videos: [
            {
              workspaceId: 'a',
              workspaceTitle: 'A',
              path: '.dsh-manimgx/one/video.mp4',
              title: 'One',
              name: 'video.mp4',
              size: 1000,
              mtime: new Date(0).toISOString(),
              tags: ['dynamics'],
              description: 'First',
            },
            {
              workspaceId: 'a',
              workspaceTitle: 'A',
              path: '.dsh-manimgx/two/video.mp4',
              title: 'Two',
              name: 'video.mp4',
              size: 1000,
              mtime: new Date(0).toISOString(),
              tags: ['other'],
            },
          ],
        }),
      };
    }
    if (url.startsWith('/dsh-manimgx/gallery/reveal')) {
      return { ok: true, status: 200, json: async () => ({ revealed: true }) };
    }
    if (options.method === 'PUT') {
      return {
        ok: true,
        status: 200,
        json: async () => ({ title: 'One edited', description: 'Edited', tags: ['a', 'b'] }),
      };
    }
    return { ok: true, status: 200, json: async () => ({}) };
  });

  app.render();
  const cleanups = app.effects.splice(0).map((effect) => effect()).filter((cleanup) => typeof cleanup === 'function');
  await new Promise((resolve) => setTimeout(resolve, 0));

  let tree = app.render();
  const preview = findNode(
    tree,
    (node) => node.type === 'video' && node.props?.className === 'dsh-manimgx-gallery-preview',
  );
  assert.ok(preview, 'card renders a first-frame video preview');
  assert.equal(
    preview.props.src,
    '/dsh-manimgx/gallery/video?workspaceId=a&path=' + encodeURIComponent('.dsh-manimgx/one/video.mp4') + '#t=1.0',
  );

  const tagButton = findNode(
    tree,
    (node) =>
      node.type === 'button' &&
      node.props?.className === 'dsh-manimgx-gallery-tag' &&
      textOf(node).join('') === 'dynamics',
  );
  assert.ok(tagButton, 'card tag is clickable');
  tagButton.props.onClick();
  tree = app.render();
  assert.match(textOf(tree).join(' '), /One/);
  assert.doesNotMatch(textOf(tree).join(' '), /Two/);

  const input = findNode(tree, (node) => node.type === 'input' && node.props?.className === 'dsh-manimgx-gallery-input');
  input.props.onChange({ target: { value: '' } });
  tree = app.render();
  const actionGroup = findNode(
    tree,
    (node) => node.type === 'div' && node.props?.className === 'dsh-manimgx-gallery-card-actions',
  );
  assert.ok(actionGroup, 'download, reveal and delete share one card action group');
  assert.equal(actionGroup.props.role, 'group');
  assert.equal(actionGroup.props['aria-label'], 'Video actions');
  const revealButton = findNode(
    actionGroup,
    (node) => node.type === 'button' && node.props?.['aria-label'] === 'Show in Finder: One',
  );
  assert.ok(revealButton);
  const download = findNode(
    actionGroup,
    (node) => node.type === 'a' && node.props?.['aria-label'] === 'Download: One',
  );
  assert.ok(download);
  assert.equal(download.props.download, 'video.mp4');
  assert.equal(
    download.props.href,
    '/dsh-manimgx/gallery/video?workspaceId=a&path=' + encodeURIComponent('.dsh-manimgx/one/video.mp4') + '&download=1',
  );
  assert.ok(
    findNode(actionGroup, (node) => node.type === 'button' && node.props?.['aria-label'] === 'Delete: One'),
    'delete stays on the card',
  );
  revealButton.props.onClick();
  await new Promise((resolve) => setTimeout(resolve, 0));
  assert.ok(
    calls.some(
      (call) =>
        call.url === '/dsh-manimgx/gallery/reveal?workspaceId=a&path=' + encodeURIComponent('.dsh-manimgx/one/video.mp4') &&
        call.options.method === 'POST',
    ),
    'reveal button posts to the reveal route',
  );

  const openButton = findNode(
    tree,
    (node) => node.type === 'button' && node.props?.className === 'dsh-manimgx-gallery-card-open',
  );
  assert.ok(openButton, 'the whole card opens the player');
  openButton.props.onClick();
  tree = app.render();
  const player = findNode(tree, (node) => typeof node.type === 'function' && node.type.name === 'PlayerModal');
  assert.ok(player);

  const modalBase = app.hookIndex;
  app.hookIndex = modalBase;
  let modalTree = player.type(player.props);
  app.effects.splice(0);

  const modalVideo = findNode(modalTree, (node) => node.type === 'video');
  assert.ok(modalVideo);
  assert.equal(modalVideo.props.autoPlay, true);
  assert.equal(modalVideo.props.preload, 'metadata');

  const editButton = findNode(
    modalTree,
    (node) => node.type === 'button' && node.props?.['aria-label'] === 'Edit info',
  );
  assert.ok(editButton);
  editButton.props.onClick();
  app.hookIndex = modalBase;
  modalTree = player.type(player.props);
  const titleInput = findNode(modalTree, (node) => node.type === 'input' && node.props?.maxLength === 200);
  assert.ok(titleInput);
  titleInput.props.onChange({ target: { value: 'One edited' } });
  app.hookIndex = modalBase;
  modalTree = player.type(player.props);
  const saveButton = findNode(modalTree, (node) => node.type === 'button' && textOf(node).join('') === 'Save');
  assert.ok(saveButton);
  saveButton.props.onClick();
  await new Promise((resolve) => setTimeout(resolve, 0));
  await new Promise((resolve) => setTimeout(resolve, 0));
  const putCall = calls.find((call) => call.options?.method === 'PUT');
  assert.ok(putCall);
  assert.equal(
    putCall.url,
    '/dsh-manimgx/gallery?workspaceId=a&path=' + encodeURIComponent('.dsh-manimgx/one/video.mp4'),
  );
  assert.equal(JSON.parse(putCall.options.body).title, 'One edited');
  app.hookIndex = modalBase;
  assert.match(textOf(player.type(player.props)).join(' '), /One edited/);
  assert.match(textOf(app.render()).join(' '), /One edited/);
  for (const cleanup of cleanups) cleanup();
});
