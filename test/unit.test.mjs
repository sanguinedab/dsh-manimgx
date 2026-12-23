import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import path from 'node:path';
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

test('client bundle registers the manimgx-video fence', async () => {
  const source = await read('client.js');

  assert.match(source, /conversation\.chat\.markdown\.fence/);
  assert.match(source, /manimgx-video/);
  assert.match(source, /workspaceFiles\.readBytes/);
  assert.match(source, /<video|createElement\(['"]video['"]/);
});

test('client bundle boots with a minimal module loader and registers the fence', async () => {
  const source = await read('client.js');
  const definitions = [];
  const sandbox = {
    window: { __ModuleLoader__: { load: (definition) => definitions.push(definition) } },
    document: { documentElement: { lang: 'en' } },
    navigator: { language: 'en' },
    AbortController,
    Blob,
    URL,
    Uint8Array,
    atob,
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
    assert.equal(id, 'react');
    return React;
  });

  assert.equal(typeof module.apply, 'function');
  assert.ok(module.inject.includes('slots'));
  assert.ok(module.inject.includes('remote.workspaceFiles'));

  const registered = [];
  module.apply({
    remote: { workspaceFiles: { readBytes: () => {} } },
    slots: {
      inject: (_name, factory) => factory(),
      register: (definition, component) => registered.push({ definition, component }),
    },
  });

  assert.equal(registered.length, 1);
  assert.equal(registered[0].definition.name, 'conversation.chat.markdown.fence');
  assert.equal(registered[0].definition.key, 'manimgx-video');
  assert.equal(typeof registered[0].component, 'function');
});

test('the plugin module loads and exports apply', async () => {
  const module = await import(path.join(packageRoot, 'index.js'));

  assert.equal(typeof module.apply, 'function');
  assert.equal(module.name, 'dsh-manimgx');
});

test('video fence renders the player and switches between video and code', async () => {
  const source = await read('client.js');
  const definitions = [];
  const sandbox = {
    window: { __ModuleLoader__: { load: (definition) => definitions.push(definition) } },
    document: { documentElement: { lang: 'zh-CN' } },
    navigator: { language: 'zh-CN' },
    AbortController,
    Blob,
    URL: { createObjectURL: () => 'blob:test-video', revokeObjectURL: () => {} },
    Uint8Array,
    atob,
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
  const module = definitions[0].factory(() => React);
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
  assert.equal(tabs.props['aria-label'], '显示方式');
  assert.deepEqual(tabs.children.map((tab) => tab.children[0]), ['视频', '代码']);
  assert.equal(tabs.children[0].props['aria-pressed'], true);
  assert.equal(video.type, 'video');
  assert.equal(video.props.src, 'blob:test-video');
  assert.equal(videoPane.children[0].children[1].children[0], 'A caption');
  assert.equal(videoPane.props.style.display, 'flex');
  assert.equal(codePane.children[0], sourceBlock);
  assert.equal(codePane.props.style.display, 'none');

  const fakeVideo = { paused: false, pause() { this.paused = true; } };
  video.props.ref.current = fakeVideo;
  tabs.children[1].props.onClick();
  hookIndex = 0;
  const codeTree = VideoFence(props);
  assert.equal(fakeVideo.paused, true);
  assert.equal(codeTree.children[0].children[1].props['aria-pressed'], true);
  assert.equal(codeTree.children[1].props.style.display, 'none');
  assert.equal(codeTree.children[2].props.style.display, 'block');
  assert.equal(codeTree.children[1].children[0].children[0].props.src, 'blob:test-video');

  codeTree.children[0].children[0].props.onClick();
  hookIndex = 0;
  const backTree = VideoFence(props);
  assert.equal(backTree.children[0].children[0].props['aria-pressed'], true);
  assert.equal(backTree.children[1].props.style.display, 'flex');
  assert.equal(backTree.children[2].props.style.display, 'none');
  cleanup();
});
