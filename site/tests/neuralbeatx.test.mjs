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

test('each identity has a distinct profile with honest media and learning status', async () => {
  const { studioProfiles, studioPage } = await import('../src/neuralbeatx.js');
  const directory = studioPage();
  for (const [id, profile] of Object.entries(studioProfiles)) {
    assert.match(directory, new RegExp('profile=' + id));
    const html = studioPage(id);
    assert.match(html, new RegExp('<h1>' + profile.name + '</h1>'));
    assert.match(html, /Personagem virtual criado com IA/);
    const image = await readFile(new URL('../public/media/neuralbeatx/' + id + '.webp', import.meta.url));
    assert.equal(image.toString('ascii',8,12),'WEBP');
    if (profile.lesson) {
      assert.match(html, /Revisão pedagógica pendente/);
      assert.match(html, /Vídeo em preparação/);
      assert.doesNotMatch(html, /suno.com|<audio|<video/);
    } else if (profile.brand) {
      assert.match(html, /PORTFÓLIO CONCEITUAL/);
      assert.match(html, /Vídeo em preparação/);
      assert.doesNotMatch(html, /Meu lugar é você|<video|Revisão pedagógica pendente/);
      assert.equal(profile.brand.examples.length, 4);
      for (const example of profile.brand.examples) assert.ok(html.includes(example.title));
      assert.match(html, /Portfólio conceitual em texto/);
    } else {
      assert.match(html, /27f93572be0d49bdb1bfb13ec1e8d967/);
      assert.match(html, /Demo de 5 segundos/);
      assert.match(html, /<video controls playsinline/);
      const video = await readFile(new URL('../public/media/neuralbeatx/nilo-demo.mp4', import.meta.url));
      assert.equal(video.toString('ascii', 4, 8), 'ftyp');
    }
  }
  for (const invalid of ['unknown', 'constructor', 'toString', '__proto__']) assert.match(studioPage(invalid), /Perfil não encontrado/);
});

test('Isabela has four commercial examples and a separate pilot identity', async () => {
  const {studioProfiles,studioPage}=await import('../src/neuralbeatx.js');
  assert.equal(studioProfiles['isabela-monteiro'].brand.examples.length,4);
  assert.equal(studioProfiles['isabela-monteiro'].video,null);
  assert.match(studioPage(),/profile=isabela-monteiro/);
  assert.match(studioPage('isabela-monteiro'),/NeuralBeatX Brand Studio/);
});

test('Rafael has four enterprise examples, differentiated from Isabela', async () => {
  const {studioProfiles,studioPage}=await import('../src/neuralbeatx.js');
  const p=studioProfiles['rafael-torres'];
  assert.equal(p.brand.examples.length,4);
  assert.equal(p.video,null);
  assert.match(studioPage(),/profile=rafael-torres/);
  const html=studioPage('rafael-torres');
  for(const s of ['Apresentação institucional','Demonstração de produto tecnológico','Apresentação comercial B2B','Comunicação corporativa']) assert.ok(html.includes(s));
  assert.doesNotMatch(html,/garrafa de uso diário|Meu lugar é você/);
  assert.match(html,/Nenhum vídeo finalizado, contrato ou resultado comercial comprovado/);
});
