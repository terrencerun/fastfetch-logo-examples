// Static validation and optional rendering with an installed Fastfetch binary.
import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import { readdirSync, readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { stripVTControlCharacters } from 'node:util';
import { pick } from './fit.mjs';

const sizes = {
  harbor: [13, 8], pixel: [14, 8], nori: [15, 7], escape: [19, 8],
  liftoff: [24, 12], moonrise: [36, 11], 'night-shift': [39, 11]
};
const slugs = Object.keys(sizes);
const args = process.argv.slice(2);
assert.ok(args.every(arg => arg === '--run' || arg === '--transcript'), 'Unknown option');
const transcript = args.includes('--transcript');
const render = transcript || args.includes('--run');
const root = fileURLToPath(new URL('.', import.meta.url));
const read = file => readFileSync(new URL(file, import.meta.url), 'utf8').replace(/\r\n/g, '\n');

function fastfetch(params) {
  const command = process.env.FASTFETCH_BIN || 'fastfetch';
  const result = spawnSync(command, params, {
    cwd: root, windowsHide: true, encoding: 'utf8', timeout: 15000
  });
  if (result.error?.code === 'ENOENT') {
    throw Error('Install Fastfetch or set FASTFETCH_BIN to its full path.');
  }
  assert.equal(result.status, 0, 'Fastfetch failed. Check the binary and config.');
  assert.ok(!/error:/i.test(result.stdout + result.stderr), 'Fastfetch reported a module error.');
  return result.stdout.replace(/\r\n/g, '\n');
}

function checkRender(slug, logo, rows, raw) {
  const config = './configs/' + slug + '.jsonc';
  const params = ['--config', config, '--pipe', 'false', '--show-errors'];
  if (raw) params.push('--logo-type', 'file-raw', '--logo', './logos/' + slug + '.txt');
  const out = fastfetch(params);
  const shown = stripVTControlCharacters(out).split('\n');
  const offset = sizes[slug][0] + logo.padding.right;
  for (const [i, row] of rows.entries()) {
    const prefix = shown[i]?.slice(0, offset).trimEnd();
    assert.ok(prefix === row, slug + ' mismatch on row ' + (i + 1));
  }
  if (!raw) {
    for (const color of Object.values(logo.color)) {
      const channels = color.slice(1).match(/../g).map(hex => parseInt(hex, 16));
      assert.ok(out.includes('38;2;' + channels.join(';') + 'm'), slug + ' missing ' + color);
    }
  }
  if (transcript && slug === 'harbor') {
    // Emit only the validated drawing and the five known labels. Never log host values.
    console.log('$ fastfetch ' + params.join(' '));
    const keys = ['OS', 'Kernel', 'Shell', 'Terminal', 'Uptime'];
    for (const [i, row] of rows.entries()) {
      if (i >= keys.length) {
        console.log(row);
        continue;
      }
      const heading = keys[i] + ':';
      const end = offset + heading.length;
      assert.ok(shown[i].slice(offset, end) === heading, 'Unexpected module label or position.');
      assert.ok(shown[i].slice(row.length, offset) === ' '.repeat(offset - row.length));
      console.log(shown[i].slice(0, end) + ' [hidden]');
    }
  }
}

for (const [folder, ext] of [['configs', '.jsonc'], ['logos', '.txt']]) {
  assert.deepEqual(readdirSync(new URL(folder + '/', import.meta.url)).sort(),
    slugs.map(slug => slug + ext).sort());
}
assert.deepEqual(pick(60, 44).map(x => x.filename), ['harbor.jsonc']);
assert.equal(pick(59, 44).length, 0);
assert.equal(pick(80, 38).length, 7);
if (render) {
  const version = fastfetch(['--version']).match(/fastfetch \d+\.\d+\.\d+(?: \([a-zA-Z0-9_-]+\))?/i);
  assert.ok(version);
  console.log('$ fastfetch --version\n' + version[0]);
}
for (const slug of slugs) {
  const txt = read('logos/' + slug + '.txt').replace(/\n$/, '');
  const rows = txt.split('\n');
  assert.ok(rows.every(row => /^[ -~]+$/.test(row) && row.trimEnd() === row), slug);
  assert.deepEqual([Math.max(...rows.map(row => row.length)), rows.length], sizes[slug]);
  const config = JSON.parse(read('configs/' + slug + '.jsonc'));
  assert.deepEqual(Object.keys(config).sort(), ['logo', 'modules']);
  const { logo, modules } = config;
  assert.deepEqual(modules, ['os', 'kernel', 'shell', 'terminal', 'uptime']);
  assert.deepEqual(Object.keys(logo).sort(), ['color', 'padding', 'source', 'type']);
  assert.equal(logo.type, 'data');
  assert.deepEqual(logo.padding, { right: 3 });
  assert.equal(logo.source.replace(/\$[1-9]/g, ''), txt);
  const tags = new Set([...logo.source.matchAll(/\$([1-9])/g)].map(match => match[1]));
  assert.ok(tags.size >= 2);
  assert.deepEqual([...tags].sort(), Object.keys(logo.color).sort());
  assert.ok(Object.values(logo.color).every(c => /^#[\da-f]{6}$/i.test(c)));
  if (render) {
    checkRender(slug, logo, rows, false);
    checkRender(slug, logo, rows, true);
  }
  if (!transcript) console.log('PASS', slug, sizes[slug].join('x'), render ? 'data + file-raw' : 'static');
}
if (!transcript) console.log('PASS terminal fit at 59, 60 and 80 columns');
