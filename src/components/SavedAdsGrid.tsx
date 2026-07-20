/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useMemo } from "react";
import { motion, AnimatePresence } from "motion/react";
import { 
  Search, 
  Trash2, 
  Tag, 
  Folder, 
  FileDown, 
  ExternalLink, 
  Clock, 
  Filter, 
  Calendar, 
  Globe, 
  Edit3, 
  Check, 
  X,
  FileText,
  AlertCircle,
  Film,
  Image as ImageIcon,
  Layers,
  Sparkles,
  HelpCircle,
  Plus
} from "lucide-react";
import { SavedAd, CollectionType, FolderType } from "../types";

interface SavedAdsGridProps {
  savedAds: SavedAd[];
  selectedCollection: CollectionType | null;
  selectedFolder: FolderType | null;
  onAdRemoved: (id: string) => void;
  onUpdateAdMeta: (
    id: string, 
    meta: { collections: CollectionType[]; folder?: FolderType; tags: string[]; notes: string }
  ) => void;
}

export default function SavedAdsGrid({
  savedAds,
  selectedCollection,
  selectedFolder,
  onAdRemoved,
  onUpdateAdMeta
}: SavedAdsGridProps) {
  // Filters State
  const [searchTerm, setSearchTerm] = useState("");
  const [filterCountry, setFilterCountry] = useState("All");
  const [filterLanguage, setFilterLanguage] = useState("All");
  const [filterMediaType, setFilterMediaType] = useState("All");
  const [filterCategory, setFilterCategory] = useState("All");

  // Editing States
  const [editingAdId, setEditingAdId] = useState<string | null>(null);
  const [editCollections, setEditCollections] = useState<CollectionType[]>([]);
  const [editFolder, setEditFolder] = useState<FolderType | undefined>(undefined);
  const [editTags, setEditTags] = useState<string[]>([]);
  const [editNotes, setEditNotes] = useState("");
  const [newTagInput, setNewTagInput] = useState("");

  // Presets for quick notes insertion
  const notePresets = [
    "Gostei do hook inicial.",
    "Boa headline de impacto.",
    "Testar criativo similar.",
    "Oferta direta muito forte.",
    "Excelente UGC/Prova social."
  ];

  // Filtering saved ads
  const filteredSavedAds = useMemo(() => {
    return savedAds.filter(item => {
      // Sidebar Collection/Folder Filter
      if (selectedCollection && !item.collections.includes(selectedCollection)) return false;
      if (selectedFolder && item.folder !== selectedFolder) return false;

      // Search filters
      const textMatch = 
        item.ad.pageName.toLowerCase().includes(searchTerm.toLowerCase()) ||
        item.ad.primaryText.toLowerCase().includes(searchTerm.toLowerCase()) ||
        item.notes.toLowerCase().includes(searchTerm.toLowerCase()) ||
        item.tags.some(t => t.toLowerCase().includes(searchTerm.toLowerCase()));

      const countryMatch = filterCountry === "All" || item.ad.country === filterCountry;
      const langMatch = filterLanguage === "All" || item.ad.language === filterLanguage;
      const mediaMatch = filterMediaType === "All" || item.ad.mediaType === filterMediaType;
      const categoryMatch = filterCategory === "All" || item.ad.category === filterCategory;

      return textMatch && countryMatch && langMatch && mediaMatch && categoryMatch;
    });
  }, [savedAds, selectedCollection, selectedFolder, searchTerm, filterCountry, filterLanguage, filterMediaType, filterCategory]);

  // Start editing handler
  const handleStartEditing = (item: SavedAd) => {
    setEditingAdId(item.id);
    setEditCollections(item.collections);
    setEditFolder(item.folder);
    setEditTags(item.tags);
    setEditNotes(item.notes);
    setNewTagInput("");
  };

  // Save edits handler
  const handleSaveEdits = (id: string) => {
    onUpdateAdMeta(id, {
      collections: editCollections,
      folder: editFolder,
      tags: editTags,
      notes: editNotes
    });
    setEditingAdId(null);
  };

  // Tags modifiers in edit
  const handleAddTag = () => {
    if (newTagInput.trim() && !editTags.includes(newTagInput.trim())) {
      setEditTags([...editTags, newTagInput.trim()]);
      setNewTagInput("");
    }
  };

  const handleRemoveTag = (tagToRemove: string) => {
    setEditTags(editTags.filter(t => t !== tagToRemove));
  };

  const handleToggleCollection = (col: CollectionType) => {
    if (editCollections.includes(col)) {
      setEditCollections(editCollections.filter(c => c !== col));
    } else {
      setEditCollections([...editCollections, col]);
    }
  };

  // Export handlers
  const handleExportJSON = () => {
    const dataStr = "data:text/json;charset=utf-8," + encodeURIComponent(JSON.stringify(filteredSavedAds, null, 2));
    const downloadAnchor = document.createElement("a");
    downloadAnchor.setAttribute("href", dataStr);
    downloadAnchor.setAttribute("download", `adminer_ads_export_${Date.now()}.json`);
    document.body.appendChild(downloadAnchor);
    downloadAnchor.click();
    downloadAnchor.remove();
  };

  const handleExportCSV = () => {
    let csvContent = "data:text/csv;charset=utf-8,";
    // CSV Header
    csvContent += "ID;Pagina;Pais;Idioma;Data Inicio;Nicho;Pasta;Tags;Notas;Link Biblioteca;Landing Page;Texto Principal\n";
    
    filteredSavedAds.forEach(item => {
      const row = [
        item.id,
        item.ad.pageName.replace(/;/g, ","),
        item.ad.country,
        item.ad.language,
        item.ad.startDate,
        item.collections.join("/"),
        item.folder || "",
        item.tags.join("/"),
        item.notes.replace(/;/g, ",").replace(/\n/g, " "),
        item.ad.adLink,
        item.ad.landingPageUrl,
        item.ad.primaryText.substring(0, 100).replace(/;/g, ",").replace(/\n/g, " ") + "..."
      ].join(";");
      csvContent += row + "\n";
    });

    const encodedUri = encodeURI(csvContent);
    const downloadAnchor = document.createElement("a");
    downloadAnchor.setAttribute("href", encodedUri);
    downloadAnchor.setAttribute("download", `adminer_ads_export_${Date.now()}.csv`);
    document.body.appendChild(downloadAnchor);
    downloadAnchor.click();
    downloadAnchor.remove();
  };

  const handleExportExcel = () => {
    // Generate simple HTML table format with XML header that Microsoft Excel opens as a spreadsheet natively
    let excelContent = `<html xmlns:o="urn:schemas-microsoft-com:office:office" xmlns:x="urn:schemas-microsoft-com:office:excel" xmlns="http://www.w3.org/TR/REC-html40">`;
    excelContent += `<head><meta charset="utf-8" /></head><body><table border="1">`;
    excelContent += `<tr style="background-color:#1e293b; color:#ffffff; font-weight:bold;">`;
    excelContent += `<th>ID</th><th>Página</th><th>País</th><th>Idioma</th><th>Nicho/Categoria</th><th>Pasta</th><th>Tags</th><th>Anotações</th><th>Link Biblioteca</th><th>Landing Page</th><th>Criativo (Texto)</th>`;
    excelContent += `</tr>`;

    filteredSavedAds.forEach(item => {
      excelContent += `<tr>`;
      excelContent += `<td>${item.id}</td>`;
      excelContent += `<td>${item.ad.pageName}</td>`;
      excelContent += `<td>${item.ad.country}</td>`;
      excelContent += `<td>${item.ad.language}</td>`;
      excelContent += `<td>${item.collections.join(", ")}</td>`;
      excelContent += `<td>${item.folder || ""}</td>`;
      excelContent += `<td>${item.tags.join(", ")}</td>`;
      excelContent += `<td>${item.notes}</td>`;
      excelContent += `<td><a href="${item.ad.adLink}">Link</a></td>`;
      excelContent += `<td><a href="${item.ad.landingPageUrl}">Landing</a></td>`;
      excelContent += `<td>${item.ad.primaryText}</td>`;
      excelContent += `</tr>`;
    });

    excelContent += `</table></body></html>`;

    const dataUri = "data:application/vnd.ms-excel;charset=utf-8," + encodeURIComponent(excelContent);
    const downloadAnchor = document.createElement("a");
    downloadAnchor.setAttribute("href", dataUri);
    downloadAnchor.setAttribute("download", `adminer_ads_export_${Date.now()}.xls`);
    document.body.appendChild(downloadAnchor);
    downloadAnchor.click();
    downloadAnchor.remove();
  };

  const handleExportPDF = () => {
    // For a simple PDF export, we can trigger a browser print of just the table or formatted list.
    // Let's open a beautiful print window!
    const printWindow = window.open("", "_blank");
    if (!printWindow) {
      alert("Por favor, permita popups para exportar o relatório impresso!");
      return;
    }

    let html = `
      <html>
      <head>
        <title>Relatório AdMiner - Anúncios Garimpados</title>
        <style>
          body { font-family: sans-serif; color: #1e293b; padding: 20px; }
          h1 { color: #2563eb; font-size: 24px; margin-bottom: 5px; }
          .subtitle { font-size: 12px; color: #64748b; margin-bottom: 20px; }
          table { width: 100%; border-collapse: collapse; margin-top: 15px; }
          th, td { border: 1px solid #e2e8f0; padding: 10px; text-align: left; font-size: 11px; }
          th { background-color: #f8fafc; font-weight: bold; }
          .badge { display: inline-block; padding: 2px 6px; background-color: #f1f5f9; border-radius: 4px; font-size: 10px; margin-right: 2px; }
          .notes { font-style: italic; color: #475569; }
        </style>
      </head>
      <body>
        <h1>💎 AdMiner - Relatório de Anúncios Minerados</h1>
        <div class="subtitle">Gerado em ${new Date().toLocaleDateString()} às ${new Date().toLocaleTimeString()} • ${filteredSavedAds.length} anúncios</div>
        <table>
          <thead>
            <tr>
              <th style="width: 15%">Anunciante</th>
              <th style="width: 10%">Coleções</th>
              <th style="width: 10%">Pasta</th>
              <th style="width: 15%">Tags</th>
              <th style="width: 25%">Anotações</th>
              <th style="width: 25%">Cópia/Texto</th>
            </tr>
          </thead>
          <tbody>
    `;

    filteredSavedAds.forEach(item => {
      html += `
        <tr>
          <td><strong>${item.ad.pageName}</strong><br><small>${item.ad.country} • ${item.ad.mediaType}</small></td>
          <td>${item.collections.map(c => `<span class="badge">${c}</span>`).join("")}</td>
          <td>${item.folder || "-"}</td>
          <td>${item.tags.map(t => `<span class="badge">${t}</span>`).join("")}</td>
          <td class="notes">${item.notes || "-"}</td>
          <td>${item.ad.primaryText.substring(0, 150)}...</td>
        </tr>
      `;
    });

    html += `
          </tbody>
        </table>
        <script>
          window.onload = function() { window.print(); }
        </script>
      </body>
      </html>
    `;

    printWindow.document.write(html);
    printWindow.document.close();
  };

  return (
    <div className="space-y-6">
      {/* Search & Bulk Export Actions Panel */}
      <div className="bg-slate-900 border border-slate-800 rounded-xl p-5 shadow-lg space-y-4">
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
          <div className="relative flex-1">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-500 w-4 h-4" />
            <input
              type="text"
              placeholder="Pesquisar nos salvos por palavra-chave, tags, anotações..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="w-full pl-9 pr-4 py-2 bg-slate-950 border border-slate-800 rounded-lg text-xs text-slate-200 placeholder-slate-500 focus:outline-none focus:border-blue-500 transition-all"
            />
          </div>

          {/* Export Group */}
          <div className="flex flex-wrap items-center gap-2">
            <span className="text-[10px] text-slate-500 uppercase font-bold mr-1">Exportar Filtro:</span>
            
            <button
              onClick={handleExportCSV}
              disabled={filteredSavedAds.length === 0}
              className="flex items-center gap-1.5 px-3 py-1.5 rounded bg-slate-800 hover:bg-slate-750 text-slate-300 font-semibold text-xs border border-slate-700 transition-colors disabled:opacity-40"
              title="Formato CSV geral"
            >
              <FileText className="w-3.5 h-3.5 text-blue-400" />
              CSV
            </button>

            <button
              onClick={handleExportExcel}
              disabled={filteredSavedAds.length === 0}
              className="flex items-center gap-1.5 px-3 py-1.5 rounded bg-slate-800 hover:bg-slate-750 text-slate-300 font-semibold text-xs border border-slate-700 transition-colors disabled:opacity-40"
              title="Abrir no Microsoft Excel"
            >
              <FileDown className="w-3.5 h-3.5 text-emerald-400" />
              Excel
            </button>

            <button
              onClick={handleExportJSON}
              disabled={filteredSavedAds.length === 0}
              className="flex items-center gap-1.5 px-3 py-1.5 rounded bg-slate-800 hover:bg-slate-750 text-slate-300 font-semibold text-xs border border-slate-700 transition-colors disabled:opacity-40"
              title="Dump JSON Puro"
            >
              <FileCodeIcon className="w-3.5 h-3.5 text-purple-400" />
              JSON
            </button>

            <button
              onClick={handleExportPDF}
              disabled={filteredSavedAds.length === 0}
              className="flex items-center gap-1.5 px-3 py-1.5 rounded bg-slate-800 hover:bg-slate-750 text-slate-300 font-semibold text-xs border border-slate-700 transition-colors disabled:opacity-40"
              title="Imprimir Relatório"
            >
              <FileText className="w-3.5 h-3.5 text-red-400" />
              PDF / Impressão
            </button>
          </div>
        </div>

        {/* Multi-Filter Dropdowns Grid */}
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 pt-3 border-t border-slate-800/60">
          <div>
            <label className="text-[10px] text-slate-500 uppercase font-bold tracking-wider mb-1 block">Origem (País)</label>
            <select
              value={filterCountry}
              onChange={(e) => setFilterCountry(e.target.value)}
              className="w-full bg-slate-950 border border-slate-800 rounded px-2 py-1 text-[11px] text-slate-300 focus:outline-none"
            >
              <option value="All">Todos</option>
              <option value="BR">Brasil</option>
              <option value="US">Estados Unidos</option>
              <option value="PT">Portugal</option>
            </select>
          </div>

          <div>
            <label className="text-[10px] text-slate-500 uppercase font-bold tracking-wider mb-1 block">Idioma</label>
            <select
              value={filterLanguage}
              onChange={(e) => setFilterLanguage(e.target.value)}
              className="w-full bg-slate-950 border border-slate-800 rounded px-2 py-1 text-[11px] text-slate-300 focus:outline-none"
            >
              <option value="All">Todos</option>
              <option value="PT">Português</option>
              <option value="EN">Inglês</option>
            </select>
          </div>

          <div>
            <label className="text-[10px] text-slate-500 uppercase font-bold tracking-wider mb-1 block">Tipo de Mídia</label>
            <select
              value={filterMediaType}
              onChange={(e) => setFilterMediaType(e.target.value)}
              className="w-full bg-slate-950 border border-slate-800 rounded px-2 py-1 text-[11px] text-slate-300 focus:outline-none"
            >
              <option value="All">Todos</option>
              <option value="video">Vídeo</option>
              <option value="image">Imagem</option>
              <option value="carousel">Carrossel</option>
            </select>
          </div>

          <div>
            <label className="text-[10px] text-slate-500 uppercase font-bold tracking-wider mb-1 block">Nicho</label>
            <select
              value={filterCategory}
              onChange={(e) => setFilterCategory(e.target.value)}
              className="w-full bg-slate-950 border border-slate-800 rounded px-2 py-1 text-[11px] text-slate-300 focus:outline-none"
            >
              <option value="All">Todos</option>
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
      </div>

      {/* Grid of Saved Ads */}
      {filteredSavedAds.length > 0 ? (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {filteredSavedAds.map((item) => {
            const isEditing = editingAdId === item.id;
            
            return (
              <motion.div
                key={`saved-${item.id}`}
                layout
                className="bg-slate-900 border border-slate-800 rounded-xl overflow-hidden shadow-lg hover:border-slate-750 transition-all flex flex-col relative group"
              >
                {/* Visual Header */}
                <div className="p-3.5 bg-slate-950/80 border-b border-slate-800 flex items-center justify-between gap-3">
                  <div className="flex items-center gap-2.5 min-w-0">
                    <img 
                      src={item.ad.pageLogoUrl} 
                      alt={item.ad.pageName} 
                      className="w-8 h-8 rounded-full border border-slate-800 object-cover"
                      referrerPolicy="no-referrer"
                    />
                    <div className="min-w-0">
                      <div className="font-bold text-slate-200 text-xs truncate">{item.ad.pageName}</div>
                      <div className="text-[9px] text-slate-500 mt-0.5 font-mono">
                        {item.ad.country} • {item.ad.startDate}
                      </div>
                    </div>
                  </div>

                  <div className="flex items-center gap-1">
                    {!isEditing && (
                      <button
                        onClick={() => handleStartEditing(item)}
                        className="p-1.5 text-slate-400 hover:text-white rounded hover:bg-slate-800 transition-colors"
                        title="Editar metadados"
                      >
                        <Edit3 className="w-3.5 h-3.5" />
                      </button>
                    )}
                    <button
                      onClick={() => onAdRemoved(item.id)}
                      className="p-1.5 text-slate-400 hover:text-red-400 rounded hover:bg-red-950/30 transition-colors"
                      title="Excluir"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>

                {/* Grid Core Body: Media on left/top, Copy on right */}
                <div className="grid grid-cols-1 sm:grid-cols-12 flex-1">
                  {/* Media (5 columns) */}
                  <div className="sm:col-span-5 bg-slate-950/40 relative aspect-[4/3] sm:aspect-auto border-b sm:border-b-0 sm:border-r border-slate-850 overflow-hidden flex items-center justify-center min-h-[160px]">
                    <img 
                      src={item.ad.mediaUrl} 
                      alt="Thumbnail" 
                      className="w-full h-full object-cover"
                      referrerPolicy="no-referrer"
                    />
                    
                    {/* Media overlay banner */}
                    <div className="absolute bottom-2 left-2 right-2 bg-black/75 backdrop-blur-md rounded px-2 py-1 text-[9px] text-slate-300 font-mono truncate flex items-center gap-1">
                      {item.ad.mediaType === "video" && <Film className="w-3 h-3 text-blue-400" />}
                      {item.ad.mediaType === "image" && <ImageIcon className="w-3 h-3 text-emerald-400" />}
                      {item.ad.mediaType === "carousel" && <Layers className="w-3 h-3 text-amber-400" />}
                      <span className="truncate">{item.ad.mediaType.toUpperCase()} ({item.ad.videoDuration || "Static"})</span>
                    </div>
                  </div>

                  {/* Info / Metadata edit or display (7 columns) */}
                  <div className="sm:col-span-7 p-4 flex flex-col justify-between space-y-3">
                    {/* Primary ad copy (truncated) */}
                    <div>
                      <div className="text-[10px] text-slate-500 uppercase font-bold tracking-wider mb-1">Cópia do Anúncio</div>
                      <p className="text-xs text-slate-300 leading-relaxed line-clamp-3 select-all bg-slate-950/60 p-2 rounded border border-slate-850">
                        {item.ad.primaryText}
                      </p>
                    </div>

                    {/* Metadata summary (if not editing) */}
                    {!isEditing ? (
                      <div className="space-y-2.5">
                        {/* Collections */}
                        {item.collections.length > 0 && (
                          <div>
                            <div className="text-[9px] text-slate-500 uppercase font-bold tracking-wider">Coleção</div>
                            <div className="flex flex-wrap gap-1 mt-1">
                              {item.collections.map(c => (
                                <span key={c} className="bg-blue-950 text-blue-400 border border-blue-900/60 text-[9px] px-2 py-0.5 rounded-full font-medium">
                                  {c}
                                </span>
                              ))}
                            </div>
                          </div>
                        )}

                        {/* Folder */}
                        {item.folder && (
                          <div>
                            <div className="text-[9px] text-slate-500 uppercase font-bold tracking-wider">Pasta</div>
                            <span className="inline-flex items-center gap-1 mt-1 bg-purple-950 text-purple-400 border border-purple-900/60 text-[9px] px-2 py-0.5 rounded font-medium">
                              <Folder className="w-2.5 h-2.5" />
                              {item.folder}
                            </span>
                          </div>
                        )}

                        {/* Tags */}
                        {item.tags.length > 0 && (
                          <div>
                            <div className="text-[9px] text-slate-500 uppercase font-bold tracking-wider">Tags</div>
                            <div className="flex flex-wrap gap-1 mt-1">
                              {item.tags.map(t => (
                                <span key={t} className="bg-slate-800 text-slate-300 text-[9px] px-1.5 py-0.5 rounded">
                                  {t}
                                </span>
                              ))}
                            </div>
                          </div>
                        )}

                        {/* Notes */}
                        {item.notes && (
                          <div className="pt-2 border-t border-slate-800/60">
                            <div className="text-[9px] text-slate-500 uppercase font-bold tracking-wider mb-0.5">Minhas Anotações</div>
                            <p className="text-xs text-amber-300/90 italic bg-slate-950/50 p-2 rounded border border-slate-850">
                              "{item.notes}"
                            </p>
                          </div>
                        )}
                      </div>
                    ) : (
                      /* EDIT MODE OVERLAY FORM */
                      <div className="space-y-3 pt-2 border-t border-slate-800/80 bg-slate-900 z-10">
                        {/* Collections inline toggle */}
                        <div>
                          <label className="text-[9px] text-slate-400 uppercase font-bold block mb-1">Coleções</label>
                          <div className="flex flex-wrap gap-1">
                            {(["Emagrecimento", "Renda Extra", "Concurso", "Relacionamento", "Pets", "Dropshipping", "PLR", "E-commerce"] as CollectionType[]).map((col) => {
                              const selected = editCollections.includes(col);
                              return (
                                <button
                                  key={col}
                                  type="button"
                                  onClick={() => handleToggleCollection(col)}
                                  className={`text-[9px] px-1.5 py-0.5 rounded ${
                                    selected ? "bg-blue-600 text-white" : "bg-slate-950 text-slate-400"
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
                          <label className="text-[9px] text-slate-400 uppercase font-bold block mb-1">Pasta Destino</label>
                          <select
                            value={editFolder || ""}
                            onChange={(e) => setEditFolder(e.target.value ? e.target.value as FolderType : undefined)}
                            className="w-full bg-slate-950 border border-slate-800 rounded px-2 py-1 text-xs text-slate-300 focus:outline-none"
                          >
                            <option value="">Nenhuma Pasta</option>
                            {(["Clientes", "Projetos", "Produtos", "Concorrentes", "Afiliados"] as FolderType[]).map((f) => (
                              <option key={f} value={f}>{f}</option>
                            ))}
                          </select>
                        </div>

                        {/* Tag list dynamic */}
                        <div>
                          <label className="text-[9px] text-slate-400 uppercase font-bold block mb-1">Tags</label>
                          <div className="flex flex-wrap gap-1 mb-1.5">
                            {editTags.map(t => (
                              <span key={t} className="text-[9px] px-1.5 py-0.5 bg-slate-950 text-slate-400 rounded flex items-center gap-1">
                                {t}
                                <button type="button" onClick={() => handleRemoveTag(t)} className="text-red-500">×</button>
                              </span>
                            ))}
                          </div>
                          <div className="flex gap-1">
                            <input
                              type="text"
                              value={newTagInput}
                              onChange={(e) => setNewTagInput(e.target.value)}
                              placeholder="Nova tag..."
                              className="flex-1 bg-slate-950 border border-slate-800 rounded px-2 py-0.5 text-xs text-slate-300"
                              onKeyDown={(e) => {
                                if (e.key === "Enter") {
                                  e.preventDefault();
                                  handleAddTag();
                                }
                              }}
                            />
                            <button
                              type="button"
                              onClick={handleAddTag}
                              className="px-2 bg-slate-800 rounded text-slate-300 text-xs font-bold hover:bg-slate-700"
                            >
                              +
                            </button>
                          </div>
                        </div>

                        {/* Custom notes edit */}
                        <div>
                          <label className="text-[9px] text-slate-400 uppercase font-bold block mb-1">Anotações / Estratégia</label>
                          <textarea
                            value={editNotes}
                            onChange={(e) => setEditNotes(e.target.value)}
                            placeholder="Hook, Headline, CTA..."
                            className="w-full bg-slate-950 border border-slate-800 rounded p-1.5 text-xs text-slate-300 h-14 resize-none"
                          />
                          
                          {/* Quick Presets */}
                          <div className="flex flex-wrap gap-1 mt-1.5">
                            <span className="text-[8px] text-slate-500 self-center">Presets:</span>
                            {notePresets.map(preset => (
                              <button
                                key={preset}
                                type="button"
                                onClick={() => setEditNotes(preset)}
                                className="text-[8px] px-1.5 py-0.2 bg-slate-950 text-slate-400 rounded border border-slate-850 hover:border-slate-700 hover:text-slate-200"
                              >
                                {preset.substring(0, 15)}...
                              </button>
                            ))}
                          </div>
                        </div>

                        {/* Save / Cancel buttons */}
                        <div className="flex gap-2 pt-2">
                          <button
                            type="button"
                            onClick={() => handleSaveEdits(item.id)}
                            className="flex-1 py-1 px-2.5 bg-emerald-600 hover:bg-emerald-700 text-white rounded text-xs font-semibold flex items-center justify-center gap-1"
                          >
                            <Check className="w-3.5 h-3.5" /> Salvar
                          </button>
                          <button
                            type="button"
                            onClick={() => setEditingAdId(null)}
                            className="py-1 px-2.5 bg-slate-800 hover:bg-slate-700 text-slate-300 rounded text-xs flex items-center justify-center"
                          >
                            Cancelar
                          </button>
                        </div>
                      </div>
                    )}
                  </div>
                </div>

                {/* Saved Ad Footer (Links & Time info) */}
                {!isEditing && (
                  <div className="px-4 py-2.5 bg-slate-950/40 border-t border-slate-850 flex items-center justify-between text-[10px] text-slate-500">
                    <span className="flex items-center gap-1">
                      <Clock className="w-3 h-3" />
                      Salvo: {new Date(item.savedAt).toLocaleDateString()}
                    </span>

                    <div className="flex items-center gap-3">
                      <a
                        href={item.ad.landingPageUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="hover:text-white flex items-center gap-0.5 transition-colors font-medium"
                      >
                        Página de Destino
                        <ExternalLink className="w-2.5 h-2.5" />
                      </a>

                      <a
                        href={item.ad.adLink}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="hover:text-white flex items-center gap-0.5 transition-colors font-medium text-blue-400"
                      >
                        Ficha Técnica Meta
                        <ExternalLink className="w-2.5 h-2.5" />
                      </a>
                    </div>
                  </div>
                )}
              </motion.div>
            );
          })}
        </div>
      ) : (
        <div className="text-center py-24 bg-slate-900/50 rounded-2xl border border-slate-800 border-dashed">
          <AlertCircle className="w-12 h-12 text-slate-600 mx-auto mb-3 animate-pulse" />
          <h3 className="text-slate-400 font-bold text-sm">Nenhum anúncio favoritado</h3>
          <p className="text-slate-500 text-xs mt-1 max-w-md mx-auto leading-relaxed px-6">
            Não há registros salvos com as condições de busca ativas. Use o painel superior 
            do <strong>"Simulador Biblioteca de Anúncios Meta"</strong> para garimpar criativos e vê-los listados aqui!
          </p>
        </div>
      )}
    </div>
  );
}

// Simple dynamic FileCode icon since lucide might not export it in standard aliases
function FileCodeIcon(props: any) {
  return (
    <svg
      {...props}
      xmlns="http://www.w3.org/2000/svg"
      width="24"
      height="24"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
      className={props.className}
    >
      <path d="M15 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V7Z" />
      <path d="M14 2v4a2 2 0 0 0 2 2h4" />
      <path d="m10 13-2 2 2 2" />
      <path d="m14 17 2-2-2-2" />
    </svg>
  );
}
