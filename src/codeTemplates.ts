/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

export interface ExtensionFile {
  name: string;
  language: string;
  path: string;
  content: string;
  description: string;
}

export const EXTENSION_FILES: ExtensionFile[] = [
  {
    name: "manifest.json",
    language: "json",
    path: "manifest.json",
    description: "Configuração principal da Extensão Chrome (Manifest V3)",
    content: `{
  "manifest_version": 3,
  "name": "AdMiner - Meta Ad Library Scraper",
  "version": "1.0.0",
  "description": "Garimpe, organize e salve anúncios vencedores da Biblioteca de Anúncios da Meta com 1 clique.",
  "permissions": [
    "storage",
    "activeTab"
  ],
  "host_permissions": [
    "https://www.facebook.com/ads/library/*"
  ],
  "action": {
    "default_popup": "popup.html"
  },
  "background": {
    "service_worker": "background.js"
  },
  "content_scripts": [
    {
      "matches": ["https://www.facebook.com/ads/library/*"],
      "js": ["content.js"],
      "run_at": "document_idle"
    }
  ]
}`
  },
  {
    name: "content.js",
    language: "javascript",
    path: "content.js",
    description: "Script injetado na Biblioteca de Anúncios da Meta para extrair os anúncios visíveis",
    content: `// Content Script para Meta Ad Library
console.log("[AdMiner] Extensão ativa e monitorando anúncios...");

// Função para verificar se um elemento DIV é de fato um Card de Anúncio da Meta
function isActualAdCard(element) {
  if (!element || element.tagName !== 'DIV') return false;
  const text = element.textContent || "";
  
  // Um card de anúncio genuíno na biblioteca sempre exibe o ID do anúncio
  const hasId = text.includes("ID:") || text.includes("Ad ID:") || text.includes("ID de") || text.includes("ID do");
  
  // Também costuma conter um link para ver detalhes do anúncio ou link da página anunciante
  const hasDetailsBtn = text.includes("detalhes") || text.includes("details") || text.includes("See ad details") || text.includes("Visualizar");
  const hasPage = element.querySelector('a[href*="/page/"]') || element.querySelector('a[href*="/pages/"]') || element.querySelector('span[role="button"]') || element.querySelector('div[class*="page-name"]');
  
  return hasId && (hasDetailsBtn || hasPage);
}

// Encontra todos os cards de anúncios usando múltiplas estratégias redundantes
function findAdCards() {
  const cards = [];
  
  // Estratégia 1: Seletores de classe comuns (atuais e históricos)
  const selectors = [
    'div[class*="span-cols"]',
    'div._9k0a',
    'div._8n_',
    'div._7jvw',
    'div._99s5',
    'div._99s6',
    'div[role="region"]'
  ];
  
  selectors.forEach(selector => {
    try {
      const found = document.querySelectorAll(selector);
      found.forEach(el => {
        if (el && !cards.includes(el) && isActualAdCard(el)) {
          cards.push(el);
        }
      });
    } catch (e) {}
  });

  // Estratégia 2: Rastreamento Semântico Inteligente (Trace-up a partir do texto "ID:")
  // Essa estratégia é 100% à prova de futuro, pois a Meta é obrigada a exibir o Ad ID visivelmente na UI
  try {
    const allElements = document.getElementsByTagName('*');
    for (let i = 0; i < allElements.length; i++) {
      const el = allElements[i];
      if (el.children.length === 0) {
        const text = el.textContent || "";
        if (text.includes("ID:") || text.includes("Ad ID:") || text.includes("ID de") || text.includes("ID do")) {
          // Subir até 8 níveis para encontrar o container divisor principal (card)
          let current = el;
          let depth = 0;
          while (current && current.tagName !== 'BODY' && depth < 8) {
            if (isActualAdCard(current)) {
              if (!cards.includes(current)) {
                cards.push(current);
              }
              break;
            }
            current = current.parentElement;
            depth++;
          }
        }
      }
    }
  } catch (err) {
    console.error("[AdMiner] Erro na Estratégia de Rastreamento Semântico:", err);
  }

  return cards;
}

// Função principal de mineração de anúncios no DOM do Facebook
function extractAds() {
  const adCards = findAdCards();
  console.log("[AdMiner] Cards de anúncios detectados pela extensão:", adCards.length);
  const extractedAds = [];

  adCards.forEach((card, index) => {
    try {
      // 1. Extrair Nome da Página Anunciante
      let pageName = "Página Desconhecida";
      const pageLink = card.querySelector('a[href*="/page/"]') || card.querySelector('a[href*="/pages/"]') || card.querySelector('a[href*="facebook.com/"]');
      if (pageLink && pageLink.textContent.trim()) {
        pageName = pageLink.textContent.trim();
      } else {
        const roleButton = card.querySelector('span[role="button"]') || card.querySelector('div[role="button"]');
        if (roleButton && roleButton.textContent.trim()) {
          pageName = roleButton.textContent.trim();
        } else {
          const strongEl = card.querySelector('strong') || card.querySelector('h3') || card.querySelector('h4');
          if (strongEl && strongEl.textContent.trim()) {
            pageName = strongEl.textContent.trim();
          }
        }
      }

      // Limpar nome da página se vier com lixo
      pageName = pageName.replace(/\\n/g, " ").replace(/\\s+/g, " ").trim();
      if (pageName.length > 80) pageName = pageName.substring(0, 80) + "...";
      
      // 2. Extrair Detalhes Extras do Cabeçalho (Status, Data de início, etc.)
      const cardText = card.textContent || "";
      const headers = Array.from(card.querySelectorAll('span, div')).map(el => el.textContent.trim());
      
      const startDateText = headers.find(text => text.includes("Iniciou") || text.includes("Started") || text.includes("veiculação desde")) || "Data não identificada";
      const isActive = cardText.includes("Ativo") || cardText.includes("Active") || cardText.includes("Em veiculação") || cardText.includes("Running");

      // 3. Texto Principal do Anúncio (Copy) com múltiplas redundâncias
      let primaryText = "";
      const copyContainers = [
        ...Array.from(card.querySelectorAll('div[style*="white-space: pre-wrap"]')),
        ...Array.from(card.querySelectorAll('div[class*="_4ik4"] div')),
        ...Array.from(card.querySelectorAll('div[class*="primary-text"]'))
      ];
      
      const uniqueTexts = [];
      copyContainers.forEach(container => {
        const txt = container.textContent ? container.textContent.trim() : "";
        // Ignorar textos que são metadados ou labels do sistema
        if (txt && !uniqueTexts.includes(txt) && !txt.includes("ID:") && !txt.includes("Iniciou em") && !txt.includes("Plataformas") && !txt.includes("detalhes")) {
          uniqueTexts.push(txt);
        }
      });
      
      if (uniqueTexts.length > 0) {
        primaryText = uniqueTexts.join("\\n");
      } else {
        // Fallback final: Pega o maior bloco de texto que não contenha tags interativas se possível
        const possibleTexts = Array.from(card.querySelectorAll('div')).map(d => d.textContent.trim()).filter(t => t.length > 30);
        if (possibleTexts.length > 0) {
          // Filtra metadados óbvios
          const cleanText = possibleTexts.find(t => !t.includes("ID:") && !t.includes("Iniciou em") && !t.includes("Plataformas"));
          if (cleanText) primaryText = cleanText;
        }
      }

      // 4. Extrair Link de Destino (Landing Page)
      const allLinks = Array.from(card.querySelectorAll('a[href]'));
      let landingPageUrl = "";
      
      // Procurar link de destino real fora do facebook.com
      const externalLink = allLinks.find(link => {
        const href = link.href;
        return href && !href.includes("facebook.com/ads") && !href.includes("facebook.com/page") && !href.includes("facebook.com/profile") && !href.includes("instagram.com");
      });
      
      if (externalLink) {
        let href = externalLink.href;
        if (href.includes("l.facebook.com/l.php")) {
          try {
            const urlObj = new URL(href);
            landingPageUrl = urlObj.searchParams.get("u") || href;
          } catch(e) {
            landingPageUrl = href;
          }
        } else {
          landingPageUrl = href;
        }
      } else if (allLinks.length > 0) {
        // Fallback para qualquer link
        landingPageUrl = allLinks[0].href;
      }

      // 5. Extrair e validar o ID de Anúncio Real da Meta
      const idMatch = cardText.match(/(?:ID|Ad ID|ID de anúncio|ID do anúncio)\\s*:?\\s*(\\d+)/i) || cardText.match(/ID\\s*:\\s*(\\d+)/) || cardText.match(/(\\d{9,18})/);
      const adId = idMatch ? idMatch[1] : ("id_" + Date.now() + "_" + index);
      const adLink = "https://www.facebook.com/ads/library/?id=" + adId;

      // 6. Tipo de Mídia e URLs de mídia
      let mediaType = "image";
      let mediaUrl = "";
      
      const videoEl = card.querySelector('video');
      if (videoEl) {
        mediaType = "video";
        mediaUrl = videoEl.src || videoEl.poster || "";
      } else {
        const imgElements = Array.from(card.querySelectorAll('img'));
        const adImg = imgElements.find(img => {
          const width = img.naturalWidth || img.width || 0;
          const src = img.src || "";
          
          if (width > 0 && width < 65) return false; // Ignorar imagens pequenas/avatares
          if (src.includes("profile") || img.closest('a[href*="/page/"]') || img.closest('span[role="button"]')) {
            return false; // Ignorar avatares da página
          }
          return src.startsWith("http");
        }) || imgElements.find(img => img.src && img.src.includes("fbcdn"));
        
        if (adImg) {
          mediaType = "image";
          mediaUrl = adImg.src;
        }
      }

      extractedAds.push({
        id: adId,
        pageName,
        country: "BR",
        language: "PT",
        category: "Geral",
        startDate: startDateText || new Date().toLocaleDateString(),
        primaryText: primaryText || "Sem descrição de texto.",
        adLink,
        landingPageUrl: landingPageUrl || "Link de destino não detectado",
        mediaType,
        mediaUrl: mediaUrl || "https://images.unsplash.com/photo-1618005182384-a83a8bd57fbe?w=500&auto=format&fit=crop",
        isActive
      });
    } catch (err) {
      console.error("[AdMiner] Erro ao minerar card individual:", err);
    }
  });

  return extractedAds;
}

// Ouvir mensagens do Popup do Chrome Extension
chrome.runtime.onMessage.addListener((request, sender, sendResponse) => {
  if (request.action === "scan_ads") {
    const ads = extractAds();
    sendResponse({ success: true, count: ads.length, ads: ads });
  }
  return true;
});`
  },
  {
    name: "popup.html",
    language: "html",
    path: "popup.html",
    description: "Interface popup da extensão para visualizar e salvar anúncios rapidamente",
    content: `<!DOCTYPE html>
<html>
<head>
  <meta charset="UTF-8">
  <title>AdMiner Popup</title>
  <style>
    body {
      font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif;
      width: 380px;
      margin: 0;
      padding: 0;
      background-color: #0d0e12;
      color: #e2e8f0;
    }
    .header {
      background-color: #161920;
      padding: 12px 16px;
      display: flex;
      justify-content: space-between;
      align-items: center;
      border-bottom: 1px solid #272a34;
    }
    .logo {
      font-weight: bold;
      color: #3b82f6;
      font-size: 18px;
      display: flex;
      align-items: center;
      gap: 6px;
    }
    .badge {
      background-color: #1d4ed8;
      color: #e0f2fe;
      font-size: 11px;
      padding: 2px 6px;
      border-radius: 9999px;
    }
    .container {
      padding: 16px;
    }
    .action-btn {
      width: 100%;
      background-color: #2563eb;
      color: white;
      border: none;
      padding: 10px;
      border-radius: 6px;
      font-weight: 600;
      cursor: pointer;
      display: flex;
      justify-content: center;
      align-items: center;
      gap: 8px;
      transition: background-color 0.2s;
    }
    .action-btn:hover {
      background-color: #1d4ed8;
    }
    .results {
      margin-top: 16px;
      max-height: 240px;
      overflow-y: auto;
    }
    .ad-item {
      background-color: #161920;
      border: 1px solid #272a34;
      border-radius: 6px;
      padding: 10px;
      margin-bottom: 8px;
    }
    .ad-title {
      font-weight: 500;
      font-size: 13px;
      color: #f1f5f9;
      margin-bottom: 4px;
      white-space: nowrap;
      overflow: hidden;
      text-overflow: ellipsis;
    }
    .ad-copy {
      font-size: 11px;
      color: #94a3b8;
      display: -webkit-box;
      -webkit-line-clamp: 2;
      -webkit-box-orient: vertical;
      overflow: hidden;
    }
    .save-btn {
      background-color: #10b981;
      color: white;
      border: none;
      border-radius: 4px;
      padding: 4px 8px;
      font-size: 11px;
      cursor: pointer;
      margin-top: 8px;
    }
    .footer {
      text-align: center;
      padding: 12px;
      font-size: 11px;
      color: #64748b;
      border-top: 1px solid #272a34;
    }
  </style>
</head>
<body>
  <div class="header">
    <div class="logo">💎 AdMiner <span class="badge">V3</span></div>
    <div id="status">Inativo</div>
  </div>
  <div class="container">
    <button id="scan-btn" class="action-btn">
      <span>🔍 Garimpar Anúncios na Página</span>
    </button>
    <div class="results" id="ads-list">
      <div style="text-align: center; color: #64748b; margin-top: 20px;">
        Clique para capturar anúncios visíveis na aba atual da Biblioteca de Anúncios.
      </div>
    </div>
  </div>
  <div class="footer">
    AdMiner v1.0 • Desenvolvido para Alta Performance
  </div>
  <script src="popup.js"></script>
</body>
</html>`
  },
  {
    name: "popup.js",
    language: "javascript",
    path: "popup.js",
    description: "Script de controle do popup, gerencia a extração e salvamento no Chrome Storage",
    content: `// Popup da Extensão AdMiner
document.addEventListener('DOMContentLoaded', () => {
  const scanBtn = document.getElementById('scan-btn');
  const adsList = document.getElementById('ads-list');
  const statusDiv = document.getElementById('status');

  // Atualizar status indicando se o usuário está na página correta
  chrome.tabs.query({ active: true, currentWindow: true }, (tabs) => {
    const activeTab = tabs[0];
    if (activeTab && activeTab.url && activeTab.url.includes("facebook.com/ads/library")) {
      statusDiv.innerHTML = '<span style="color: #10b981;">● Pronto</span>';
    } else {
      statusDiv.innerHTML = '<span style="color: #ef4444;">● Ir para Bib. de Anúncios</span>';
      scanBtn.disabled = true;
      scanBtn.style.opacity = "0.5";
      scanBtn.style.cursor = "not-allowed";
    }
  });

  // Evento de Garimpar Anúncios
  scanBtn.addEventListener('click', () => {
    scanBtn.innerHTML = '<span>⏳ Escaneando...</span>';
    
    chrome.tabs.query({ active: true, currentWindow: true }, (tabs) => {
      chrome.tabs.sendMessage(tabs[0].id, { action: "scan_ads" }, (response) => {
        scanBtn.innerHTML = '<span>🔍 Garimpar Anúncios na Página</span>';
        
        if (chrome.runtime.lastError) {
          adsList.innerHTML = '<div style="color: #ef4444; text-align:center;">Erro: Certifique-se de recarregar a Biblioteca de Anúncios e que a extensão esteja ativa.</div>';
          return;
        }

        if (response && response.success) {
          renderAds(response.ads);
        } else {
          adsList.innerHTML = '<div style="text-align:center;">Nenhum anúncio encontrado no DOM visível.</div>';
        }
      });
    });
  });

  // Renderizar anúncios capturados no popup
  function renderAds(ads) {
    if (ads.length === 0) {
      adsList.innerHTML = '<div style="text-align:center;">Nenhum anúncio detectado. Role a página e tente novamente!</div>';
      return;
    }

    adsList.innerHTML = \`<div style="font-weight: 600; margin-bottom: 8px; font-size:12px;">\${ads.length} Anúncio(s) Detectado(s):</div>\`;
    
    ads.forEach((ad) => {
      const adDiv = document.createElement('div');
      adDiv.className = 'ad-item';
      adDiv.innerHTML = \`
        <div class="ad-title">\${ad.pageName}</div>
        <div class="ad-copy">\${ad.primaryText || "Sem descrição de texto."}</div>
        <button class="save-btn" id="save-\${ad.id}">💾 Salvar no AdMiner</button>
      \`;
      adsList.appendChild(adDiv);

      // Evento de Salvamento
      document.getElementById(\`save-\${ad.id}\`).addEventListener('click', (e) => {
        saveAdToDatabase(ad, e.target);
      });
    });
  }

  // Envia anúncio para o Dashboard local ou salva no storage sincronizado
  function saveAdToDatabase(ad, button) {
    button.textContent = "⏳ Salvando...";
    button.disabled = true;

    // Salva no chrome.storage local
    chrome.storage.local.get({ savedAds: [] }, (result) => {
      const savedAds = result.savedAds;
      
      // Evita duplicados
      if (!savedAds.some(item => item.id === ad.id)) {
        savedAds.push({
          id: ad.id,
          ad: ad,
          collections: [],
          tags: [],
          notes: "",
          savedAt: new Date().toISOString()
        });
        
        chrome.storage.local.set({ savedAds: savedAds }, () => {
          button.textContent = "✅ Salvo!";
          button.style.backgroundColor = "#059669";
          
          // Opcional: Envia evento de sincronização para o Dashboard
          chrome.runtime.sendMessage({ action: "ad_saved", ad: ad });
        });
      } else {
        button.textContent = "🌟 Já está Salvo";
        button.style.backgroundColor = "#d97706";
      }
    });
  }
});`
  },
  {
    name: "background.js",
    language: "javascript",
    path: "background.js",
    description: "Trabalhador em segundo plano que lida com notificações e sincronizações offline",
    content: `// Background Service Worker para AdMiner
chrome.runtime.onInstalled.addListener(() => {
  console.log("[AdMiner Background] Extensão instalada com sucesso.");
  
  // Inicializa o banco de dados vazio se necessário
  chrome.storage.local.set({ savedAds: [], savedSearches: [] });
});

// Listener para escutar eventos de salvamento em abas
chrome.runtime.onMessage.addListener((message, sender, sendResponse) => {
  if (message.action === "ad_saved") {
    console.log("[AdMiner Background] Novo anúncio salvo com sucesso:", message.ad.pageName);
  }
  return true;
});`
  }
];
