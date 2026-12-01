/**
 * S.O.S PROTEÇÃO VEICULAR — BANCO DE DADOS & SERVIÇO DE SINCRONIZAÇÃO
 * Conecta com a API local (/api/get-content e /api/save-content) do server.py
 * com fallback transparente para data/content.json e localStorage.
 */

// Chave do localStorage para cache
const STORAGE_KEY = "SOS_SITE_CONTENT_DATA";

/**
 * Carrega os dados mais atualizados do site
 */
async function fetchSiteData() {
  // 1. Tenta buscar da API do servidor Python
  try {
    const res = await fetch("/api/get-content", { cache: "no-store" });
    if (res.ok) {
      const data = await res.json();
      if (data && data.general) {
        localStorage.setItem(STORAGE_KEY, JSON.stringify(data));
        return data;
      }
    }
  } catch (e) {
    // API offline ou erro de rede, segue para os fallbacks
  }

  // 2. Tenta buscar do arquivo estático data/content.json
  try {
    const resStatic = await fetch("data/content.json", { cache: "no-store" });
    if (resStatic.ok) {
      const dataStatic = await resStatic.json();
      if (dataStatic && dataStatic.general) {
        localStorage.setItem(STORAGE_KEY, JSON.stringify(dataStatic));
        return dataStatic;
      }
    }
  } catch (e) {}

  // 3. Fallback para o localStorage
  try {
    const cached = localStorage.getItem(STORAGE_KEY);
    if (cached) {
      return JSON.parse(cached);
    }
  } catch (e) {}

  // 4. Retorna dados padrão em caso de falha total
  return getDefaultSiteData();
}

/**
 * Salva as alterações no servidor via POST e no localStorage
 */
async function persistSiteData(newData) {
  let savedOnServer = false;

  // 1. Salva no servidor via API POST
  try {
    const res = await fetch("/api/save-content", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(newData)
    });
    if (res.ok) {
      const respJson = await res.json();
      if (respJson && respJson.success) {
        savedOnServer = true;
      }
    }
  } catch (e) {
    console.warn("Servidor offline para salvar via API, salvando localmente:", e);
  }

  // 2. Salva no localStorage (garante funcionamento offline e em qualquer ambiente)
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(newData));
  } catch (e) {
    console.error("Erro ao salvar no localStorage:", e);
  }

  return { success: true, savedOnServer };
}

/**
 * Obtém os dados de forma síncrona do cache local
 */
function getCachedSiteData() {
  try {
    const cached = localStorage.getItem(STORAGE_KEY);
    if (cached) return JSON.parse(cached);
  } catch (e) {}
  return getDefaultSiteData();
}

/**
 * Dados padrão de contingência
 */
function getDefaultSiteData() {
  return {
    general: {
      siteTitle: "S.O.S Proteção Veicular | Mais que uma proteção, um cuidado!",
      siteDescription: "Proteção veicular completa com oficina própria, 4 revisões grátis por ano, desconto exclusivo em combustível, sem consulta ao SPC/Serasa e assistência 24h em todo o Brasil.",
      topAnnouncement: "Central 24h Nacional • Sem Consulta ao SPC/Serasa • Oficina Própria com 4 Revisões Anuais",
      emergencyPhone: "0800 591 0000",
      whatsappNumber: "559984392186",
      whatsappDisplay: "(99) 98439-2186",
      whatsappDefaultMessage: "Olá! Vim pelo site da SOS Proteção Veicular e gostaria de solicitar uma cotação oficial no PowerCRM.",
      instagramUrl: "https://www.instagram.com/sos_protecaoveicular/",
      facebookUrl: "https://www.facebook.com/profile.php?id=100077730112982",
      adminUrl: "admin.html"
    },
    hero: {
      fipeBadge: "Ressarcimento de até 100% da Tabela FIPE",
      titleLine1: "Mais que uma proteção,",
      titleHighlight: "um cuidado completo",
      titleLine3: "para seu veículo.",
      subtitle: "Garanta sua tranquilidade no trânsito em todo o Brasil. Sem análise de perfil ou consulta ao SPC/Serasa, com oficina própria, 4 revisões grátis por ano e desconto exclusivo no combustível.",
      ctaText: "Fazer Cotação no CRM",
      badges: [
        { icon: "shield", text: "OFICINA PRÓPRIA", enabled: true },
        { icon: "truck", text: "Guincho & Socorro 24 Horas", enabled: true },
        { icon: "gas", text: "Desconto no Combustível", enabled: true }
      ],
      showcase: {
        cardTitle: "Proteção sob Medida",
        tag: "OFICINA PRÓPRIA",
        tagEnabled: true,
        autoSwitch: true,
        intervalSeconds: 3,
        btn1Text: "Iniciar Cotação Oficial no PowerCRM",
        btn1Url: "https://api.whatsapp.com/send?phone=559984392186&text=Ol%C3%A1!%20Quero%20iniciar%20minha%20cota%C3%A7%C3%A3o%20oficial%20no%20PowerCRM%20SOS.",
        btn2Text: "Ver Condição Especial do Mês",
        car: {
          subtitle: "Proteção Total para seu Carro",
          pillTop: "▲ Rastreamento na palma da mão",
          pillBottom: "✓ 100% FIPE Garantido",
          image: "assets/onix2020-plus-turbo-premiere-blue-6.png"
        },
        moto: {
          subtitle: "Proteção Completa para sua Moto",
          pillTop: "▲ Guincho & Socorro 24h",
          pillBottom: "✓ Sem Análise de Perfil",
          image: "assets/moto.png"
        }
      }
    },
    stats: [
      { id: "stat-1", title: "100% FIPE", desc: "Ressarcimento integral em perda total, roubo ou furto", icon: "shield" },
      { id: "stat-2", title: "24 Horas", desc: "Central de guincho e socorro com cobertura nacional", icon: "clock" },
      { id: "stat-3", title: "4 Bases", desc: "Bases em Imperatriz, Araguaína, Açailândia e Marabá", icon: "building" },
      { id: "stat-4", title: "4 Revisões", desc: "Ao ano em nossa oficina própria especializada", icon: "tools" }
    ],
    whyUs: {
      eyebrow: "Vantagens Exclusivas",
      title: "Por que a SOS ABM é a escolha certa?",
      subtitle: "Diferente de seguradoras tradicionais cheias de burocracia, nós facilitamos a sua proteção com atendimento humanizado, oficina própria e benefícios reais no seu dia a dia.",
      features: [
        { id: "feat-1", title: "Oficina Própria Exclusiva", desc: "Estrutura automotiva completa e mecânicos especializados prontos para atender você de imediato.", icon: "tools" },
        { id: "feat-2", title: "4 Revisões Grátis Por Ano", desc: "Economize centenas de reais por ano! Garantimos 4 revisões anuais com mão de obra gratuita para seu veículo.", icon: "clock" },
        { id: "feat-3", title: "Desconto no Combustível", desc: "Ao se associar à SOS Proteção Veicular, você garante desconto exclusivo por litro nos postos conveniados.", icon: "gas" },
        { id: "feat-4", title: "Sem Consulta ao SPC / Serasa", desc: "Seu patrimônio não pode ficar desprotegido. Contratou, vistoriou pelo celular, seu veículo já está 100% coberto.", icon: "check-circle" },
        { id: "feat-5", title: "Sem Análise de Condutor", desc: "Seu cônjuge, filho, colaborador ou motorista de aplicativo podem guiar livremente sem alteração no plano.", icon: "users" },
        { id: "feat-6", title: "Assistência 24h em Todo o Brasil", desc: "Central 0800 com prontidão imediata para guincho, socorro mecânico, chaveiro e hospedagem em qualquer estado.", icon: "truck" }
      ]
    },
    plans: {
      carro: {
        tag: "Proteção Inteligente",
        title: "PARA SEU CARRO",
        subtitle: "CONFIRA NOSSA TABELA COMPLETA!",
        ctaBtnText: "COTAR AGORA MESMO",
        image: "assets/onix2020-plus-turbo-premiere-blue-6.png",
        items: [
          {
            id: "carro-basico",
            title: "PACOTE BÁSICO",
            badge: "",
            subtitle: "Segurança essencial e proteção contra o imprevisto",
            btnText: "ESTIMATIVA MÉDIA",
            features: [
              { name: "Proteção contra Roubo e Furto", included: true },
              { name: "Cobertura de Incêndio", included: true },
              { name: "Proteção contra Colisão", included: true },
              { name: "Ressarcimento até 100% FIPE (Perda Total)", included: true },
              { name: "Rastreamento 24h via GPS", included: false },
              { name: "Danos Materiais a Terceiros", included: false },
              { name: "Reboque e Guincho 24h", included: false },
              { name: "Carro Reserva em Sinistros", included: false },
              { name: "Proteção Completa de Vidros", included: false }
            ]
          },
          {
            id: "carro-essencial",
            title: "ESSENCIAL",
            badge: "",
            subtitle: "Proteção que não pode faltar",
            btnText: "ESTIMATIVA MÉDIA",
            features: [
              { name: "Proteção contra Roubo e Furto", included: true },
              { name: "Cobertura de Incêndio", included: true },
              { name: "Proteção contra Colisão", included: true },
              { name: "Ressarcimento até 100% FIPE (Perda Total)", included: true },
              { name: "Rastreamento 24h via GPS & App", included: true },
              { name: "Danos Materiais a Terceiros", included: true },
              { name: "Reboque e Guincho 24h em todo Brasil", included: true },
              { name: "Socorro Elétrico e Mecânico", included: true },
              { name: "Hospedagem e Retorno ao Domicílio", included: true }
            ]
          },
          {
            id: "carro-top-vip",
            title: "TOP VIP",
            badge: "COMPLETO VIP",
            subtitle: "Proteção máxima com oficina própria e todos os opcionais",
            btnText: "ESTIMATIVA MÉDIA",
            features: [
              { name: "Proteção contra Roubo e Furto", included: true },
              { name: "Cobertura de Incêndio", included: true },
              { name: "Proteção contra Colisão", included: true },
              { name: "Ressarcimento até 100% FIPE", included: true },
              { name: "Rastreamento 24h via GPS & App", included: true },
              { name: "Danos Materiais a Terceiros", included: true },
              { name: "Reboque e Guincho 24h Sem Limite", included: true },
              { name: "Carro Reserva Estendido", included: true },
              { name: "Proteção de Vidros, Faróis e Lanternas", included: true },
              { name: "4 Revisões Grátis / Ano (Oficina Própria)", included: true },
              { name: "Desconto Exclusivo no Combustível", included: true }
            ]
          }
        ]
      },
      moto: {
        tag: "Proteção Inteligente",
        title: "PARA SUA MOTO",
        subtitle: "CONFIRA NOSSA TABELA COMPLETA!",
        ctaBtnText: "COTAR AGORA MESMO",
        image: "assets/moto.png",
        items: [
          {
            id: "moto-basico",
            title: "BÁSICO MOTO",
            badge: "",
            subtitle: "Proteção ágil para você trabalhar ou passear",
            btnText: "ESTIMATIVA MÉDIA",
            features: [
              { name: "Proteção contra Roubo e Furto", included: true },
              { name: "Rastreamento 24h via GPS", included: true },
              { name: "App de Rastreamento em Tempo Real", included: true },
              { name: "Revisão Gratuita em Oficina Própria", included: true },
              { name: "Incêndio e Colisão", included: false },
              { name: "Perda Total até 100% FIPE", included: false },
              { name: "Danos a Terceiros", included: false },
              { name: "Moto Reserva", included: false },
              { name: "Reboque e Guincho 24h", included: false }
            ]
          },
          {
            id: "moto-essencial",
            title: "ESSENCIAL MOTO",
            badge: "MAIS POPULAR",
            subtitle: "Cobertura abrangente para motos de uso diário e entrega",
            btnText: "ESTIMATIVA MÉDIA",
            features: [
              { name: "Proteção contra Roubo e Furto", included: true },
              { name: "Incêndio e Colisão", included: true },
              { name: "Perda Total com até 100% da FIPE", included: true },
              { name: "Assistência e Reboque 24 Horas", included: true },
              { name: "Socorro Elétrico e Mecânico", included: true },
              { name: "Rastreamento 24h via GPS & App", included: true },
              { name: "Revisão Grátis na Oficina Própria", included: true },
              { name: "Danos Materiais a Terceiros", included: false },
              { name: "Moto Reserva", included: false }
            ]
          },
          {
            id: "moto-top-vip",
            title: "TOP VIP MOTO",
            badge: "PROTEÇÃO TOTAL",
            subtitle: "Proteção integral para motociclistas exigentes",
            btnText: "ESTIMATIVA MÉDIA",
            features: [
              { name: "Proteção contra Roubo e Furto", included: true },
              { name: "Incêndio e Colisão", included: true },
              { name: "Perda Total 100% FIPE", included: true },
              { name: "Danos Materiais a Terceiros", included: true },
              { name: "Moto Reserva Inclusa", included: true },
              { name: "Assistência e Guincho 24h em Todo Brasil", included: true },
              { name: "Rastreamento 24h com Bloqueador App", included: true },
              { name: "4 Revisões Anuais na Oficina Própria", included: true },
              { name: "Desconto Exclusivo no Combustível", included: true }
            ]
          }
        ]
      }
    },
    coverages: {
      eyebrow: "Cobertura Completa",
      title: "Proteção Robusta Contra Qualquer Imprevisto",
      subtitle: "Saiba tudo o que o seu veículo tem direito ao rodar protegido pela SOS Proteção Veicular.",
      items: [
        { title: "Roubo e Furto", desc: "Rastreamento imediato para recuperação rápida ou indenização de até 100% da Tabela FIPE caso o veículo não seja localizado." },
        { title: "Colisão & Perda Total", desc: "Conserto total do seu veículo em nossa oficina própria especializada ou indenização integral em casos de perda total." },
        { title: "Incêndio Total e Parcial", desc: "Cobertura garantida em caso de incêndio decorrente de pane elétrica, superaquecimento ou acidentes de trânsito." },
        { title: "Danos Materiais a Terceiros", desc: "Bateu no carro de outra pessoa? Nós cobrimos os prejuízos materiais causados a terceiros conforme o seu plano contratado." },
        { title: "Guincho & Reboque 24h", desc: "Socorro rápido em todo o território nacional para remover seu veículo em pane mecânica, elétrica ou após acidente." },
        { title: "Chaveiro & Troca de Pneu", desc: "Trancou a chave dentro do veículo ou o pneu furou na rodovia? Enviamos profissional qualificado ao local em instantes." },
        { title: "Carro / Moto Reserva", desc: "Não fique a pé caso seu veículo precise ficar em manutenção na oficina. Disponibilizamos veículo reserva para você seguir sua rotina." },
        { title: "Vidros, Faróis e Lanternas", desc: "Substituição e reparo de para-brisa, vidros laterais, traseiro, faróis e lanternas com peças de primeira linha." }
      ]
    },
    appSection: {
      enabled: true,
      mediaEnabled: true,
      carouselEnabled: true,
      carouselAutoplay: true,
      carouselSpeed: 26,
      carouselMode: "continuous",
      carousel: [
        {
          id: "slide-1",
          enabled: true,
          type: "image",
          url: "assets/app-screen-login.png",
          title: "Acesso Rápido & Login",
          badge: "Tela Inicial"
        },
        {
          id: "slide-2",
          enabled: true,
          type: "image",
          url: "assets/app-screen-rastreamento.png",
          title: "Rastreamento GPS 24h",
          badge: "Localização"
        },
        {
          id: "slide-3",
          enabled: true,
          type: "image",
          url: "assets/app-screen-boleto.png",
          title: "2ª Via de Boleto & PIX",
          badge: "Financeiro"
        },
        {
          id: "slide-4",
          enabled: true,
          type: "image",
          url: "assets/app-screen-guincho.png",
          title: "Guincho 24h Imediato",
          badge: "Emergência"
        }
      ],
      eyebrow: "Tecnologia na Palma da Mão",
      title: "Tudo o Que Você Precisa no App SOS ABM",
      subtitle: "Tenha controle total da sua proteção pelo celular. Com nosso aplicativo você tem praticidade máxima, transparência e assistência com apenas um toque.",
      features: [
        { id: 1, enabled: true, icon: "check", title: "2ª Via de Boleto Instantânea", desc: "Consulte faturas, emita código PIX ou código de barras sem precisar ligar ou esperar atendimento." },
        { id: 2, enabled: true, icon: "map-pin", title: "Rastreamento 24h em Tempo Real", desc: "Acompanhe o trajeto e a localização exata do seu carro ou moto com mapa atualizado." },
        { id: 3, enabled: true, icon: "truck", title: "Acionamento Imediato de Guincho", desc: "Abra chamados emergenciais 24 horas enviando a localização GPS precisa do seu veículo." },
        { id: 4, enabled: true, icon: "gas", title: "Clube de Benefícios & Desconto no Combustível", desc: "Acesse cupons de desconto exclusivos e parcerias em oficinas, postos e serviços automotivos." }
      ],
      googlePlayEnabled: true,
      googlePlayUrl: "https://play.google.com/store/apps/details?id=br.com.hinovamobile.sosabm",
      appStoreEnabled: true,
      appStoreUrl: "https://apps.apple.com/br/app/sos-abm/id1608407368"
    },
    basesSection: {
      enabled: true,
      tag: "PRESENÇA REGIONAL",
      title: "Nossas 4 Bases de Atendimento Presencial",
      subtitle: "Estamos perto de você para oferecer o melhor suporte, vistoria rápida e oficina com atendimento de ponta."
    },
    bases: [
      {
        id: 1,
        enabled: true,
        city: "Imperatriz - MA",
        tag: "Sede & Oficina Própria",
        desc: "Centro de atendimento ao associado, oficina especializada própria e central 24h.",
        phone: "(99) 3524-0000",
        image: "assets/fachada-imperatriz.png",
        whatsapp: "559984392186",
        whatsappMsg: "Olá! Gostaria de falar com a base de Imperatriz - MA da SOS Proteção Veicular.",
        whatsappBtnText: "WhatsApp",
        mapsUrl: "https://maps.google.com/?q=SOS+Protecao+Veicular+Imperatriz+MA",
        mapsBtnText: "Como Chegar",
        trackingUrl: "http://sis.sosrastrear.com.br/",
        trackingBtnText: "Acessar Rastreamento"
      },
      {
        id: 2,
        enabled: true,
        city: "Araguaína - TO",
        tag: "Base Regional",
        desc: "Atendimento presencial, vistorias rápidas e suporte a associados do Tocantins.",
        phone: "(63) 3411-0000",
        image: "assets/fachada-araguaina.png",
        whatsapp: "559984392186",
        whatsappMsg: "Olá! Gostaria de falar com a base de Araguaína - TO da SOS Proteção Veicular.",
        whatsappBtnText: "WhatsApp da Base",
        mapsUrl: "https://maps.google.com/?q=SOS+Protecao+Veicular+Araguaina+TO",
        mapsBtnText: "Como Chegar",
        trackingUrl: "http://sosaraguaina.no-ip.org/",
        trackingBtnText: "Acessar Rastreamento"
      },
      {
        id: 3,
        enabled: true,
        city: "Açailândia - MA",
        tag: "Base Regional",
        desc: "Unidade estratégica para atendimento na região de Açailândia e rotas logísticas.",
        phone: "(99) 3538-0000",
        image: "assets/fachada-acailandia.png",
        whatsapp: "559984392186",
        whatsappMsg: "Olá! Gostaria de falar com a base de Açailândia - MA da SOS Proteção Veicular.",
        whatsappBtnText: "WhatsApp",
        mapsUrl: "https://maps.google.com/?q=SOS+Protecao+Veicular+Acailandia+MA",
        mapsBtnText: "Como Chegar",
        trackingUrl: "http://sosacailandia.no-ip.org/",
        trackingBtnText: "Acessar Rastreamento"
      },
      {
        id: 4,
        enabled: true,
        city: "Marabá - PA",
        tag: "Base Regional",
        desc: "Ponto de atendimento e apoio operacional para o sul e sudeste do Pará.",
        phone: "(94) 3322-0000",
        image: "assets/fachada-maraba.png",
        whatsapp: "559984392186",
        whatsappMsg: "Olá! Gostaria de falar com a base de Marabá - PA da SOS Proteção Veicular.",
        whatsappBtnText: "WhatsApp da Base",
        mapsUrl: "https://maps.google.com/?q=SOS+Protecao+Veicular+Maraba+PA",
        mapsBtnText: "Como Chegar",
        trackingUrl: "http://rs-maraba.ddns.net/",
        trackingBtnText: "Acessar Rastreamento"
      }
    ],
    trackingSection: {
      enabled: true,
      badge: "SISTEMA DE LOCALIZAÇÃO GPS 24H",
      title: "Central de Rastreamento Veicular",
      subtitle: "Selecione a cidade da contratação do seu veículo para acessar a plataforma de rastreamento e localização em tempo real:",
      items: [
        {
          id: 1,
          enabled: true,
          city: "Imperatriz - MA",
          tag: "Sede & Oficina Própria",
          phone: "(99) 3524-0000",
          desc: "Centro de atendimento ao associado, oficina especializada própria e central 24h.",
          url: "http://sis.sosrastrear.com.br/",
          btnText: "Acessar Rastreamento"
        },
        {
          id: 2,
          enabled: true,
          city: "Araguaína - TO",
          tag: "Base Regional",
          phone: "(63) 3411-0000",
          desc: "Atendimento presencial, vistorias rápidas e suporte a associados do Tocantins.",
          url: "http://sosaraguaina.no-ip.org/",
          btnText: "Acessar Rastreamento"
        },
        {
          id: 3,
          enabled: true,
          city: "Açailândia - MA",
          tag: "Base Regional",
          phone: "(99) 3538-0000",
          desc: "Unidade estratégica para atendimento na região de Açailândia e rotas logísticas.",
          url: "http://sosacailandia.no-ip.org/",
          btnText: "Acessar Rastreamento"
        },
        {
          id: 4,
          enabled: true,
          city: "Marabá - PA",
          tag: "Base Regional",
          phone: "(94) 3322-0000",
          desc: "Ponto de atendimento e apoio operacional para o sul e sudeste do Pará.",
          url: "http://rs-maraba.ddns.net/",
          btnText: "Acessar Rastreamento"
        }
      ],
      appFooter: {
        enabled: true,
        title: "Prefere rastrear pelo celular?",
        subtitle: "Baixe o aplicativo oficial SOS ABM para Android e iOS e acompanhe seu veículo em tempo real de onde estiver.",
        playStoreUrl: "https://play.google.com/store",
        appStoreUrl: "https://www.apple.com/app-store/"
      }
    },
    feedbacksSection: {
      enabled: true,
      tag: "AVALIAÇÕES & PROVA SOCIAL",
      title: "Quem Tem SOS ABM, Recomenda!",
      subtitle: "Veja a experiência real de quem confia na proteção veicular líder da região com nota máxima no Google e atendimento humanizado.",
      googleRating: {
        enabled: true,
        score: "4.9",
        maxScore: "5.0",
        stars: 5,
        totalReviewsText: "Mais de 1.250 avaliações verificadas",
        badgeTitle: "Avaliação Excelente no Google",
        badgeDesc: "Média de satisfação com base em assistências 24h, revisões e pagamentos de indenizações.",
        googleReviewsUrl: "https://maps.google.com/?q=SOS+Protecao+Veicular+Imperatriz+MA",
        btnText: "Ver Avaliações no Google",
        prints: [
          {
            id: 1,
            enabled: true,
            image: "assets/print-review-google-real.png",
            caption: "Ficha Oficial no Google Maps"
          }
        ]
      },
      items: [
        {
          id: 1,
          enabled: true,
          type: "image",
          author: "Marcos Vinicius",
          role: "Associado SOS",
          cityVehicle: "Imperatriz - MA • Chevrolet Onix",
          rating: 5,
          tag: "Guincho 24h Rápido",
          comment: "Precisei de guincho às 22h na BR-010 e em menos de 30 minutos o socorro da SOS já estava no local. Atendimento impecável e sem burocracia!",
          mediaUrl: "assets/print-feedback-whatsapp-1.png",
          mediaThumb: "assets/print-feedback-whatsapp-1.png",
          date: "Há 2 semanas"
        },
        {
          id: 2,
          enabled: true,
          type: "video",
          author: "Raimundo Nonato",
          role: "Associado SOS",
          cityVehicle: "Araguaína - TO • Fiat Toro",
          rating: 5,
          tag: "Oficina Própria & Revisão",
          comment: "Já fiz duas das 4 revisões gratuitas na oficina própria da SOS. Só em mão de obra e peças de revisão já economizei mais de R$ 1.200 no ano!",
          mediaUrl: "/__l5e/assets-v1/9f52db96-532c-4f0f-8b16-8a3cfddfd06d/video-depoimento-1.mp4",
          mediaThumb: "assets/fachada-araguaina.png",
          date: "Há 1 mês"
        },
        {
          id: 3,
          enabled: true,
          type: "image",
          author: "Juliana Andrade",
          role: "Associada SOS",
          cityVehicle: "Açailândia - MA • Honda HR-V",
          rating: 5,
          tag: "Indenização 100% FIPE",
          comment: "Tive um sinistro com perda total e todo o processo de indenização integral foi cumprido com extrema agilidade. Pagamento de 100% da FIPE na conta!",
          mediaUrl: "assets/print-feedback-whatsapp-2.png",
          mediaThumb: "assets/print-feedback-whatsapp-2.png",
          date: "Há 3 semanas"
        },
        {
          id: 4,
          enabled: true,
          type: "image",
          author: "Ficha Oficial no Google",
          role: "Google Meu Negócio",
          cityVehicle: "Imperatriz - MA • Sede & Oficina",
          rating: 5,
          tag: "Avaliação 4.9 no Google",
          comment: "Ficha oficial verificada da SOS Proteção Veicular no Google com nota 4,9 estrelas, fotos da sede própria e atendimento presencial de excelência.",
          mediaUrl: "assets/print-review-google-real.png",
          mediaThumb: "assets/print-review-google-real.png",
          date: "Verificado no Google"
        },
        {
          id: 5,
          enabled: true,
          type: "video",
          author: "Diego Bezerra",
          role: "Associado SOS Moto",
          cityVehicle: "Imperatriz - MA • Honda Titan 160",
          rating: 5,
          tag: "Rastreamento em Tempo Real",
          comment: "Trabalho na rua o dia todo. Com o rastreador instalado e acompanhamento pelo celular, posso trabalhar tranquilo sabendo que minha moto está protegida.",
          mediaUrl: "",
          mediaThumb: "assets/fachada-imperatriz.png",
          date: "Há 2 meses"
        },
        {
          id: 6,
          enabled: true,
          type: "image",
          author: "Camila Rocha",
          role: "Associada SOS",
          cityVehicle: "Araguaína - TO • Hyundai HB20",
          rating: 5,
          tag: "Desconto em Combustível",
          comment: "Uso o cupom do app SOS todo mês para abastecer com desconto nos postos credenciados. A economia é real e compensa muito a proteção!",
          mediaUrl: "assets/print-feedback-combustivel.png",
          mediaThumb: "assets/print-feedback-combustivel.png",
          date: "Hoje"
        }
      ]
    },
    faqs: [
      { question: "Preciso ter o nome limpo no SPC ou Serasa para contratar?", answer: "Não! Na SOS Proteção Veicular, não realizamos nenhuma consulta ao SPC ou Serasa. Acreditamos que a proteção do seu patrimônio é um direito seu. A aprovação é simplificada e imediata após a vistoria digital." },
      { question: "Como funciona a oficina própria e as 4 revisões anuais?", answer: "Contamos com uma estrutura mecânica própria de alto padrão. Nossos associados têm direito a 4 revisões gratuitas por ano com mão de obra especializada inclusa, garantindo máxima economia e segurança para o seu dia a dia." },
      { question: "Qualquer pessoa pode dirigir o meu veículo?", answer: "Sim! Não fazemos análise restritiva de perfil de condutor. Seu cônjuge, filho, parente, amigo ou colaborador habilitado pode conduzir seu veículo sem que você perca o direito à cobertura." },
      { question: "Como funciona o desconto em combustível?", answer: "Através do nosso aplicativo oficial SOS ABM, você ativa seu cupom exclusivo de associado e garante descontos especiais por litro nos postos parceiros conveniados." },
      { question: "Como acionar o guincho e a assistência 24h?", answer: "Basta ligar gratuitamente para a nossa Central 24h pelo 0800 591 0000 ou solicitar o socorro diretamente pelo App SOS ABM. Nossa equipe despacha o reboque ou socorro até você em qualquer ponto do Brasil." }
    ],
    finalCta: {
      eyebrow: "Simulação Imediata",
      title: "Pronto para rodar 100% seguro em todo o Brasil?",
      desc: "Faça sua cotação oficial no PowerCRM agora mesmo. É rápido, sem compromisso e sem burocracia de crédito.",
      btnText: "Iniciar Cotação Oficial no PowerCRM"
    },
    offerPopup: {
      enabled: true,
      delaySeconds: 1,
      tag: "⚡ OFERTA EXCLUSIVA DESTE MÊS",
      title: "Garanta sua Proteção Veicular com Condição Especial!",
      description: "Faça sua simulação hoje e ganhe 4 revisões anuais gratuitas em nossa oficina própria, assistência 24h em todo o Brasil e desconto exclusivo no combustível!",
      mediaType: "image",
      imageUrl: "assets/onix2020-plus-turbo-premiere-blue-6.png",
      videoUrl: "",
      btnText: "GARANTIR ESSA OFERTA NO WHATSAPP",
      btnUrl: "https://api.whatsapp.com/send?phone=559984392186&text=Ol%C3%A1!%20Vi%20o%20pop-up%20de%20oferta%20especial%20no%20site%20e%20quero%20aproveitar!",
      dismissText: "Continuar navegando no site"
    },
    footer: {
      logoUrl: "/__l5e/assets-v1/f6e637a3-a9ed-4c24-a6b4-bcd1c8b86df9/sos-official-dark.png",
      slogan: "Mais que uma proteção, um cuidado!",
      text: "A SOS Proteção Veicular oferece segurança automotiva completa, sem burocracia, com assistência 24h e abrangência nacional. Cuidamos do seu patrimônio com a seriedade e o respeito que você merece.",
      instagramUrl: "https://www.instagram.com/sos_protecaoveicular/",
      facebookUrl: "https://www.facebook.com/profile.php?id=100077730112982",
      whatsappNumber: "559984228489",
      colNavTitle: "Navegação",
      navLinks: [
        { label: "Início", url: "#inicio" },
        { label: "Por que a SOS", url: "#vantagens" },
        { label: "Tabela de Planos", url: "#planos" },
        { label: "Coberturas Completas", url: "#coberturas" },
        { label: "Aplicativo SOS ABM", url: "#app" },
        { label: "Simulador Online", url: "#simulador" }
      ],
      colMemberTitle: "Área do Associado",
      memberLinks: [
        { label: "2ª Via de Boleto", url: "#app" },
        { label: "Rastreamento 24h", url: "javascript:void(0)", isTrackingModal: true },
        { label: "Regulamento Oficial", url: "#app" },
        { label: "Central 0800", url: "tel:08005910000" },
        { label: "Central de Suporte", url: "https://api.whatsapp.com/send?phone=559984392186" }
      ],
      colContactTitle: "Atendimento 24h",
      contactItems: {
        emergencyLabel: "Emergência:",
        emergencyText: "0800 591 0000",
        emergencyUrl: "tel:08005910000",
        whatsappLabel: "WhatsApp Oficial:",
        whatsappText: "(99) 98422-8489",
        whatsappUrl: "https://api.whatsapp.com/send?phone=559984228489",
        emailLabel: "E-mail:",
        emailText: "contato@sosabm.com.br",
        hqLabel: "Sede:",
        hqText: "Imperatriz - Maranhão"
      },
      copyright: "© 2026 S.O.S Proteção Veicular — Todos os direitos reservados.",
      legalDisclaimer: "Associação de Benefícios Mútuos (ABM) sem fins lucrativos fundamentada no Código Civil Brasileiro."
    },
    floatingContact: {
      enabled: true,
      mode: "menu",
      mainTooltip: "Atendimento Online",
      menuTitle: "Canais de Atendimento SOS",
      menuSubtitle: "Selecione o canal para atendimento imediato:",
      pulseAnimation: true,
      contacts: [
        {
          id: 1,
          enabled: true,
          title: "Cotação & Novos Planos",
          subtitle: "Simulação rápida com um atendente",
          badge: "Online",
          icon: "whatsapp",
          color: "green",
          actionType: "whatsapp",
          phone: "559984392186",
          message: "Olá! Gostaria de fazer uma cotação para o meu veículo."
        },
        {
          id: 2,
          enabled: true,
          title: "Central de Emergência",
          subtitle: "0800 591 0000 • Ligação Gratuita 24h",
          badge: "24 Horas",
          icon: "phone",
          color: "orange",
          actionType: "tel",
          phone: "08005910000",
          message: ""
        },
        {
          id: 3,
          enabled: true,
          title: "Rastreamento Veicular",
          subtitle: "Localize seu veículo por base regional",
          badge: "GPS 24h",
          icon: "tracking",
          color: "blue",
          actionType: "tracking_modal",
          phone: "",
          message: ""
        },
        {
          id: 4,
          enabled: true,
          title: "Acionamento de Sinistro",
          subtitle: "Guincho, colisão ou socorro 24h",
          badge: "Prioritário",
          icon: "truck",
          color: "red",
          actionType: "whatsapp",
          phone: "559984228489",
          message: "Olá! Preciso de atendimento para sinistro ou assistência 24h."
        },
        {
          id: 5,
          enabled: true,
          title: "2ª Via de Boleto",
          subtitle: "Emissão de boletos e chave PIX",
          badge: "Financeiro",
          icon: "file-text",
          color: "slate",
          actionType: "url",
          phone: "#app",
          message: ""
        }
      ]
    }
  };
}
