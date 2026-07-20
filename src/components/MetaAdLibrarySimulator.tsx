/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useMemo } from "react";
import { motion, AnimatePresence } from "motion/react";
import { 
  Search, 
  Sparkles, 
  Filter, 
  Globe, 
  Film, 
  Image as ImageIcon, 
  Layers, 
  Check, 
  ExternalLink, 
  Chrome, 
  ArrowRight,
  Database,
  Tag,
  Folder,
  Plus,
  AlertCircle
} from "lucide-react";
import { MetaAd, SavedAd, CollectionType, FolderType } from "../types";
import { MOCK_ADS } from "../mockData";

interface MetaAdLibrarySimulatorProps {
  onAdSaved: (savedAd: SavedAd) => void;
  savedAds: SavedAd[];
  savedSearches: any[];
  onSaveSearch: (search: { name: string; keyword: string; country: string }) => void;
  onAdRemoved: (id: string) => void;
}

export default function MetaAdLibrarySimulator({
  onAdSaved,
  savedAds,
  savedSearches,
  onSaveSearch,
  onAdRemoved
}: MetaAdLibrarySimulatorProps) {
  // Simulator Filter States
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedCountry, setSelectedCountry] = useState("All");
  const [selectedMediaType, setSelectedMediaType] = useState("All");
  const [selectedCategory, setSelectedCategory] = useState("All");

  // Extension overlay state
  const [isExtensionOpen, setIsExtensionOpen] = useState(true);
  const [isScanning, setIsScanning] = useState(false);
  const [scannedAds, setScannedAds] = useState<MetaAd[]>([]);
  const [scanTimestamp, setScanTimestamp] = useState<string | null>(null);

  // New Save Options modal/fields for scanned ads
  const [adSpecificMeta, setAdSpecificMeta] = useState<Record<string, {
    collections: CollectionType[];
    folder?: FolderType;
    tags: string[];
    notes: string;
  }>>({});

  // Quick preset keywords for "Pesquisa Inteligente"
  const quickKeywords = [
    "Próstata", "Diabetes", "Pix", "Marketing Digital", "Finanças", "Cursos", "Concurso", "Emagrecimento"
  ];

  // Filtering MOCK_ADS based on search/filters
  const filteredAds = useMemo(() => {
    return MOCK_ADS.filter(ad => {
      const matchesSearch = 
        ad.pageName.toLowerCase().includes(searchQuery.toLowerCase()) ||
        ad.primaryText.toLowerCase().includes(searchQuery.toLowerCase()) ||
        ad.category.toLowerCase().includes(searchQuery.toLowerCase());
      
      const matchesCountry = selectedCountry === "All" || ad.country === selectedCountry;
      const matchesMediaType = selectedMediaType === "All" || ad.mediaType === selectedMediaType;
      const matchesCategory = selectedCategory === "All" || ad.category === selectedCategory;

      return matchesSearch && matchesCountry && matchesMediaType && matchesCategory;
    });
  }, [searchQuery, selectedCountry, selectedMediaType, selectedCategory]);

  // Action: Trigger chrome extension scan
  const handleScanDOM = () => {
    setIsScanning(true);
    setScannedAds([]);
    
    setTimeout(() => {
      setIsScanning(false);
      setScannedAds(filteredAds);
      setScanTimestamp(new Date().toLocaleTimeString());
      
      // Initialize metadata state for scanned ads
      const initialMeta: Record<string, any> = {};
      filteredAds.forEach(ad => {
        initialMeta[ad.id] = {
          collections: ad.category ? [ad.category as CollectionType] : [],
          folder: "Afiliados" as FolderType,
          tags: ["Criativo", "Oferta"],
          notes: ""
        };
      });
      setAdSpecificMeta(initialMeta);
    }, 1500); // Realistic scan delay
  };

  // Check if an ad is already saved in parent database
  const isAdSavedInDb = (adId: string) => {
    return savedAds.some(sa => sa.id === adId);
  };

  // Toggle collection for specific scanned ad
  const toggleScannedCollection = (adId: string, col: CollectionType) => {
    setAdSpecificMeta(prev => {
      const current = prev[adId] || { collections: [], folder: undefined, tags: [], notes: "" };
      const exists = current.collections.includes(col);
      const updatedCols = exists 
        ? current.collections.filter(c => c !== col) 
        : [...current.collections, col];
      return {
        ...prev,
        [adId]: { ...current, collections: updatedCols }
      };
    });
  };

  // Add tag for specific scanned ad
  const handleAddScannedTag = (adId: string, tag: string) => {
    if (!tag.trim()) return;
    setAdSpecificMeta(prev => {
      const current = prev[adId] || { collections: [], folder: undefined, tags: [], notes: "" };
      if (current.tags.includes(tag.trim())) return prev;
      return {
        ...prev,
        [adId]: { ...current, tags: [...current.tags, tag.trim()] }
      };
    });
  };

  // Remove tag for specific scanned ad
  const handleRemoveScannedTag = (adId: string, tagToRemove: string) => {
    setAdSpecificMeta(prev => {
      const current = prev[adId] || { collections: [], folder: undefined, tags: [], notes: "" };
      return {
        ...prev,
        [adId]: { ...current, tags: current.tags.filter(t => t !== tagToRemove) }
      };
    });
  };

  // Update notes for specific scanned ad
  const handleUpdateScannedNotes = (adId: string, val: string) => {
    setAdSpecificMeta(prev => {
      const current = prev[prev[adId] ? adId : adId] || { collections: [], folder: undefined, tags: [], notes: "" };
      return {
        ...prev,
        [adId]: { ...current, notes: val }
      };
    });
  };

  // Update folder for scanned ad
  const handleUpdateScannedFolder = (adId: string, folder: FolderType) => {
    setAdSpecificMeta(prev => {
      const current = prev[adId] || { collections: [], folder: undefined, tags: [], notes: "" };
      return {
        ...prev,
        [adId]: { ...current, folder }
      };
    });
  };

  // Save Scanned Ad
  const handleSaveAd = (ad: MetaAd) => {
    const meta = adSpecificMeta[ad.id] || {
      collections: ad.category ? [ad.category as CollectionType] : [],
      folder: "Afiliados" as FolderType,
      tags: ["Criativo"],
      notes: ""
    };

    onAdSaved({
      id: ad.id,
      ad,
      collections: meta.collections,
      folder: meta.folder,
      tags: meta.tags,
      notes: meta.notes,
      savedAt: new Date().toISOString()
    });
  };

  // Save current search as query
  const handleSaveSearchPreset = () => {
    if (!searchQuery) return;
    onSaveSearch({
      name: `Busca: "${searchQuery}" (${selectedCountry})`,
      keyword: searchQuery,
      country: selectedCountry
    });
  };

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-6" id="simulator-container">
      {/* LEFT: Meta Ad Library Simulator Area (8 columns on large screen) */}
      <div className="lg:col-span-8 bg-slate-900 border border-slate-800 rounded-xl p-6 overflow-hidden relative shadow-2xl">
        {/* Ad Library Header Mock */}
        <div className="flex flex-col md:flex-row md:items-center justify-between pb-6 border-b border-slate-800 gap-4">
          <div>
            <div className="flex items-center gap-2 text-blue-500 font-semibold text-xs tracking-wider uppercase">
              <span className="w-2 h-2 rounded-full bg-blue-500 animate-pulse"></span>
              Meta Ads Ecosystem
            </div>
            <h2 className="text-xl font-bold text-white flex items-center gap-2 mt-1">
              Biblioteca de Anúncios <span className="text-xs bg-slate-800 text-slate-400 font-mono px-2 py-0.5 rounded border border-slate-700">Simulador</span>
            </h2>
          </div>
          
          <button 
            onClick={handleSaveSearchPreset}
            disabled={!searchQuery}
            className="flex items-center gap-2 px-3.5 py-1.5 rounded-lg border border-slate-700 hover:border-blue-500 hover:bg-blue-950/30 text-xs font-semibold text-slate-300 hover:text-blue-400 transition-all disabled:opacity-40 disabled:cursor-not-allowed"
          >
            <Sparkles className="w-3.5 h-3.5" />
            Salvar Busca Rápida
          </button>
        </div>

        {/* Search & Filter bar styled like real Facebook */}
        <div className="mt-6 space-y-4">
          <div className="grid grid-cols-1 sm:grid-cols-12 gap-3">
            {/* Search Input */}
            <div className="sm:col-span-6 relative">
              <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-500 w-4 h-4" />
              <input 
                type="text"
                placeholder="Pesquisar por palavras, nicho, página..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="w-full pl-10 pr-4 py-2 bg-slate-950 border border-slate-800 rounded-lg text-sm text-slate-200 placeholder-slate-500 focus:outline-none focus:border-blue-500 focus:ring-1 focus:ring-blue-500 transition-all"
              />
              {searchQuery && (
                <button 
                  onClick={() => setSearchQuery("")}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-500 hover:text-slate-300 text-xs"
                >
                  Limpar
                </button>
              )}
            </div>

            {/* Country Filter */}
            <div className="sm:col-span-2 relative">
              <Globe className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-500 w-3.5 h-3.5" />
              <select
                value={selectedCountry}
                onChange={(e) => setSelectedCountry(e.target.value)}
                className="w-full pl-8 pr-2 py-2 bg-slate-950 border border-slate-800 rounded-lg text-xs text-slate-300 focus:outline-none focus:border-blue-500 cursor-pointer appearance-none"
              >
                <option value="All">Todos Países</option>
                <option value="BR">Brasil (BR)</option>
                <option value="US">Estados Unidos (US)</option>
                <option value="PT">Portugal (PT)</option>
              </select>
            </div>

            {/* Media Type Filter */}
            <div className="sm:col-span-2">
              <select
                value={selectedMediaType}
                onChange={(e) => setSelectedMediaType(e.target.value)}
                className="w-full px-3 py-2 bg-slate-950 border border-slate-800 rounded-lg text-xs text-slate-300 focus:outline-none focus:border-blue-500 cursor-pointer"
              >
                <option value="All">Mídia (Todas)</option>
                <option value="video">Apenas Vídeo</option>
                <option value="image">Apenas Imagem</option>
                <option value="carousel">Carrossel</option>
              </select>
            </div>

            {/* Category Filter */}
            <div className="sm:col-span-2">
              <select
                value={selectedCategory}
                onChange={(e) => setSelectedCategory(e.target.value)}
                className="w-full px-3 py-2 bg-slate-950 border border-slate-800 rounded-lg text-xs text-slate-300 focus:outline-none focus:border-blue-500 cursor-pointer"
              >
                <option value="All">Categorias (Todas)</option>
                <option value="Emagrecimento">Emagrecimento</option>
                <option value="Renda Extra">Renda Extra</option>
                <option value="Concurso">Concurso</option>
                <option value="Relacionamento">Relacionamento</option>
                <option value="Pets">Pets</option>
                <option value="Dropshipping">Dropshipping</option>
                <option value="PLR">PLR</option>
                <option value="E-commerce">E-Commerce</option>
              </select>
            </div>
          </div>

          {/* Quick Smart Keywords (Pesquisa Inteligente) */}
          <div className="flex flex-wrap gap-1.5 items-center py-2 border-b border-slate-800/50">
            <span className="text-[11px] text-slate-500 mr-2 font-medium">Garimpo Rápido:</span>
            {quickKeywords.map((kw) => (
              <button
                key={kw}
                onClick={() => setSearchQuery(kw)}
                className={`text-[11px] px-2.5 py-1 rounded-full border transition-all ${
                  searchQuery.toLowerCase() === kw.toLowerCase() 
                    ? "bg-blue-600 text-white border-blue-500 shadow-md"
                    : "bg-slate-950 text-slate-400 border-slate-800 hover:border-slate-700 hover:text-slate-300"
                }`}
              >
                {kw}
              </button>
            ))}
          </div>
        </div>

        {/* Results Info */}
        <div className="flex items-center justify-between text-xs text-slate-400 mt-4 mb-2">
          <span>
            Exibindo <strong className="text-white">{filteredAds.length}</strong> de <strong className="text-white">{MOCK_ADS.length}</strong> anúncios públicos
          </span>
          {searchQuery && (
            <span className="text-blue-400 flex items-center gap-1">
              <Filter className="w-3 h-3" /> Filtro de busca ativo
            </span>
          )}
        </div>

        {/* Ad Cards Mock Scrollable Viewport */}
        <div className="mt-4 grid grid-cols-1 sm:grid-cols-2 gap-4 max-h-[600px] overflow-y-auto pr-2 custom-scrollbar">
          {filteredAds.length > 0 ? (
            filteredAds.map((ad) => {
              const saved = isAdSavedInDb(ad.id);
              return (
                <div 
                  key={ad.id} 
                  className="bg-slate-950 border border-slate-800 rounded-lg overflow-hidden flex flex-col hover:border-slate-700 transition-all group"
                >
                  {/* Top Status Panel of FB Ads */}
                  <div className="p-3 bg-slate-900/50 border-b border-slate-800 flex justify-between items-center text-[11px] text-slate-400">
                    <span className="flex items-center gap-1 font-semibold text-slate-300">
                      <span className={`w-1.5 h-1.5 rounded-full ${ad.isActive ? "bg-emerald-500" : "bg-red-500"}`}></span>
                      {ad.isActive ? "Ativo" : "Inativo"}
                    </span>
                    <span>Iniciou: {ad.startDate}</span>
                  </div>

                  {/* Page Header */}
                  <div className="p-3.5 flex items-center gap-3">
                    <img 
                      src={ad.pageLogoUrl} 
                      alt={ad.pageName} 
                      className="w-10 h-10 rounded-full border border-slate-800 object-cover"
                      referrerPolicy="no-referrer"
                    />
                    <div className="flex-1 min-w-0">
                      <div className="font-bold text-slate-200 text-sm truncate">{ad.pageName}</div>
                      <div className="text-[11px] text-slate-500 flex items-center gap-1.5">
                        <span className="px-1.5 py-0.2 bg-slate-800 text-slate-400 rounded text-[10px] uppercase font-mono">{ad.country}</span>
                        <span>• ID: {ad.id}</span>
                      </div>
                    </div>
                  </div>

                  {/* Primary text */}
                  <div className="px-4 pb-3 flex-1">
                    <p className="text-xs text-slate-300 leading-relaxed line-clamp-4 select-text">
                      {ad.primaryText}
                    </p>
                  </div>

                  {/* Media Section */}
                  <div className="relative aspect-video bg-slate-900 border-y border-slate-800 overflow-hidden flex items-center justify-center">
                    <img 
                      src={ad.mediaUrl} 
                      alt="Media thumbnail" 
                      className="w-full h-full object-cover select-none group-hover:scale-105 transition-transform duration-500"
                      referrerPolicy="no-referrer"
                    />
                    
                    {/* Media Type Icon Overlay */}
                    <div className="absolute top-2 right-2 bg-black/70 backdrop-blur-md text-[10px] px-2 py-1 rounded flex items-center gap-1 text-white">
                      {ad.mediaType === "video" && (
                        <>
                          <Film className="w-3.5 h-3.5 text-blue-400" />
                          <span>Video ({ad.videoDuration})</span>
                        </>
                      )}
                      {ad.mediaType === "image" && (
                        <>
                          <ImageIcon className="w-3.5 h-3.5 text-emerald-400" />
                          <span>Imagem</span>
                        </>
                      )}
                      {ad.mediaType === "carousel" && (
                        <>
                          <Layers className="w-3.5 h-3.5 text-amber-400" />
                          <span>Carrossel</span>
                        </>
                      )}
                    </div>
                  </div>

                  {/* FB Footer Action Panel */}
                  <div className="p-3 bg-slate-900/30 flex items-center justify-between gap-2 border-t border-slate-800">
                    <div className="min-w-0">
                      <div className="text-[10px] text-slate-500 font-mono truncate">{ad.landingPageUrl}</div>
                    </div>
                    
                    <a 
                      href={ad.adLink} 
                      target="_blank" 
                      rel="noopener noreferrer"
                      className="text-slate-400 hover:text-white transition-colors p-1"
                      title="Ver na Biblioteca Oficial"
                    >
                      <ExternalLink className="w-3.5 h-3.5" />
                    </a>
                  </div>

                  {/* Simulation Save Ribbon */}
                  <div className="px-3 py-2 bg-slate-900 border-t border-slate-800 flex gap-2">
                    {saved ? (
                      <button 
                        onClick={() => onAdRemoved(ad.id)}
                        className="w-full py-1.5 bg-emerald-950/40 hover:bg-red-950/40 border border-emerald-800 hover:border-red-800 text-emerald-400 hover:text-red-400 text-xs font-semibold rounded transition-all flex items-center justify-center gap-1"
                      >
                        <Check className="w-3.5 h-3.5" />
                        Salvo (Remover)
                      </button>
                    ) : (
                      <button 
                        onClick={() => handleSaveAd(ad)}
                        className="w-full py-1.5 bg-blue-600 hover:bg-blue-700 text-white text-xs font-semibold rounded transition-all flex items-center justify-center gap-1.5 shadow-md shadow-blue-950/20"
                      >
                        💎 AdMiner: Salvar Anúncio
                      </button>
                    )}
                  </div>
                </div>
              );
            })
          ) : (
            <div className="col-span-2 text-center py-20 bg-slate-950 rounded-lg border border-slate-800 border-dashed">
              <AlertCircle className="w-10 h-10 text-slate-600 mx-auto mb-3 animate-pulse" />
              <p className="text-slate-400 font-medium">Nenhum anúncio corresponde aos filtros</p>
              <p className="text-slate-600 text-xs mt-1">Tente ajustar suas palavras ou mude os filtros no topo</p>
            </div>
          )}
        </div>
      </div>

      {/* RIGHT: AdMiner Extension HUD Simulator (4 columns) */}
      <div className="lg:col-span-4 flex flex-col gap-4">
        {/* Connection Toggle & Header */}
        <div className="bg-slate-900 border border-slate-800 rounded-xl p-4 flex items-center justify-between shadow-lg">
          <div className="flex items-center gap-2.5">
            <div className="p-2 bg-blue-950 rounded-lg border border-blue-800 text-blue-400">
              <Chrome className="w-5 h-5" />
            </div>
            <div>
              <h3 className="font-bold text-white text-sm">Extensão AdMiner</h3>
              <p className="text-[11px] text-slate-500">Simulador de Plugin Ativo</p>
            </div>
          </div>

          <button 
            onClick={() => setIsExtensionOpen(!isExtensionOpen)}
            className={`text-xs font-bold px-3 py-1.5 rounded-lg border transition-all ${
              isExtensionOpen 
                ? "bg-slate-800 text-slate-300 border-slate-700 hover:bg-slate-700" 
                : "bg-blue-600 text-white border-blue-500 hover:bg-blue-700 animate-pulse"
            }`}
          >
            {isExtensionOpen ? "Recolher" : "Ativar Widget"}
          </button>
        </div>

        {/* Extension Panel Simulator content */}
        <AnimatePresence>
          {isExtensionOpen && (
            <motion.div
              initial={{ opacity: 0, y: 15 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: 15 }}
              className="bg-slate-950 border border-slate-800 rounded-xl shadow-2xl overflow-hidden flex flex-col border-blue-900/40 relative"
            >
              {/* Laser scanning animation bar when active */}
              {isScanning && (
                <div className="absolute left-0 right-0 top-0 h-1 bg-gradient-to-r from-blue-500 via-cyan-400 to-indigo-600 z-50 animate-pulse"></div>
              )}

              {/* Extension Topbar */}
              <div className="p-4 bg-slate-900 border-b border-slate-800 flex items-center justify-between">
                <div className="flex items-center gap-1.5 font-bold text-xs text-white">
                  <span className="w-2.5 h-2.5 rounded-full bg-blue-500"></span>
                  <span>AdMiner popup.html</span>
                </div>
                <div className="flex items-center gap-1.5">
                  <span className="text-[10px] px-1.5 py-0.5 rounded bg-emerald-950 text-emerald-400 border border-emerald-800/60 font-mono">
                    ● V3 Ativo
                  </span>
                </div>
              </div>

              {/* Action trigger button inside Chrome Extension popup */}
              <div className="p-5 border-b border-slate-900 bg-slate-900/30">
                <button
                  onClick={handleScanDOM}
                  disabled={isScanning}
                  className="w-full py-3 px-4 bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-700 hover:to-indigo-700 text-white rounded-lg font-bold text-xs transition-all shadow-lg shadow-blue-900/20 flex items-center justify-center gap-2 relative overflow-hidden"
                >
                  {isScanning ? (
                    <>
                      <div className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin"></div>
                      <span>Minerando página atual...</span>
                    </>
                  ) : (
                    <>
                      <Search className="w-4 h-4 animate-bounce" />
                      <span>GARIMPAR ANÚNCIOS AGORA</span>
                    </>
                  )}
                </button>
                <p className="text-[10px] text-slate-500 mt-2 text-center">
                  Extrai em tempo real todos os anúncios que o simulador de biblioteca carregou.
                </p>
              </div>

              {/* Scan Metrics / State */}
              <div className="p-4 bg-slate-900/60 border-b border-slate-850 flex items-center justify-between text-[11px] text-slate-400">
                <span>Último Scan: <strong className="text-slate-300">{scanTimestamp || "Nunca"}</strong></span>
                <span>Anúncios na Tela: <strong className="text-slate-300">{filteredAds.length}</strong></span>
              </div>

              {/* Extracted Ads Setup Scrollbox */}
              <div className="p-4 flex-1 max-h-[430px] overflow-y-auto space-y-4 custom-scrollbar">
                {scannedAds.length > 0 ? (
                  <>
                    <div className="text-xs text-slate-400 font-semibold mb-2">
                      Ajuste antes de Salvar ({scannedAds.length} detectados):
                    </div>
                    {scannedAds.map((ad) => {
                      const adMeta = adSpecificMeta[ad.id] || {
                        collections: ad.category ? [ad.category as CollectionType] : [],
                        folder: "Afiliados" as FolderType,
                        tags: ["Criativo"],
                        notes: ""
                      };
                      const saved = isAdSavedInDb(ad.id);
                      
                      return (
                        <div 
                          key={`scan-${ad.id}`} 
                          className={`p-3 rounded-lg border transition-all ${
                            saved 
                              ? "bg-slate-900/40 border-emerald-950" 
                              : "bg-slate-900 border-slate-800"
                          }`}
                        >
                          {/* Mini header */}
                          <div className="flex justify-between items-start mb-2">
                            <div className="min-w-0">
                              <div className="font-bold text-xs text-slate-200 truncate">{ad.pageName}</div>
                              <div className="text-[10px] text-slate-500 font-mono mt-0.5 truncate">{ad.landingPageUrl}</div>
                            </div>
                            <span className="text-[10px] px-1.5 py-0.2 bg-slate-800 text-slate-400 rounded uppercase font-mono">
                              {ad.mediaType}
                            </span>
                          </div>

                          {/* Quick Edit Config */}
                          {!saved ? (
                            <div className="mt-3 space-y-2.5 pt-2 border-t border-slate-800/80">
                              {/* Collections */}
                              <div>
                                <label className="text-[10px] text-slate-500 uppercase font-bold tracking-wider block mb-1">Nicho / Coleção</label>
                                <div className="flex flex-wrap gap-1">
                                  {(["Emagrecimento", "Renda Extra", "Concurso", "Relacionamento", "Pets", "Dropshipping", "PLR", "E-commerce"] as CollectionType[]).map((col) => {
                                    const active = adMeta.collections.includes(col);
                                    return (
                                      <button
                                        key={col}
                                        type="button"
                                        onClick={() => toggleScannedCollection(ad.id, col)}
                                        className={`text-[9px] px-1.5 py-0.5 rounded ${
                                          active 
                                            ? "bg-blue-600 text-white" 
                                            : "bg-slate-950 text-slate-400 hover:text-slate-200"
                                        }`}
                                      >
                                        {col}
                                      </button>
                                    );
                                  })}
                                </div>
                              </div>

                              {/* Folder selection */}
                              <div>
                                <label className="text-[10px] text-slate-500 uppercase font-bold tracking-wider block mb-1">Pasta Organização</label>
                                <select
                                  value={adMeta.folder || ""}
                                  onChange={(e) => handleUpdateScannedFolder(ad.id, e.target.value as FolderType)}
                                  className="w-full px-2 py-1 bg-slate-950 border border-slate-800 rounded text-[10px] text-slate-300 focus:outline-none"
                                >
                                  <option value="">Nenhuma Pasta</option>
                                  {(["Clientes", "Projetos", "Produtos", "Concorrentes", "Afiliados"] as FolderType[]).map((f) => (
                                    <option key={f} value={f}>{f}</option>
                                  ))}
                                </select>
                              </div>

                              {/* Dynamic Tags */}
                              <div>
                                <label className="text-[10px] text-slate-500 uppercase font-bold tracking-wider block mb-1">Tags Personalizadas</label>
                                <div className="flex flex-wrap gap-1 mb-1.5">
                                  {adMeta.tags.map((t) => (
                                    <span 
                                      key={t}
                                      className="text-[9px] px-1.5 py-0.5 bg-slate-850 border border-slate-800 text-slate-400 rounded flex items-center gap-1"
                                    >
                                      {t}
                                      <button 
                                        type="button" 
                                        onClick={() => handleRemoveScannedTag(ad.id, t)}
                                        className="text-red-500 hover:text-red-400"
                                      >
                                        ×
                                      </button>
                                    </span>
                                  ))}
                                </div>
                                <div className="flex gap-1">
                                  <input 
                                    type="text"
                                    placeholder="Add tag..."
                                    onKeyDown={(e) => {
                                      if (e.key === 'Enter') {
                                        e.preventDefault();
                                        const input = e.currentTarget;
                                        handleAddScannedTag(ad.id, input.value);
                                        input.value = "";
                                      }
                                    }}
                                    className="flex-1 bg-slate-950 border border-slate-850 px-2 py-0.5 rounded text-[10px] text-slate-300 placeholder-slate-600 focus:outline-none"
                                  />
                                  <button 
                                    type="button"
                                    onClick={(e) => {
                                      const sibling = e.currentTarget.previousElementSibling as HTMLInputElement;
                                      if (sibling) {
                                        handleAddScannedTag(ad.id, sibling.value);
                                        sibling.value = "";
                                      }
                                    }}
                                    className="px-2 py-0.5 bg-slate-800 text-slate-300 rounded text-[10px] font-bold hover:bg-slate-700"
                                  >
                                    +
                                  </button>
                                </div>
                              </div>

                              {/* Note Field */}
                              <div>
                                <label className="text-[10px] text-slate-500 uppercase font-bold tracking-wider block mb-1">Minhas Notas / Hook / Headline</label>
                                <textarea
                                  placeholder="Ex: Gostei da headline, testar similar..."
                                  value={adMeta.notes || ""}
                                  onChange={(e) => handleUpdateScannedNotes(ad.id, e.target.value)}
                                  className="w-full bg-slate-950 border border-slate-850 p-1.5 rounded text-[10px] text-slate-300 placeholder-slate-600 h-10 resize-none focus:outline-none"
                                />
                              </div>

                              {/* Mini Action Save */}
                              <button
                                onClick={() => handleSaveAd(ad)}
                                className="w-full mt-2 py-1.5 bg-blue-600 hover:bg-blue-700 text-white rounded font-semibold text-[11px] transition-colors"
                              >
                                Salvar Anúncio Selecionado
                              </button>
                            </div>
                          ) : (
                            <div className="mt-2 text-[10px] text-emerald-400 flex items-center gap-1 font-semibold">
                              <Check className="w-3 h-3" /> Salvo no seu Banco AdMiner!
                            </div>
                          )}
                        </div>
                      );
                    })}
                  </>
                ) : (
                  <div className="text-center py-12 text-slate-500">
                    <Chrome className="w-8 h-8 text-slate-700 mx-auto mb-2" />
                    <p className="text-xs font-semibold text-slate-400">Nenhum scan pendente</p>
                    <p className="text-[10px] text-slate-600 mt-1 max-w-[200px] mx-auto">
                      Use filtros ao lado na biblioteca e clique em "GARIMPAR ANÚNCIOS" para capturar.
                    </p>
                  </div>
                )}
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </div>
  );
}
