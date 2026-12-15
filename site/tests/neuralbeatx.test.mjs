import assert from 'node:assert/strict';
import { test } from 'node:test';
import { readFile } from 'node:fs/promises';
import { PLATFORMS } from '../src/data/showcase.js';
import { ecosystemThreePillars } from '../src/ecosystem.js';
import { neuralbeatxPage } from '../src/public-site.js';

test('fourth platform uses the shared card and an internal destination', async () => {
  assert.equal(PLATFORMS.length, 4);
  const item = PLATFORMS[3];
  assert.equal(item.id, 'neuralbeatx');
  assert.equal(item.href, '/?view=neuralbeatx');
  const html = ecosystemThreePillars();
  assert.match(html, /Quatro portas de entrada/);
  assert.match(html, /data-showcase-item="neuralbeatx"/);
  assert.match(html, /Prévia conceitual/);
  for (const name of ['neuralbeatx-cover.webp', 'nilo-da-laje.webp']) {
    const bytes = await readFile(new URL('../public/media/neuralbeatx/' + name, import.meta.url));
    assert.equal(bytes.toString('ascii', 8, 12), 'WEBP');
  }
});

test('studio distinguishes the Nilo demo from planned fronts and released music', () => {
  const html = neuralbeatxPage();
  assert.match(html, /Nilo da Laje/);
  assert.match(html, /Demo não lançada/);
  assert.match(html, /Artistas virtuais/);
  assert.match(html, /Educadores virtuais/);
  assert.match(html, /Personagens para marcas/);
  assert.match(html, /Frente planejada/);
  assert.doesNotMatch(html, /<audio|<iframe|href="#"/);
});
