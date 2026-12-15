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
    status: 'Identidade aprovada · piloto educacional', video: null,
    script: 'Olá, eu sou Caio Luz, educador virtual da XPeX Academy. Aqui no NeuralBeatX, apresento tutoriais de inteligência artificial e automação. Vamos aprender fazendo.',
    lesson: {title: 'Do pedido vago ao objetivo claro', body: 'Um pedido útil informa o objetivo, o contexto e o formato esperado. Exemplo: tenho vinte minutos por dia para estudar informática básica. Prepare um plano de cinco dias, com uma atividade simples por dia.', exercise: 'Escolha uma tarefa sem dados pessoais e escreva um pedido com objetivo, contexto e formato. Confira se a resposta atende às três partes.', check: 'A atividade está concluída quando o pedido contém as três partes e você explica como verificou a resposta.'}
  },
  'helena-duarte': {
    name: 'Helena Duarte', category: 'Educadora virtual', specialty: 'Fundamentos de IA e cidadania digital.',
    summary: 'Entender antes de aplicar: linguagem acessível para aprender os fundamentos, pesquisar com critério e usar a tecnologia com responsabilidade.',
    areas: ['Fundamentos de inteligência artificial', 'Aprendizagem e pesquisa com fontes', 'Cidadania digital e pensamento crítico'],
    status: 'Identidade aprovada · piloto educacional', video: null,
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
  "video": null,
  "script": "Olá! Eu sou Isabela Monteiro, apresentadora virtual do NeuralBeatX Brand Studio. Minha especialidade é apresentar produtos, criar conceitos para campanhas digitais e ajudar marcas a comunicar seu valor no e-commerce e nas redes sociais. Vamos transformar seu briefing em uma história que conecta?",
  "brand": {
    "division": "NeuralBeatX Brand Studio",
    "tone": "Comunicativa, elegante, próxima e objetiva. Português brasileiro; voz definitiva ainda em validação.",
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
    "note": "Portfólio conceitual em texto. Nenhum anúncio veiculado, vídeo finalizado ou resultado comercial comprovado. O uso de imagem, produto e alegações depende da autorização e validação do cliente."
  }
},
  'rafael-torres': {
  "name": "Rafael Torres",
  "category": "Apresentador virtual empresarial",
  "specialty": "Apresentações institucionais, produtos tecnológicos, vendas B2B e comunicação corporativa.",
  "summary": "Apresentador empresarial do NeuralBeatX Brand Studio. Uma identidade digital criada com IA para traduzir soluções complexas em mensagens claras para gestores, equipes, clientes empresariais e parceiros. Complementa a atuação comercial de Isabela Monteiro com foco em decisões de negócio.",
  "areas": [
    "Apresentações institucionais e posicionamento de empresas",
    "Demonstrações de produtos tecnológicos, plataformas e serviços",
    "Propostas comerciais e apresentações B2B",
    "Comunicação corporativa: onboarding, treinamento e comunicados internos"
  ],
  "status": "Identidade aprovada · piloto empresarial",
  "video": null,
  "script": "Olá, eu sou Rafael Torres, apresentador virtual empresarial do NeuralBeatX Brand Studio. Minha especialidade é explicar soluções tecnológicas, apresentar empresas e transformar propostas comerciais em mensagens claras para quem toma decisões. Vamos comunicar o valor do seu negócio com clareza, propósito e evidências?",
  "brand": {
    "division": "NeuralBeatX Brand Studio",
    "tone": "Seguro, articulado, consultivo e acessível. Português brasileiro; voz definitiva ainda em validação.",
    "tagline": "Tecnologia explicada. Valor de negócio demonstrado.",
    "title": "Portfólio empresarial — da solução à decisão",
    "brief": "Quatro demonstrações conceituais em texto, usando uma plataforma fictícia de automação de processos como cenário. Não representam clientes, funcionalidades implantadas ou resultados comprovados.",
    "examples": [
      {
        "title": "01 · Apresentação institucional",
        "format": "Roteiro de vídeo corporativo · 30 segundos",
        "copy": "Toda empresa precisa conectar estratégia e execução. Imagine uma plataforma que organize demandas, responsáveis e evidências em um único ambiente. Nesta apresentação, mostramos o conceito, os processos previstos e os próximos passos para uma implantação validada.",
        "direction": "Abertura com identidade da empresa, visão de negócio, três pilares de atuação e convite para conhecer a solução."
      },
      {
        "title": "02 · Demonstração de produto tecnológico",
        "format": "Roteiro de demonstração de software · 45 segundos",
        "copy": "Neste cenário ilustrativo, uma equipe registra uma solicitação, define responsáveis e acompanha o andamento até a conferência da entrega. A demonstração real deve apresentar apenas funcionalidades verificadas.",
        "direction": "Alternar apresentador e telas identificadas como conceituais; mostrar entrada, fluxo e evidência de saída. Confirmar integrações com a equipe técnica."
      },
      {
        "title": "03 · Apresentação comercial B2B",
        "format": "Pitch consultivo · 30 segundos",
        "copy": "O primeiro passo é entender os processos da sua empresa. Quais tarefas são repetitivas? Onde existem retrabalhos? A partir do diagnóstico, propomos um piloto com escopo definido, critérios de aceite e indicadores acompanhados antes de qualquer expansão.",
        "direction": "Problema, proposta de piloto, critérios de validação e convite para reunião. Não prometer economia ou retorno sem medição."
      },
      {
        "title": "04 · Comunicação corporativa",
        "format": "Onboarding e treinamento · roteiro de 30 segundos",
        "copy": "Bem-vindo à equipe. Nesta introdução, vamos conhecer o fluxo de solicitações, os responsáveis e os procedimentos de segurança. Antes de concluir uma atividade, registre a evidência e consulte o canal oficial se houver dúvida.",
        "direction": "Versão com legendas, capítulos curtos e chamada para a documentação interna aprovada; adaptar ao público e às políticas do cliente."
      }
    ],
    "workflow": "Diagnóstico → briefing empresarial → roteiro → produção audiovisual → validação técnica e de marca → aprovação humana → entrega.",
    "note": "Portfólio conceitual em texto. Nenhum vídeo finalizado, contrato ou resultado comercial comprovado. Dados, funcionalidades e alegações precisam de validação do cliente.",
    "collaboration": "Apresentações institucionais, demonstrações de software, pitches B2B e comunicação interna sob briefing, escopo e aprovação humana. Sem contratação automática ou promessa de resultado."
  }
}
};
const esc = value => String(value).replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const portrait = (id, name) => `<img class="nbx-portrait" src="/media/neuralbeatx/${id}.webp" alt="${esc(name)}, personagem virtual criado com IA — conceito visual" width="${id==='rafael-torres'?144:id==='isabela-monteiro'?255:1086}" height="${id==='rafael-torres'?192:id==='isabela-monteiro'?340:1448}" decoding="async">`;
const button = (url, text) => `<a class="xp-button" href="${esc(url)}">${esc(text)} →</a>`;
function videoBlock(p) {
  if (p.video) return `<section class="nbx-video" aria-labelledby="nbx-video-title"><p class="xp-kicker">DEMO AUDIOVISUAL</p><h2 id="nbx-video-title">Nilo em movimento</h2><video controls playsinline preload="metadata" poster="/media/neuralbeatx/nilo-da-laje.webp" width="768" height="1024" style="display:block;width:100%;max-width:520px;height:auto;border-radius:16px" aria-label="Demo visual de Nilo da Laje"><source src="/media/neuralbeatx/nilo-demo.mp4" type="video/mp4">Seu navegador não reproduz este vídeo.</video><p>Demo de ${p.video.duration} segundos. Personagem virtual criado com IA, com marca do provedor preservada. Demonstração audiovisual, sem lançamento musical.</p><a class="xp-link" href="${p.video.url}" target="_blank" rel="noopener noreferrer">Ver original no HeyGen ↗</a></section>`;
  return `<section class="nbx-video" aria-labelledby="nbx-video-title"><p class="xp-kicker">APRESENTAÇÃO EM VÍDEO</p><h2 id="nbx-video-title">Conheça ${esc(p.name)}</h2><p>Vídeo em preparação. A voz e a interpretação serão avaliadas antes da publicação.</p><details><summary>Texto da apresentação</summary><p>${esc(p.script)}</p></details></section>`;
}
function brandBlock(b) {
  return `<section class="nbx-lesson nbx-brand" aria-labelledby="nbx-brand-title"><p class="xp-kicker">BRAND STUDIO / PORTFÓLIO CONCEITUAL</p><h2 id="nbx-brand-title">${esc(b.title)}</h2><p>${esc(b.brief)}</p><div class="nbx-brand-examples">${b.examples.map(e=>`<article class="xp-card"><p class="xp-kicker">${esc(e.format)}</p><h3>${esc(e.title)}</h3><p>${esc(e.copy)}</p><p class="xp-small-note">Direção criativa: ${esc(e.direction)}</p></article>`).join('')}</div><h3>Processo de produção</h3><p>${esc(b.workflow)}</p><p class="xp-small-note">${esc(b.note)}</p></section>`;
}
function profilePage(id) {
  const p = studioProfiles[id];
  return `<nav class="nbx-breadcrumb" aria-label="Navegação do estúdio"><a href="${studioURL}">NeuralBeatX</a><span aria-hidden="true"> / </span><span>${p.name}</span></nav><div class="xp-page-intro"><p class="xp-kicker">NEURALBEATX / ${p.category.toUpperCase()}</p><h1>${p.name}</h1><p>${p.specialty}</p></div><div class="xp-detail-layout"><article class="xp-card xp-detail-main">${portrait(id,p.name)}<p class="xp-small-note">Personagem virtual criado com IA · ${p.status}</p><h2>Uma identidade com propósito.</h2><p>${p.summary}</p>${videoBlock(p)}${p.brand?brandBlock(p.brand):p.lesson?`<section class="nbx-lesson"><p class="xp-kicker">PRIMEIRA PRÁTICA / TEXTO DEMONSTRATIVO</p><h2>${p.lesson.title}</h2><p>${p.lesson.body}</p><h3>Experimente</h3><p>${p.lesson.exercise}</p><h3>Como conferir</h3><p>${p.lesson.check}</p><p class="xp-small-note">Revisão pedagógica pendente. Os testes de voz anteriores permanecem internos.</p></section>`:'<h2>Meu lugar é você</h2><p>Demo não lançada. Repertório e distribuição serão apresentados após revisão dos materiais e das condições de uso.</p>'}</article><aside class="xp-card xp-detail-aside"><p class="xp-kicker">ATUAÇÃO</p><h2>${p.specialty}</h2><ul>${p.areas.map(a=>`<li>${a}</li>`).join('')}</ul>${p.lesson?'<h3>NeuralBeatX + XPeX Academy</h3><p>O NeuralBeatX desenvolve identidade e produção audiovisual. A Academy organiza a experiência de aprendizagem e a revisão do conteúdo.</p>':''}${p.brand?`<h3>${esc(p.brand.division)}</h3><p>${esc(p.brand.tagline)}</p><h3>Personalidade e voz</h3><p>${esc(p.brand.tone)}</p><h3>Projetos e colaboração</h3><p>${esc(p.brand.collaboration || 'Vídeos de produto, criativos e conteúdos sob briefing, mediante escopo e aprovação humana. Sem contratação automática ou promessa de resultado.')}</p>`:'<h3>Projetos e colaboração</h3><p>Propostas de conteúdo, oficinas e projetos são definidas com a XPeX, mediante escopo. Este perfil apresenta um piloto, sem tutoria automática ou contratação online.</p>'}<div class="xp-actions"><a class="xp-button xp-gold" href="https://www.linkedin.com/in/ceojuniorsena" target="_blank" rel="noopener noreferrer">Conversar sobre um projeto ↗</a>${button(studioURL,'Voltar ao estúdio')}</div></aside></div><section class="xp-section"><p class="xp-kicker">OUTRAS IDENTIDADES DO ESTÚDIO</p><div class="xp-actions">${Object.entries(studioProfiles).filter(([other])=>other!==id).map(([other,p])=>button(profileURL(other),p.name)).join('')}</div></section>`;
}
export function studioPage(id) {
  if(id && Object.hasOwn(studioProfiles, id)) return profilePage(id);
  const missing=id?'<p class="xp-notice" role="status">Perfil não encontrado. Escolha uma das identidades do estúdio.</p>':'';
  return `${missing}<div class="xp-page-intro"><p class="xp-kicker">NEURALBEATX / XPeX SYSTEMS AI</p><h1>Inteligência criativa.<br><em>Identidades com propósito.</em></h1><p>Artistas virtuais, educadores e personagens para marcas em um estúdio do ecossistema XPeX.</p></div><div class="nbx-profiles">${Object.entries(studioProfiles).map(([id,p])=>`<article class="xp-card"><a href="${profileURL(id)}" aria-label="Conhecer ${p.name}">${portrait(id,p.name)}</a><p class="xp-kicker">${p.category}</p><h2>${p.name}</h2><p>${p.specialty}</p><p>${p.summary}</p><p class="xp-small-note">${p.status}</p>${button(profileURL(id),'Explorar perfil')}</article>`).join('')}</div><section class="xp-section"><p class="xp-kicker">TRÊS FRENTES CRIATIVAS</p><h2>Um estúdio. Novas possibilidades.</h2><div class="xp-three"><article class="xp-card"><h3>Artistas virtuais</h3><p>Nilo da Laje é a referência inicial. Demo não lançada. Identidade e experimentação audiovisual.</p></article><article class="xp-card"><h3>Educadores virtuais</h3><p>Caio Luz e Helena Duarte são os dois primeiros modelos, conectados à proposta educacional da XPeX Academy.</p></article><article class="xp-card"><h3>Personagens para marcas</h3><p>Isabela Monteiro atua em publicidade, e-commerce, campanhas e redes sociais. Rafael Torres atua em comunicação empresarial, produtos tecnológicos e vendas B2B. Produção de vídeos: Frente planejada.</p></article></div></section>`;
}
