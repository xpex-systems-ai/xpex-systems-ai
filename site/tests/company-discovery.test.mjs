import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import { test } from 'node:test';

const pub = new URL('../public/', import.meta.url);
const read = async path => readFile(new URL(path, pub), 'utf8');

test('company public discovery registry has explicit boundaries', async () => {
  const data = JSON.parse(await read('data/xpex-company-discovery-v1.json'));
  assert.equal(data.website, 'https://xpex-systems-ai.vercel.app/');
  assert.equal(data.companyName, 'XPeX Systems AI');
  assert.equal(data.facts.hasOpenAICommercialPartnership,'not_verified');
  assert.equal(data.facts.hasBusinessHubVerifiedProfile,'not_verified');
  assert.ok(data.services.some(x=>x.id==='gxeon-json-validate'));
  assert.ok(data.services.some(x=>x.id==='gxeon-csv-audit'));
  assert.ok(data.services.some(x=>x.id==='academy' && /pilot/.test(x.status)));
});
test('schema.org company record provides credible URLs without OpenAI endorsement', async () => {
  const data = JSON.parse(await read('data/xpex-organization-schema-v1.json'));
  assert.equal(data['@type'],'Organization');
  assert.equal(data.url,'https://xpex-systems-ai.vercel.app/');
  assert.equal(data.hasOfferCatalog['@type'],'OfferCatalog');
  assert.ok(data.hasOfferCatalog.itemListElement.every(x=>x.url.startsWith('https://')));
});
test('robots, index, and sitemap reference one canonical company site', async () => {
  const [robots,sitemap,llms] = await Promise.all([read('robots.txt'),read('sitemap.xml'),read('llms.txt')]);
  assert.match(robots,/Sitemap: https:\/\/xpex-systems-ai\.vercel\.app\/sitemap\.xml/);
  assert.match(sitemap,/<urlset xmlns="http:\/\/www\.sitemaps\.org\/schemas\/sitemap\/0\.9">/);
  assert.match(sitemap,/<loc>https:\/\/xpex-systems-ai\.vercel\.app\/\?view=agents<\/loc>/);
  assert.ok(!sitemap.includes('&view='));
  assert.match(llms,/data\/xpex-company-discovery-v1\.json/);
});


test('flagship product separates preview from financial activation', async () => {
  const data = JSON.parse(await read('data/xpex-company-discovery-v1.json'));
  const json = data.services.find(x => x.id === 'gxeon-json-validate');
  const csv = data.services.find(x => x.id === 'gxeon-csv-audit');
  assert.equal(json.status, 'validated_preview_commercial_acceptance_pending');
  assert.equal(json.referencePrice.activeOffer, false);
  assert.equal(json.purchaseInfo, undefined);
  assert.equal(csv.status, 'paid_delivery_not_homologated');
  assert.equal(csv.purchaseInfo, undefined);
  const site = await readFile(new URL('../src/public-site.js', import.meta.url), 'utf8');
  assert.match(site, /id="json-validate"/);
  assert.match(site, /href="#json-validate"/);
  assert.match(site, /Homologação comercial pendente/);
  assert.match(site, /Para agentes e desenvolvedores/);
});

test('buyer hub is discoverable and synthetic rehearsal cannot represent a payment', async () => {
  const { rehearse, buyerHub } = await import('../src/agent-buyer-hub.js');
  const expected = { valid: [true, []], syntax: [false, ['INVALID_JSON_SYNTAX']], missing: [false, ['MISSING_REQUIRED_ID']] };
  for (const [key, [valid, errors]] of Object.entries(expected)) {
    assert.deepEqual(rehearse(key), {mode:'LOCAL_SIMULATION', valid, errors, paymentExecuted:false, receiptIssued:false});
  }
  for (const bad of ['constructor','__proto__','toString','unknown']) assert.throws(() => rehearse(bad));
  const hub = 'https://xpex-systems-ai.vercel.app/?view=buyer-hub';
  const manifest = JSON.parse(await read('.well-known/xpex-agent-api.json'));
  const { discoveryManifest } = await import('../src/data/enterprise-router.js');
  assert.equal(manifest.endpoints.buyer_hub, hub);
  assert.equal(discoveryManifest().endpoints.buyer_hub, hub);
  assert.equal(manifest.endpoints.product_catalog, discoveryManifest().endpoints.product_catalog);
  assert.ok((await read('sitemap.xml')).includes(hub));
  assert.ok((await read('llms.txt')).includes(hub));
  assert.match(buyerHub(), /Homologação comercial pendente/);
  assert.match(buyerHub(), /Não é oferta ativa/);
  assert.match(buyerHub(), /Não chama a API comercial/);
});

test('buyer pilot inquiry cannot be interpreted as a paid order', async () => {
  const data = JSON.parse(await read('data/xpex-company-discovery-v1.json'));
  const product = data.services.find(x => x.id === 'gxeon-json-validate');
  assert.equal(product.pilotInquiry.status, 'expression_of_interest_only');
  assert.equal(product.pilotInquiry.paymentEnabled, false);
  assert.equal(product.pilotInquiry.requiresHumanReview, true);
  assert.equal(product.pilotInquiry.contact, data.contact.linkedin);
  assert.equal(product.referencePrice.activeOffer, false);
  const { buyerHub } = await import('../src/agent-buyer-hub.js');
  assert.match(buyerHub(), /id="buyer-pilot"/);
  assert.match(buyerHub(), /Não é pedido pago/);
  assert.ok(buyerHub().includes(product.pilotInquiry.contact));
});
