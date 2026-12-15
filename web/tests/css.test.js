import { test } from 'node:test';
import { strict as assert } from 'node:assert';
import { build } from 'vite';
import { fileURLToPath } from 'node:url';

test('production styles register Tailwind’s reset before component styles', async () => {
  const root = fileURLToPath(new URL('../', import.meta.url));
  const { output } = await build({ root, logLevel: 'silent', build: { write: false } });
  const assets = new Map(output.map(asset => [asset.fileName, asset.source]));
  const html = assets.get('index.html');
  // CSS layers take precedence in first-seen order across all linked stylesheets.
  const styles = [...html.matchAll(/href="\/([^"?]+\.css)"/g)].map(([, path]) => assets.get(path));
  const layers = [...styles.join('\n').matchAll(/@layer\s+([^;{]+)/g)]
    .flatMap(([, names]) => names.split(',').map(name => name.trim()));
  assert.ok(layers.includes('base'));
  assert.ok(layers.indexOf('base') < layers.indexOf('components'), layers.join(' → '));
});
