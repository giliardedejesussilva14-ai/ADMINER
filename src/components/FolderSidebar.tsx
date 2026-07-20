/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React from "react";
import { 
  Folder, 
  Tag, 
  Search, 
  Trash2, 
  ChevronRight, 
  Layers, 
  Database,
  BookmarkCheck
} from "lucide-react";
import { CollectionType, FolderType, SavedSearch, SavedAd } from "../types";

interface FolderSidebarProps {
  selectedCollection: CollectionType | null;
  onSelectCollection: (col: CollectionType | null) => void;
  selectedFolder: FolderType | null;
  onSelectFolder: (folder: FolderType | null) => void;
  savedSearches: SavedSearch[];
  onExecuteSavedSearch: (search: SavedSearch) => void;
  onDeleteSavedSearch: (id: string) => void;
  savedAds: SavedAd[];
}

export default function FolderSidebar({
  selectedCollection,
  onSelectCollection,
  selectedFolder,
  onSelectFolder,
  savedSearches,
  onExecuteSavedSearch,
  onDeleteSavedSearch,
  savedAds
}: FolderSidebarProps) {

  // Pre-calculate count badges for collections
  const collectionCounts = React.useMemo(() => {
    const counts: Record<string, number> = {};
    savedAds.forEach(item => {
      item.collections.forEach(col => {
        counts[col] = (counts[col] || 0) + 1;
      });
    });
    return counts;
  }, [savedAds]);

  // Pre-calculate count badges for folders
  const folderCounts = React.useMemo(() => {
    const counts: Record<string, number> = {};
    savedAds.forEach(item => {
      if (item.folder) {
        counts[item.folder] = (counts[item.folder] || 0) + 1;
      }
    });
    return counts;
  }, [savedAds]);

  // Available lists
  const collections: CollectionType[] = [
    "Emagrecimento",
    "Renda Extra",
    "Concurso",
    "Relacionamento",
    "Pets",
    "Dropshipping",
    "PLR",
    "E-commerce"
  ];

  const folders: FolderType[] = [
    "Clientes",
    "Projetos",
    "Produtos",
    "Concorrentes",
    "Afiliados"
  ];

  return (
    <div className="space-y-6">
      {/* All Saved Ads Quick Trigger */}
      <div>
        <button
          onClick={() => {
            onSelectCollection(null);
            onSelectFolder(null);
          }}
          className={`w-full flex items-center justify-between px-3.5 py-2.5 rounded-lg text-xs font-bold transition-all border ${
            selectedCollection === null && selectedFolder === null
              ? "bg-blue-600 text-white border-blue-500 shadow-md shadow-blue-900/10"
              : "bg-slate-900 hover:bg-slate-800 text-slate-300 border-slate-800 hover:border-slate-700"
          }`}
        >
          <span className="flex items-center gap-2">
            <Database className="w-4 h-4" />
            Todos os Anúncios Salvos
          </span>
          <span className={`px-2 py-0.5 rounded text-[10px] ${
            selectedCollection === null && selectedFolder === null ? "bg-blue-700 text-white" : "bg-slate-950 text-slate-400"
          }`}>
            {savedAds.length}
          </span>
        </button>
      </div>

      {/* Folders Section (Pastas de Organização) */}
      <div className="space-y-2">
        <h4 className="text-[10px] text-slate-500 uppercase font-bold tracking-wider px-1">
          Pastas de Organização
        </h4>
        <div className="space-y-1">
          {folders.map((folder) => {
            const active = selectedFolder === folder;
            const count = folderCounts[folder] || 0;

            return (
              <button
                key={folder}
                onClick={() => {
                  onSelectFolder(folder);
                  onSelectCollection(null); // Clear other filter
                }}
                className={`w-full flex items-center justify-between px-3 py-2 rounded-lg text-xs font-semibold transition-all border ${
                  active
                    ? "bg-blue-950/40 text-blue-400 border-blue-800"
                    : "bg-transparent text-slate-400 border-transparent hover:bg-slate-900/60 hover:text-slate-200"
                }`}
              >
                <span className="flex items-center gap-2 truncate">
                  <Folder className={`w-3.5 h-3.5 ${active ? "text-blue-400" : "text-slate-500"}`} />
                  {folder}
                </span>
                <span className="text-[10px] font-mono text-slate-500 bg-slate-950/80 px-1.5 py-0.2 rounded border border-slate-850">
                  {count}
                </span>
              </button>
            );
          })}
        </div>
      </div>

      {/* Collections Section (Nicho / Coleção) */}
      <div className="space-y-2">
        <h4 className="text-[10px] text-slate-500 uppercase font-bold tracking-wider px-1">
          Nicho / Coleções
        </h4>
        <div className="space-y-1 max-h-[220px] overflow-y-auto pr-1 custom-scrollbar">
          {collections.map((col) => {
            const active = selectedCollection === col;
            const count = collectionCounts[col] || 0;

            return (
              <button
                key={col}
                onClick={() => {
                  onSelectCollection(col);
                  onSelectFolder(null); // Clear other filter
                }}
                className={`w-full flex items-center justify-between px-3 py-1.5 rounded-lg text-xs font-semibold transition-all border ${
                  active
                    ? "bg-blue-950/40 text-blue-400 border-blue-800"
                    : "bg-transparent text-slate-400 border-transparent hover:bg-slate-900/60 hover:text-slate-200"
                }`}
              >
                <span className="flex items-center gap-2 truncate">
                  <Tag className={`w-3 h-3 ${active ? "text-blue-400" : "text-slate-500"}`} />
                  {col}
                </span>
                <span className="text-[10px] font-mono text-slate-500 bg-slate-950/80 px-1.5 py-0.2 rounded border border-slate-850">
                  {count}
                </span>
              </button>
            );
          })}
        </div>
      </div>

      {/* Saved Searches (Busca Avançada / Salvas) */}
      <div className="space-y-2 pt-3 border-t border-slate-850">
        <h4 className="text-[10px] text-slate-500 uppercase font-bold tracking-wider px-1 flex items-center justify-between">
          <span>Pesquisas Frequentes</span>
          <span className="text-[9px] lowercase font-normal bg-slate-900 text-slate-400 px-1.5 rounded">Busca Avançada</span>
        </h4>
        
        {savedSearches.length > 0 ? (
          <div className="space-y-1.5">
            {savedSearches.map((search) => (
              <div 
                key={search.id}
                className="group/item flex items-center justify-between bg-slate-900/40 hover:bg-slate-900 border border-slate-850 hover:border-slate-800 rounded-lg p-2 text-xs transition-all"
              >
                <button
                  onClick={() => onExecuteSavedSearch(search)}
                  className="flex-1 text-left min-w-0 pr-2 hover:text-blue-400 transition-colors"
                  title={`Buscar "${search.keyword}" no simulador`}
                >
                  <div className="font-semibold text-slate-300 truncate text-[11px]">
                    {search.keyword}
                  </div>
                  <div className="text-[9px] text-slate-500 mt-0.5 flex items-center gap-1">
                    <span>Nacionalidade: {search.country || "Geral"}</span>
                  </div>
                </button>
                
                <button
                  onClick={() => onDeleteSavedSearch(search.id)}
                  className="text-slate-600 hover:text-red-400 opacity-0 group-hover/item:opacity-100 p-1 rounded hover:bg-slate-950/60 transition-all"
                  title="Excluir pesquisa salva"
                >
                  <Trash2 className="w-3 h-3" />
                </button>
              </div>
            ))}
          </div>
        ) : (
          <div className="text-center py-6 px-4 bg-slate-950/40 rounded-lg border border-slate-850 border-dashed text-[10px] text-slate-500 leading-normal">
            Nenhuma busca salva. Use o botão <strong>"Salvar Busca Rápida"</strong> no simulador acima ao realizar pesquisas!
          </div>
        )}
      </div>
    </div>
  );
}
