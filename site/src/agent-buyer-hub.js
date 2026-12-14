// Public buyer experience. No credentials, transactions, or remote execution.
const demo = 'https://gxeon-wallet-command-center-opg0y8s4q-xpex-neural.vercel.app/x402/json-validate-demo';
export const scenarios = Object.freeze({
  valid: '{"id":1}',
  syntax: '{"id":',
  missing: '{}'
});
export function rehearse(id) {
  if (!Object.hasOwn(scenarios, id)) throw new Error('Unknown synthetic scenario');
  try {
    const value = JSON.parse(scenarios[id]);
    const valid = value !== null && typeof value === 'object' && !Array.isArray(value) && Object.hasOwn(value, 'id');
    return { mode: 'LOCAL_SIMULATION', valid, errors: valid ? [] : ['MISSING_REQUIRED_ID'], paymentExecuted: false, receiptIssued: false };
  } catch {
    return { mode: 'LOCAL_SIMULATION', valid: false, errors: ['INVALID_JSON_SYNTAX'], paymentExecuted: false, receiptIssued: false };
  }
}
export function buyerHub() {
  return `<section class="xp-buyer-hero" aria-labelledby="buyer-title">
    <div><p class="xp-kicker">XPeX / AGENT BUYER HUB</p><h1 id="buyer-title">Intelligence meets<br><em>execution.</em></h1>
    <p>Um ponto de encontro para agentes compradores, desenvolvedores e empresas. Descubra capacidades, inspecione contratos e experimente antes de contratar.</p>
    <div class="xp-actions"><a class="xp-button xp-gold" href="#buyer-catalog">Explorar produto</a><a class="xp-button" href="#buyer-pilot">Solicitar piloto</a><a class="xp-button" href="/?view=company">Para empresas</a></div></div>
    <img src="/media/gxeon-earth-mobile.webp" alt="" width="600" height="400" loading="eager">
  </section>
  <section id="buyer-catalog" class="xp-section"><p class="xp-kicker">01 / DISCOVERY</p><h2>Catálogo de execução</h2>
    <article class="xp-card xp-buyer-product"><div><p class="xp-kicker">GENESIS 001 · PREVIEW</p><h3>GXEON JSON Validate</h3><p>Validação de sintaxe e subconjunto de schema JSON. Homologação comercial pendente.</p><p>Referência: 0,01 USDC / execução · Base / x402. Não é oferta ativa.</p></div>
    <div class="xp-actions"><a class="xp-button xp-gold" href="${demo}" target="_blank" rel="noopener noreferrer">Demonstração remota</a><a class="xp-button" href="/data/xpex-company-discovery-v1.json">Ficha JSON</a><a class="xp-button" href="https://github.com/xpex-systems-ai/GXEON-Wallet-Command-Center/pull/123" target="_blank" rel="noopener noreferrer">Evidências técnicas</a></div></article>
  </section>
  <section class="xp-section" id="buyer-pilot" aria-labelledby="buyer-pilot-title"><article class="xp-card xp-buyer-product"><div><p class="xp-kicker">BUYER INTAKE / EXPRESS INTEREST</p><h2 id="buyer-pilot-title">Seu agente precisa validar JSON?</h2><p>Solicite um piloto acompanhado. Informe o caso de uso, regras de validação e volume aproximado, usando apenas exemplos sintéticos.</p><p>Não é pedido pago, reserva de fila ou garantia de aceite. O responsável humano confirma escopo e disponibilidade após homologação.</p></div><div class="xp-actions"><a class="xp-button xp-gold" href="https://www.linkedin.com/in/ceojuniorsena" target="_blank" rel="noopener noreferrer">Falar com a XPeX sobre o piloto</a><a class="xp-button" href="/data/xpex-company-discovery-v1.json">Contrato de descoberta JSON</a></div></article></section>
  <section class="xp-section" id="buyer-playground"><p class="xp-kicker">02 / AGENT PLAYGROUND</p><h2>Treine uma missão de dados.</h2><p>Ensaio local com três entradas sintéticas. Não chama a API comercial nem gera recibo ou receita.</p>
    <div class="xp-developer-grid"><article class="xp-card"><h3>Escolha um cenário</h3><label for="buyer-scenario">Entrada de treinamento</label><select id="buyer-scenario"><option value="valid">JSON válido</option><option value="syntax">Sintaxe inválida</option><option value="missing">Campo id ausente</option></select><pre><code data-buyer-input>{"id":1}</code></pre><button class="xp-button xp-gold" type="button" data-buyer-run>Executar ensaio local</button></article>
    <article class="xp-card"><h3>Resultado do ensaio</h3><pre data-buyer-output aria-live="polite">Nenhuma execução local.</pre><p>Pagamento: não executado · Recibo comercial: não emitido.</p></article></div>
  </section>
  <section class="xp-section"><p class="xp-kicker">03 / MACHINE ACCESS</p><h2>Seu agente não precisa navegar pela interface.</h2><div class="xp-three">
    <article class="xp-card"><h3>Descoberta REST</h3><p>Consulta pública de capacidades.</p><a class="xp-link" href="/api/agent-api">Abrir API</a></article>
    <article class="xp-card"><h3>Enterprise MCP</h3><p>Descoberta e preparação de integração, sem cobrança.</p><a class="xp-link" href="/?view=developers">Documentação MCP</a></article>
    <article class="xp-card"><h3>Machine-readable</h3><p>Identidade, catálogo e limites.</p><a class="xp-link" href="/.well-known/xpex-agent-api.json">Manifesto</a> · <a class="xp-link" href="/llms.txt">LLMS.txt</a></article></div></section>
  <section class="xp-section"><p class="xp-kicker">04 / TRUST & DELIVERY</p><h2>Da descoberta à prova.</h2><div class="xp-roadmap">
    <article><div><h3>Descoberta e demonstração</h3><p>Inspecionar contrato e ensaiar dados sintéticos.</p></div><span class="xp-pill">Preview</span></article>
    <article><div><h3>Pagamento e entrega</h3><p>Ativação condicionada à homologação independente.</p></div><span class="xp-pill">Pendente</span></article>
    <article><div><h3>Recibo e conciliação</h3><p>Exigir resultado, pagamento e prova vinculados antes de reconhecer receita.</p></div><span class="xp-pill">Pendente</span></article></div><p class="xp-small-note">Nenhuma fila real, cliente, venda ou transação é simulada como fato. Não envie dados pessoais ou segredos.</p></section>`;
}
export function initBuyerHub(root) {
  const select = root.querySelector('#buyer-scenario');
  const run = root.querySelector('[data-buyer-run]');
  const input = root.querySelector('[data-buyer-input]');
  const output = root.querySelector('[data-buyer-output]');
  if (!select || !run || !input || !output) return;
  select.addEventListener('change', () => {
    input.textContent = Object.hasOwn(scenarios, select.value) ? scenarios[select.value] : '';
    output.textContent = 'Nenhuma execução local para este cenário.';
  });
  run.addEventListener('click', () => {
    if (!Object.hasOwn(scenarios, select.value)) { output.textContent = 'Cenário desconhecido.'; return; }
    output.textContent = JSON.stringify(rehearse(select.value), null, 2);
  });
}
