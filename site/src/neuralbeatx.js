import { s1Playlist, s1Tracks } from './data/s1-release.js';
const profileURL = id => `/?view=neuralbeatx&profile=${id}`;
const studioURL = '/?view=neuralbeatx';
export const studioProfiles = {
  's1': {
    name: 'S1', category: 'Artista virtual', specialty: 'Trap brasileiro · vitória, fé e superação.',
    summary: 'Coração de Aço: estreia de 2027 do artista virtual S1, produzido com inteligência artificial e direção criativa NeuralBeatX.',
    areas: ['Trap e rap melódico', 'Narrativas de superação e propósito'],
    status: '15 faixas públicas no Suno · audição não comercial',
    video: null, script: null, release: true
  },
  'nilo-da-laje': {
    name: 'Nilo da Laje', category: 'Artista virtual', specialty: 'Música, identidade e expressão.',
    summary: 'O primeiro artista virtual de referência do NeuralBeatX. Identidade visual, repertório em desenvolvimento e experimentação audiovisual.',
    areas: ['Repertório autoral e identidade musical', 'Apresentações e conceitos de videoclipes', 'Projetos musicais para marcas, mediante escopo'],
    status: 'Conceito e demo · música não lançada',
    video: { url: 'https://app.heygen.com/videos/27f93572be0d49bdb1bfb13ec1e8d967', duration: 5, src: '/media/neuralbeatx/nilo-demo.mp4', poster: '/media/neuralbeatx/nilo-da-laje.webp', title: 'Nilo em movimento' },
    script: null
  },
  'caio-luz': {
    name: 'Caio Luz', category: 'Educador virtual', specialty: 'IA aplicada e automação.',
    summary: 'Aprender fazendo: explicações diretas, tutoriais e pequenas atividades para transformar conceitos de inteligência artificial em prática.',
    areas: ['Pedidos claros para ferramentas de IA', 'Tutoriais de produtividade e automação', 'Projetos práticos com conferência dos resultados'],
    status: 'Identidade aprovada · piloto educacional', video: {url: 'https://app.heygen.com/videos/ca9d3a834467b759289f7f76a37d793f', duration: 11.616, src: '/media/neuralbeatx/caio-demo.mp4', poster: '/media/neuralbeatx/caio-luz.webp', title: 'Conheça Caio Luz'},
    script: 'Olá, eu sou Caio Luz, educador virtual da XPeX Academy. Aqui no NeuralBeatX, apresento tutoriais de inteligência artificial e automação. Vamos aprender fazendo.',
    lesson: {title: 'Do pedido vago ao objetivo claro', body: 'Um pedido útil informa o objetivo, o contexto e o formato esperado. Exemplo: tenho vinte minutos por dia para estudar informática básica. Prepare um plano de cinco dias, com uma atividade simples por dia.', exercise: 'Escolha uma tarefa sem dados pessoais e escreva um pedido com objetivo, contexto e formato. Confira se a resposta atende às três partes.', check: 'A atividade está concluída quando o pedido contém as três partes e você explica como verificou a resposta.'}
  },
  'helena-duarte': {
    name: 'Helena Duarte', category: 'Educadora virtual', specialty: 'Fundamentos de IA e cidadania digital.',
    summary: 'Entender antes de aplicar: linguagem acessível para aprender os fundamentos, pesquisar com critério e usar a tecnologia com responsabilidade.',
    areas: ['Fundamentos de inteligência artificial', 'Aprendizagem e pesquisa com fontes', 'Cidadania digital e pensamento crítico'],
    status: 'Identidade aprovada · piloto educacional', video: {url: 'https://app.heygen.com/videos/5dbe77f231b483554440f61bfa865e2b', duration: 11.328, src: '/media/neuralbeatx/helena-demo.mp4', poster: '/media/neuralbeatx/helena-duarte.webp', title: 'Conheça Helena Duarte'},
    script: 'Olá, sou Helena Duarte, educadora virtual da XPeX Academy. Vou te ajudar a entender IA, estudar com autonomia e usar a tecnologia com responsabilidade.',
    lesson: {title: 'Uma resposta convincente pode estar errada', body: 'Sistemas de IA podem reconhecer padrões e gerar conteúdo. Uma resposta fluente pode conter erros: apresentar uma informação com confiança não comprova sua veracidade.', exercise: 'Peça uma explicação curta sobre um tema que você conhece. Selecione uma afirmação e confira em uma fonte confiável. Registre o que encontrou.', check: 'A atividade está concluída quando você identifica a afirmação, informa a fonte e compara os resultados.'}
  },
  'isabela-monteiro': {
  "name": "Isabela Monteiro",
  "category": "Apresentadora virtual",
  "specialty": "Publicidade de produtos, e-commerce, campanhas digitais e redes sociais.",
  "summary": "Primeira apresentadora do NeuralBeatX Brand Studio. Uma identidade digital criada com IA para transformar briefings de marcas em narrativas comerciais claras, envolventes e adaptadas a diferentes canais.",
  "areas": [
    "Publicidade de produtos e demonstrações comerciais",
    "E-commerce: vídeos de catálogo, páginas de produto e chamadas para compra",
    "Campanhas digitais: roteiros, criativos e variações para testes A/B",
    "Redes sociais: Reels, Stories e vídeos curtos para marcas"
  ],
  "status": "Identidade aprovada · piloto comercial",
  "video": {"src": "/media/neuralbeatx/isabela-demo.mp4", "poster": "/media/neuralbeatx/isabela-monteiro.webp", "title": "Conheça Isabela Monteiro", "duration": 15, "width": 480, "height": 840},
  "script": "Olá! Eu sou Isabela Monteiro, apresentadora virtual do NeuralBeatX Brand Studio. Minha especialidade é apresentar produtos, criar conceitos para campanhas digitais e ajudar marcas a comunicar seu valor no e-commerce e nas redes sociais. Vamos transformar seu briefing em uma história que conecta?",
  "brand": {
    "division": "NeuralBeatX Brand Studio",
    "tone": "Isabela apresenta produtos em português brasileiro, com tom próximo e direto. A linguagem acompanha o público de cada marca.",
    "tagline": "Seu produto. Uma história que conecta.",
    "title": "Campanha demonstrativa — garrafa de uso diário",
    "brief": "Exemplo fictício inspirado no conceito visual aprovado. Objetivo: apresentar uma garrafa sem marca, gerar interesse e conduzir o público à página do produto. Sem cliente real, métricas, preços ou alegações técnicas verificadas.",
    "examples": [
      {
        "title": "01 · Publicidade de produtos",
        "format": "Roteiro de vídeo · 20 segundos",
        "copy": "Sua rotina merece praticidade. Conheça esta garrafa: visual minimalista, tampa rosqueável e um formato pensado para acompanhar o seu dia. Confira os detalhes antes de escolher a sua.",
        "direction": "Abrir com a apresentadora, mostrar tampa e acabamento em close e encerrar com o produto em destaque."
      },
      {
        "title": "02 · E-commerce",
        "format": "Descrição e roteiro para página de produto",
        "copy": "Uma garrafa para acompanhar seus momentos. Confira as imagens, dimensões, materiais e cuidados de uso na ficha técnica da loja antes de comprar.",
        "direction": "Mostrar o produto de frente, lateral e em contexto; validar especificações e disponibilidade com o lojista."
      },
      {
        "title": "03 · Campanhas digitais",
        "format": "Dois criativos para teste A/B",
        "copy": "A — Um detalhe que muda sua rotina: conheça a garrafa. B — Design simples para o dia a dia: veja os detalhes do produto.",
        "direction": "Comparar os ganchos com o mesmo público e oferta; medir cliques e conversões apenas quando houver campanha real."
      },
      {
        "title": "04 · Redes sociais",
        "format": "Reels / Stories · 15 segundos",
        "copy": "Trabalho, estudos ou passeio? Qual momento combina com você? Veja a garrafa de perto e descubra mais na página do produto.",
        "direction": "Formato vertical, legenda legível, três cenas curtas e chamada final para conhecer o produto."
      }
    ],
    "workflow": "Briefing → roteiro → produção audiovisual → conferência de atributos e direitos → aprovação humana → entrega.",
    "note": "A campanha da garrafa é um exemplo fictício. Nenhum anúncio veiculado ou resultado comercial comprovado. A demonstração em vídeo apresenta a Isabela."
  }
},
  'rafael-torres': {
    "name": "Rafael Torres",
    "category": "Apresentador virtual empresarial",
    "specialty": "Apresentações institucionais, demonstrações de tecnologia, vendas B2B e comunicação interna.",
    "summary": "Rafael apresenta sua empresa a novos clientes, mostra um produto em uso e explica mudanças de processo à equipe. O roteiro parte da pergunta que o público precisa responder.",
    "areas": [
      "Apresentar a empresa a clientes e parceiros",
      "Demonstrar um software passo a passo",
      "Explicar uma proposta comercial B2B",
      "Orientar a equipe em treinamentos e comunicados internos"
    ],
    "status": "Piloto empresarial · NeuralBeatX Brand Studio",
    "video": null,
    "script": "Olá, eu sou Rafael Torres, apresentador virtual da XPeX. Sua empresa tem uma solução que leva tempo para explicar? Eu mostro como ela funciona, quem pode usá-la e qual é o próximo passo.",
    "brand": {
      "division": "NeuralBeatX Brand Studio",
      "tone": "Rafael fala em português brasileiro, com tom consultivo e direto. Para uma diretoria, destaca a decisão em pauta. Para a equipe, mostra o que fazer.",
      "tagline": "O que sua empresa faz, como funciona e por que interessa a quem está ouvindo.",
      "title": "Uma plataforma, quatro públicos",
      "brief": "Uma empresa fictícia desenvolve um sistema para acompanhar pedidos de compra. Veja como Rafael apresenta a mesma solução a parceiros, usuários, compradores e equipes internas.",
      "examples": [
        {
          "title": "01 · Apresentação institucional",
          "format": "Para parceiros · Trecho de roteiro",
          "copy": "Um pedido de compra passa por várias mãos. Quando alguém pergunta em que etapa ele está, quem sabe responder? Criamos uma plataforma para que compras, financeiro e operações acompanhem o mesmo pedido, da solicitação à entrega.",
          "direction": "Abrir com uma pergunta de um gestor e mostrar o percurso do pedido entre as três equipes."
        },
        {
          "title": "02 · Demonstração de produto tecnológico",
          "format": "Para usuários · Trecho de roteiro",
          "copy": "Abra o pedido 208. A cotação já chegou, mas falta a aprovação do financeiro. Clique em Histórico para conferir quem recebeu a solicitação e quando. Agora você sabe com quem falar antes de confirmar a entrega.",
          "direction": "Alternar Rafael e a tela ilustrativa do pedido. Destacar a etapa atual e o histórico."
        },
        {
          "title": "03 · Apresentação comercial B2B",
          "format": "Para compradores · Trecho de proposta",
          "copy": "Quanto tempo sua equipe leva para localizar um pedido parado? Nossa proposta é testar o sistema em uma unidade durante duas semanas. Vamos medir esse tempo antes e depois do piloto e discutir os resultados com vocês.",
          "direction": "Exibir o escopo, o prazo e a pergunta que o piloto deve responder."
        },
        {
          "title": "04 · Comunicação corporativa",
          "format": "Para a equipe · Trecho de treinamento",
          "copy": "A partir de segunda-feira, registre os novos pedidos na aba Compras. Anexe a cotação e escolha o responsável pela aprovação. Se você já abriu um pedido por e-mail, acompanhe a resposta por lá para evitar duplicidade.",
          "direction": "Mostrar o novo caminho na tela e encerrar com uma orientação para pedidos antigos."
        }
      ],
      "workflow": "Definimos o público e o objetivo com o cliente. A equipe valida os dados e o roteiro antes da gravação e aprova a versão final antes da entrega.",
      "note": "Exemplos fictícios em texto. O produto, os pedidos e o piloto ilustram possibilidades de roteiro. Não há resultados comerciais atribuídos a clientes.",
      "collaboration": "Conte qual é o produto, quem vai assistir e o que essa pessoa deve conseguir fazer depois da apresentação. A XPeX usa essas informações para propor o formato e o escopo."
    }
  }
};
const esc = value => String(value).replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const portrait = (id, name) => id === 's1' ? '<img class="nbx-portrait s1-directory-cover" src="/media/neuralbeatx/s1/album.webp" alt="S1 — capa de Coração de Aço" width="1000" height="1000" decoding="async">' : `<img class="nbx-portrait" src="/media/neuralbeatx/${id}.webp" alt="${esc(name)}, personagem virtual criado com IA — conceito visual" width="${id === 'rafael-torres' ? 1122 : 1086}" height="${id === 'rafael-torres' ? 1402 : 1448}" decoding="async">`;
const button = (url, text) => `<a class="xp-button" href="${esc(url)}">${esc(text)} →</a>`;
function videoBlock(p) {
  if (p.video) return `<section class="nbx-video" aria-labelledby="nbx-video-title"><p class="xp-kicker">DEMO AUDIOVISUAL</p><h2 id="nbx-video-title">${esc(p.video.title)}</h2><video controls playsinline preload="metadata" poster="${esc(p.video.poster)}" width="${p.video.width ?? (p.lesson ? 720 : 768)}" height="${p.video.height ?? (p.lesson ? 1280 : 1024)}" style="display:block;width:100%;max-width:${p.brand ? 'min(480px,44svh)' : '520px'};height:auto;border-radius:16px" aria-label="Demo de apresentação de ${esc(p.name)}"><source src="${esc(p.video.src)}" type="video/mp4">Seu navegador não reproduz este vídeo.</video><p>Demo de ${p.video.duration} segundos. ${p.brand ? 'Apresentadora virtual criada com IA para vídeos de produtos e campanhas digitais.' : 'Personagem virtual criado com IA, com marca do provedor preservada. ' + (p.lesson ? 'Apresentação demonstrativa do educador virtual.' : 'Demonstração audiovisual, sem lançamento musical.')}</p>${p.video.url ? `<a class="xp-link" href="${esc(p.video.url)}" target="_blank" rel="noopener noreferrer">Ver original no HeyGen ↗</a>` : ""}</section>`;
  return `<section class="nbx-video" aria-labelledby="nbx-video-title"><p class="xp-kicker">APRESENTAÇÃO EM VÍDEO</p><h2 id="nbx-video-title">Conheça ${esc(p.name)}</h2><p>Vídeo em preparação. A voz e a interpretação serão avaliadas antes da publicação.</p><details><summary>Texto da apresentação</summary><p>${esc(p.script)}</p></details></section>`;
}
function brandBlock(b) {
  return `<section class="nbx-lesson nbx-brand" aria-labelledby="nbx-brand-title"><p class="xp-kicker">BRAND STUDIO / PORTFÓLIO CONCEITUAL</p><h2 id="nbx-brand-title">${esc(b.title)}</h2><p>${esc(b.brief)}</p><div class="nbx-brand-examples">${b.examples.map(e=>`<article class="xp-card"><p class="xp-kicker">${esc(e.format)}</p><h3>${esc(e.title)}</h3><p>${esc(e.copy)}</p><p class="xp-small-note">Direção criativa: ${esc(e.direction)}</p></article>`).join('')}</div><h3>Processo de produção</h3><p>${esc(b.workflow)}</p><p class="xp-small-note">${esc(b.note)}</p></section>`;
}
const duration = n => Math.floor(n / 60) + ':' + String(n % 60).padStart(2, '0');
function s1ReleasePage() {
  return `<nav class="nbx-breadcrumb" aria-label="Navegação do estúdio"><a href="${studioURL}">NeuralBeatX</a><span aria-hidden="true"> / </span><span>S1</span></nav>
    <section class="s1-hero" aria-labelledby="s1-title">
      <div class="s1-cover-frame"><img src="/media/neuralbeatx/s1/album.webp" alt="Capa oficial do álbum Coração de Aço, S1" width="1000" height="1000" fetchpriority="high"></div>
      <div class="s1-intro"><p class="xp-kicker">NEURALBEATX / ESTREIA 2027</p><span class="xp-pill">ARTISTA VIRTUAL · AI NATIVE</span><h1 id="s1-title">S1</h1><h2>Coração de Aço</h2><p>Da raiz ao horizonte. Uma jornada de fé, família, superação e vitória, contada em trap brasileiro.</p><div class="s1-meta"><span>15 faixas</span><span>43 min</span><span>01 JAN 2027</span></div><div class="xp-actions"><a class="xp-button xp-gold" href="${s1Playlist}" target="_blank" rel="noopener noreferrer">Ouvir álbum no Suno ↗</a><a class="xp-button" href="#s1-faixas">Explorar faixas ↓</a></div><p class="xp-small-note">Personagem virtual criado com IA · edição pública de audição não comercial no Suno. Sem venda, download ou licenciamento neste site.</p></div>
    </section>
    <section class="xp-section s1-release" id="s1-faixas" aria-labelledby="s1-track-heading"><div class="xp-section-head"><div><p class="xp-kicker">DISCOGRAFIA / CORAÇÃO DE AÇO</p><h2 id="s1-track-heading">As 15 faixas</h2></div><a class="xp-link" href="${s1Playlist}" target="_blank" rel="noopener noreferrer">Playlist completa ↗</a></div>
    <div class="s1-tracks">${s1Tracks.map((t,i)=>`<article class="s1-track"><a class="s1-track-art" href="${esc(t.url)}" target="_blank" rel="noopener noreferrer" aria-label="Ouvir ${esc(t.title)} no Suno"><img src="${esc(t.cover)}" alt="Capa de ${esc(t.title)}" width="720" height="720" loading="lazy" decoding="async"><span class="s1-play" aria-hidden="true">▶</span></a><div class="s1-track-info"><p class="s1-track-meta"><span>${String(i+1).padStart(2,'0')} · S1</span><span>${duration(t.duration)}</span></p><h3>${esc(t.title)}</h3>${i===0?'<span class="s1-single">SINGLE DE ESTREIA</span>':''}<a class="xp-link" href="${esc(t.url)}" target="_blank" rel="noopener noreferrer">Ouvir no Suno ↗</a></div></article>`).join('')}</div></section>
    <section class="xp-section s1-identity"><img src="/media/neuralbeatx/s1.webp" alt="Retrato conceitual do artista virtual S1" width="850" height="478" loading="lazy" decoding="async"><div><p class="xp-kicker">IDENTIDADE ARTÍSTICA</p><h2>Além do código, uma história.</h2><p>S1 é uma persona musical virtual da NeuralBeatX. A identidade une estética urbana, narrativa de superação e criação assistida por IA. O rosto é conceitual; não representa uma pessoa ou apresentação ao vivo real.</p><p class="xp-small-note">As capas são artes do projeto. A reprodução das gravações ocorre exclusivamente nos links oficiais do Suno; distribuição comercial depende de validação dos direitos.</p><a class="xp-button" href="${studioURL}">Voltar ao estúdio ←</a></div></section>`;
}

function profilePage(id) {
  if (id === 's1') return s1ReleasePage();
  const p = studioProfiles[id];
  return `<nav class="nbx-breadcrumb" aria-label="Navegação do estúdio"><a href="${studioURL}">NeuralBeatX</a><span aria-hidden="true"> / </span><span>${p.name}</span></nav><div class="xp-page-intro"><p class="xp-kicker">NEURALBEATX / ${p.category.toUpperCase()}</p><h1>${p.name}</h1><p>${p.specialty}</p></div><div class="xp-detail-layout"><article class="xp-card xp-detail-main">${portrait(id,p.name)}<p class="xp-small-note">Personagem virtual criado com IA · ${p.status}</p><h2>Uma identidade com propósito.</h2><p>${p.summary}</p>${videoBlock(p)}${p.brand?brandBlock(p.brand):p.lesson?`<section class="nbx-lesson"><p class="xp-kicker">PRIMEIRA PRÁTICA / TEXTO DEMONSTRATIVO</p><h2>${p.lesson.title}</h2><p>${p.lesson.body}</p><h3>Experimente</h3><p>${p.lesson.exercise}</p><h3>Como conferir</h3><p>${p.lesson.check}</p><p class="xp-small-note">Revisão pedagógica pendente. Os testes de voz anteriores permanecem internos.</p></section>`:'<h2>Meu lugar é você</h2><p>Demo não lançada. Repertório e distribuição serão apresentados após revisão dos materiais e das condições de uso.</p>'}</article><aside class="xp-card xp-detail-aside"><p class="xp-kicker">ATUAÇÃO</p><h2>${p.specialty}</h2><ul>${p.areas.map(a=>`<li>${a}</li>`).join('')}</ul>${p.lesson?'<h3>NeuralBeatX + XPeX Academy</h3><p>O NeuralBeatX desenvolve identidade e produção audiovisual. A Academy organiza a experiência de aprendizagem e a revisão do conteúdo.</p>':''}${p.brand?`<h3>${esc(p.brand.division)}</h3><p>${esc(p.brand.tagline)}</p><h3>Personalidade e voz</h3><p>${esc(p.brand.tone)}</p><h3>Projetos e colaboração</h3><p>${esc(p.brand.collaboration ?? 'Vídeos de produto, criativos e conteúdos sob briefing, mediante escopo e aprovação humana. Sem contratação automática ou promessa de resultado.')}</p>`:'<h3>Projetos e colaboração</h3><p>Propostas de conteúdo, oficinas e projetos são definidas com a XPeX, mediante escopo. Este perfil apresenta um piloto, sem tutoria automática ou contratação online.</p>'}<div class="xp-actions"><a class="xp-button xp-gold" href="https://www.linkedin.com/in/ceojuniorsena" target="_blank" rel="noopener noreferrer">Conversar sobre um projeto ↗</a>${button(studioURL,'Voltar ao estúdio')}</div></aside></div><section class="xp-section"><p class="xp-kicker">OUTRAS IDENTIDADES DO ESTÚDIO</p><div class="xp-actions">${Object.entries(studioProfiles).filter(([other])=>other!==id).map(([other,p])=>button(profileURL(other),p.name)).join('')}</div></section>`;
}
export function studioPage(id) {
  if(id && Object.hasOwn(studioProfiles, id)) return profilePage(id);
  const missing=id?'<p class="xp-notice" role="status">Perfil não encontrado. Escolha uma das identidades do estúdio.</p>':'';
  return `${missing}<div class="xp-page-intro"><p class="xp-kicker">NEURALBEATX / XPeX SYSTEMS AI</p><h1>Inteligência criativa.<br><em>Identidades com propósito.</em></h1><p>Artistas virtuais, educadores e personagens para marcas em um estúdio do ecossistema XPeX.</p></div><div class="nbx-profiles">${Object.entries(studioProfiles).map(([id,p])=>`<article class="xp-card"><a href="${profileURL(id)}" aria-label="Conhecer ${p.name}">${portrait(id,p.name)}</a><p class="xp-kicker">${p.category}</p><h2>${p.name}</h2><p>${p.specialty}</p><p>${p.summary}</p><p class="xp-small-note">${p.status}</p>${button(profileURL(id),'Explorar perfil')}</article>`).join('')}</div><section class="xp-section"><p class="xp-kicker">TRÊS FRENTES CRIATIVAS</p><h2>Um estúdio. Novas possibilidades.</h2><div class="xp-three"><article class="xp-card"><h3>Artistas virtuais</h3><p>S1 apresenta Coração de Aço, com 15 faixas para audição no Suno. Nilo da Laje permanece como referência inicial. Demo não lançada.</p></article><article class="xp-card"><h3>Educadores virtuais</h3><p>Caio Luz e Helena Duarte são os dois primeiros modelos, conectados à proposta educacional da XPeX Academy.</p></article><article class="xp-card"><h3>Personagens para marcas</h3><p>Isabela Monteiro apresenta produtos e campanhas para marcas. Rafael Torres apresenta empresas, demonstra soluções de tecnologia e orienta equipes.</p></article></div></section>`;
}
