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

test('studio distinguishes the Nilo demo and the two brand presenters', () => {
  const html = neuralbeatxPage();
  assert.match(html, /Nilo da Laje/);
  assert.match(html, /Demo não lançada/);
  assert.match(html, /Artistas virtuais/);
  assert.match(html, /Educadores virtuais/);
  assert.match(html, /Personagens para marcas/);
  assert.match(html, /Isabela Monteiro apresenta produtos/);
  assert.match(html, /Rafael Torres apresenta empresas/);
  assert.doesNotMatch(html, /<audio|<iframe|href="#"/);
});

test('each identity has a distinct profile with honest media and learning status', async () => {
  const { studioProfiles, studioPage } = await import('../src/neuralbeatx.js');
  const directory = studioPage();
  for (const [id, profile] of Object.entries(studioProfiles)) {
    assert.match(directory, new RegExp('profile=' + id));
    const html = studioPage(id);
    assert.match(html, new RegExp('<h1(?: [^>]*)?>' + profile.name + '</h1>'));
    assert.match(html, /Personagem virtual criado com IA/);
    const image = await readFile(new URL('../public/media/neuralbeatx/' + id + '.webp', import.meta.url));
    assert.equal(image.toString('ascii',8,12),'WEBP');
    if (id === 's1') {
      assert.match(html, /Coração de Aço/);
      assert.match(html, /audição não comercial/);
      assert.doesNotMatch(html, /<video|<audio|<iframe|Conversar sobre um projeto/);
      const {s1Tracks,s1Playlist}=await import('../src/data/s1-release.js');
      assert.equal(s1Tracks.length,15);
      assert.equal(new Set(s1Tracks.map(t=>t.url)).size,15);
      assert.equal(new Set(s1Tracks.map(t=>t.cover)).size,15);
      assert.ok(html.includes(s1Playlist));
      for (const t of s1Tracks) {
        assert.match(t.url,/^https:\/\/suno\.com\/song\/[0-9a-f-]{36}$/);
        assert.ok(html.includes(t.url));
        assert.ok(html.includes(t.title));
        assert.ok(html.includes(t.cover));
        const bytes=await readFile(new URL('../public'+t.cover,import.meta.url));
        assert.equal(bytes.toString('ascii',8,12),'WEBP');
      }
      for(const file of ['s1/album.webp','s1.webp']) {
        const bytes=await readFile(new URL('../public/media/neuralbeatx/'+file,import.meta.url));
        assert.equal(bytes.toString('ascii',8,12),'WEBP');
      }
    } else if (profile.lesson) {
      assert.match(html, /Revisão pedagógica pendente/);
      assert.doesNotMatch(html, /Vídeo em preparação|suno.com|<audio/);
      assert.match(html, /<video controls playsinline/);
      assert.ok(html.includes(profile.video.src));
      assert.ok(html.includes(profile.video.poster));
      assert.ok(html.includes(profile.name));
      const video = await readFile(new URL('../public' + profile.video.src, import.meta.url));
      assert.equal(video.toString('ascii', 4, 8), 'ftyp');
    } else if (id === 'rafael-torres') {
      assert.match(html, /PORTFÓLIO CONCEITUAL/);
      assert.match(html, /Vídeo em preparação/);
      assert.doesNotMatch(html, /<video|isabela-demo|Meu lugar é você|Revisão pedagógica pendente/);
    } else if (profile.brand) {
      assert.match(html, /PORTFÓLIO CONCEITUAL/);
      assert.match(html, /<video controls playsinline/);
      assert.match(html, /isabela-demo\.mp4/);
      assert.match(html, /isabela-monteiro\.webp/);
      assert.doesNotMatch(html, /Ver original no HeyGen|Vídeo em preparação|sem lançamento musical|vídeo finalizado/);
      assert.doesNotMatch(html, /Meu lugar é você|Revisão pedagógica pendente/);
      for (const title of ['Publicidade de produtos','E-commerce','Campanhas digitais','Redes sociais']) assert.ok(html.includes(title));
      assert.match(html, /Nenhum anúncio veiculado/);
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
  assert.equal(studioProfiles['isabela-monteiro'].video.duration,15);
  const media = await readFile(new URL('../public' + studioProfiles['isabela-monteiro'].video.src, import.meta.url));
  assert.equal(media.toString('ascii',4,8),'ftyp');
  assert.match(studioPage(),/profile=isabela-monteiro/);
  assert.match(studioPage('isabela-monteiro'),/NeuralBeatX Brand Studio/);
});

test('Rafael has a distinct enterprise portfolio and a readable pilot script', async () => {
  const {studioProfiles, studioPage} = await import('../src/neuralbeatx.js');
  const p = studioProfiles['rafael-torres'];
  const html = studioPage('rafael-torres');
  assert.equal(p.brand.examples.length, 4);
  assert.equal(p.video, null);
  assert.match(studioPage('isabela-monteiro'), /profile=rafael-torres/);
  assert.match(html, /profile=isabela-monteiro/);
  for (const title of ['Apresentação institucional', 'Demonstração de produto tecnológico', 'Apresentação comercial B2B', 'Comunicação corporativa']) assert.ok(html.includes(title));
  assert.ok(html.includes(p.script));
  assert.ok(html.includes(p.brand.collaboration));
  assert.match(html, /Exemplos fictícios em texto/);
  assert.doesNotMatch(html, /garrafa de uso diário|Nenhum anúncio veiculado/);
});
