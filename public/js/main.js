/**
 * S.O.S PROTEÇÃO VEICULAR — CONTROLLER PRINCIPAL DO SITE
 * Carrega dinamicamente os dados do site-data.js (ou API /api/get-content), gerencia
 * interações de Carro/Moto, cotações, modais e sincronização com o painel Admin.
 */

let siteData = {};
let currentCategory = "carro";

// ==========================================================================
// INICIALIZAÇÃO AO CARREGAR O DOM
// ==========================================================================
document.addEventListener("DOMContentLoaded", async () => {
  // 1. Tenta carregar do cache síncrono primeiro para renderização instantânea
  if (typeof getCachedSiteData === "function") {
    siteData = getCachedSiteData();
    applySiteDataToDOM();
  }

  // 2. Busca os dados mais recentes do servidor (/api/get-content ou static)
  if (typeof fetchSiteData === "function") {
    try {
      const freshData = await fetchSiteData();
      if (freshData && freshData.general) {
        siteData = freshData;
        applySiteDataToDOM();
      }
    } catch (e) {
      console.warn("Não foi possível atualizar dados remotos:", e);
    }
  }

  // 3. Inicializa componentes interativos
  initHeader();
  initHeroShowcase();
  initPlansSection();
  initQuickSimulator();
  initPhoneMask();
  initOfferPopup();
});

// ==========================================================================
// APLICAÇÃO DOS DADOS DO SITE (BINDING)
// ==========================================================================
function applySiteDataToDOM() {
  if (!siteData) return;

  const gen = siteData.general || {};
  const hero = siteData.hero || {};
  const app = siteData.appSection || {};

  // 1. Top Announcement & Emergência
  if (gen.topAnnouncement) setText("bind_topNoticeText", gen.topAnnouncement);
  if (gen.emergencyPhone) {
    setText("bind_topEmergencyPhone", gen.emergencyPhone);
    setHref("bind_topEmergencyLink", `tel:${cleanPhone(gen.emergencyPhone)}`);
    setText("bind_footerEmergency", gen.emergencyPhone);
    setHref("bind_stickyEmergencyLink", `tel:${cleanPhone(gen.emergencyPhone)}`);
  }

  // 2. Hero Section
  if (hero.fipeBadge) setText("bind_fipePillText", hero.fipeBadge);
  if (hero.titleLine1) setText("bind_heroTitle1", hero.titleLine1);
  if (hero.titleHighlight) setText("bind_heroTitleHighlight", hero.titleHighlight);
  if (hero.titleLine3 || hero.titleLine2) setText("bind_heroTitle2", hero.titleLine3 || hero.titleLine2);
  if (hero.subtitle || hero.description) setText("bind_heroDesc", hero.subtitle || hero.description);
  if (hero.ctaText || hero.ctaButtonText) setText("bind_heroCtaText", hero.ctaText || hero.ctaButtonText);

  // Mini Badges abaixo do CTA (Oficina Própria, Guincho, Combustível, etc.)
  renderHeroBadges();

  // 3. Showcase Inicial
  updateHeroShowcase(currentCategory);

  // 4. Barra de Confiança (Trust Strip - 4 Cards)
  renderTrustStripDOM();

  // 5. 6 Vantagens Exclusivas
  const why = siteData.whyUs || {};
  if (why.eyebrow) setText("bind_whyUsEyebrow", why.eyebrow);
  if (why.title) setText("bind_whyUsTitle", why.title);
  if (why.subtitle) setText("bind_whyUsSubtitle", why.subtitle);
  renderVantagensDOM();

  // 6. Planos Iniciais
  updatePlansView(currentCategory, false);

  // 7. Coberturas (8 Itens)
  const cov = siteData.coverages || {};
  if (cov.eyebrow) setText("bind_coberturasEyebrow", cov.eyebrow);
  if (cov.title) setText("bind_coberturasTitle", cov.title);
  if (cov.subtitle) setText("bind_coberturasSubtitle", cov.subtitle);
  renderCoberturasDOM();

  // 8. Seção do Aplicativo
  const appSectionEl = document.getElementById("app");
  if (appSectionEl) {
    if (app.enabled === false) {
      appSectionEl.style.display = "none";
    } else {
      appSectionEl.style.display = "block";
    }
  }

  if (app.eyebrow || app.tag) setText("bind_appTag", app.eyebrow || app.tag);
  if (app.title) setText("bind_appTitle", app.title);
  if (app.subtitle) setText("bind_appSubtitle", app.subtitle);

  const gpBtn = document.getElementById("bind_googlePlayLink");
  if (gpBtn) {
    if (app.googlePlayEnabled === false) {
      gpBtn.style.display = "none";
    } else {
      gpBtn.style.display = "inline-flex";
      if (app.googlePlayUrl) gpBtn.href = app.googlePlayUrl;
    }
  }

  const asBtn = document.getElementById("bind_appStoreLink");
  if (asBtn) {
    if (app.appStoreEnabled === false) {
      asBtn.style.display = "none";
    } else {
      asBtn.style.display = "inline-flex";
      if (app.appStoreUrl) asBtn.href = app.appStoreUrl;
    }
  }

  renderAppMediaDOM();
  renderAppBenefitsDOM();

  // 9. 4 Bases Regionais
  const basesSec = siteData.basesSection || {};
  const basesEl = document.getElementById("bases");
  if (basesEl) {
    if (basesSec.enabled === false) {
      basesEl.style.display = "none";
    } else {
      basesEl.style.display = "";
    }
  }
  if (basesSec.tag) setText("bind_basesTag", basesSec.tag);
  if (basesSec.title) setText("bind_basesTitle", basesSec.title);
  if (basesSec.subtitle) setText("bind_basesSubtitle", basesSec.subtitle);
  renderBasesDOM();
  renderTrackingModalDOM();

  // 9.5 Avaliações do Google & Feedbacks (Prints e Vídeos)
  const fbSec = siteData.feedbacksSection || {};
  const fbEl = document.getElementById("feedbacks");
  if (fbEl) {
    if (fbSec.enabled === false) {
      fbEl.style.display = "none";
    } else {
      fbEl.style.display = "";
    }
  }
  if (fbSec.tag) setText("bind_feedbacksTag", fbSec.tag);
  if (fbSec.title) setText("bind_feedbacksTitle", fbSec.title);
  if (fbSec.subtitle) setText("bind_feedbacksSubtitle", fbSec.subtitle);

  // Google Rating Box
  const gRating = fbSec.googleRating || {};
  const gBox = document.getElementById("bind_googleRatingBox");
  if (gBox) {
    if (gRating.enabled === false) {
      gBox.style.display = "none";
    } else {
      gBox.style.display = "";
      if (gRating.score) setText("bind_googleScore", gRating.score);
      if (gRating.totalReviewsText) setText("bind_googleReviewsCount", gRating.totalReviewsText);
      if (gRating.badgeTitle) setText("bind_googleBadgeTitle", gRating.badgeTitle);
      if (gRating.badgeDesc) setText("bind_googleDesc", gRating.badgeDesc);
      if (gRating.btnText) setText("bind_googleBtnText", gRating.btnText);
      if (gRating.googleReviewsUrl) setHref("bind_googleReviewsLink", gRating.googleReviewsUrl);
      renderGooglePrintsDOM();
    }
  }
  renderFeedbacksDOM();

  // 10. FAQ Accordion
  renderFaqDOM();

  // 11. Rodapé e Links Oficiais
  renderFooterDOM();

  // 11.5 Menu Flutuante de Contatos Rápidos & Speed Dial
  renderFloatingContactsDOM();

  const powerCrmLink = hero.showcase?.btn1Url || `https://api.whatsapp.com/send?phone=${gen.whatsappNumber || "559984228489"}&text=Ol%C3%A1!%20Quero%20iniciar%20minha%20cota%C3%A7%C3%A3o%20oficial%20no%20PowerCRM%20SOS.`;
  setHref("bind_showcasePowerCrmBtn", powerCrmLink);

  // Reinicia o timer de alternância automática com as novas configurações
  if (typeof restartShowcaseTimer === "function") {
    restartShowcaseTimer();
  }

  // 12. Pop-up de Oferta
  if (typeof applyOfferPopupData === "function") {
    applyOfferPopupData();
  }
}

// Helpers de injeção
function setText(id, text) {
  const el = document.getElementById(id);
  if (el && text !== undefined && text !== null) el.textContent = text;
}

function setHref(id, url) {
  const el = document.getElementById(id);
  if (el && url) el.href = url;
}

function cleanPhone(phone) {
  if (!phone) return "";
  return phone.replace(/\D/g, "");
}

// ==========================================================================
// RENDERIZADORES DE SEÇÕES
// ==========================================================================

// ==========================================================================
// ÍCONES E RENDERIZAÇÃO DOS BADGES DO HERO
// ==========================================================================
const HERO_BADGE_ICONS = {
  shield: '<svg width="{size}" height="{size}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"/></svg>',
  tools: '<svg width="{size}" height="{size}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M14.7 6.3a1 1 0 0 0 0 1.4l1.6 1.6a1 1 0 0 0 1.4 0l3.77-3.77a6 6 0 0 1-7.94 7.94l-6.91 6.91a2.12 2.12 0 0 1-3-3l6.91-6.91a6 6 0 0 1 7.94-7.94l-3.76 3.76z"/></svg>',
  truck: '<svg width="{size}" height="{size}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><rect x="1" y="3" width="15" height="13"></rect><polygon points="16 8 20 8 23 11 23 16 16 16 16 8"></polygon><circle cx="5.5" cy="18.5" r="2.5"></circle><circle cx="18.5" cy="18.5" r="2.5"></circle></svg>',
  gas: '<svg width="{size}" height="{size}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M4 22h10M5 22V5a2 2 0 0 1 2-2h6a2 2 0 0 1 2 2v17M15 9h2a2 2 0 0 1 2 2v3a1.5 1.5 0 0 0 3 0V7.5L20 6M6 7h7M6 11h7"/></svg>',
  star: '<svg width="{size}" height="{size}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><polygon points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2"/></svg>',
  clock: '<svg width="{size}" height="{size}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="10"/><polyline points="12 6 12 12 16 14"/></svg>',
  car: '<svg width="{size}" height="{size}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M19 17h2c.6 0 1-.4 1-1v-3c0-.9-.7-1.7-1.5-1.9C18.7 10.6 16 10 16 10s-1.3-1.4-2.2-2.3c-.5-.4-1.1-.7-1.8-.7H5c-.6 0-1.1.4-1.4.9l-1.4 2.9A3.7 3.7 0 0 0 2 12v4c0 .6.4 1 1 1h2"/><circle cx="7" cy="17" r="2"/><path d="M9 17h6"/><circle cx="17" cy="17" r="2"/></svg>',
  moto: '<svg width="{size}" height="{size}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><circle cx="5" cy="16" r="3"/><circle cx="19" cy="16" r="3"/><path d="M7.5 14h5l4-4h-10.5m1.5 4l4-4"/><path d="M13 6h2l1.5 3l2 4"/></svg>',
  check: '<svg width="{size}" height="{size}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><polyline points="20 6 9 17 4 12"/></svg>',
  lock: '<svg width="{size}" height="{size}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="11" width="18" height="11" rx="2" ry="2"/><path d="M7 11V7a5 5 0 0 1 10 0v4"/></svg>',
  "map-pin": '<svg width="{size}" height="{size}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M21 10c0 7-9 13-9 13s-9-6-9-13a9 9 0 0 1 18 0z"/><circle cx="12" cy="10" r="3"/></svg>',
  dollar: '<svg width="{size}" height="{size}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><line x1="12" y1="1" x2="12" y2="23"/><path d="M17 5H9.5a3.5 3.5 0 0 0 0 7h5a3.5 3.5 0 0 1 0 7H6"/></svg>',
  percent: '<svg width="{size}" height="{size}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><line x1="19" y1="5" x2="5" y2="19"/><circle cx="6.5" cy="6.5" r="2.5"/><circle cx="17.5" cy="17.5" r="2.5"/></svg>',
  sparkles: '<svg width="{size}" height="{size}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="m12 3-1.912 5.813a2 2 0 0 1-1.275 1.275L3 12l5.813 1.912a2 2 0 0 1 1.275 1.275L12 21l1.912-5.813a2 2 0 0 1 1.275-1.275L21 12l-5.813-1.912a2 2 0 0 1-1.275-1.275L12 3Z"/></svg>',
  smartphone: '<svg width="{size}" height="{size}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><rect x="5" y="2" width="14" height="20" rx="2" ry="2"/><line x1="12" y1="18" x2="12.01" y2="18"/></svg>',
  users: '<svg width="{size}" height="{size}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2"/><circle cx="9" cy="7" r="4"/><path d="M23 21v-2a4 4 0 0 0-3-3.87"/><path d="M16 3.13a4 4 0 0 1 0 7.75"/></svg>',
  award: '<svg width="{size}" height="{size}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="8" r="7"/><polyline points="8.21 13.89 7 23 12 20 17 23 15.79 13.88"/></svg>',
  building: '<svg width="{size}" height="{size}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M6 22V4a2 2 0 0 1 2-2h8a2 2 0 0 1 2 2v18Z"/><path d="M6 12H4a2 2 0 0 0-2 2v6a2 2 0 0 0 2 2h2"/><path d="M18 9h2a2 2 0 0 1 2 2v9a2 2 0 0 1-2 2h-2"/><path d="M10 6h4"/><path d="M10 10h4"/><path d="M10 14h4"/><path d="M10 18h4"/></svg>',
  heart: '<svg width="{size}" height="{size}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M20.84 4.61a5.5 5.5 0 0 0-7.78 0L12 5.67l-1.06-1.06a5.5 5.5 0 0 0-7.78 7.78l1.06 1.06L12 21.23l7.78-7.78 1.06-1.06a5.5 5.5 0 0 0 0-7.78z"/></svg>',
  fire: '<svg width="{size}" height="{size}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M8.5 14.5A2.5 2.5 0 0 0 11 12c0-1.38-.5-2-1-3-1.072-2.143-.224-4.054 2-6 .5 2.5 2 4.9 4 6.5 2 1.6 3 3.5 3 5.5a7 7 0 1 1-14 0c0-1.153.433-2.294 1-3a2.5 2.5 0 0 0 2.5 2.5z"/></svg>',
  key: '<svg width="{size}" height="{size}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><circle cx="7.5" cy="15.5" r="5.5"/><path d="m21 2-9.6 9.6"/><path d="m15.5 7.5 3 3L22 7l-3-3"/></svg>',
  "cloud-rain": '<svg width="{size}" height="{size}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M4 14.899A7 7 0 1 1 15.71 8h1.79a4.5 4.5 0 0 1 2.5 8.242"/><path d="M16 14v6"/><path d="M8 14v6"/><path d="M12 16v6"/></svg>',
  glass: '<svg width="{size}" height="{size}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="3" width="18" height="18" rx="2"/><line x1="3" y1="9" x2="21" y2="9"/><line x1="9" y1="21" x2="9" y2="9"/></svg>'
};

function normalizeBadgeIconKey(key) {
  if (!key) return "shield";
  const k = String(key).toLowerCase().trim();
  if (k === "🛡️" || k.includes("shield") || k.includes("escudo") || k.includes("roubo") || k.includes("furto")) return "shield";
  if (k === "🔧" || k.includes("tool") || k.includes("oficina") || k.includes("mecanic") || k.includes("pneu")) return "tools";
  if (k === "🚨" || k === "🚛" || k.includes("truck") || k.includes("guincho") || k.includes("reboque") || k.includes("socorro")) return "truck";
  if (k === "⛽" || k.includes("gas") || k.includes("combustivel") || k.includes("posto") || k.includes("pane seca")) return "gas";
  if (k === "⭐" || k.includes("star") || k.includes("estrela")) return "star";
  if (k === "⏰" || k.includes("clock") || k.includes("hora") || k.includes("relogio")) return "clock";
  if (k === "🚗" || k.includes("car") || k.includes("colis") || k.includes("perda total")) return "car";
  if (k === "🏍️" || k === "🛵" || k.includes("moto")) return "moto";
  if (k === "📍" || (k.includes("map") || k.includes("gps") || k.includes("rastre")) && !k.includes("app")) return "map-pin";
  if (k === "💰" || k.includes("dollar") || k.includes("cifrao") || k.includes("dinheiro") || k.includes("fipe") || k.includes("indeniz")) return "dollar";
  if (k === "%" || k.includes("percent") || k.includes("desconto")) return "percent";
  if (k === "✨" || k.includes("spark") || k.includes("brilho") || k.includes("vip")) return "sparkles";
  if (k === "🔒" || k.includes("lock") || k.includes("cadeado")) return "lock";
  if (k === "📱" || k.includes("smart") || k.includes("phone") || k.includes("celular") || k.includes("app")) return "smartphone";
  if (k === "👥" || k.includes("user") || k.includes("pessoa") || k.includes("perfil") || k.includes("humano") || k.includes("terceiro") || k.includes("rcf")) return "users";
  if (k === "🏅" || k.includes("award") || k.includes("medal") || k.includes("trofeu") || k.includes("premio")) return "award";
  if (k === "🏢" || k.includes("build") || k.includes("predio") || k.includes("sede") || k.includes("base")) return "building";
  if (k === "❤️" || k.includes("heart") || k.includes("cuidado") || k.includes("saude") || k.includes("coracao")) return "heart";
  if (k === "✔️" || k.includes("check") || k.includes("aprovado") || k.includes("spc") || k.includes("serasa")) return "check";
  if (k === "🔥" || k.includes("fire") || k.includes("incendio") || k.includes("chama")) return "fire";
  if (k === "🔑" || k.includes("key") || k.includes("chave")) return "key";
  if (k === "🌧️" || k.includes("rain") || k.includes("chuva") || k.includes("alagamento") || k.includes("fenomeno")) return "cloud-rain";
  if (k === "🪟" || k.includes("glass") || k.includes("vidro") || k.includes("farol") || k.includes("lanterna") || k.includes("retrovisor")) return "glass";
  return HERO_BADGE_ICONS[k] ? k : "shield";
}

function getBadgeIconSvg(iconKey, size = 14) {
  const norm = normalizeBadgeIconKey(iconKey);
  const template = HERO_BADGE_ICONS[norm] || HERO_BADGE_ICONS.shield;
  return template.replace(/{size}/g, String(size));
}

function renderHeroBadges() {
  const container = document.getElementById("bind_heroBadgesContainer");
  if (!container) return;

  const badges = (siteData.hero && siteData.hero.badges) || [];
  container.innerHTML = "";

  const activeBadges = badges.filter(b => b && b.enabled !== false && (b.text || "").trim() !== "");

  if (activeBadges.length === 0) {
    container.style.display = "none";
    return;
  }
  container.style.display = "";

  activeBadges.forEach(b => {
    const pill = document.createElement("span");
    pill.className = "feat-pill";
    const iconSvg = getBadgeIconSvg(b.icon, 14);
    pill.innerHTML = `
      ${iconSvg}
      <span>${escapeHtml(b.text || "")}</span>
    `;
    container.appendChild(pill);
  });
}

function renderTrustStripDOM() {
  const grid = document.getElementById("bind_trustGrid");
  const statsList = siteData.stats || siteData.trustBar;
  if (!grid || !statsList) return;
  grid.innerHTML = "";

  const icons = [
    '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5"><path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"></path></svg>',
    '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5"><circle cx="12" cy="12" r="10"></circle><polyline points="12 6 12 12 16 14"></polyline></svg>',
    '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5"><path d="M21 10c0 7-9 13-9 13s-9-6-9-13a9 9 0 0 1 18 0z"></path><circle cx="12" cy="10" r="3"></circle></svg>',
    '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5"><path d="M14.7 6.3a1 1 0 0 0 0 1.4l1.6 1.6a1 1 0 0 0 1.4 0l3.77-3.77a6 6 0 0 1-7.94 7.94l-6.91 6.91a2.12 2.12 0 0 1-3-3l6.91-6.91a6 6 0 0 1 7.94-7.94l-3.76 3.76z"></path></svg>'
  ];

  statsList.forEach((item, idx) => {
    const card = document.createElement("div");
    card.className = "trust-card";
    const titleVal = item.title || item.number || "";
    card.innerHTML = `
      <div class="trust-icon-box">${icons[idx % icons.length]}</div>
      <div class="trust-content">
        <div class="trust-number">${escapeHtml(titleVal)}</div>
        <div class="trust-desc">${escapeHtml(item.desc || "")}</div>
      </div>
    `;
    grid.appendChild(card);
  });
}

function renderVantagensDOM() {
  const grid = document.getElementById("bind_vantagensGrid");
  const feats = siteData.whyUs?.features || siteData.vantagens;
  if (!grid || !feats) return;
  grid.innerHTML = "";

  const activeFeats = feats.filter(v => v && v.enabled !== false && (v.title || "").trim() !== "");

  if (activeFeats.length === 0) {
    grid.innerHTML = '<p class="text-muted text-center" style="grid-column: 1/-1; padding: 40px 0; color: #8da6cc; font-size: 1rem;">Nenhum diferencial ativo no momento.</p>';
    return;
  }

  activeFeats.forEach((v) => {
    const card = document.createElement("div");
    card.className = "vantagem-card";
    const iconSvg = getBadgeIconSvg(v.icon, 26);
    card.innerHTML = `
      <div class="v-icon-box">${iconSvg}</div>
      <h3 class="v-title">${escapeHtml(v.title || "")}</h3>
      <p class="v-desc">${escapeHtml(v.desc || "")}</p>
    `;
    grid.appendChild(card);
  });
}

function renderCoberturasDOM() {
  const grid = document.getElementById("bind_coberturasGrid");
  const covItems = siteData.coverages?.items || siteData.coberturas;
  if (!grid || !covItems) return;
  grid.innerHTML = "";

  const activeItems = covItems.filter(item => item && item.enabled !== false && (item.title || "").trim() !== "");

  if (activeItems.length === 0) {
    grid.innerHTML = '<p class="text-muted text-center" style="grid-column: 1/-1; padding: 40px 0; color: #8da6cc; font-size: 1rem;">Nenhuma cobertura ativa no momento.</p>';
    return;
  }

  activeItems.forEach((item) => {
    const el = document.createElement("div");
    el.className = "cov-item";
    const iconSvg = getBadgeIconSvg(item.icon, 24);
    el.innerHTML = `
      <div class="cov-icon">${iconSvg}</div>
      <div class="cov-text">
        <h4>${escapeHtml(item.title || "")}</h4>
        <p>${escapeHtml(item.desc || "")}</p>
      </div>
    `;
    grid.appendChild(el);
  });
}

let appCarouselTimer = null;
let currentAppCarouselIndex = 0;

function buildAppSlideElement(slide, idx) {
  const slideEl = document.createElement("div");
  slideEl.className = "app-carousel-slide";
  slideEl.dataset.index = idx;

  let mediaContent = "";
  const isVideo = slide.type === "video";
  const mediaUrl = (slide.url || "").trim();

  if (isVideo) {
    if (mediaUrl.includes("youtube.com") || mediaUrl.includes("youtu.be")) {
      let ytId = "";
      if (mediaUrl.includes("v=")) ytId = mediaUrl.split("v=")[1].split("&")[0];
      else if (mediaUrl.includes("youtu.be/")) ytId = mediaUrl.split("youtu.be/")[1].split("?")[0];
      else if (mediaUrl.includes("embed/")) ytId = mediaUrl.split("embed/")[1].split("?")[0];
      else if (mediaUrl.includes("shorts/")) ytId = mediaUrl.split("shorts/")[1].split("?")[0];

      mediaContent = `<iframe src="https://www.youtube.com/embed/${ytId}?autoplay=1&mute=1&loop=1&playlist=${ytId}&controls=0" title="${escapeHtml(slide.title || 'Vídeo SOS')}" allow="autoplay" allowfullscreen></iframe>`;
    } else if (mediaUrl.includes("vimeo.com")) {
      const vimeoId = mediaUrl.split("vimeo.com/")[1]?.split("?")[0]?.split("/")[0] || "";
      mediaContent = `<iframe src="https://player.vimeo.com/video/${vimeoId}?autoplay=1&muted=1&loop=1" title="${escapeHtml(slide.title || 'Vídeo SOS')}" allow="autoplay" allowfullscreen></iframe>`;
    } else {
      mediaContent = `<video src="${escapeHtml(mediaUrl)}" autoplay muted loop playsinline></video>`;
    }
  } else {
    mediaContent = `<img src="${escapeHtml(mediaUrl || 'assets/app-screen-login.png')}" alt="${escapeHtml(slide.title || 'App SOS')}">`;
  }

  const badgeHtml = slide.badge ? `<span class="app-slide-badge">${escapeHtml(slide.badge)}</span>` : "";
  const titleHtml = slide.title ? `<div class="app-slide-title">${escapeHtml(slide.title)}</div>` : "";
  const captionHtml = (badgeHtml || titleHtml) ? `<div class="app-slide-caption">${badgeHtml}${titleHtml}</div>` : "";

  slideEl.innerHTML = `
    <div class="app-slide-notch"></div>
    <div class="app-slide-media-wrap">${mediaContent}</div>
    ${captionHtml}
  `;

  return slideEl;
}

function renderAppMediaDOM() {
  const visualWrap = document.getElementById("bind_appVisualWrap");
  const track = document.getElementById("bind_appCarouselTrack");
  const viewport = document.getElementById("appCarouselViewport");
  const navBar = document.getElementById("appCarouselNavBar");
  const dotsContainer = document.getElementById("appCarouselDots");
  const container = document.getElementById("bind_appContainer") || document.querySelector(".section-app .app-container");
  const appSection = siteData.appSection || {};

  if (!visualWrap) return;

  const isCarouselEnabled = appSection.carouselEnabled !== false && appSection.mediaEnabled !== false;

  if (!isCarouselEnabled) {
    visualWrap.style.display = "none";
    if (container) container.classList.add("no-visual");
    if (appCarouselTimer) clearInterval(appCarouselTimer);
    return;
  }

  visualWrap.style.display = "flex";
  if (container) container.classList.remove("no-visual");

  const rawSlides = (appSection.carousel && Array.isArray(appSection.carousel))
    ? appSection.carousel.filter(s => s && s.enabled !== false)
    : [];

  if (!track) return;
  track.innerHTML = "";

  if (rawSlides.length === 0) {
    // Fallback padrão se não houver slides cadastrados
    track.innerHTML = `
      <div class="app-carousel-slide">
        <div class="app-slide-notch"></div>
        <div class="app-slide-media-wrap">
          <img src="assets/app-screen-login.png" alt="App SOS ABM">
        </div>
      </div>
    `;
    if (navBar) navBar.style.display = "none";
    return;
  }

  const isContinuous = (appSection.carouselMode !== "slides" && appSection.carouselMode !== "manual") && (appSection.carouselAutoplay !== false);
  const speedSec = parseFloat(appSection.carouselSpeed || 26);

  if (isContinuous) {
    // Modo Reel Infinito Contínuo (estilo Silas Maroto):
    // Garante no mínimo 4 slides por conjunto para cobrir o viewport perfeitamente
    let baseSlides = [...rawSlides];
    while (baseSlides.length < 4) {
      baseSlides = baseSlides.concat(rawSlides);
    }

    // Duplica em Set A + Set B para loop contínuo 100% perfeito com translateX(-50%)
    const duplicated = [...baseSlides, ...baseSlides];

    duplicated.forEach((slide, idx) => {
      track.appendChild(buildAppSlideElement(slide, idx % rawSlides.length));
    });

    track.style.setProperty("--marquee-duration", `${speedSec}s`);
    track.classList.add("marquee-continuous");

    if (dotsContainer) dotsContainer.innerHTML = "";
    if (navBar) navBar.style.display = "none"; // No modo contínuo o fluxo é contínuo e orgânico
  } else {
    // Modo Passo a Passo / Manual
    track.classList.remove("marquee-continuous");

    rawSlides.forEach((slide, idx) => {
      track.appendChild(buildAppSlideElement(slide, idx));
    });

    if (dotsContainer) {
      dotsContainer.innerHTML = "";
      rawSlides.forEach((_, idx) => {
        const dot = document.createElement("span");
        dot.className = `app-carousel-dot ${idx === 0 ? 'active' : ''}`;
        dot.addEventListener("click", () => scrollAppCarouselToIndex(idx));
        dotsContainer.appendChild(dot);
      });
    }

    if (navBar) {
      navBar.style.display = rawSlides.length > 1 ? "flex" : "none";
    }

    initAppCarouselInteractions(rawSlides.length);
  }
}

function scrollAppCarouselToIndex(index) {
  const viewport = document.getElementById("appCarouselViewport");
  const track = document.getElementById("bind_appCarouselTrack");
  const dots = document.querySelectorAll(".app-carousel-dot");
  if (!viewport || !track) return;

  const slides = track.querySelectorAll(".app-carousel-slide");
  if (!slides || slides.length === 0) return;

  const safeIndex = (index + slides.length) % slides.length;
  currentAppCarouselIndex = safeIndex;

  const targetSlide = slides[safeIndex];
  if (targetSlide) {
    const scrollLeft = targetSlide.offsetLeft - viewport.offsetLeft - 10;
    viewport.scrollTo({
      left: Math.max(0, scrollLeft),
      behavior: "smooth"
    });
  }

  dots.forEach((dot, idx) => {
    dot.classList.toggle("active", idx === safeIndex);
  });
}

function initAppCarouselInteractions(totalSlides) {
  const prevBtn = document.getElementById("btnAppCarouselPrev");
  const nextBtn = document.getElementById("btnAppCarouselNext");
  const viewport = document.getElementById("appCarouselViewport");

  if (prevBtn) {
    prevBtn.onclick = () => {
      scrollAppCarouselToIndex(currentAppCarouselIndex - 1);
    };
  }

  if (nextBtn) {
    nextBtn.onclick = () => {
      scrollAppCarouselToIndex(currentAppCarouselIndex + 1);
    };
  }

  // Drag com o mouse no desktop para modo manual
  if (viewport && !viewport._hasDragInit) {
    viewport._hasDragInit = true;
    let isDown = false;
    let startX = 0;
    let scrollStart = 0;

    viewport.addEventListener("mousedown", (e) => {
      isDown = true;
      viewport.classList.add("dragging");
      startX = e.pageX - viewport.offsetLeft;
      scrollStart = viewport.scrollLeft;
    });

    viewport.addEventListener("mouseleave", () => {
      isDown = false;
      viewport.classList.remove("dragging");
    });

    viewport.addEventListener("mouseup", () => {
      isDown = false;
      viewport.classList.remove("dragging");
    });

    viewport.addEventListener("mousemove", (e) => {
      if (!isDown) return;
      e.preventDefault();
      const x = e.pageX - viewport.offsetLeft;
      const walk = (x - startX) * 1.5;
      viewport.scrollLeft = scrollStart - walk;
    });
  }

  // Autoplay timer se configurado para modo slides
  if (appCarouselTimer) clearInterval(appCarouselTimer);
  const appSection = siteData.appSection || {};
  const isAutoplay = appSection.carouselAutoplay !== false;
  const speedSec = parseFloat(appSection.carouselSpeed || 3.5);

  if (isAutoplay && totalSlides > 1 && appSection.carouselMode === "slides") {
    appCarouselTimer = setInterval(() => {
      scrollAppCarouselToIndex(currentAppCarouselIndex + 1);
    }, speedSec * 1000);

    if (viewport) {
      viewport.addEventListener("mouseenter", () => {
        if (appCarouselTimer) clearInterval(appCarouselTimer);
      });
      viewport.addEventListener("mouseleave", () => {
        if (appCarouselTimer) clearInterval(appCarouselTimer);
        appCarouselTimer = setInterval(() => {
          scrollAppCarouselToIndex(currentAppCarouselIndex + 1);
        }, speedSec * 1000);
      });
    }
  }
}

function renderAppBenefitsDOM() {
  const list = document.getElementById("bind_appBenefitsList");
  const appSection = siteData.appSection;
  if (!list || !appSection) return;
  list.innerHTML = "";

  const benefits = (appSection.features && Array.isArray(appSection.features))
    ? appSection.features
    : [];

  const activeBenefits = benefits.filter(b => b && b.enabled !== false && (b.title || "").trim() !== "");

  if (activeBenefits.length === 0) {
    list.innerHTML = '<li style="color: #64748b; font-size: 0.95rem;">Nenhum benefício ativo no momento.</li>';
    return;
  }

  activeBenefits.forEach(b => {
    const li = document.createElement("li");
    const iconSvg = b.icon && b.icon !== "check" ? getBadgeIconSvg(b.icon, 14) : "✓";
    li.innerHTML = `
      <div class="app-feat-icon">${iconSvg}</div>
      <div>
        <strong>${escapeHtml(b.title || "")}</strong>
        <p>${escapeHtml(b.desc || "")}</p>
      </div>
    `;
    list.appendChild(li);
  });
}

function renderBasesDOM() {
  const grid = document.getElementById("bind_basesGrid");
  if (!grid || !siteData.bases) return;
  grid.innerHTML = "";

  siteData.bases.forEach(base => {
    if (base.enabled === false) return;

    const el = document.createElement("div");
    el.className = "base-card";

    const tag = base.tag || base.badge || "Base Regional";
    const city = base.city || "Unidade SOS";
    const desc = base.desc || base.info || "";
    const phone = base.phone || "0800 591 0000";
    const imgUrl = base.image || "assets/fachada-imperatriz.png";

    // WhatsApp direto da base
    const rawWaNum = base.whatsapp || siteData.general?.whatsappNumber || "559984392186";
    const cleanWaNum = String(rawWaNum).replace(/\D/g, "");
    const waMsg = base.whatsappMsg || `Olá! Gostaria de falar com a base de ${city} da SOS Proteção Veicular.`;
    const waUrl = `https://api.whatsapp.com/send?phone=${cleanWaNum}&text=${encodeURIComponent(waMsg)}`;
    const waBtnText = base.whatsappBtnText || "WhatsApp da Base";

    // Localização / Google Maps direto da base
    const mapsUrl = base.mapsUrl || `https://maps.google.com/?q=${encodeURIComponent("SOS Proteção Veicular " + city)}`;
    const mapsBtnText = base.mapsBtnText || "Como Chegar";

    // Sistema de Rastreamento Veicular 24h direto da base
    const trackingUrl = base.trackingUrl || "http://sis.sosrastrear.com.br/";
    const trackingBtnText = base.trackingBtnText || "Acessar Rastreamento";

    el.innerHTML = `
      <div class="base-card-media">
        <img src="${escapeHtml(imgUrl)}" alt="Fachada da Base ${escapeHtml(city)}" class="base-card-img" loading="lazy" onerror="this.onerror=null;this.src='assets/fachada-imperatriz.png';">
        <div class="base-badge-overlay">${escapeHtml(tag)}</div>
      </div>
      <div class="base-card-body">
        <h3 class="base-city">${escapeHtml(city)}</h3>
        <p class="base-info">${escapeHtml(desc)}</p>
        <div class="base-phone-row">
          <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round">
            <path d="M22 16.92v3a2 2 0 0 1-2.18 2 19.79 19.79 0 0 1-8.63-3.07 19.5 19.5 0 0 1-6-6 19.79 19.79 0 0 1-3.07-8.67A2 2 0 0 1 4.11 2h3a2 2 0 0 1 2 1.72 12.84 12.84 0 0 0 .7 2.81 2 2 0 0 1-.45 2.11L8.09 9.91a16 16 0 0 0 6 6l1.27-1.27a2 2 0 0 1 2.11-.45 12.84 12.84 0 0 0 2.81.7A2 2 0 0 1 22 16.92z"/>
          </svg>
          <span>${escapeHtml(phone)}</span>
        </div>
        <div class="base-card-actions">
          <a href="${escapeHtml(waUrl)}" target="_blank" rel="noopener noreferrer" class="btn-base-action btn-base-whatsapp" title="Falar no WhatsApp da Base ${escapeHtml(city)}">
            <svg viewBox="0 0 24 24" fill="currentColor">
              <path d="M20.52 3.449C18.24 1.245 15.22 0.03 12.01 0.03 5.48 0.03 0.16 5.35 0.16 11.88c0 2.09.55 4.12 1.59 5.92L0 24l6.38-1.67c1.73.94 3.68 1.44 5.63 1.44 6.53 0 11.85-5.32 11.85-11.85 0-3.17-1.23-6.15-3.34-8.471zm-8.51 18.39c-1.77 0-3.51-.48-5.02-1.38l-.36-.21-3.73.98 1-3.64-.23-.37c-.98-1.56-1.5-3.36-1.5-5.21 0-5.4 4.39-9.8 9.8-9.8 2.62 0 5.08 1.02 6.93 2.87 1.85 1.85 2.87 4.31 2.87 6.93 0 5.4-4.39 9.8-9.8 9.8zm5.37-7.34c-.29-.15-1.74-.86-2.01-.96-.27-.1-.47-.15-.67.15-.2.29-.77.96-.94 1.16-.17.2-.35.22-.64.07-.29-.15-1.24-.46-2.36-1.46-.87-.78-1.46-1.74-1.63-2.03-.17-.29-.02-.45.13-.59.13-.13.29-.35.44-.52.15-.17.2-.29.29-.48.1-.2.05-.37-.02-.52-.07-.15-.67-1.61-.92-2.21-.24-.58-.49-.5-.67-.51h-.57c-.2 0-.52.07-.79.37-.27.29-1.04 1.02-1.04 2.48 0 1.46 1.07 2.87 1.21 3.07.15.2 2.1 3.2 5.08 4.49.71.31 1.26.49 1.69.63.71.23 1.36.2 1.87.12.57-.08 1.74-.71 1.99-1.4.24-.68.24-1.27.17-1.4-.07-.12-.27-.2-.56-.35z"/>
            </svg>
            <span>${escapeHtml(waBtnText)}</span>
          </a>
          <a href="${escapeHtml(mapsUrl)}" target="_blank" rel="noopener noreferrer" class="btn-base-action btn-base-maps" title="Ver no Google Maps">
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round">
              <path d="M21 10c0 7-9 13-9 13s-9-6-9-13a9 9 0 0 1 18 0z"/>
              <circle cx="12" cy="10" r="3"/>
            </svg>
            <span>${escapeHtml(mapsBtnText)}</span>
          </a>
        </div>
        ${trackingUrl ? `
        <div style="margin-top: 8px;">
          <a href="${escapeHtml(trackingUrl)}" target="_blank" rel="noopener noreferrer" class="btn-base-tracking-link" title="Rastreamento Veicular 24h - ${escapeHtml(city)}">
            <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2"><circle cx="12" cy="12" r="10"></circle><path d="m4.93 4.93 4.24 4.24"></path><path d="m14.83 9.17 4.24-4.24"></path><path d="m14.83 14.83 4.24 4.24"></path><path d="m9.17 14.83-4.24 4.24"></path><circle cx="12" cy="12" r="4"></circle></svg>
            <span>${escapeHtml(trackingBtnText)}</span>
          </a>
        </div>
        ` : ''}
      </div>
    `;
    grid.appendChild(el);
  });
}

function renderGooglePrintsDOM() {
  const container = document.getElementById("bind_googlePrintsArea");
  if (!container || !siteData.feedbacksSection) return;
  container.innerHTML = "";

  const gRating = siteData.feedbacksSection.googleRating || {};
  let prints = gRating.prints || [];

  if (!Array.isArray(prints) || prints.length === 0) {
    const fallbackImg = gRating.realPrintUrl || "assets/print-review-google-real.png";
    prints = [{ id: 1, enabled: true, image: fallbackImg, caption: "Ficha Oficial no Google Maps" }];
  }

  const activePrints = prints.filter(p => p && p.enabled !== false && p.image);
  const gBox = document.getElementById("bind_googleRatingBox");
  if (gBox) {
    if (activePrints.length > 1) {
      gBox.classList.add("has-multiple-prints");
    } else {
      gBox.classList.remove("has-multiple-prints");
    }
  }

  if (activePrints.length === 0) {
    container.style.display = "none";
    return;
  }
  container.style.display = "flex";

  activePrints.forEach(p => {
    const card = document.createElement("div");
    card.className = "google-print-full-card";

    const captionHtml = p.caption ? `<div class="google-print-caption">${escapeHtml(p.caption)}</div>` : "";

    card.innerHTML = `
      <img src="${escapeHtml(p.image)}" alt="${escapeHtml(p.caption || 'Avaliação Oficial no Google')}" class="google-print-full-img" loading="eager">
      ${captionHtml}
    `;
    container.appendChild(card);
  });
}

function renderFeedbacksDOM() {
  const grid = document.getElementById("bind_feedbacksGrid");
  if (!grid || !siteData.feedbacksSection) return;
  grid.innerHTML = "";

  const items = siteData.feedbacksSection.items || [];
  let totalCount = 0;
  let imgCount = 0;
  let vidCount = 0;

  items.forEach(item => {
    if (item.enabled === false) return;
    totalCount++;
    if (item.type === "video") vidCount++;
    else imgCount++;

    const card = document.createElement("div");
    card.className = "feedback-card";
    card.dataset.type = item.type || "image";

    const author = item.author || "Associado SOS";
    const initials = author.split(" ").map(n => n[0]).filter(Boolean).slice(0, 2).join("").toUpperCase() || "AS";
    const cityVehicle = item.cityVehicle || "";
    const tag = item.tag || "Feedback Verificado";
    const comment = item.comment || "";
    const date = item.date || "";
    const rating = parseInt(item.rating) || 5;
    const stars = "★".repeat(Math.min(5, Math.max(1, rating)));

    let mediaHtml = "";
    if (item.type === "video") {
      const vidUrl = item.mediaUrl || "";
      if (vidUrl.includes("youtube.com") || vidUrl.includes("youtu.be") || vidUrl.includes("vimeo.com")) {
        let embedSrc = vidUrl;
        if (vidUrl.includes("watch?v=")) embedSrc = vidUrl.replace("watch?v=", "embed/");
        else if (vidUrl.includes("youtu.be/")) embedSrc = vidUrl.replace("youtu.be/", "www.youtube.com/embed/");
        mediaHtml = `
          <div class="feedback-media-container">
            <div class="feedback-video-wrapper feedback-video-embed">
              <iframe src="${escapeHtml(embedSrc)}" allowfullscreen loading="lazy"></iframe>
            </div>
          </div>
        `;
      } else if (vidUrl) {
        mediaHtml = `
          <div class="feedback-media-container">
            <div class="feedback-video-wrapper">
              <video src="${escapeHtml(vidUrl)}" controls playsinline preload="metadata" class="feedback-video-element" poster="${escapeHtml(item.mediaThumb || '')}"></video>
            </div>
          </div>
        `;
      }
    } else {
      const imgUrl = item.mediaUrl || "assets/print-feedback-whatsapp-1.png";
      mediaHtml = `
        <div class="feedback-media-container">
          <div class="feedback-print-wrapper" onclick="openFeedbackLightbox('${escapeHtml(imgUrl)}', '${escapeHtml(author)} - ${escapeHtml(cityVehicle)}')">
            <img src="${escapeHtml(imgUrl)}" alt="Print de ${escapeHtml(author)}" class="feedback-print-img" loading="lazy" onerror="this.onerror=null;this.src='assets/print-feedback-whatsapp-1.png';">
            <div class="feedback-zoom-pill">
              <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5"><circle cx="11" cy="11" r="8"></circle><line x1="21" y1="21" x2="16.65" y2="16.65"></line><line x1="11" y1="8" x2="11" y2="14"></line><line x1="8" y1="11" x2="14" y2="11"></line></svg>
              <span>Clique para ampliar o print</span>
            </div>
          </div>
        </div>
      `;
    }

    card.innerHTML = `
      <div class="feedback-card-header">
        <div class="feedback-author-box">
          <div class="feedback-avatar">${escapeHtml(initials)}</div>
          <div>
            <h4 class="feedback-author-name">${escapeHtml(author)}</h4>
            <div class="feedback-author-city">${escapeHtml(cityVehicle)}</div>
          </div>
        </div>
        <span class="feedback-tag-badge">${escapeHtml(tag)}</span>
      </div>

      <div class="feedback-stars-row">
        <div class="feedback-stars">${stars}</div>
        ${date ? `<span class="feedback-date">${escapeHtml(date)}</span>` : ""}
      </div>

      <p class="feedback-comment">${escapeHtml(comment)}</p>

      ${mediaHtml}
    `;

    grid.appendChild(card);
  });

  // Atualiza contadores dos filtros
  setText("bind_filterCountAll", totalCount);
  setText("bind_filterCountImage", imgCount);
  setText("bind_filterCountVideo", vidCount);

  initFeedbackFilters();
}

function initFeedbackFilters() {
  const container = document.getElementById("bind_feedbackFilters");
  if (!container) return;
  const btns = container.querySelectorAll(".feedback-filter-btn");

  btns.forEach(btn => {
    btn.onclick = () => {
      btns.forEach(b => b.classList.remove("active"));
      btn.classList.add("active");

      const filter = btn.dataset.filter;
      const cards = document.querySelectorAll(".feedback-card");

      cards.forEach(card => {
        if (filter === "all") {
          card.style.display = "";
        } else {
          card.style.display = card.dataset.type === filter ? "" : "none";
        }
      });
    };
  });
}

function openFeedbackLightbox(imgSrc, caption) {
  const lb = document.getElementById("feedbackLightbox");
  const img = document.getElementById("feedbackLightboxImg");
  const cap = document.getElementById("feedbackLightboxCaption");
  if (!lb || !img) return;

  img.src = imgSrc;
  if (cap) cap.textContent = caption || "";
  lb.classList.add("active");
  document.body.style.overflow = "hidden";
}

function closeFeedbackLightbox(e) {
  const lb = document.getElementById("feedbackLightbox");
  if (!lb) return;
  lb.classList.remove("active");
  document.body.style.overflow = "";
}

function renderFaqDOM() {
  const container = document.getElementById("bind_faqAccordion");
  if (!container || !siteData.faqs) return;
  container.innerHTML = "";

  siteData.faqs.forEach((faq, idx) => {
    const details = document.createElement("details");
    details.className = "faq-item";
    if (idx === 0) details.setAttribute("open", "");

    const q = faq.question || faq.q || "";
    const a = faq.answer || faq.a || "";

    details.innerHTML = `
      <summary class="faq-question">
        <span>${escapeHtml(q)}</span>
        <span class="faq-toggle-icon">+</span>
      </summary>
      <div class="faq-answer">
        <p>${escapeHtml(a)}</p>
      </div>
    `;
    container.appendChild(details);
  });
}

function renderFooterDOM() {
  const ft = siteData.footer || {};
  const gen = siteData.general || {};

  // Logo e Marca
  if (ft.logoUrl) {
    const logoEl = document.getElementById("bind_footerLogo");
    if (logoEl) logoEl.src = ft.logoUrl;
  }
  const slogan = ft.slogan || gen.slogan || "Mais que uma proteção, um cuidado!";
  setText("bind_footerSlogan", `“${slogan}”`);

  const desc = ft.text || "A SOS Proteção Veicular oferece segurança automotiva completa, sem burocracia, com assistência 24h e abrangência nacional. Cuidamos do seu patrimônio com a seriedade e o respeito que você merece.";
  setText("bind_footerText", desc);

  // Redes Sociais
  const igUrl = ft.instagramUrl || gen.instagramUrl;
  if (igUrl) setHref("bind_instagramLink", igUrl);

  const fbUrl = ft.facebookUrl || gen.facebookUrl;
  if (fbUrl) setHref("bind_facebookLink", fbUrl);

  const waNum = ft.whatsappNumber || gen.whatsappNumber || "559984228489";
  const waBaseUrl = `https://api.whatsapp.com/send?phone=${waNum}&text=Ol%C3%A1!%20Vim%20pelo%20site%20da%20SOS%20e%20gostaria%20de%20um%20atendimento.`;
  setHref("bind_footerWhatsappLink", waBaseUrl);
  setHref("bind_floatingWhatsappBtn", waBaseUrl);
  setHref("bind_mobileWhatsappBtn", waBaseUrl);
  setHref("bind_stickyWhatsappLink", waBaseUrl);

  // Coluna 2: Navegação
  if (ft.colNavTitle) setText("bind_footerColNavTitle", ft.colNavTitle);
  const navContainer = document.getElementById("bind_footerNavLinks");
  if (navContainer && Array.isArray(ft.navLinks) && ft.navLinks.length > 0) {
    navContainer.innerHTML = "";
    ft.navLinks.forEach(link => {
      const li = document.createElement("li");
      const a = document.createElement("a");
      a.href = link.url || "#";
      a.textContent = link.label || "";
      li.appendChild(a);
      navContainer.appendChild(li);
    });
  }

  // Coluna 3: Área do Associado
  if (ft.colMemberTitle) setText("bind_footerColMemberTitle", ft.colMemberTitle);
  const memberContainer = document.getElementById("bind_footerMemberLinks");
  if (memberContainer && Array.isArray(ft.memberLinks) && ft.memberLinks.length > 0) {
    memberContainer.innerHTML = "";
    ft.memberLinks.forEach(link => {
      const li = document.createElement("li");
      const a = document.createElement("a");
      a.textContent = link.label || "";
      if (link.isTrackingModal || (link.url && (link.url.includes("openTrackingModal") || link.url.includes("tracking")))) {
        a.href = "javascript:void(0)";
        a.onclick = () => { if (typeof openTrackingModal === "function") openTrackingModal(); };
      } else {
        a.href = link.url || "#";
      }
      li.appendChild(a);
      memberContainer.appendChild(li);
    });
  }

  // Coluna 4: Atendimento 24h
  if (ft.colContactTitle) setText("bind_footerColContactTitle", ft.colContactTitle);
  const ci = ft.contactItems || {};
  if (ci.emergencyLabel) setText("bind_footerEmergencyLabel", ci.emergencyLabel);
  const emPhone = ci.emergencyText || gen.emergencyPhone || "0800 591 0000";
  setText("bind_footerEmergency", emPhone);
  setHref("bind_footerEmergencyLink", ci.emergencyUrl || `tel:${cleanPhone(emPhone)}`);

  if (ci.whatsappLabel) setText("bind_footerWhatsappLabel", ci.whatsappLabel);
  const waDisp = ci.whatsappText || gen.whatsappDisplay || "(99) 98422-8489";
  setText("bind_footerWhatsappDisplay", waDisp);
  setHref("bind_footerWhatsappChatLink", ci.whatsappUrl || waBaseUrl);

  if (ci.emailLabel) setText("bind_footerEmailLabel", ci.emailLabel);
  const emText = ci.emailText || gen.email || "contato@sosabm.com.br";
  setText("bind_footerEmail", emText);
  setHref("bind_footerEmailLink", `mailto:${emText}`);

  if (ci.hqLabel) setText("bind_footerHqLabel", ci.hqLabel);
  if (ci.hqText) setText("bind_footerHq", ci.hqText);

  // Sub-rodapé
  if (ft.copyright) setText("bind_footerCopyright", ft.copyright);
  if (ft.legalDisclaimer) setText("bind_footerDisclaimer", ft.legalDisclaimer);
}

// ==========================================================================
// MENU FLUTUANTE DE CONTATOS RÁPIDOS & SPEED DIAL
// ==========================================================================
function getFloatingContactIcon(iconName) {
  switch (iconName) {
    case "phone":
      return `<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M22 16.92v3a2 2 0 0 1-2.18 2 19.79 19.79 0 0 1-8.63-3.07 19.5 19.5 0 0 1-6-6 19.79 19.79 0 0 1-3.07-8.67A2 2 0 0 1 4.11 2h3a2 2 0 0 1 2 1.72 12.84 12.84 0 0 0 .7 2.81 2 2 0 0 1-.45 2.11L8.09 9.91a16 16 0 0 0 6 6l1.27-1.27a2 2 0 0 1 2.11-.45 12.84 12.84 0 0 0 2.81.7A2 2 0 0 1 22 16.92z"/></svg>`;
    case "tracking":
      return `<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="10"></circle><path d="m4.93 4.93 4.24 4.24"></path><path d="m14.83 9.17 4.24-4.24"></path><path d="m14.83 14.83 4.24 4.24"></path><path d="m9.17 14.83-4.24 4.24"></path><circle cx="12" cy="12" r="4"></circle></svg>`;
    case "truck":
      return `<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><rect x="1" y="3" width="15" height="13"></rect><polygon points="16 8 20 8 23 11 23 16 16 16 16 8"></polygon><circle cx="5.5" cy="18.5" r="2.5"></circle><circle cx="18.5" cy="18.5" r="2.5"></circle></svg>`;
    case "shield":
      return `<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"></path></svg>`;
    case "file-text":
      return `<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"></path><polyline points="14 2 14 8 20 8"></polyline><line x1="16" y1="13" x2="8" y2="13"></line><line x1="16" y1="17" x2="8" y2="17"></line><polyline points="10 9 9 9 8 9"></polyline></svg>`;
    case "map-pin":
      return `<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M21 10c0 7-9 13-9 13s-9-6-9-13a9 9 0 0 1 18 0z"/><circle cx="12" cy="10" r="3"/></svg>`;
    case "mail":
      return `<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M4 4h16c1.1 0 2 .9 2 2v12c0 1.1-.9 2-2 2H4c-1.1 0-2-.9-2-2V6c0-1.1.9-2 2-2z"></path><polyline points="22,6 12,13 2,6"></polyline></svg>`;
    case "instagram":
      return `<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><rect x="2" y="2" width="20" height="20" rx="5" ry="5"></rect><path d="M16 11.37A4 4 0 1 1 12.63 8 4 4 0 0 1 16 11.37z"></path><line x1="17.5" y1="6.5" x2="17.51" y2="6.5"></line></svg>`;
    case "whatsapp":
    default:
      return `<svg viewBox="0 0 24 24" width="20" height="20" fill="currentColor"><path d="M.057 24l1.687-6.163c-1.041-1.804-1.588-3.849-1.587-5.946.003-6.556 5.338-11.891 11.893-11.891 3.181.001 6.167 1.24 8.413 3.488 2.245 2.248 3.481 5.236 3.48 8.414-.003 6.557-5.338 11.892-11.893 11.892-1.99-.001-3.951-.5-5.688-1.448l-6.305 1.654zm6.597-3.807c1.676.995 3.276 1.591 5.392 1.592 5.448 0 9.886-4.434 9.889-9.885.002-5.462-4.415-9.89-9.881-9.892-5.452 0-9.887 4.434-9.889 9.884-.001 2.225.651 3.891 1.746 5.634l-.999 3.648 3.742-.981zm11.387-5.464c-.074-.124-.272-.198-.57-.347-.297-.149-1.758-.868-2.031-.967-.272-.099-.47-.149-.669.149-.198.297-.768.967-.941 1.165-.173.198-.347.223-.644.074-.297-.149-1.255-.462-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.297-.347.446-.521.151-.172.2-.296.3-.495.099-.198.05-.372-.025-.521-.075-.148-.669-1.611-.916-2.206-.242-.579-.487-.501-.669-.51l-.57-.01c-.198 0-.52.074-.792.372s-1.04 1.016-1.04 2.479 1.065 2.876 1.213 3.074c.149.198 2.095 3.2 5.076 4.487.709.306 1.263.489 1.694.626.712.226 1.36.194 1.872.118.571-.085 1.758-.719 2.006-1.413.248-.695.248-1.29.173-1.414z"/></svg>`;
  }
}

function renderFloatingContactsDOM() {
  const fc = siteData.floatingContact || {};
  const wrapper = document.getElementById("floatingContactWrapper");
  if (!wrapper) return;

  if (fc.enabled === false) {
    wrapper.style.display = "none";
    return;
  }
  wrapper.style.display = "flex";

  const btn = document.getElementById("bind_floatingWhatsappBtn");
  if (btn) {
    if (fc.pulseAnimation === false) {
      btn.classList.add("no-pulse");
    } else {
      btn.classList.remove("no-pulse");
    }
  }

  setText("bind_floatingTooltip", fc.mainTooltip || "Atendimento Online");
  setText("bind_floatingMenuTitle", fc.menuTitle || "Canais de Atendimento SOS");
  setText("bind_floatingMenuSubtitle", fc.menuSubtitle || "Selecione o canal para atendimento imediato:");

  const listContainer = document.getElementById("floatingContactList");
  if (!listContainer) return;

  const contacts = Array.isArray(fc.contacts) ? fc.contacts.filter(c => c.enabled !== false) : [];
  setText("floatingBadgeCounter", String(contacts.length));

  listContainer.innerHTML = "";
  contacts.forEach(item => {
    const card = document.createElement("a");
    card.className = `floating-contact-card theme-${item.color || "green"}`;
    card.setAttribute("role", "button");

    if (item.actionType === "whatsapp") {
      const ph = item.phone || siteData.general?.whatsappNumber || "559984392186";
      const msg = encodeURIComponent(item.message || "Olá! Gostaria de um atendimento.");
      card.href = `https://api.whatsapp.com/send?phone=${ph}&text=${msg}`;
      card.target = "_blank";
      card.rel = "noopener noreferrer";
      card.addEventListener("click", () => toggleFloatingContactMenu(false));
    } else if (item.actionType === "tel") {
      const ph = item.phone || siteData.general?.emergencyPhone || "08005910000";
      card.href = `tel:${cleanPhone(ph)}`;
      card.addEventListener("click", () => toggleFloatingContactMenu(false));
    } else if (item.actionType === "tracking_modal") {
      card.href = "javascript:void(0)";
      card.addEventListener("click", (e) => {
        e.preventDefault();
        toggleFloatingContactMenu(false);
        if (typeof openTrackingModal === "function") openTrackingModal();
      });
    } else {
      card.href = item.phone || "#";
      card.addEventListener("click", () => toggleFloatingContactMenu(false));
    }

    card.innerHTML = `
      <div class="floating-contact-icon-box">
        ${getFloatingContactIcon(item.icon)}
      </div>
      <div class="floating-contact-info">
        <div class="floating-contact-title-row">
          <strong>${escapeHtml(item.title || "Atendimento")}</strong>
          ${item.badge ? `<span class="floating-contact-badge">${escapeHtml(item.badge)}</span>` : ""}
        </div>
        ${item.subtitle ? `<p>${escapeHtml(item.subtitle)}</p>` : ""}
      </div>
      <svg class="floating-contact-arrow" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round">
        <polyline points="9 18 15 12 9 6"></polyline>
      </svg>
    `;
    listContainer.appendChild(card);
  });
}

function toggleFloatingContactMenu(forceState) {
  const fc = siteData.floatingContact || {};
  const wrapper = document.getElementById("floatingContactWrapper");
  if (!wrapper) return;

  // Se o modo estiver configurado como direct, abre direto o WhatsApp
  if (fc.mode === "direct" && forceState !== false) {
    const waNum = fc.contacts?.[0]?.phone || siteData.general?.whatsappNumber || "559984392186";
    const waUrl = `https://api.whatsapp.com/send?phone=${waNum}&text=Ol%C3%A1!%20Vim%20pelo%20site%20da%20SOS%20e%20gostaria%20de%20um%20atendimento.`;
    window.open(waUrl, "_blank");
    return;
  }

  const btn = document.getElementById("bind_floatingWhatsappBtn");
  const menu = document.getElementById("floatingContactMenu");
  const isCurrentlyActive = wrapper.classList.contains("active");
  const shouldOpen = typeof forceState === "boolean" ? forceState : !isCurrentlyActive;

  if (shouldOpen) {
    wrapper.classList.add("active");
    if (btn) btn.setAttribute("aria-expanded", "true");
    if (menu) menu.setAttribute("aria-hidden", "false");
  } else {
    wrapper.classList.remove("active");
    if (btn) btn.setAttribute("aria-expanded", "false");
    if (menu) menu.setAttribute("aria-hidden", "true");
  }
}

// Fecha ao pressionar ESC
document.addEventListener("keydown", (e) => {
  if (e.key === "Escape") {
    toggleFloatingContactMenu(false);
  }
});

// ==========================================================================
// HERO SHOWCASE CARD (CARRO / MOTO)
// ==========================================================================
// ==========================================================================
// HERO SHOWCASE CARD (CARRO / MOTO COM TRANSIÇÃO AUTOMÁTICA ESTILO VÍDEO)
// ==========================================================================
let showcaseAutoTimer = null;
let isShowcasePaused = false;

function initHeroShowcase() {
  const card = document.getElementById("heroShowcaseCard") || document.querySelector(".showcase-card");
  const tabCarro = document.getElementById("tabShowcaseCarro");
  const tabMoto = document.getElementById("tabShowcaseMoto");

  if (tabCarro) {
    tabCarro.addEventListener("click", () => {
      updateHeroShowcase("carro");
      restartShowcaseTimer();
    });
  }

  if (tabMoto) {
    tabMoto.addEventListener("click", () => {
      updateHeroShowcase("moto");
      restartShowcaseTimer();
    });
  }

  // Pausa a troca automática enquanto o usuário passa o mouse para interagir
  if (card) {
    card.addEventListener("mouseenter", () => {
      isShowcasePaused = true;
    });
    card.addEventListener("mouseleave", () => {
      isShowcasePaused = false;
    });
  }

  const params = new URLSearchParams(window.location.search);
  if (params.get("veiculo") === "moto" || window.location.hash === "#moto") {
    currentCategory = "moto";
    updateHeroShowcase("moto");
  }

  startShowcaseTimer();
}

function startShowcaseTimer() {
  if (showcaseAutoTimer) {
    clearInterval(showcaseAutoTimer);
    showcaseAutoTimer = null;
  }

  const sc = siteData.hero?.showcase || siteData.showcase || {};
  if (sc.autoSwitch === false) return;

  const seconds = parseFloat(sc.intervalSeconds) || 3;
  const intervalMs = Math.max(1000, seconds * 1000);

  showcaseAutoTimer = setInterval(() => {
    if (isShowcasePaused) return;
    currentCategory = (currentCategory === "carro" ? "moto" : "carro");
    updateHeroShowcase(currentCategory);
  }, intervalMs);
}

function restartShowcaseTimer() {
  startShowcaseTimer();
}

function updateHeroShowcase(category) {
  currentCategory = category;
  const tabCarro = document.getElementById("tabShowcaseCarro");
  const tabMoto = document.getElementById("tabShowcaseMoto");
  const title = document.getElementById("showcaseCardTitle");
  const eyebrow = document.getElementById("showcaseCardEyebrow");
  const badgeTopText = document.getElementById("showcaseBadgeTopText");
  const badgeBottomText = document.getElementById("showcaseBadgeBottomText");
  const badgeTop = document.getElementById("showcaseBadgeTop");
  const badgeBottom = document.getElementById("showcaseBadgeBottom");
  const img = document.getElementById("showcaseVehicleImg");
  const btnPrim = document.getElementById("showcaseBtnPrimaryText");
  const btnSec = document.getElementById("showcaseBtnSecondaryText");
  const tagOficina = document.getElementById("showcaseCardOficina");

  if (tabCarro && tabMoto) {
    if (category === "carro") {
      tabCarro.classList.add("active");
      tabMoto.classList.remove("active");
      tabCarro.setAttribute("aria-selected", "true");
      tabMoto.setAttribute("aria-selected", "false");
    } else {
      tabMoto.classList.add("active");
      tabCarro.classList.remove("active");
      tabMoto.setAttribute("aria-selected", "true");
      tabCarro.setAttribute("aria-selected", "false");
    }
  }

  const sc = siteData.hero?.showcase || siteData.showcase;
  if (!sc) return;

  const item = (category === "carro" ? sc.car : sc.moto) || (sc[category]) || {};

  const eyeText = item.eyebrow || sc.cardTitle || "Proteção sob Medida";
  const titText = item.subtitle || (category === "carro" ? "Proteção Total para seu Carro" : "Proteção Completa para sua Moto");
  const pillTop = item.pillTop || item.badgeTop || (category === "carro" ? "▲ Rastreamento na palma da mão" : "▲ Guincho & Socorro 24h");
  const pillBottom = item.pillBottom || item.badgeBottom || (category === "carro" ? "✓ 100% FIPE Garantido" : "✓ Sem Análise de Perfil");
  const b1Text = item.btnPrimaryText || sc.btn1Text || "Iniciar Cotação Oficial no PowerCRM";
  const b2Text = item.btnSecondaryText || sc.btn2Text || "Ver Condição Especial do Mês";
  const imgSrc = item.image || (category === "carro" ? "assets/onix2020-plus-turbo-premiere-blue-6.png" : "assets/moto.png");

  // Tag por veículo independente
  const rawTag = (item.tag !== undefined && item.tag !== null)
    ? String(item.tag).trim()
    : (category === "carro" ? (sc.tag !== undefined ? String(sc.tag).trim() : "OFICINA PRÓPRIA") : "");
  const tagEnabledVal = item.tagEnabled !== undefined
    ? item.tagEnabled
    : (category === "carro" ? (sc.tagEnabled !== false) : false);

  const isTagVisible = tagEnabledVal && rawTag !== "";

  // Transições suaves e sincronizadas com fade sutil
  if (eyebrow) {
    eyebrow.style.opacity = "0";
    setTimeout(() => {
      eyebrow.textContent = eyeText;
      eyebrow.style.opacity = "1";
    }, 150);
  }

  if (tagOficina) {
    tagOficina.style.opacity = "0";
    setTimeout(() => {
      if (isTagVisible) {
        tagOficina.textContent = rawTag;
        tagOficina.style.display = "inline-block";
        tagOficina.style.opacity = "1";
      } else {
        tagOficina.textContent = "";
        tagOficina.style.display = "none";
      }
    }, 150);
  }

  if (title) {
    title.style.opacity = "0";
    setTimeout(() => {
      title.textContent = titText;
      title.style.opacity = "1";
    }, 150);
  }

  if (badgeTop) {
    badgeTop.style.opacity = "0";
    setTimeout(() => {
      if (badgeTopText) badgeTopText.textContent = pillTop;
      badgeTop.style.opacity = "1";
    }, 150);
  }

  if (badgeBottom) {
    badgeBottom.style.opacity = "0";
    setTimeout(() => {
      if (badgeBottomText) badgeBottomText.textContent = pillBottom;
      badgeBottom.style.opacity = "1";
    }, 150);
  }

  if (btnPrim && b1Text) {
    btnPrim.style.opacity = "0";
    setTimeout(() => {
      btnPrim.textContent = b1Text;
      btnPrim.style.opacity = "1";
    }, 150);
  }

  if (btnSec && b2Text) {
    btnSec.style.opacity = "0";
    setTimeout(() => {
      btnSec.textContent = b2Text;
      btnSec.style.opacity = "1";
    }, 150);
  }

  if (img && imgSrc) {
    img.style.opacity = "0";
    img.style.transform = "scale(0.94)";
    setTimeout(() => {
      img.src = imgSrc;
      img.style.opacity = "1";
      img.style.transform = "scale(1)";
    }, 150);
  }
}

// ==========================================================================
// SEÇÃO INTERATIVA DE PLANOS (EXATAMENTE COMO NO VÍDEO)
// ==========================================================================
function initPlansSection() {
  const btnPlanCarro = document.getElementById("btnPlanCarro");
  const btnPlanMoto = document.getElementById("btnPlanMoto");

  if (!btnPlanCarro || !btnPlanMoto) return;

  btnPlanCarro.addEventListener("click", () => {
    updatePlansView("carro", true);
  });

  btnPlanMoto.addEventListener("click", () => {
    updatePlansView("moto", true);
  });
}

function updatePlansView(category, syncHero = true) {
  currentCategory = category;
  const btnPlanCarro = document.getElementById("btnPlanCarro");
  const btnPlanMoto = document.getElementById("btnPlanMoto");
  const bannerTitle = document.getElementById("planBannerTitle");
  const bannerSubtitle = document.getElementById("planBannerSubtitle");
  const bannerBtnText = document.getElementById("planBannerBtnText");
  const bannerImg = document.getElementById("planBannerImg");

  if (!btnPlanCarro || !btnPlanMoto) return;

  if (category === "carro") {
    btnPlanCarro.classList.add("active");
    btnPlanMoto.classList.remove("active");
    btnPlanCarro.setAttribute("aria-selected", "true");
    btnPlanMoto.setAttribute("aria-selected", "false");
  } else {
    btnPlanMoto.classList.add("active");
    btnPlanCarro.classList.remove("active");
    btnPlanMoto.setAttribute("aria-selected", "true");
    btnPlanCarro.setAttribute("aria-selected", "false");
  }

  const plansGroup = siteData.plans || siteData.planos;
  if (plansGroup && plansGroup[category]) {
    const data = plansGroup[category];
    const bTitle = data.title || data.bannerTitle || (category === "carro" ? "PARA SEU CARRO" : "PARA SUA MOTO");
    const bSub = data.subtitle || data.bannerSubtitle || "CONFIRA NOSSA TABELA COMPLETA!";
    const bBtn = data.ctaBtnText || data.bannerBtnText || "COTAR AGORA MESMO";
    const bImg = category === "carro" ? "assets/onix2020-plus-turbo-premiere-blue-6.png" : "assets/moto.png";

    if (bannerTitle) bannerTitle.textContent = bTitle;
    if (bannerSubtitle) bannerSubtitle.textContent = bSub;
    if (bannerBtnText) bannerBtnText.textContent = bBtn;

    if (bannerImg) {
      bannerImg.style.opacity = "0";
      setTimeout(() => {
        bannerImg.src = bImg;
        bannerImg.style.opacity = "1";
      }, 120);
    }

    // Renderiza os 3 cards amarelos
    renderPlanCards(category);
  }

  if (syncHero) {
    updateHeroShowcase(category);
  }
}

function updateCardBadge(cardId, badgeId, badgeText) {
  const card = document.getElementById(cardId);
  const badge = document.getElementById(badgeId);
  const cleanBadge = (badgeText !== undefined && badgeText !== null) ? String(badgeText).trim() : "";

  if (badge) {
    if (cleanBadge) {
      badge.textContent = cleanBadge;
      badge.style.display = "block";
    } else {
      badge.textContent = "";
      badge.style.display = "none";
    }
  }

  if (card) {
    if (cleanBadge) {
      card.classList.add("featured");
    } else {
      card.classList.remove("featured");
    }
  }
}

function renderPlanCards(category) {
  const plansGroup = siteData.plans || siteData.planos;
  if (!plansGroup || !plansGroup[category]) return;
  const data = plansGroup[category];

  // Caso seja formato novo com array `items`
  if (data.items && Array.isArray(data.items)) {
    const items = data.items;
    if (items[0]) {
      setText("card1Title", items[0].title);
      setText("card1Sub", items[0].subtitle);
      updateCardBadge("planCard1", "card1Badge", items[0].badge);
      renderChecklist("card1List", items[0].features);
    }
    if (items[1]) {
      setText("card2Title", items[1].title);
      setText("card2Sub", items[1].subtitle);
      updateCardBadge("planCard2", "card2Badge", items[1].badge);
      renderChecklist("card2List", items[1].features);
    }
    if (items[2]) {
      setText("card3Title", items[2].title);
      setText("card3Sub", items[2].subtitle);
      updateCardBadge("planCard3", "card3Badge", items[2].badge);
      renderChecklist("card3List", items[2].features);
    }
    return;
  }

  // Caso seja formato legado
  if (data.card1) {
    setText("card1Title", data.card1.name);
    setText("card1Sub", data.card1.tagline);
    updateCardBadge("planCard1", "card1Badge", data.card1.badge);
    renderChecklist("card1List", data.card1.items);
  }
  if (data.card2) {
    setText("card2Title", data.card2.name);
    setText("card2Sub", data.card2.tagline);
    updateCardBadge("planCard2", "card2Badge", data.card2.badge);
    renderChecklist("card2List", data.card2.items);
  }
  if (data.card3) {
    setText("card3Title", data.card3.name);
    setText("card3Sub", data.card3.tagline);
    updateCardBadge("planCard3", "card3Badge", data.card3.badge);
    renderChecklist("card3List", data.card3.items);
  }
}

function renderChecklist(elementId, items) {
  const container = document.getElementById(elementId);
  if (!container || !items) return;

  container.innerHTML = "";
  items.forEach(item => {
    const li = document.createElement("li");
    const isIncluded = item.included !== undefined ? item.included : item.active;
    const nameText = item.name !== undefined ? item.name : item.text;

    if (!isIncluded) {
      li.classList.add("disabled");
    }

    const checkIcon = document.createElement("span");
    checkIcon.className = "item-check";
    checkIcon.textContent = isIncluded ? "✓" : "–";

    const textSpan = document.createElement("span");
    textSpan.textContent = nameText;

    li.appendChild(checkIcon);
    li.appendChild(textSpan);
    container.appendChild(li);
  });
}

// ==========================================================================
// MODAL DE COTAÇÃO RÁPIDA & CONDIÇÃO ESPECIAL
// ==========================================================================
function openPlanQuoteModal(planName) {
  const modal = document.getElementById("quoteModal");
  const modalTitle = document.getElementById("modalPlanTitle");
  const modalDesc = document.getElementById("modalPlanDesc");
  const modalEstVal = document.getElementById("modalEstimateVal");
  const modalEstBox = document.getElementById("modalEstimateBox");
  const waBtn = document.getElementById("modalWhatsappDirectBtn");

  if (!modal) return;

  const catName = currentCategory === "carro" ? "Carro" : "Moto";
  modalTitle.textContent = `Plano ${planName} (${catName})`;
  modalDesc.textContent = `Receba agora a cotação oficial no PowerCRM com 4 revisões anuais e guincho 24h.`;

  if (modalEstBox) modalEstBox.style.display = "none";

  const waNum = siteData.general?.whatsappNumber || "559984392186";
  const msg = `Ol%C3%A1!%20Vim%20pelo%20site%20da%20SOS%20e%20gostaria%20de%20receber%20a%20cota%C3%A7%C3%A3o%20do%20plano%20*${encodeURIComponent(planName)}*%20para%20o%20meu%20*${catName}*.`;
  if (waBtn) waBtn.href = `https://api.whatsapp.com/send?phone=${waNum}&text=${msg}`;

  modal.classList.add("open");
}

function openConditionModal() {
  const modal = document.getElementById("quoteModal");
  const modalTitle = document.getElementById("modalPlanTitle");
  const modalDesc = document.getElementById("modalPlanDesc");
  const modalEstBox = document.getElementById("modalEstimateBox");
  const waBtn = document.getElementById("modalWhatsappDirectBtn");

  if (!modal) return;

  modalTitle.textContent = "Condição Especial do Mês SOS";
  modalDesc.textContent = "Garanta sua proteção com oficina própria, 4 revisões grátis e desconto exclusivo no combustível!";
  if (modalEstBox) modalEstBox.style.display = "none";

  const waNum = siteData.general?.whatsappNumber || "559984392186";
  const msg = `Ol%C3%A1!%20Vim%20pelo%20site%20da%20SOS%20e%20quero%20saber%20qual%20%C3%A9%20a%20*Condi%C3%A7%C3%A3o%20Especial%20deste%20M%C3%AAs*!`;
  if (waBtn) waBtn.href = `https://api.whatsapp.com/send?phone=${waNum}&text=${msg}`;

  modal.classList.add("open");
}

function closeQuoteModal() {
  const modal = document.getElementById("quoteModal");
  if (modal) modal.classList.remove("open");
}

window.addEventListener("click", (e) => {
  const modal = document.getElementById("quoteModal");
  if (e.target === modal) {
    closeQuoteModal();
  }
});

// ==========================================================================
// CENTRAL DE RASTREAMENTO VEICULAR 24H (MODAL POR BASE)
// ==========================================================================

function openTrackingModal() {
  renderTrackingModalDOM();
  const modal = document.getElementById("trackingModal");
  if (modal) {
    modal.classList.add("open");
    document.body.style.overflow = "hidden";
  }
}

function closeTrackingModal() {
  const modal = document.getElementById("trackingModal");
  if (modal) {
    modal.classList.remove("open");
    document.body.style.overflow = "";
  }
}

function closeTrackingModalOnBackdrop(e) {
  if (e.target && e.target.id === "trackingModal") {
    closeTrackingModal();
  }
}

window.addEventListener("keydown", (e) => {
  if (e.key === "Escape") {
    closeTrackingModal();
  }
});

function renderTrackingModalDOM() {
  const trk = siteData.trackingSection || {};
  
  // Atualiza textos do cabeçalho do modal
  if (trk.badge) setText("bind_trackingBadgeText", trk.badge);
  if (trk.title) setText("trackingModalTitle", trk.title);
  if (trk.subtitle) setText("bind_trackingSubtitle", trk.subtitle);

  // Atualiza rodapé do modal (app mobile)
  const appFooter = trk.appFooter || {};
  const footerBox = document.getElementById("bind_trackingAppFooterBox");
  if (footerBox) {
    if (appFooter.enabled === false) {
      footerBox.style.display = "none";
    } else {
      footerBox.style.display = "";
      if (appFooter.title) setText("bind_trackingAppTitle", appFooter.title);
      if (appFooter.subtitle) setText("bind_trackingAppSubtitle", appFooter.subtitle);
      if (appFooter.playStoreUrl) setHref("bind_trackingPlayStoreLink", appFooter.playStoreUrl);
      if (appFooter.appStoreUrl) setHref("bind_trackingAppStoreLink", appFooter.appStoreUrl);
    }
  }

  const grid = document.getElementById("trackingBasesGrid");
  if (!grid) return;
  grid.innerHTML = "";

  const items = trk.items && trk.items.length > 0 ? trk.items : (siteData.bases || []);
  const activeItems = items.filter(b => b.enabled !== false);

  if (activeItems.length === 0) {
    grid.innerHTML = `<p style="grid-column: 1/-1; text-align: center; color: #8da4cb; padding: 20px;">Nenhuma base de rastreamento cadastrada no momento.</p>`;
    return;
  }

  activeItems.forEach(item => {
    const city = item.city || "Unidade SOS";
    const tag = item.tag || "Base Regional";
    const phone = item.phone || "0800 591 0000";
    const desc = item.desc || "Acesse o sistema de rastreamento e telemetria veicular desta unidade.";
    const trackingUrl = item.url || item.trackingUrl || "http://sis.sosrastrear.com.br/";
    const trackingBtnText = item.btnText || item.trackingBtnText || "Acessar Rastreamento";

    const card = document.createElement("div");
    card.className = "tracking-base-card";
    card.innerHTML = `
      <div>
        <div class="tracking-base-top-row">
          <span class="tracking-base-badge-tag">${escapeHtml(tag)}</span>
          <div class="tracking-base-card-phone">
            <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2"><path d="M22 16.92v3a2 2 0 0 1-2.18 2 19.79 19.79 0 0 1-8.63-3.07 19.5 19.5 0 0 1-6-6 19.79 19.79 0 0 1-3.07-8.67A2 2 0 0 1 4.11 2h3a2 2 0 0 1 2 1.72 12.84 12.84 0 0 0 .7 2.81 2 2 0 0 1-.45 2.11L8.09 9.91a16 16 0 0 0 6 6l1.27-1.27a2 2 0 0 1 2.11-.45 12.84 12.84 0 0 0 2.81.7A2 2 0 0 1 22 16.92z"/></svg>
            <span>${escapeHtml(phone)}</span>
          </div>
        </div>
        <h4 class="tracking-base-card-city">${escapeHtml(city)}</h4>
        <p class="tracking-base-card-desc" style="margin-top: 8px;">${escapeHtml(desc)}</p>
      </div>

      <div style="margin-top: 14px;">
        <a href="${escapeHtml(trackingUrl)}" target="_blank" rel="noopener noreferrer" class="btn-access-tracking" title="Acessar Sistema de Rastreamento de ${escapeHtml(city)}">
          <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5"><circle cx="12" cy="12" r="10"></circle><path d="m4.93 4.93 4.24 4.24"></path><path d="m14.83 9.17 4.24-4.24"></path><path d="m14.83 14.83 4.24 4.24"></path><path d="m9.17 14.83-4.24 4.24"></path><circle cx="12" cy="12" r="4"></circle></svg>
          <span>${escapeHtml(trackingBtnText)}</span>
          <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5"><path d="M18 13v6a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h6"></path><polyline points="15 3 21 3 21 9"></polyline><line x1="10" y1="14" x2="21" y2="3"></line></svg>
        </a>
      </div>
    `;
    grid.appendChild(card);
  });
}

// ==========================================================================
// SIMULADOR & ENVIO DE COTAÇÃO PELO WHATSAPP (POWERCRM FORMAT)
// ==========================================================================

const FIPE_BRANDS_CATALOG = {
  Carro: [{"name": "Fiat", "code": "21"}, {"name": "Chevrolet", "code": "23"}, {"name": "Volkswagen", "code": "59"}, {"name": "Toyota", "code": "56"}, {"name": "Hyundai", "code": "26"}, {"name": "Honda", "code": "25"}, {"name": "Renault", "code": "48"}, {"name": "Ford", "code": "22"}, {"name": "Jeep", "code": "29"}, {"name": "Nissan", "code": "43"}, {"name": "BYD", "code": "238"}, {"name": "GWM", "code": "240"}, {"name": "Caoa Chery", "code": "245"}, {"name": "Peugeot", "code": "44"}, {"name": "Citroën", "code": "13"}, {"name": "Mitsubishi", "code": "41"}, {"name": "BMW", "code": "7"}, {"name": "Mercedes-Benz", "code": "39"}, {"name": "Audi", "code": "6"}, {"name": "Volvo", "code": "58"}, {"name": "Kia", "code": "31"}, {"name": "RAM", "code": "185"}, {"name": "Land Rover", "code": "33"}, {"name": "Suzuki", "code": "54"}, {"name": "Porsche", "code": "47"}, {"name": "Troller", "code": "57"}, {"name": "JAC", "code": "177"}, {"name": "Mini", "code": "163"}, {"name": "AM Gen", "code": "4"}, {"name": "ARROW", "code": "269"}, {"name": "ASTON MARTIN", "code": "189"}, {"name": "Acura", "code": "1"}, {"name": "Agrale", "code": "2"}, {"name": "Alfa Romeo", "code": "3"}, {"name": "Asia Motors", "code": "5"}, {"name": "BRM", "code": "8"}, {"name": "Baby", "code": "207"}, {"name": "Bugre", "code": "123"}, {"name": "CAB Motors", "code": "236"}, {"name": "CBT Jipe", "code": "11"}, {"name": "CHANA", "code": "136"}, {"name": "CHANGAN", "code": "182"}, {"name": "Cadillac", "code": "10"}, {"name": "Caoa Changan", "code": "265"}, {"name": "Caoa Chery/Chery", "code": "161"}, {"name": "Chrysler", "code": "12"}, {"name": "Cross Lander", "code": "14"}, {"name": "D2D Motors", "code": "241"}, {"name": "DFSK", "code": "246"}, {"name": "Daewoo", "code": "15"}, {"name": "Daihatsu", "code": "16"}, {"name": "Denza", "code": "263"}, {"name": "Dodge", "code": "17"}, {"name": "EFFA", "code": "147"}, {"name": "Engesa", "code": "18"}, {"name": "Envemo", "code": "19"}, {"name": "FEVER", "code": "249"}, {"name": "FOTON", "code": "190"}, {"name": "Ferrari", "code": "20"}, {"name": "Fibravan", "code": "149"}, {"name": "Fyber", "code": "170"}, {"name": "GAC", "code": "254"}, {"name": "GEELY", "code": "199"}, {"name": "GREAT WALL", "code": "153"}, {"name": "Gurgel", "code": "24"}, {"name": "HAFEI", "code": "152"}, {"name": "HITECH ELECTRIC", "code": "214"}, {"name": "IVECO", "code": "208"}, {"name": "Isuzu", "code": "27"}, {"name": "JINBEI", "code": "154"}, {"name": "JPX", "code": "30"}, {"name": "Jaecoo", "code": "251"}, {"name": "Jaguar", "code": "28"}, {"name": "Jetour", "code": "264"}, {"name": "LAMBORGHINI", "code": "171"}, {"name": "LIFAN", "code": "168"}, {"name": "LOBINI", "code": "127"}, {"name": "Lada", "code": "32"}, {"name": "Leapmotor", "code": "260"}, {"name": "Lexus", "code": "34"}, {"name": "Lotus", "code": "35"}, {"name": "MG", "code": "167"}, {"name": "MINI", "code": "156"}, {"name": "Mahindra", "code": "140"}, {"name": "Maserati", "code": "36"}, {"name": "Matra", "code": "37"}, {"name": "Mazda", "code": "38"}, {"name": "Mclaren", "code": "211"}, {"name": "Mercury", "code": "40"}, {"name": "Miura", "code": "42"}, {"name": "NETA", "code": "250"}, {"name": "Omoda", "code": "252"}, {"name": "Plymouth", "code": "45"}, {"name": "Pontiac", "code": "46"}, {"name": "RELY", "code": "186"}, {"name": "Rolls-Royce", "code": "195"}, {"name": "Rover", "code": "49"}, {"name": "SERES", "code": "247"}, {"name": "SHINERAY", "code": "183"}, {"name": "SSANGYONG", "code": "125"}, {"name": "Saab", "code": "50"}, {"name": "Saturn", "code": "51"}, {"name": "Seat", "code": "52"}, {"name": "Suzuki", "code": "55"}, {"name": "TAC", "code": "165"}, {"name": "Walk", "code": "120"}, {"name": "ZEEKR", "code": "253"}, {"name": "smart", "code": "157"}, {"name": "Outra Marca", "code": "outro"}],
  Moto: [{"name": "Honda", "code": "80"}, {"name": "Yamaha", "code": "101"}, {"name": "Shineray", "code": "134"}, {"name": "Suzuki", "code": "99"}, {"name": "BMW", "code": "67"}, {"name": "Kawasaki", "code": "85"}, {"name": "Royal Enfield", "code": "192"}, {"name": "Haojue", "code": "172"}, {"name": "Triumph", "code": "100"}, {"name": "Bajaj", "code": "210"}, {"name": "Dafra", "code": "73"}, {"name": "Harley-Davidson", "code": "77"}, {"name": "Ducati", "code": "74"}, {"name": "Vespa", "code": "106"}, {"name": "KTM", "code": "86"}, {"name": "ADLY", "code": "60"}, {"name": "AGRALE", "code": "61"}, {"name": "AMAZONAS", "code": "131"}, {"name": "APRILIA", "code": "62"}, {"name": "ATALA", "code": "63"}, {"name": "AVELLOZ", "code": "216"}, {"name": "BAJAJ", "code": "64"}, {"name": "BEE", "code": "205"}, {"name": "BETA", "code": "65"}, {"name": "BIMOTA", "code": "66"}, {"name": "BRANDY", "code": "68"}, {"name": "BRAVA", "code": "130"}, {"name": "BRP", "code": "150"}, {"name": "BUELL", "code": "117"}, {"name": "BUENO", "code": "155"}, {"name": "BULL", "code": "212"}, {"name": "Benelli", "code": "162"}, {"name": "CAGIVA", "code": "70"}, {"name": "CALOI", "code": "71"}, {"name": "CFMOTO", "code": "266"}, {"name": "DAELIM", "code": "72"}, {"name": "DAFRA", "code": "145"}, {"name": "DAYANG", "code": "137"}, {"name": "DAYUN", "code": "142"}, {"name": "EMME", "code": "75"}, {"name": "FEVER", "code": "248"}, {"name": "FOX", "code": "132"}, {"name": "FUSCO MOTOSEGURA", "code": "209"}, {"name": "FYM", "code": "128"}, {"name": "GARINNI", "code": "143"}, {"name": "GAS GAS", "code": "76"}, {"name": "GREEN", "code": "133"}, {"name": "HAOBAO", "code": "138"}, {"name": "HAOJUE", "code": "203"}, {"name": "HARTFORD", "code": "78"}, {"name": "HERO", "code": "79"}, {"name": "HUSABERG", "code": "81"}, {"name": "HUSQVARNA", "code": "82"}, {"name": "Hisun", "code": "261"}, {"name": "INDIAN", "code": "202"}, {"name": "IROS", "code": "158"}, {"name": "JIAPENG VOLCANO", "code": "141"}, {"name": "JOHNNYPAG", "code": "174"}, {"name": "JONNY", "code": "151"}, {"name": "KAHENA", "code": "129"}, {"name": "KASINSKI", "code": "118"}, {"name": "KTM", "code": "87"}, {"name": "KYMCO", "code": "204"}, {"name": "L'AQUILA", "code": "88"}, {"name": "LANDUM", "code": "159"}, {"name": "LAVRALE", "code": "89"}, {"name": "LERIVO", "code": "139"}, {"name": "LEVA", "code": "258"}, {"name": "LIFAN", "code": "178"}, {"name": "Lon-V", "code": "148"}, {"name": "MAGRÃO TRICICLOS", "code": "175"}, {"name": "MIZA", "code": "126"}, {"name": "MOTO GUZZI", "code": "90"}, {"name": "MOTOCAR", "code": "201"}, {"name": "MOTOMORINI", "code": "255"}, {"name": "MOTORINO", "code": "200"}, {"name": "MRX", "code": "160"}, {"name": "MV AGUSTA", "code": "91"}, {"name": "MVK", "code": "92"}, {"name": "Malaguti", "code": "146"}, {"name": "Mobílli", "code": "259"}, {"name": "NIU", "code": "239"}, {"name": "ORCA", "code": "93"}, {"name": "PEGASSI", "code": "164"}, {"name": "PEUGEOT", "code": "94"}, {"name": "PIAGGIO", "code": "95"}, {"name": "REGAL RAPTOR", "code": "173"}, {"name": "RIGUETE", "code": "198"}, {"name": "SANYANG", "code": "96"}, {"name": "SBM", "code": "262"}, {"name": "SIAMOTO", "code": "97"}, {"name": "SUNDOWN", "code": "98"}, {"name": "SUPER SOCO", "code": "237"}, {"name": "SWM", "code": "267"}, {"name": "TARGOS", "code": "176"}, {"name": "TIGER", "code": "187"}, {"name": "TRAXX", "code": "119"}, {"name": "VAMMO", "code": "270"}, {"name": "VENTO", "code": "180"}, {"name": "VESPA", "code": "256"}, {"name": "VOGE", "code": "268"}, {"name": "VOLTZ", "code": "215"}, {"name": "Ventane Motors", "code": "244"}, {"name": "WATTS", "code": "243"}, {"name": "WUYANG", "code": "135"}, {"name": "ZONTES", "code": "242"}, {"name": "byCristo", "code": "69"}, {"name": "Outra Marca", "code": "outro"}]
};

const SIMULATOR_YEARS_LIST = [
  "Zero KM",
  "2027", "2026", "2025", "2024", "2023", "2022", "2021", "2020",
  "2019", "2018", "2017", "2016", "2015", "2014", "2013", "2012",
  "2011", "2010", "2009", "2008", "2007", "2006", "2005", "2004",
  "2003", "2002", "2001", "2000", "1999 ou anterior"
];

const SIMULATOR_STATES_LIST = [
  { uf: "AC", name: "Acre" },
  { uf: "AL", name: "Alagoas" },
  { uf: "AP", name: "Amapá" },
  { uf: "AM", name: "Amazonas" },
  { uf: "BA", name: "Bahia" },
  { uf: "CE", name: "Ceará" },
  { uf: "DF", name: "Distrito Federal" },
  { uf: "ES", name: "Espírito Santo" },
  { uf: "GO", name: "Goiás" },
  { uf: "MA", name: "Maranhão" },
  { uf: "MT", name: "Mato Grosso" },
  { uf: "MS", name: "Mato Grosso do Sul" },
  { uf: "MG", name: "Minas Gerais" },
  { uf: "PA", name: "Pará" },
  { uf: "PB", name: "Paraíba" },
  { uf: "PR", name: "Paraná" },
  { uf: "PE", name: "Pernambuco" },
  { uf: "PI", name: "Piauí" },
  { uf: "RJ", name: "Rio de Janeiro" },
  { uf: "RN", name: "Rio Grande do Norte" },
  { uf: "RS", name: "Rio Grande do Sul" },
  { uf: "RO", name: "Rondônia" },
  { uf: "RR", name: "Roraima" },
  { uf: "SC", name: "Santa Catarina" },
  { uf: "SP", name: "São Paulo" },
  { uf: "SE", name: "Sergipe" },
  { uf: "TO", name: "Tocantins" }
];

const SIMULATOR_LOCAL_CITIES = {
  MA: ["Afonso Cunha", "Alcântara", "Aldeias Altas", "Altamira do Maranhão", "Alto Alegre do Maranhão", "Alto Alegre do Pindaré", "Alto Parnaíba", "Amapá do Maranhão", "Amarante do Maranhão", "Anajatuba", "Anapurus", "Apicum-Açu", "Araguanã", "Araioses", "Arame", "Arari", "Axixá", "Açailândia", "Bacabal", "Bacabeira", "Bacuri", "Bacurituba", "Balsas", "Barra do Corda", "Barreirinhas", "Barão de Grajaú", "Bela Vista do Maranhão", "Belágua", "Benedito Leite", "Bequimão", "Bernardo do Mearim", "Boa Vista do Gurupi", "Bom Jardim", "Bom Jesus das Selvas", "Bom Lugar", "Brejo", "Brejo de Areia", "Buriti", "Buriti Bravo", "Buriticupu", "Buritirana", "Cachoeira Grande", "Cajapió", "Cajari", "Campestre do Maranhão", "Cantanhede", "Capinzal do Norte", "Carolina", "Carutapera", "Caxias", "Cedral", "Central do Maranhão", "Centro Novo do Maranhão", "Centro do Guilherme", "Chapadinha", "Cidelândia", "Codó", "Coelho Neto", "Colinas", "Conceição do Lago-Açu", "Coroatá", "Cururupu", "Cândido Mendes", "Davinópolis", "Dom Pedro", "Duque Bacelar", "Esperantinópolis", "Estreito", "Feira Nova do Maranhão", "Fernando Falcão", "Formosa da Serra Negra", "Fortaleza dos Nogueiras", "Fortuna", "Godofredo Viana", "Gonçalves Dias", "Governador Archer", "Governador Edison Lobão", "Governador Eugênio Barros", "Governador Luiz Rocha", "Governador Newton Bello", "Governador Nunes Freire", "Grajaú", "Graça Aranha", "Guimarães", "Humberto de Campos", "Icatu", "Igarapé Grande", "Igarapé do Meio", "Imperatriz", "Itaipava do Grajaú", "Itapecuru Mirim", "Itinga do Maranhão", "Jatobá", "Jenipapo dos Vieiras", "Joselândia", "João Lisboa", "Junco do Maranhão", "Lago Verde", "Lago da Pedra", "Lago do Junco", "Lago dos Rodrigues", "Lagoa Grande do Maranhão", "Lagoa do Mato", "Lajeado Novo", "Lima Campos", "Loreto", "Luís Domingues", "Magalhães de Almeida", "Maracaçumé", "Marajá do Sena", "Maranhãozinho", "Mata Roma", "Matinha", "Matões", "Matões do Norte", "Milagres do Maranhão", "Mirador", "Miranda do Norte", "Mirinzal", "Montes Altos", "Monção", "Morros", "Nina Rodrigues", "Nova Colinas", "Nova Iorque", "Nova Olinda do Maranhão", "Olho d'Água das Cunhãs", "Olinda Nova do Maranhão", "Palmeirândia", "Paraibano", "Parnarama", "Passagem Franca", "Pastos Bons", "Paulino Neves", "Paulo Ramos", "Paço do Lumiar", "Pedreiras", "Pedro do Rosário", "Penalva", "Peri Mirim", "Peritoró", "Pindaré-Mirim", "Pinheiro", "Pio XII", "Pirapemas", "Porto Franco", "Porto Rico do Maranhão", "Poção de Pedras", "Presidente Dutra", "Presidente Juscelino", "Presidente Médici", "Presidente Sarney", "Presidente Vargas", "Primeira Cruz", "Raposa", "Riachão", "Ribamar Fiquene", "Rosário", "Sambaíba", "Santa Filomena do Maranhão", "Santa Helena", "Santa Inês", "Santa Luzia", "Santa Luzia do Paruá", "Santa Quitéria do Maranhão", "Santa Rita", "Santana do Maranhão", "Santo Amaro do Maranhão", "Santo Antônio dos Lopes", "Satubinha", "Senador Alexandre Costa", "Senador La Rocque", "Serrano do Maranhão", "Sucupira do Norte", "Sucupira do Riachão", "São Benedito do Rio Preto", "São Bento", "São Bernardo", "São Domingos do Azeitão", "São Domingos do Maranhão", "São Francisco do Brejão", "São Francisco do Maranhão", "São Félix de Balsas", "São José de Ribamar", "São José dos Basílios", "São João Batista", "São João do Carú", "São João do Paraíso", "São João do Soter", "São João dos Patos", "São Luís", "São Luís Gonzaga do Maranhão", "São Mateus do Maranhão", "São Pedro da Água Branca", "São Pedro dos Crentes", "São Raimundo das Mangabeiras", "São Raimundo do Doca Bezerra", "São Roberto", "São Vicente Ferrer", "Sítio Novo", "Tasso Fragoso", "Timbiras", "Timon", "Trizidela do Vale", "Tufilândia", "Tuntum", "Turiaçu", "Turilândia", "Tutóia", "Urbano Santos", "Vargem Grande", "Viana", "Vila Nova dos Martírios", "Vitorino Freire", "Vitória do Mearim", "Zé Doca", "Água Doce do Maranhão"],
  TO: ["Abreulândia", "Aguiarnópolis", "Aliança do Tocantins", "Almas", "Alvorada", "Ananás", "Angico", "Aparecida do Rio Negro", "Aragominas", "Araguacema", "Araguanã", "Araguatins", "Araguaçu", "Araguaína", "Arapoema", "Arraias", "Augustinópolis", "Aurora do Tocantins", "Axixá do Tocantins", "Babaçulândia", "Bandeirantes do Tocantins", "Barra do Ouro", "Barrolândia", "Bernardo Sayão", "Bom Jesus do Tocantins", "Brasilândia do Tocantins", "Brejinho de Nazaré", "Buriti do Tocantins", "Cachoeirinha", "Campos Lindos", "Cariri do Tocantins", "Carmolândia", "Carrasco Bonito", "Caseara", "Centenário", "Chapada da Natividade", "Chapada de Areia", "Colinas do Tocantins", "Colméia", "Combinado", "Conceição do Tocantins", "Couto Magalhães", "Cristalândia", "Crixás do Tocantins", "Darcinópolis", "Dianópolis", "Divinópolis do Tocantins", "Dois Irmãos do Tocantins", "Dueré", "Esperantina", "Figueirópolis", "Filadélfia", "Formoso do Araguaia", "Fátima", "Goianorte", "Goiatins", "Guaraí", "Gurupi", "Ipueiras", "Itacajá", "Itaguatins", "Itapiratins", "Itaporã do Tocantins", "Jaú do Tocantins", "Juarina", "Lagoa da Confusão", "Lagoa do Tocantins", "Lajeado", "Lavandeira", "Lizarda", "Luzinópolis", "Marianópolis do Tocantins", "Mateiros", "Maurilândia do Tocantins", "Miracema do Tocantins", "Miranorte", "Monte Santo do Tocantins", "Monte do Carmo", "Muricilândia", "Natividade", "Nazaré", "Nova Olinda", "Nova Rosalândia", "Novo Acordo", "Novo Alegre", "Novo Jardim", "Oliveira de Fátima", "Palmas", "Palmeirante", "Palmeiras do Tocantins", "Palmeirópolis", "Paranã", "Paraíso do Tocantins", "Pau D'Arco", "Pedro Afonso", "Peixe", "Pequizeiro", "Pindorama do Tocantins", "Piraquê", "Pium", "Ponte Alta do Bom Jesus", "Ponte Alta do Tocantins", "Porto Alegre do Tocantins", "Porto Nacional", "Praia Norte", "Presidente Kennedy", "Pugmil", "Recursolândia", "Riachinho", "Rio Sono", "Rio da Conceição", "Rio dos Bois", "Sampaio", "Sandolândia", "Santa Fé do Araguaia", "Santa Maria do Tocantins", "Santa Rita do Tocantins", "Santa Rosa do Tocantins", "Santa Tereza do Tocantins", "Santa Terezinha do Tocantins", "Silvanópolis", "Sucupira", "São Bento do Tocantins", "São Félix do Tocantins", "São Miguel do Tocantins", "São Salvador do Tocantins", "São Sebastião do Tocantins", "São Valério", "Sítio Novo do Tocantins", "Tabocão", "Taguatinga", "Taipas do Tocantins", "Talismã", "Tocantinópolis", "Tocantínia", "Tupirama", "Tupiratins", "Wanderlândia", "Xambioá"],
  PA: ["Abaetetuba", "Abel Figueiredo", "Acará", "Afuá", "Alenquer", "Almeirim", "Altamira", "Anajás", "Ananindeua", "Anapu", "Augusto Corrêa", "Aurora do Pará", "Aveiro", "Bagre", "Baião", "Bannach", "Barcarena", "Belterra", "Belém", "Benevides", "Bom Jesus do Tocantins", "Bonito", "Bragança", "Brasil Novo", "Brejo Grande do Araguaia", "Breu Branco", "Breves", "Bujaru", "Cachoeira do Arari", "Cachoeira do Piriá", "Cametá", "Canaã dos Carajás", "Capanema", "Capitão Poço", "Castanhal", "Chaves", "Colares", "Conceição do Araguaia", "Concórdia do Pará", "Cumaru do Norte", "Curionópolis", "Curralinho", "Curuá", "Curuçá", "Dom Eliseu", "Eldorado do Carajás", "Faro", "Floresta do Araguaia", "Garrafão do Norte", "Goianésia do Pará", "Gurupá", "Igarapé-Açu", "Igarapé-Miri", "Inhangapi", "Ipixuna do Pará", "Irituia", "Itaituba", "Itupiranga", "Jacareacanga", "Jacundá", "Juruti", "Limoeiro do Ajuru", "Magalhães Barata", "Marabá", "Maracanã", "Marapanim", "Marituba", "Medicilândia", "Melgaço", "Mocajuba", "Moju", "Mojuí dos Campos", "Monte Alegre", "Muaná", "Mãe do Rio", "Nova Esperança do Piriá", "Nova Ipixuna", "Nova Timboteua", "Novo Progresso", "Novo Repartimento", "Oeiras do Pará", "Oriximiná", "Ourilândia do Norte", "Ourém", "Pacajá", "Palestina do Pará", "Paragominas", "Parauapebas", "Pau D'Arco", "Peixe-Boi", "Piçarra", "Placas", "Ponta de Pedras", "Portel", "Porto de Moz", "Prainha", "Primavera", "Quatipuru", "Redenção", "Rio Maria", "Rondon do Pará", "Rurópolis", "Salinópolis", "Salvaterra", "Santa Bárbara do Pará", "Santa Cruz do Arari", "Santa Izabel do Pará", "Santa Luzia do Pará", "Santa Maria das Barreiras", "Santa Maria do Pará", "Santana do Araguaia", "Santarém", "Santarém Novo", "Santo Antônio do Tauá", "Sapucaia", "Senador José Porfírio", "Soure", "São Caetano de Odivelas", "São Domingos do Araguaia", "São Domingos do Capim", "São Francisco do Pará", "São Félix do Xingu", "São Geraldo do Araguaia", "São João da Ponta", "São João de Pirabas", "São João do Araguaia", "São Miguel do Guamá", "São Sebastião da Boa Vista", "Tailândia", "Terra Alta", "Terra Santa", "Tomé-Açu", "Tracuateua", "Trairão", "Tucumã", "Tucuruí", "Ulianópolis", "Uruará", "Vigia", "Viseu", "Vitória do Xingu", "Xinguara", "Água Azul do Norte", "Óbidos"]
};

// Caches em memória
const FIPE_MODELS_CACHE = {};
const CITIES_CACHE = {
  MA: [...SIMULATOR_LOCAL_CITIES.MA],
  TO: [...SIMULATOR_LOCAL_CITIES.TO],
  PA: [...SIMULATOR_LOCAL_CITIES.PA]
};

// Helper: Normalização de string para pesquisa rápida sem acento
function normalizeSearchText(str) {
  if (!str) return "";
  return String(str)
    .normalize("NFD")
    .replace(/[̀-ͯ]/g, "")
    .toLowerCase()
    .trim();
}

// ==========================================================================
// COMPONENTE: SEARCHABLE SELECT (MODO DE PESQUISA EM TODOS OS DROPDOWNS)
// ==========================================================================
function makeSearchableSelect(selectEl, config = {}) {
  if (!selectEl) return null;
  if (selectEl._searchableInstance) {
    selectEl._searchableInstance.refresh();
    return selectEl._searchableInstance;
  }

  const placeholder = config.placeholder || "Pesquisar...";
  const emptyText = config.emptyText || "Nenhum resultado encontrado";

  // Esconde select nativo mas mantém ativo para validação
  selectEl.style.position = "absolute";
  selectEl.style.opacity = "0";
  selectEl.style.pointerEvents = "none";
  selectEl.style.width = "0";
  selectEl.style.height = "0";
  selectEl.style.margin = "0";
  selectEl.style.padding = "0";
  selectEl.tabIndex = -1;

  // Wrapper
  const wrapper = document.createElement("div");
  wrapper.className = "custom-search-select";

  // Botão Gatilho (Trigger)
  const trigger = document.createElement("button");
  trigger.type = "button";
  trigger.className = "css-trigger";
  trigger.setAttribute("aria-haspopup", "listbox");
  trigger.setAttribute("aria-expanded", "false");

  const triggerText = document.createElement("span");
  triggerText.className = "css-trigger-text";

  const triggerArrow = document.createElement("span");
  triggerArrow.className = "css-trigger-arrow";
  triggerArrow.innerHTML = `<svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="#ff6f00" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"><polyline points="6 9 12 15 18 9"></polyline></svg>`;

  trigger.appendChild(triggerText);
  trigger.appendChild(triggerArrow);
  wrapper.appendChild(trigger);

  // Painel Dropdown
  const dropdown = document.createElement("div");
  dropdown.className = "css-dropdown";

  // Barra de Pesquisa Integrada
  const searchWrap = document.createElement("div");
  searchWrap.className = "css-search-wrap";
  searchWrap.innerHTML = `
    <svg class="css-search-icon" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2"><circle cx="11" cy="11" r="8"></circle><line x1="21" y1="21" x2="16.65" y2="16.65"></line></svg>
  `;

  const searchInput = document.createElement("input");
  searchInput.type = "text";
  searchInput.className = "css-search-input";
  searchInput.placeholder = placeholder;
  searchInput.autocomplete = "off";
  searchWrap.appendChild(searchInput);

  const clearBtn = document.createElement("button");
  clearBtn.type = "button";
  clearBtn.className = "css-search-clear";
  clearBtn.innerHTML = "&times;";
  clearBtn.style.display = "none";
  searchWrap.appendChild(clearBtn);

  dropdown.appendChild(searchWrap);

  // Lista de Opções
  const list = document.createElement("ul");
  list.className = "css-options-list";
  list.setAttribute("role", "listbox");
  dropdown.appendChild(list);

  // Estado de Carregamento (Spinner)
  const loadingNote = document.createElement("div");
  loadingNote.className = "css-loading-spinner";
  loadingNote.innerHTML = `
    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5"><path d="M21 12a9 9 0 1 1-6.219-8.56"></path></svg>
    <span class="loading-text">Carregando...</span>
  `;
  loadingNote.style.display = "none";
  dropdown.appendChild(loadingNote);

  // Estado Vazio (Sem resultados)
  const emptyNote = document.createElement("div");
  emptyNote.className = "css-empty-note";
  emptyNote.textContent = emptyText;
  emptyNote.style.display = "none";
  dropdown.appendChild(emptyNote);

  wrapper.appendChild(dropdown);
  selectEl.parentNode.insertBefore(wrapper, selectEl.nextSibling);

  let currentOptions = [];
  let isLoading = false;

  function refresh() {
    list.innerHTML = "";
    currentOptions = [];

    const options = Array.from(selectEl.options);
    const selectedOption = selectEl.options[selectEl.selectedIndex];

    if (selectedOption && selectedOption.value) {
      triggerText.textContent = selectedOption.textContent;
      triggerText.classList.remove("placeholder");
    } else if (options[0]) {
      triggerText.textContent = options[0].textContent || "Selecione uma opção";
      triggerText.classList.add("placeholder");
    } else {
      triggerText.textContent = "Selecione uma opção";
      triggerText.classList.add("placeholder");
    }

    options.forEach((opt, idx) => {
      // Pula placeholder vazio como item selecionável se quiser ou mantém
      const li = document.createElement("li");
      li.className = "css-option";
      li.setAttribute("role", "option");
      li.dataset.value = opt.value;
      li.dataset.index = idx;
      li.textContent = opt.textContent;

      if (opt.value === selectEl.value && opt.value !== "") {
        li.classList.add("selected");
      }

      li.addEventListener("click", () => {
        selectOption(opt.value, opt.textContent);
      });

      list.appendChild(li);
      currentOptions.push({ el: li, value: opt.value, label: opt.textContent, norm: normalizeSearchText(opt.textContent) });
    });

    filterOptions(searchInput.value);
  }

  function selectOption(val, label) {
    selectEl.value = val;
    triggerText.textContent = label || "Selecione uma opção";
    if (val) {
      triggerText.classList.remove("placeholder");
    } else {
      triggerText.classList.add("placeholder");
    }

    list.querySelectorAll(".css-option").forEach(li => {
      if (li.dataset.value === val && val !== "") {
        li.classList.add("selected");
      } else {
        li.classList.remove("selected");
      }
    });

    close();
    selectEl.dispatchEvent(new Event("change", { bubbles: true }));
  }

  function filterOptions(query) {
    const normQ = normalizeSearchText(query);
    clearBtn.style.display = normQ ? "block" : "none";

    let visibleCount = 0;
    currentOptions.forEach(item => {
      // Se for a primeira opção vazia de prompt, não mostra na busca filtrada
      if (normQ && item.value === "") {
        item.el.style.display = "none";
        return;
      }
      if (!normQ || item.norm.includes(normQ)) {
        item.el.style.display = "flex";
        visibleCount++;
      } else {
        item.el.style.display = "none";
      }
    });

    if (!isLoading) {
      emptyNote.style.display = visibleCount === 0 ? "block" : "none";
      if (visibleCount === 0 && normQ) {
        emptyNote.textContent = `Nenhum resultado para "${query}"`;
      }
    }
  }

  function open() {
    // Fecha outros abertos
    document.querySelectorAll(".custom-search-select.open").forEach(other => {
      if (other !== wrapper) other.classList.remove("open");
    });

    wrapper.classList.add("open");
    trigger.setAttribute("aria-expanded", "true");
    searchInput.value = "";
    filterOptions("");
    setTimeout(() => searchInput.focus(), 50);
  }

  function close() {
    wrapper.classList.remove("open");
    trigger.setAttribute("aria-expanded", "false");
  }

  function toggle() {
    if (wrapper.classList.contains("open")) close();
    else open();
  }

  function setLoading(loading, message = "Carregando modelos FIPE...") {
    isLoading = loading;
    if (loading) {
      loadingNote.style.display = "flex";
      loadingNote.querySelector(".loading-text").textContent = message;
      list.style.display = "none";
      emptyNote.style.display = "none";
      triggerText.textContent = message;
      triggerText.classList.add("placeholder");
    } else {
      loadingNote.style.display = "none";
      list.style.display = "block";
      refresh();
    }
  }

  // Eventos do Componente
  trigger.addEventListener("click", toggle);

  searchInput.addEventListener("input", (e) => {
    filterOptions(e.target.value);
  });

  clearBtn.addEventListener("click", () => {
    searchInput.value = "";
    filterOptions("");
    searchInput.focus();
  });

  // Navegação por teclado
  searchInput.addEventListener("keydown", (e) => {
    if (e.key === "Escape") {
      close();
      trigger.focus();
    } else if (e.key === "Enter") {
      e.preventDefault();
      const firstVisible = list.querySelector('.css-option:not([style*="display: none"])');
      if (firstVisible) {
        selectOption(firstVisible.dataset.value, firstVisible.textContent);
      }
    }
  });

  document.addEventListener("click", (e) => {
    if (!wrapper.contains(e.target)) {
      close();
    }
  });

  refresh();

  const instance = {
    wrapper,
    trigger,
    refresh,
    open,
    close,
    selectOption,
    setLoading
  };

  selectEl._searchableInstance = instance;
  return instance;
}

// ==========================================================================
// INICIALIZAÇÃO DO SIMULADOR PRINCIPAL (COM FIPE E PESQUISA)
// ==========================================================================
function initQuickSimulator() {
  const form = document.getElementById("quoteQuickForm");
  if (!form) return;

  const leadName = document.getElementById("leadName");
  const leadPhone = document.getElementById("leadPhone");
  const categoryInputs = document.querySelectorAll('input[name="vehicleCategory"]');
  const leadPlate = document.getElementById("leadPlate");
  const leadBrand = document.getElementById("leadBrand");
  const leadYear = document.getElementById("leadYear");
  const leadModel = document.getElementById("leadModel");
  const leadModelCustom = document.getElementById("leadModelCustom");
  const leadState = document.getElementById("leadState");
  const leadCity = document.getElementById("leadCity");
  const leadIsApp = document.getElementById("leadIsApp");
  const taxiAppCard = document.querySelector(".taxi-app-card");
  const alertBox = document.getElementById("quoteFormAlert");
  const alertMsg = document.getElementById("quoteFormAlertMsg");

  let currentCategory = "Carro";

  // 1. Preenche Anos (Zero KM, 2027..2000, 1999 ou anterior)
  if (leadYear) {
    leadYear.innerHTML = '<option value="">Selecione o ano</option>';
    SIMULATOR_YEARS_LIST.forEach(y => {
      const opt = document.createElement("option");
      opt.value = y;
      opt.textContent = y;
      leadYear.appendChild(opt);
    });
  }

  // 2. Preenche Estados (27 UFs)
  if (leadState) {
    leadState.innerHTML = '<option value="">Selecione o estado</option>';
    SIMULATOR_STATES_LIST.forEach(st => {
      const opt = document.createElement("option");
      opt.value = st.uf;
      opt.textContent = `${st.name} (${st.uf})`;
      leadState.appendChild(opt);
    });
  }

  // 3. Preenche Marcas de acordo com a Categoria
  function populateBrands(cat) {
    if (!leadBrand) return;
    const brands = FIPE_BRANDS_CATALOG[cat] || [];
    leadBrand.innerHTML = '<option value="">Selecione a marca</option>';
    brands.forEach(b => {
      const opt = document.createElement("option");
      opt.value = b.name;
      opt.dataset.code = b.code;
      opt.textContent = b.name;
      leadBrand.appendChild(opt);
    });

    // Reseta Modelo
    if (leadModel) {
      leadModel.innerHTML = '<option value="">Selecione primeiro marca e ano</option>';
    }
    if (leadModelCustom) {
      leadModelCustom.style.display = "none";
      leadModelCustom.value = "";
    }

    if (leadBrand._searchableInstance) leadBrand._searchableInstance.refresh();
    if (leadModel._searchableInstance) leadModel._searchableInstance.refresh();
  }

  // 4. Carrega Modelos Exatos da FIPE para Marca + Ano (Conforme Print 2)
  async function loadExactModelsForYear(cat, brandName, yearName) {
    if (!leadModel) return;

    if (!brandName || !yearName) {
      leadModel.innerHTML = '<option value="">Selecione primeiro marca e ano</option>';
      if (leadModelCustom) {
        leadModelCustom.style.display = "none";
        leadModelCustom.value = "";
      }
      if (leadModel._searchableInstance) leadModel._searchableInstance.refresh();
      return;
    }

    if (brandName === "Outra Marca") {
      leadModel.innerHTML = '<option value="Outro">Outro modelo / Digite abaixo</option>';
      if (leadModelCustom) {
        leadModelCustom.style.display = "block";
        leadModelCustom.focus();
      }
      if (leadModel._searchableInstance) leadModel._searchableInstance.refresh();
      return;
    }

    // Localiza código FIPE da marca
    const brandsList = FIPE_BRANDS_CATALOG[cat] || [];
    const brandObj = brandsList.find(b => b.name === brandName) || brandsList.find(b => b.name.toLowerCase() === brandName.toLowerCase());
    const brandCode = brandObj ? brandObj.code : null;

    if (!brandCode || brandCode === "outro") {
      leadModel.innerHTML = '<option value="Outro">Outro modelo / Digite abaixo</option>';
      if (leadModelCustom) {
        leadModelCustom.style.display = "block";
        leadModelCustom.focus();
      }
      if (leadModel._searchableInstance) leadModel._searchableInstance.refresh();
      return;
    }

    const fipeType = cat === "Moto" ? "motorcycles" : "cars";
    const cacheKey = `${fipeType}_${brandCode}_${yearName}`;

    // Se já estiver no cache
    if (FIPE_MODELS_CACHE[cacheKey] && FIPE_MODELS_CACHE[cacheKey].length > 0) {
      renderModelOptions(FIPE_MODELS_CACHE[cacheKey]);
      return;
    }

    // Ativa estado de carregamento
    if (leadModel._searchableInstance) {
      leadModel._searchableInstance.setLoading(true, `Buscando modelos oficiais FIPE para ${brandName} ${yearName}...`);
    } else {
      leadModel.innerHTML = `<option value="">Buscando modelos oficiais FIPE (${yearName})...</option>`;
    }

    try {
      // 1. Busca os anos disponíveis na marca
      const controller = new AbortController();
      const timeoutId = setTimeout(() => controller.abort(), 4000);

      const respYears = await fetch(`https://parallelum.com.br/fipe/api/v2/${fipeType}/brands/${brandCode}/years`, {
        signal: controller.signal
      });
      clearTimeout(timeoutId);

      if (!respYears.ok) throw new Error("Falha ao buscar anos FIPE");
      const availableYears = await respYears.json();

      // 2. Filtra os códigos de ano que correspondem ao ano selecionado
      let matchedCodes = [];
      if (yearName === "Zero KM") {
        matchedCodes = availableYears.filter(y => y.code.startsWith("32000") || y.name.toLowerCase().includes("zero") || y.name.startsWith("2027") || y.name.startsWith("2026")).map(y => y.code);
      } else if (yearName === "1999 ou anterior") {
        matchedCodes = availableYears.filter(y => {
          const num = parseInt(y.code.split("-")[0], 10);
          return num && num <= 1999;
        }).slice(0, 4).map(y => y.code);
      } else {
        matchedCodes = availableYears.filter(y => y.name.startsWith(yearName) || y.code.startsWith(yearName)).map(y => y.code);
      }

      // Se não encontrou código específico para o ano exato
      if (matchedCodes.length === 0) {
        // Tenta buscar o primeiro disponível ou fallback geral
        matchedCodes = availableYears.slice(0, 2).map(y => y.code);
      }

      // 3. Busca modelos em paralelo para todos os códigos de combustível daquele ano
      const modelsPromises = matchedCodes.map(async (code) => {
        try {
          const r = await fetch(`https://parallelum.com.br/fipe/api/v2/${fipeType}/brands/${brandCode}/years/${code}/models`);
          if (r.ok) {
            const data = await r.json();
            return data.map(m => m.name);
          }
        } catch (e) {}
        return [];
      });

      const results = await Promise.all(modelsPromises);
      const combinedModels = Array.from(new Set(results.flat())).sort((a, b) => a.localeCompare(b, "pt-BR"));

      if (combinedModels.length > 0) {
        FIPE_MODELS_CACHE[cacheKey] = combinedModels;
        renderModelOptions(combinedModels);
        return;
      }
    } catch (err) {
      console.warn("FIPE API indisponível, usando fallback de modelos:", err);
    }

    // Fallback caso a FIPE esteja offline
    renderModelOptions([
      `${brandName} Modelo Padrão (${yearName})`,
      `${brandName} Versão Completa`,
      `${brandName} Versão Básica`
    ]);
  }

  function renderModelOptions(modelsList) {
    if (!leadModel) return;
    leadModel.innerHTML = '<option value="">Selecione o modelo exato</option>';
    modelsList.forEach(m => {
      const opt = document.createElement("option");
      opt.value = m;
      opt.textContent = m;
      leadModel.appendChild(opt);
    });

    const optOther = document.createElement("option");
    optOther.value = "Outro modelo...";
    optOther.textContent = "Outro modelo / Digite o meu...";
    leadModel.appendChild(optOther);

    if (leadModel._searchableInstance) {
      leadModel._searchableInstance.setLoading(false);
      leadModel._searchableInstance.refresh();
    }
  }

  // 5. Carrega Cidades do Estado selecionado (com cache e IBGE)
  async function loadCitiesForState(uf) {
    if (!leadCity) return;

    if (!uf) {
      leadCity.innerHTML = '<option value="">Selecione primeiro o estado</option>';
      if (leadCity._searchableInstance) leadCity._searchableInstance.refresh();
      return;
    }

    if (CITIES_CACHE[uf] && CITIES_CACHE[uf].length > 0) {
      renderCities(CITIES_CACHE[uf]);
      return;
    }

    leadCity.innerHTML = `<option value="">Carregando cidades de ${uf}...</option>`;
    if (leadCity._searchableInstance) leadCity._searchableInstance.refresh();

    try {
      const controller = new AbortController();
      const timeoutId = setTimeout(() => controller.abort(), 3500);

      const resp = await fetch(`https://servicodados.ibge.gov.br/api/v1/localidades/estados/${uf}/municipios`, {
        signal: controller.signal
      });
      clearTimeout(timeoutId);

      if (resp.ok) {
        const data = await resp.json();
        const cityNames = data.map(item => item.nome).sort((a, b) => a.localeCompare(b, "pt-BR"));
        CITIES_CACHE[uf] = cityNames;
        renderCities(cityNames);
        return;
      }
    } catch (err) {
      console.warn("Falha ao buscar cidades do IBGE:", err);
    }

    const stateObj = SIMULATOR_STATES_LIST.find(s => s.uf === uf);
    const fallbackList = stateObj ? [stateObj.name + " (Capital)", "Outra Cidade"] : ["Capital", "Outra Cidade"];
    renderCities(fallbackList);
  }

  function renderCities(cities) {
    if (!leadCity) return;
    leadCity.innerHTML = '<option value="">Selecione a cidade</option>';
    cities.forEach(c => {
      const opt = document.createElement("option");
      opt.value = c;
      opt.textContent = c;
      leadCity.appendChild(opt);
    });

    if (leadCity._searchableInstance) leadCity._searchableInstance.refresh();
  }

  // Inicializa marcas
  populateBrands(currentCategory);

  // Inicializa componentes Searchable Select com modo de pesquisa
  const searchBrand = makeSearchableSelect(leadBrand, { placeholder: "Pesquisar marca (ex: Fiat, Honda...)" });
  const searchYear = makeSearchableSelect(leadYear, { placeholder: "Pesquisar ano modelo (ex: 2023, 2010...)" });
  const searchModel = makeSearchableSelect(leadModel, { placeholder: "Pesquisar modelo exato (ex: 500, Toro, Fan...)" });
  const searchState = makeSearchableSelect(leadState, { placeholder: "Pesquisar estado (ex: Maranhão, MA...)" });
  const searchCity = makeSearchableSelect(leadCity, { placeholder: "Pesquisar cidade (ex: Imperatriz...)" });

  // Listener para mudança de Categoria (Carro vs Moto)
  categoryInputs.forEach(input => {
    input.addEventListener("change", (e) => {
      document.querySelectorAll(".cat-pill").forEach(p => p.classList.remove("active"));
      e.target.closest(".cat-pill").classList.add("active");
      currentCategory = e.target.value;
      populateBrands(currentCategory);
      clearFieldError(leadBrand);
      clearFieldError(leadModel);
    });
  });

  // Listener de Marca
  if (leadBrand) {
    leadBrand.addEventListener("change", (e) => {
      const brandVal = e.target.value;
      const yearVal = leadYear ? leadYear.value : "";
      if (brandVal && yearVal) {
        loadExactModelsForYear(currentCategory, brandVal, yearVal);
      } else if (brandVal) {
        leadModel.innerHTML = '<option value="">Selecione o ano para ver os modelos exatos</option>';
        if (leadModel._searchableInstance) leadModel._searchableInstance.refresh();
      }
      clearFieldError(leadBrand);
    });
  }

  // Listener de Ano Modelo -> Busca os modelos exatos daquele ano
  if (leadYear) {
    leadYear.addEventListener("change", (e) => {
      const yearVal = e.target.value;
      const brandVal = leadBrand ? leadBrand.value : "";
      if (brandVal && yearVal) {
        loadExactModelsForYear(currentCategory, brandVal, yearVal);
      } else if (yearVal) {
        leadModel.innerHTML = '<option value="">Selecione a marca para carregar os modelos</option>';
        if (leadModel._searchableInstance) leadModel._searchableInstance.refresh();
      }
      clearFieldError(leadYear);
    });
  }

  // Listener de Modelo -> abre campo custom se for "Outro"
  if (leadModel) {
    leadModel.addEventListener("change", (e) => {
      const val = e.target.value;
      if (val === "Outro modelo..." || val === "Outro") {
        if (leadModelCustom) {
          leadModelCustom.style.display = "block";
          leadModelCustom.focus();
        }
      } else {
        if (leadModelCustom) {
          leadModelCustom.style.display = "none";
          leadModelCustom.value = "";
        }
      }
      clearFieldError(leadModel);
    });
  }

  if (leadModelCustom) {
    leadModelCustom.addEventListener("input", () => {
      clearFieldError(leadModel);
    });
  }

  // Listener de Estado -> carrega Cidades
  if (leadState) {
    leadState.addEventListener("change", (e) => {
      loadCitiesForState(e.target.value);
      clearFieldError(leadState);
      clearFieldError(leadCity);
    });
  }

  if (leadCity) {
    leadCity.addEventListener("change", () => {
      clearFieldError(leadCity);
    });
  }

  // Máscara e formatação da Placa (Mercosul ou Tradicional)
  if (leadPlate) {
    leadPlate.addEventListener("input", (e) => {
      let val = e.target.value.toUpperCase().replace(/[^A-Z0-9]/g, "");
      if (val.length > 7) val = val.slice(0, 7);

      if (/^[A-Z]{3}[0-9]{4}$/.test(val)) {
        e.target.value = val.slice(0, 3) + "-" + val.slice(3);
      } else {
        e.target.value = val;
      }
      clearFieldError(leadPlate);
    });
  }

  // Checkbox de Táxi / Aplicativo
  if (leadIsApp && taxiAppCard) {
    leadIsApp.addEventListener("change", (e) => {
      if (e.target.checked) {
        taxiAppCard.classList.add("active");
      } else {
        taxiAppCard.classList.remove("active");
      }
    });
  }

  if (leadName) {
    leadName.addEventListener("input", () => clearFieldError(leadName));
  }

  if (leadPhone) {
    leadPhone.addEventListener("input", () => clearFieldError(leadPhone));
  }

  // Helpers de Validação Visual
  function setFieldError(fieldElement) {
    if (!fieldElement) return;
    const wrap = fieldElement.closest(".field-wrap");
    if (wrap) wrap.classList.add("has-error");
  }

  function clearFieldError(fieldElement) {
    if (!fieldElement) return;
    const wrap = fieldElement.closest(".field-wrap");
    if (wrap) wrap.classList.remove("has-error");

    const remainingErrors = document.querySelectorAll(".field-wrap.has-error");
    if (remainingErrors.length === 0 && alertBox) {
      alertBox.style.display = "none";
    }
  }

  // Envio do Formulário com Validação Obrigatória
  form.addEventListener("submit", (e) => {
    e.preventDefault();

    let hasErrors = false;
    let firstErrorElement = null;

    // 1. Nome Completo (Primeiro a ser validado)
    const nameVal = (leadName?.value || "").trim();
    if (!nameVal || nameVal.length < 2) {
      setFieldError(leadName);
      hasErrors = true;
      if (!firstErrorElement) firstErrorElement = leadName;
    } else {
      clearFieldError(leadName);
    }

    // 2. WhatsApp (Primeiro a ser validado)
    const phoneDigits = (leadPhone?.value || "").replace(/\D/g, "");
    if (!phoneDigits || phoneDigits.length < 10) {
      setFieldError(leadPhone);
      hasErrors = true;
      if (!firstErrorElement) firstErrorElement = leadPhone;
    } else {
      clearFieldError(leadPhone);
    }

    // 3. Placa
    const plateRaw = (leadPlate?.value || "").toUpperCase().replace(/[^A-Z0-9]/g, "");
    const isValidPlate = plateRaw.length === 7 && /^[A-Z]{3}[0-9][A-Z0-9][0-9]{2}$/.test(plateRaw);
    if (!isValidPlate) {
      setFieldError(leadPlate);
      hasErrors = true;
      if (!firstErrorElement) firstErrorElement = leadPlate;
    } else {
      clearFieldError(leadPlate);
    }

    // 4. Marca
    if (!leadBrand || !leadBrand.value.trim()) {
      setFieldError(leadBrand);
      hasErrors = true;
      if (!firstErrorElement) firstErrorElement = leadBrand._searchableInstance?.trigger || leadBrand;
    } else {
      clearFieldError(leadBrand);
    }

    // 5. Ano Modelo
    if (!leadYear || !leadYear.value.trim()) {
      setFieldError(leadYear);
      hasErrors = true;
      if (!firstErrorElement) firstErrorElement = leadYear._searchableInstance?.trigger || leadYear;
    } else {
      clearFieldError(leadYear);
    }

    // 6. Modelo
    let finalModel = (leadModel?.value || "").trim();
    if (!finalModel) {
      setFieldError(leadModel);
      hasErrors = true;
      if (!firstErrorElement) firstErrorElement = leadModel._searchableInstance?.trigger || leadModel;
    } else if (finalModel === "Outro modelo..." || finalModel === "Outro" || leadBrand?.value === "Outra Marca") {
      const customVal = (leadModelCustom?.value || "").trim();
      if (!customVal) {
        setFieldError(leadModel);
        hasErrors = true;
        if (!firstErrorElement) firstErrorElement = leadModelCustom;
      } else {
        finalModel = customVal;
        clearFieldError(leadModel);
      }
    } else {
      clearFieldError(leadModel);
    }

    // 7. Estado
    if (!leadState || !leadState.value.trim()) {
      setFieldError(leadState);
      hasErrors = true;
      if (!firstErrorElement) firstErrorElement = leadState._searchableInstance?.trigger || leadState;
    } else {
      clearFieldError(leadState);
    }

    // 8. Cidade
    if (!leadCity || !leadCity.value.trim()) {
      setFieldError(leadCity);
      hasErrors = true;
      if (!firstErrorElement) firstErrorElement = leadCity._searchableInstance?.trigger || leadCity;
    } else {
      clearFieldError(leadCity);
    }

    if (hasErrors) {
      if (alertBox) {
        alertBox.style.display = "flex";
        if (alertMsg) {
          alertMsg.textContent = "Por favor, preencha todos os campos obrigatórios com atenção.";
        }
      }
      if (firstErrorElement) {
        firstErrorElement.focus();
        firstErrorElement.scrollIntoView({ behavior: "smooth", block: "center" });
      }
      return;
    }

    if (alertBox) alertBox.style.display = "none";

    const categoryVal = document.querySelector('input[name="vehicleCategory"]:checked')?.value || "Carro";
    const plateFormatted = leadPlate.value.trim().toUpperCase();
    const brandVal = leadBrand.value.trim();
    const yearVal = leadYear.value.trim();
    const stateVal = leadState.value.trim();
    const cityVal = leadCity.value.trim();
    const isAppVal = leadIsApp?.checked ? "Sim" : "Não";
    const phoneVal = leadPhone.value.trim();

    const message = `*NOVA COTAÇÃO PELO SITE — SOS PROTEÇÃO VEICULAR*%0A%0A` +
      `👤 *Nome:* ${encodeURIComponent(nameVal)}%0A` +
      `📱 *WhatsApp:* ${encodeURIComponent(phoneVal)}%0A` +
      `📍 *Localização:* ${encodeURIComponent(cityVal)} - ${encodeURIComponent(stateVal)}%0A` +
      `🚗 *Tipo de Veículo:* ${encodeURIComponent(categoryVal)}%0A` +
      `🔢 *Placa:* ${encodeURIComponent(plateFormatted)}%0A` +
      `🏷️ *Marca:* ${encodeURIComponent(brandVal)}%0A` +
      `🚘 *Modelo:* ${encodeURIComponent(finalModel)}%0A` +
      `📅 *Ano Modelo:* ${encodeURIComponent(yearVal)}%0A` +
      `🚖 *Uso em Táxi ou App:* ${encodeURIComponent(isAppVal)}%0A%0A` +
      `Gostaria de receber a simulação oficial no PowerCRM com os valores promocionais deste mês!`;

    const waNum = siteData.general?.whatsappNumber || "559984392186";
    const waUrl = `https://api.whatsapp.com/send?phone=${waNum}&text=${message}`;

    window.open(waUrl, "_blank");
  });
}

// ==========================================================================
// MÁSCARA AUTOMÁTICA DE TELEFONE (DDD + NÚMERO)
// ==========================================================================
function initPhoneMask() {
  const phoneInput = document.getElementById("leadPhone");
  if (!phoneInput) return;

  phoneInput.addEventListener("input", (e) => {
    let value = e.target.value.replace(/\D/g, "");
    if (value.length > 11) value = value.slice(0, 11);

    if (value.length > 6) {
      value = `(${value.slice(0, 2)}) ${value.slice(2, 7)}-${value.slice(7)}`;
    } else if (value.length > 2) {
      value = `(${value.slice(0, 2)}) ${value.slice(2)}`;
    } else if (value.length > 0) {
      value = `(${value}`;
    }
    e.target.value = value;
  });
}

// ==========================================================================
// HEADER SCROLL & MOBILE MENU
// ==========================================================================
function initHeader() {
  const header = document.getElementById("header");
  const mobileMenuBtn = document.getElementById("mobileMenuBtn");
  const mobileNavPanel = document.getElementById("mobileNavPanel");
  const mobileLinks = document.querySelectorAll(".mobile-nav-link");

  window.addEventListener("scroll", () => {
    if (window.scrollY > 30) {
      header.classList.add("scrolled");
    } else {
      header.classList.remove("scrolled");
    }
  });

  if (mobileMenuBtn && mobileNavPanel) {
    mobileMenuBtn.addEventListener("click", () => {
      mobileNavPanel.classList.toggle("open");
    });

    mobileLinks.forEach(link => {
      link.addEventListener("click", () => {
        mobileNavPanel.classList.remove("open");
      });
    });
  }
}

function escapeHtml(text) {
  if (!text) return "";
  return String(text)
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#039;");
}

// ==========================================================================
// POP-UP DE OFERTA EXCLUSIVA (AO ENTRAR / RECARREGAR O SITE)
// ==========================================================================
let offerPopupTimer = null;

function initOfferPopup() {
  const overlay = document.getElementById("offerPopupOverlay");
  const btnClose = document.getElementById("btnCloseOfferPopup");
  const btnDismiss = document.getElementById("btnDismissOfferPopup");

  if (!overlay) return;

  function closePopup() {
    overlay.classList.remove("active");
    const video = document.getElementById("offerPopupVideo");
    if (video) video.pause();
    const iframe = document.getElementById("offerPopupIframe");
    if (iframe) iframe.src = "";
  }

  if (btnClose) btnClose.addEventListener("click", closePopup);
  if (btnDismiss) btnDismiss.addEventListener("click", closePopup);

  overlay.addEventListener("click", (e) => {
    if (e.target === overlay) closePopup();
  });

  window.addEventListener("keydown", (e) => {
    if (e.key === "Escape" && overlay.classList.contains("active")) {
      closePopup();
    }
  });

  applyOfferPopupData();
}

function applyOfferPopupData() {
  const overlay = document.getElementById("offerPopupOverlay");
  if (!overlay || !siteData.offerPopup) return;

  const urlParams = new URLSearchParams(window.location.search);
  if (urlParams.get("nopopup") === "1") {
    overlay.classList.remove("active");
    if (offerPopupTimer) clearTimeout(offerPopupTimer);
    return;
  }

  const pop = siteData.offerPopup;

  // Se o pop-up estiver desativado no Admin, não abre
  if (pop.enabled === false) {
    overlay.classList.remove("active");
    if (offerPopupTimer) clearTimeout(offerPopupTimer);
    return;
  }

  // Textos
  setText("offerPopupTag", pop.tag || "⚡ OFERTA EXCLUSIVA DESTE MÊS");
  setText("offerPopupTitle", pop.title || "Garanta sua Proteção Veicular!");
  setText("offerPopupDesc", pop.description || "");
  setText("offerPopupCtaText", pop.btnText || "GARANTIR ESSA OFERTA NO WHATSAPP");
  setText("btnDismissOfferPopup", pop.dismissText || "Continuar navegando no site");

  // Link do botão CTA
  const defaultWa = siteData.general?.whatsappNumber || "559984392186";
  const defaultUrl = `https://api.whatsapp.com/send?phone=${defaultWa}&text=Ol%C3%A1!%20Vi%20a%20oferta%20especial%20no%20site%20e%20quero%20aproveitar!`;
  setHref("offerPopupCtaBtn", pop.btnUrl || defaultUrl);

  // Mídia (Foto ou Vídeo)
  const mediaContainer = document.getElementById("offerPopupMediaContainer");
  const img = document.getElementById("offerPopupImg");
  const videoWrap = document.getElementById("offerPopupVideoWrap");
  const video = document.getElementById("offerPopupVideo");
  const iframe = document.getElementById("offerPopupIframe");

  const mediaType = pop.mediaType || "image";

  if (mediaType === "none") {
    if (mediaContainer) mediaContainer.style.display = "none";
  } else if (mediaType === "video") {
    if (mediaContainer) mediaContainer.style.display = "flex";
    if (img) img.style.display = "none";
    if (videoWrap) videoWrap.style.display = "block";

    const vUrl = pop.videoUrl || "";
    if (vUrl.includes("youtube.com") || vUrl.includes("youtu.be")) {
      let ytId = "";
      if (vUrl.includes("v=")) ytId = vUrl.split("v=")[1].split("&")[0];
      else if (vUrl.includes("youtu.be/")) ytId = vUrl.split("youtu.be/")[1].split("?")[0];
      if (iframe) {
        iframe.style.display = "block";
        iframe.src = `https://www.youtube.com/embed/${ytId}?autoplay=1&mute=1`;
      }
      if (video) video.style.display = "none";
    } else {
      if (iframe) {
        iframe.style.display = "none";
        iframe.src = "";
      }
      if (video) {
        video.style.display = "block";
        video.src = vUrl;
        video.autoplay = true;
        video.muted = true;
        video.loop = true;
      }
    }
  } else {
    // Imagem (padrão)
    if (mediaContainer) mediaContainer.style.display = "flex";
    if (img) {
      img.style.display = "block";
      img.src = pop.imageUrl || "assets/onix2020-plus-turbo-premiere-blue-6.png";
    }
    if (videoWrap) videoWrap.style.display = "none";
    if (video) video.pause();
    if (iframe) iframe.src = "";
  }

  // Agenda abertura automática ao acessar / recarregar o site
  if (offerPopupTimer) clearTimeout(offerPopupTimer);
  const delayMs = Math.max(200, (parseFloat(pop.delaySeconds) || 1) * 1000);
  offerPopupTimer = setTimeout(() => {
    overlay.classList.add("active");
  }, delayMs);
}
