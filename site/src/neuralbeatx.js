const profileURL = id => `/?view=neuralbeatx&profile=${id}`;
const studioURL = '/?view=neuralbeatx';
export const studioProfiles = {
  'nilo-da-laje': {
    name: 'Nilo da Laje', category: 'Artista virtual', specialty: 'Música, identidade e expressão.',
    summary: 'O primeiro artista virtual de referência do NeuralBeatX. Identidade visual, repertório em desenvolvimento e experimentação audiovisual.',
    areas: ['Repertório autoral e identidade musical', 'Apresentações e conceitos de videoclipes', 'Projetos musicais para marcas, mediante escopo'],
    status: 'Conceito e demo · música não lançada',
    video: { url: 'https://app.heygen.com/videos/27f93572be0d49bdb1bfb13ec1e8d967', duration: 5 },
    script: null
  },
  'caio-luz': {
    name: 'Caio Luz', category: 'Educador virtual', specialty: 'IA aplicada e automação.',
    summary: 'Aprender fazendo: explicações diretas, tutoriais e pequenas atividades para transformar conceitos de inteligência artificial em prática.',
    areas: ['Pedidos claros para ferramentas de IA', 'Tutoriais de produtividade e automação', 'Projetos práticos com conferência dos resultados'],
    status: 'Identidade aprovada · piloto educacional', video: {url:'https://app.heygen.com/videos/ca9d3a834467b759289f7f76a37d793f',file:'caio-intro.mp4',duration:12},
    script: 'Olá, eu sou Caio Luz, educador virtual da XPeX Academy. Aqui no NeuralBeatX, apresento tutoriais de inteligência artificial e automação. Vamos aprender fazendo.',
    lesson: {title: 'Do pedido vago ao objetivo claro', body: 'Um pedido útil informa o objetivo, o contexto e o formato esperado. Exemplo: tenho vinte minutos por dia para estudar informática básica. Prepare um plano de cinco dias, com uma atividade simples por dia.', exercise: 'Escolha uma tarefa sem dados pessoais e escreva um pedido com objetivo, contexto e formato. Confira se a resposta atende às três partes.', check: 'A atividade está concluída quando o pedido contém as três partes e você explica como verificou a resposta.'}
  },
  'helena-duarte': {
    name: 'Helena Duarte', category: 'Educadora virtual', specialty: 'Fundamentos de IA e cidadania digital.',
    summary: 'Entender antes de aplicar: linguagem acessível para aprender os fundamentos, pesquisar com critério e usar a tecnologia com responsabilidade.',
    areas: ['Fundamentos de inteligência artificial', 'Aprendizagem e pesquisa com fontes', 'Cidadania digital e pensamento crítico'],
    status: 'Identidade aprovada · piloto educacional', video: {url:'https://app.heygen.com/videos/5dbe77f231b483554440f61bfa865e2b',file:'helena-intro.mp4',duration:11},
    script: 'Olá, sou Helena Duarte, educadora virtual da XPeX Academy. Vou te ajudar a entender IA, estudar com autonomia e usar a tecnologia com responsabilidade.',
    lesson: {title: 'Uma resposta convincente pode estar errada', body: 'Sistemas de IA podem reconhecer padrões e gerar conteúdo. Uma resposta fluente pode conter erros: apresentar uma informação com confiança não comprova sua veracidade.', exercise: 'Peça uma explicação curta sobre um tema que você conhece. Selecione uma afirmação e confira em uma fonte confiável. Registre o que encontrou.', check: 'A atividade está concluída quando você identifica a afirmação, informa a fonte e compara os resultados.'}
  }
};
const esc = value => String(value).replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const portrait = (id, name) => `<img class="nbx-portrait" src="/media/neuralbeatx/${id}.webp" alt="${esc(name)}, personagem virtual criado com IA — conceito visual" width="1086" height="1448" decoding="async">`;
const button = (url, text) => `<a class="xp-button" href="${esc(url)}">${esc(text)} →</a>`;
function videoBlock(p) {
  if (p.video) return `<section class="nbx-video" aria-labelledby="nbx-video-title"><p class="xp-kicker">DEMO AUDIOVISUAL</p><h2 id="nbx-video-title">${p.lesson?'Conheça '+p.name:'Nilo em movimento'}</h2><video controls playsinline preload="metadata" poster="/media/neuralbeatx/${Object.keys(studioProfiles).find(id=>studioProfiles[id]===p)}.webp" width="768" height="1024" style="display:block;width:100%;max-width:520px;height:auto;border-radius:16px" aria-label="Apresentação de ${p.name}"><source src="/media/neuralbeatx/${p.video.file||'nilo-demo.mp4'}" type="video/mp4">Seu navegador não reproduz este vídeo.</video><p>Demo de aproximadamente ${p.video.duration} segundos. Personagem virtual criado com IA, com marca do provedor preservada. ${p.lesson?'Apresentação demonstrativa do educador.':'Demonstração audiovisual, sem lançamento musical.'}</p><a class="xp-link" href="${p.video.url}" target="_blank" rel="noopener noreferrer">Ver original no HeyGen ↗</a></section>`;
  return `<section class="nbx-video" aria-labelledby="nbx-video-title"><p class="xp-kicker">APRESENTAÇÃO EM VÍDEO</p><h2 id="nbx-video-title">Conheça ${esc(p.name)}</h2><p>Vídeo em preparação. A voz e a interpretação serão avaliadas antes da publicação.</p><details><summary>Texto da apresentação</summary><p>${esc(p.script)}</p></details></section>`;
}
function profilePage(id) {
  const p = studioProfiles[id];
  return `<nav class="nbx-breadcrumb" aria-label="Navegação do estúdio"><a href="${studioURL}">NeuralBeatX</a><span aria-hidden="true"> / </span><span>${p.name}</span></nav><div class="xp-page-intro"><p class="xp-kicker">NEURALBEATX / ${p.category.toUpperCase()}</p><h1>${p.name}</h1><p>${p.specialty}</p></div><div class="xp-detail-layout"><article class="xp-card xp-detail-main">${portrait(id,p.name)}<p class="xp-small-note">Personagem virtual criado com IA · ${p.status}</p><h2>Uma identidade com propósito.</h2><p>${p.summary}</p>${videoBlock(p)}${p.lesson?`<section class="nbx-lesson"><p class="xp-kicker">PRIMEIRA PRÁTICA / TEXTO DEMONSTRATIVO</p><h2>${p.lesson.title}</h2><p>${p.lesson.body}</p><h3>Experimente</h3><p>${p.lesson.exercise}</p><h3>Como conferir</h3><p>${p.lesson.check}</p><p class="xp-small-note">Revisão pedagógica pendente. Os testes de voz anteriores permanecem internos.</p></section>`:'<h2>Meu lugar é você</h2><p>Demo não lançada. Repertório e distribuição serão apresentados após revisão dos materiais e das condições de uso.</p>'}</article><aside class="xp-card xp-detail-aside"><p class="xp-kicker">ATUAÇÃO</p><h2>${p.specialty}</h2><ul>${p.areas.map(a=>`<li>${a}</li>`).join('')}</ul>${p.lesson?'<h3>NeuralBeatX + XPeX Academy</h3><p>O NeuralBeatX desenvolve identidade e produção audiovisual. A Academy organiza a experiência de aprendizagem e a revisão do conteúdo.</p>':''}<h3>Projetos e colaboração</h3><p>Propostas de conteúdo, oficinas e projetos são definidas com a XPeX, mediante escopo. Este perfil apresenta um piloto, sem tutoria automática ou contratação online.</p><div class="xp-actions"><a class="xp-button xp-gold" href="https://www.linkedin.com/in/ceojuniorsena" target="_blank" rel="noopener noreferrer">Conversar sobre um projeto ↗</a>${button(studioURL,'Voltar ao estúdio')}</div></aside></div><section class="xp-section"><p class="xp-kicker">OUTRAS IDENTIDADES DO ESTÚDIO</p><div class="xp-actions">${Object.entries(studioProfiles).filter(([other])=>other!==id).map(([other,p])=>button(profileURL(other),p.name)).join('')}</div></section>`;
}
export function studioPage(id) {
  if(id && Object.hasOwn(studioProfiles, id)) return profilePage(id);
  const missing=id?'<p class="xp-notice" role="status">Perfil não encontrado. Escolha uma das identidades do estúdio.</p>':'';
  return `${missing}<div class="xp-page-intro"><p class="xp-kicker">NEURALBEATX / XPeX SYSTEMS AI</p><h1>Inteligência criativa.<br><em>Identidades com propósito.</em></h1><p>Artistas virtuais, educadores e personagens para marcas em um estúdio do ecossistema XPeX.</p></div><div class="nbx-profiles">${Object.entries(studioProfiles).map(([id,p])=>`<article class="xp-card"><a href="${profileURL(id)}" aria-label="Conhecer ${p.name}">${portrait(id,p.name)}</a><p class="xp-kicker">${p.category}</p><h2>${p.name}</h2><p>${p.specialty}</p><p>${p.summary}</p><p class="xp-small-note">${p.status}</p>${button(profileURL(id),'Explorar perfil')}</article>`).join('')}</div><section class="xp-section"><p class="xp-kicker">TRÊS FRENTES CRIATIVAS</p><h2>Um estúdio. Novas possibilidades.</h2><div class="xp-three"><article class="xp-card"><h3>Artistas virtuais</h3><p>Nilo da Laje é a referência inicial. Demo não lançada, identidade e experimentação audiovisual.</p></article><article class="xp-card"><h3>Educadores virtuais</h3><p>Caio Luz e Helena Duarte são os dois primeiros modelos, conectados à proposta educacional da XPeX Academy.</p></article><article class="xp-card"><h3>Personagens para marcas</h3><p>Identidades e apresentadores para comunicação de empresas. Frente planejada.</p></article></div></section>`;
}
