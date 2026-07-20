/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect } from "react";
import { motion, AnimatePresence } from "motion/react";
import { 
  Chrome, 
  Database, 
  Sparkles, 
  Settings, 
  HelpCircle, 
  Github, 
  BarChart3, 
  FolderIcon, 
  BookmarkCheck,
  Search,
  ExternalLink,
  Tag,
  Download,
  AlertCircle
} from "lucide-react";
import { SavedAd, SavedSearch, CollectionType, FolderType, MetaAd } from "./types";
import { MOCK_ADS } from "./mockData";
import MetaAdLibrarySimulator from "./components/MetaAdLibrarySimulator";
import StatsDashboard from "./components/StatsDashboard";
import FolderSidebar from "./components/FolderSidebar";
import SavedAdsGrid from "./components/SavedAdsGrid";
import ExtensionCodeViewer from "./components/ExtensionCodeViewer";

// Pre-seeded initial ads to make the dashboard look stunning on first load
const PRE_SEEDED_ADS: SavedAd[] = [
  {
    id: "ad_1",
    ad: MOCK_ADS[0], // NutriFit Labs
    collections: ["Emagrecimento"],
    folder: "Afiliados",
    tags: ["UGC", "Oferta", "Célula de Vendas"],
    notes: "O gancho inicial focado em 'perder 7kg em 21 dias' tem ótima retenção. A página de destino deles carrega em menos de 1s. Testar variação com avatar de IA.",
    savedAt: new Date(Date.now() - 3600000 * 24 * 3).toISOString() // 3 days ago
  },
  {
    id: "ad_2",
    ad: MOCK_ADS[1], // Fórmula da Renda
    collections: ["Renda Extra", "PLR"],
    folder: "Clientes",
    tags: ["Criativo", "Foco no Celular"],
    notes: "Copy direta focada na facilidade de 'trabalhar 2h por dia'. O criativo de cofre/dinheiro converte muito bem para público frio. CTA direto para WhatsApp.",
    savedAt: new Date(Date.now() - 3600000 * 12).toISOString() // 12 hours ago
  },
  {
    id: "ad_5",
    ad: MOCK_ADS[4], // Clube dos Pets
    collections: ["Pets", "E-commerce"],
    folder: "Produtos",
    tags: ["Dores do Pet", "UGC"],
    notes: "Anúncio foca na dor de 'cachorro destruindo a casa'. Ideal para dropshipping com ticket de R$ 97. Testar oferta 'Compre 1 Leve 2'.",
    savedAt: new Date(Date.now() - 3600000 * 48).toISOString() // 2 days ago
  },
  {
    id: "ad_6",
    ad: MOCK_ADS[5], // SmartGlow Store
    collections: ["Dropshipping", "E-commerce"],
    folder: "Concorrentes",
    tags: ["VSL", "Oferta Direct", "Usa Legendas"],
    notes: "Esse produto de skincare está escalado nos EUA e Europa. Texto limpo focado em benefícios imediatos. Copiar estrutura de headline.",
    savedAt: new Date(Date.now() - 3600000 * 2).toISOString() // 2 hours ago
  }
];

const PRE_SEEDED_SEARCHES: SavedSearch[] = [
  {
    id: "search_1",
    name: "Emagrecimento Brasil",
    keyword: "Emagrecimento",
    country: "BR",
    mediaType: "All",
    createdAt: new Date().toISOString()
  },
  {
    id: "search_2",
    name: "Marketing Digital Geral",
    keyword: "Marketing Digital",
    country: "All",
    mediaType: "All",
    createdAt: new Date().toISOString()
  }
];

export default function App() {
  // Navigation tabs
  const [activeTab, setActiveTab] = useState<"simulator" | "dashboard" | "extension">("simulator");

  // State
  const [savedAds, setSavedAds] = useState<SavedAd[]>([]);
  const [savedSearches, setSavedSearches] = useState<SavedSearch[]>([]);
  
  // Selected sidebar filters for Saved Ads Grid
  const [selectedCollection, setSelectedCollection] = useState<CollectionType | null>(null);
  const [selectedFolder, setSelectedFolder] = useState<FolderType | null>(null);

  // Search parameters to push from sidebar clicks into MetaAdLibrarySimulator
  const [simulatorSearchQuery, setSimulatorSearchQuery] = useState("");

  // Toast message system
  const [toasts, setToasts] = useState<{ id: string; message: string; type: "success" | "info" }[]>([]);

  // Initialize and Seed LocalStorage
  useEffect(() => {
    const storedAds = localStorage.getItem("adminer_saved_ads");
    const storedSearches = localStorage.getItem("adminer_saved_searches");

    if (storedAds) {
      setSavedAds(JSON.parse(storedAds));
    } else {
      localStorage.setItem("adminer_saved_ads", JSON.stringify(PRE_SEEDED_ADS));
      setSavedAds(PRE_SEEDED_ADS);
    }

    if (storedSearches) {
      setSavedSearches(JSON.parse(storedSearches));
    } else {
      localStorage.setItem("adminer_saved_searches", JSON.stringify(PRE_SEEDED_SEARCHES));
      setSavedSearches(PRE_SEEDED_SEARCHES);
    }
  }, []);

  // Sync state helpers
  const saveAdsToLocalStorage = (newAds: SavedAd[]) => {
    localStorage.setItem("adminer_saved_ads", JSON.stringify(newAds));
    setSavedAds(newAds);
  };

  const saveSearchesToLocalStorage = (newSearches: SavedSearch[]) => {
    localStorage.setItem("adminer_saved_searches", JSON.stringify(newSearches));
    setSavedSearches(newSearches);
  };

  // Add toast alert
  const showToast = (message: string, type: "success" | "info" = "success") => {
    const id = Date.now().toString();
    setToasts(prev => [...prev, { id, message, type }]);
    setTimeout(() => {
      setToasts(prev => prev.filter(t => t.id !== id));
    }, 4000);
  };

  // Actions
  const handleAdSaved = (newSavedAd: SavedAd) => {
    if (savedAds.some(item => item.id === newSavedAd.id)) {
      showToast("Este anúncio já está salvo!", "info");
      return;
    }
    const updated = [newSavedAd, ...savedAds];
    saveAdsToLocalStorage(updated);
    showToast(`Anúncio de "${newSavedAd.ad.pageName}" salvo com sucesso!`);
  };

  const handleAdRemoved = (id: string) => {
    const updated = savedAds.filter(item => item.id !== id);
    saveAdsToLocalStorage(updated);
    showToast("Anúncio removido dos seus salvos.", "info");
  };

  const handleUpdateAdMeta = (
    id: string, 
    meta: { collections: CollectionType[]; folder?: FolderType; tags: string[]; notes: string }
  ) => {
    const updated = savedAds.map(item => {
      if (item.id === id) {
        return {
          ...item,
          collections: meta.collections,
          folder: meta.folder,
          tags: meta.tags,
          notes: meta.notes
        };
      }
      return item;
    });
    saveAdsToLocalStorage(updated);
    showToast("Metadados atualizados com sucesso!");
  };

  const handleSaveSearch = (searchData: { name: string; keyword: string; country: string }) => {
    const newSearch: SavedSearch = {
      id: "search_" + Date.now(),
      name: searchData.name,
      keyword: searchData.keyword,
      country: searchData.country,
      mediaType: "All",
      createdAt: new Date().toISOString()
    };
    const updated = [newSearch, ...savedSearches];
    saveSearchesToLocalStorage(updated);
    showToast(`Busca por "${searchData.keyword}" salva na barra lateral!`);
  };

  const handleDeleteSavedSearch = (id: string) => {
    const updated = savedSearches.filter(s => s.id !== id);
    saveSearchesToLocalStorage(updated);
    showToast("Pesquisa rápida removida.", "info");
  };

  // Execute Saved Search
  const handleExecuteSavedSearch = (search: SavedSearch) => {
    // Switch to simulator and fill the parameters
    setActiveTab("simulator");
    // We can query the element or trust simulator handles search state.
    // Let's scroll slightly to the simulator to make it focus
    showToast(`Pesquisa de "${search.keyword}" carregada no Simulador!`);
    
    // We simulate typing in the search bar of the simulator by targeting the element or triggering state.
    const searchInput = document.querySelector("input[placeholder*='Pesquisar por palavras']") as HTMLInputElement;
    if (searchInput) {
      searchInput.value = search.keyword;
      // Trigger native React state update
      const event = new Event('input', { bubbles: true });
      searchInput.dispatchEvent(event);
    }
  };

  return (
    <div className="min-h-screen bg-slate-950 text-slate-100 flex flex-col font-sans selection:bg-blue-600/30 selection:text-white">
      
      {/* Toast Notification HUD */}
      <div className="fixed bottom-5 right-5 z-50 space-y-2.5 max-w-sm pointer-events-none">
        <AnimatePresence>
          {toasts.map(toast => (
            <motion.div
              key={toast.id}
              initial={{ opacity: 0, x: 50, y: 10 }}
              animate={{ opacity: 1, x: 0, y: 0 }}
              exit={{ opacity: 0, x: 50 }}
              className={`p-4 rounded-xl shadow-2xl border flex items-start gap-3 pointer-events-auto ${
                toast.type === "success" 
                  ? "bg-slate-900 border-emerald-900/60 text-emerald-300"
                  : "bg-slate-900 border-blue-900/60 text-blue-300"
              }`}
            >
              <div className={`p-1.5 rounded-lg shrink-0 ${
                toast.type === "success" ? "bg-emerald-950/80 text-emerald-400" : "bg-blue-950/80 text-blue-400"
              }`}>
                <Sparkles className="w-4 h-4" />
              </div>
              <div className="flex-1 text-xs font-semibold leading-relaxed">
                {toast.message}
              </div>
            </motion.div>
          ))}
        </AnimatePresence>
      </div>

      {/* Modern High-End Dark Topbar Navigation */}
      <header className="bg-slate-900/90 backdrop-blur-md border-b border-slate-850 sticky top-0 z-40">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between">
          {/* Logo & Brand */}
          <div className="flex items-center gap-3">
            <div className="w-9 h-9 rounded-xl bg-gradient-to-tr from-blue-600 via-indigo-600 to-cyan-500 flex items-center justify-center text-white font-extrabold shadow-lg shadow-blue-900/30">
              💎
            </div>
            <div>
              <div className="flex items-center gap-1.5">
                <h1 className="font-extrabold text-base tracking-tight text-white">AdMiner</h1>
                <span className="text-[9px] bg-blue-950 text-blue-400 font-bold px-1.5 py-0.2 rounded border border-blue-900/50 uppercase tracking-widest font-mono">Chrome Ext</span>
              </div>
              <p className="text-[10px] text-slate-500 font-medium">Garimpo Inteligente de Criativos Vencedores</p>
            </div>
          </div>

          {/* Primary View Navigation Tabs */}
          <nav className="flex items-center gap-1 bg-slate-950 p-1 rounded-lg border border-slate-850">
            <button
              onClick={() => setActiveTab("simulator")}
              className={`flex items-center gap-2 px-3.5 py-1.5 rounded-md text-xs font-bold transition-all ${
                activeTab === "simulator"
                  ? "bg-slate-900 text-white shadow"
                  : "text-slate-400 hover:text-slate-200"
              }`}
            >
              <Chrome className="w-3.5 h-3.5 text-blue-500" />
              Simulador da Extensão
            </button>

            <button
              onClick={() => setActiveTab("dashboard")}
              className={`flex items-center gap-2 px-3.5 py-1.5 rounded-md text-xs font-bold transition-all relative ${
                activeTab === "dashboard"
                  ? "bg-slate-900 text-white shadow"
                  : "text-slate-400 hover:text-slate-200"
              }`}
            >
              <Database className="w-3.5 h-3.5 text-emerald-500" />
              Painel AdMiner
              {savedAds.length > 0 && (
                <span className="absolute -top-1.5 -right-1 bg-blue-600 text-white font-mono text-[8px] px-1.5 py-0.2 rounded-full font-bold">
                  {savedAds.length}
                </span>
              )}
            </button>

            <button
              onClick={() => setActiveTab("extension")}
              className={`flex items-center gap-2 px-3.5 py-1.5 rounded-md text-xs font-bold transition-all ${
                activeTab === "extension"
                  ? "bg-slate-900 text-white shadow"
                  : "text-slate-400 hover:text-slate-200"
              }`}
            >
              <Download className="w-3.5 h-3.5 text-amber-500" />
              Código da Extensão
            </button>
          </nav>

          {/* User Indicator Badge / External Help link */}
          <div className="hidden sm:flex items-center gap-3">
            <a 
              href="https://www.facebook.com/ads/library/" 
              target="_blank" 
              rel="noopener noreferrer"
              className="flex items-center gap-1 text-[11px] font-semibold text-slate-400 hover:text-slate-200 transition-colors bg-slate-950 border border-slate-850 px-3 py-1.5 rounded-lg"
            >
              Ir para Biblioteca Original
              <ExternalLink className="w-3 h-3 text-slate-500" />
            </a>
          </div>
        </div>
      </header>

      {/* Main Container Workspace */}
      <main className="flex-1 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 w-full">
        
        {/* Animated Tab Switching Container */}
        <div className="space-y-8">
          
          {/* TAB 1: Meta Ad Library & Chrome Overlay Simulator */}
          {activeTab === "simulator" && (
            <motion.div
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              className="space-y-6"
            >
              {/* Context Intro Header */}
              <div className="bg-gradient-to-r from-blue-950/20 via-indigo-950/10 to-transparent border border-slate-900 rounded-2xl p-6 flex flex-col md:flex-row md:items-center justify-between gap-6">
                <div className="space-y-1">
                  <h3 className="text-lg font-bold text-white flex items-center gap-2">
                    🛠️ Como funciona a Mineração da Extensão?
                  </h3>
                  <p className="text-xs text-slate-400 leading-relaxed max-w-2xl">
                    Utilize o simulador da Biblioteca de Anúncios abaixo. Ao filtrar ou pesquisar termos (ex: Próstata, Diabetes, Emagrecimento), 
                    você pode clicar no botão <strong>"GARIMPAR ANÚNCIOS AGORA"</strong> no widget flutuante da extensão para escanear a página e salvar os anúncios.
                  </p>
                </div>
                
                <button
                  onClick={() => setActiveTab("dashboard")}
                  className="px-5 py-2.5 bg-blue-600 hover:bg-blue-700 text-white text-xs font-bold rounded-xl transition-all shadow-md shadow-blue-900/15 shrink-0 flex items-center gap-2"
                >
                  Ver Meus Favoritos Salvos
                  <span>→</span>
                </button>
              </div>

              {/* Simulation Component */}
              <MetaAdLibrarySimulator 
                onAdSaved={handleAdSaved}
                savedAds={savedAds}
                savedSearches={savedSearches}
                onSaveSearch={handleSaveSearch}
                onAdRemoved={handleAdRemoved}
              />
            </motion.div>
          )}

          {/* TAB 2: Full Analytics Dashboard and Folder-organized Ads Explorer */}
          {activeTab === "dashboard" && (
            <motion.div
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              className="space-y-8"
            >
              {/* Quick Analytics Summary Panel */}
              <StatsDashboard savedAds={savedAds} />

              {/* Master Explorer Grid Section */}
              <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
                {/* Folder & Fast Presets Left Menu (3 columns) */}
                <div className="lg:col-span-3">
                  <div className="bg-slate-900 border border-slate-800 rounded-xl p-4 sticky top-24 shadow-lg space-y-4">
                    <h3 className="text-xs font-bold text-slate-400 uppercase tracking-wider px-1">
                      Minhas Coleções
                    </h3>
                    
                    <FolderSidebar 
                      selectedCollection={selectedCollection}
                      onSelectCollection={setSelectedCollection}
                      selectedFolder={selectedFolder}
                      onSelectFolder={setSelectedFolder}
                      savedSearches={savedSearches}
                      onExecuteSavedSearch={handleExecuteSavedSearch}
                      onDeleteSavedSearch={handleDeleteSavedSearch}
                      savedAds={savedAds}
                    />
                  </div>
                </div>

                {/* Main Database Listing Grid & Bulk Actions (9 columns) */}
                <div className="lg:col-span-9 space-y-4">
                  <div className="flex items-center justify-between border-b border-slate-850 pb-2">
                    <div>
                      <h3 className="font-extrabold text-lg text-white">
                        {selectedCollection ? `Nicho: ${selectedCollection}` : selectedFolder ? `Pasta: ${selectedFolder}` : "Banco Geral de Criativos"}
                      </h3>
                      <p className="text-xs text-slate-500">
                        Gerencie copies, links, mídias e tags de anúncios guardados
                      </p>
                    </div>

                    <span className="text-xs bg-slate-900 border border-slate-800 text-slate-400 font-bold px-2.5 py-1 rounded-lg">
                      {savedAds.length} salvo(s)
                    </span>
                  </div>

                  <SavedAdsGrid 
                    savedAds={savedAds}
                    selectedCollection={selectedCollection}
                    selectedFolder={selectedFolder}
                    onAdRemoved={handleAdRemoved}
                    onUpdateAdMeta={handleUpdateAdMeta}
                  />
                </div>
              </div>
            </motion.div>
          )}

          {/* TAB 3: Complete Manifest V3 Code Export & Installer */}
          {activeTab === "extension" && (
            <motion.div
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              className="space-y-6"
            >
              <div className="bg-slate-900 border border-slate-800 rounded-2xl p-6">
                <div className="max-w-3xl">
                  <h3 className="text-lg font-bold text-white flex items-center gap-2">
                    📦 Baixe o Código Fonte da Extensão AdMiner
                  </h3>
                  <p className="text-xs text-slate-400 leading-relaxed mt-2">
                    Abaixo você encontrará a implementação completa e estruturada da extensão utilizando 
                    <strong> Manifest V3 do Google Chrome</strong>. Você pode copiar o código de cada arquivo ou 
                    fazer o download individual para carregar diretamente em seu navegador em modo desenvolvedor.
                  </p>
                </div>
              </div>

              {/* Code viewer Component */}
              <ExtensionCodeViewer />
            </motion.div>
          )}

        </div>
      </main>

      {/* Modern Compact Minimal Footer */}
      <footer className="mt-auto bg-slate-900/60 border-t border-slate-850 py-8 text-center text-xs text-slate-500">
        <div className="max-w-7xl mx-auto px-4 space-y-3">
          <p>
            <strong>AdMiner v1.0.0</strong> • Simulador de Extensão Chrome para Biblioteca de Anúncios Meta.
          </p>
          <div className="flex justify-center gap-4 text-[11px] text-slate-600 font-medium">
            <span>Privacidade Local 100% Garantida via IndexedDB/Storage</span>
            <span>•</span>
            <span>Estilo Escuro Minimalista Ultra Rápido</span>
          </div>
          <p className="text-[10px] text-slate-700">
            AdMiner é uma ferramenta independente e não possui filiação, patrocínio ou associação com a Meta Inc., Facebook ou Instagram.
          </p>
        </div>
      </footer>
    </div>
  );
}
