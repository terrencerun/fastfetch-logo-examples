// List configurations whose drawing, gap and text budget fit a terminal.
import { readFileSync, readdirSync } from 'node:fs';
import { pathToFileURL } from 'node:url';

export function pick(columns, reserved) {
  const folder = new URL('./configs/', import.meta.url);
  const choices = [];
  for (const filename of readdirSync(folder)) {
    if (!/^[a-z-]+\.jsonc$/.test(filename)) continue;
    const { logo } = JSON.parse(readFileSync(new URL(filename, folder), 'utf8'));
    const rows = logo.source.replace(/\$[1-9]/g, '').split('\n');
    const width = Math.max(...rows.map(row => row.length));
    const available = columns - width - logo.padding.right;
    if (available >= reserved) {
      choices.push({ filename, width, height: rows.length, available });
    }
  }
  return choices.sort((a, b) => b.width - a.width);
}

if (process.argv[1] && pathToFileURL(process.argv[1]).href === import.meta.url) {
  const [size = process.stdout.columns, reserve = '44'] = process.argv.slice(2);
  const valid = value => /^[1-9]\d{0,4}$/.test(String(value));
  if (!valid(size) || !valid(reserve) || process.argv.length > 4) {
    console.error('Usage: node fit.mjs <terminal columns> [columns for labels and values]');
    process.exitCode = 2;
  } else {
    const matches = pick(Number(size), Number(reserve));
    if (matches.length === 0) {
      console.log('No logo fits. Use a wider pane or allow less space for your modules.');
    }
    for (const match of matches) {
      const { width, height, available, filename } = match;
      console.log(width + 'x' + height + '  ' + available + ' columns left  ./configs/' + filename);
    }
  }
}
