/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useMemo } from "react";
import { motion } from "motion/react";
import { 
  Database, 
  TrendingUp, 
  Video, 
  Image as ImageIcon, 
  Layers, 
  Globe, 
  Folder, 
  Tag,
  CheckCircle,
  Clock,
  Briefcase
} from "lucide-react";
import { SavedAd } from "../types";

interface StatsDashboardProps {
  savedAds: SavedAd[];
}

export default function StatsDashboard({ savedAds }: StatsDashboardProps) {
  // Compute analytics
  const stats = useMemo(() => {
    const total = savedAds.length;
    
    // Active / Inactive
    let activeCount = 0;
    let inactiveCount = 0;
    
    // Nicho (Collections)
    const nichoCounts: Record<string, number> = {};
    
    // Country
    const countryCounts: Record<string, number> = {};
    
    // Media Type
    const mediaCounts: Record<string, number> = {
      video: 0,
      image: 0,
      carousel: 0
    };
    
    // Language
    const langCounts: Record<string, number> = {};

    // Folder counts
    const folderCounts: Record<string, number> = {};

    savedAds.forEach(item => {
      // Status
      if (item.ad.isActive) activeCount++;
      else inactiveCount++;

      // Nicho/Collections
      item.collections.forEach(col => {
        nichoCounts[col] = (nichoCounts[col] || 0) + 1;
      });

      // Country
      const c = item.ad.country || "BR";
      countryCounts[c] = (countryCounts[c] || 0) + 1;

      // Media Type
      const m = item.ad.mediaType;
      if (mediaCounts[m] !== undefined) {
        mediaCounts[m]++;
      }

      // Language
      const l = item.ad.language || "PT";
      langCounts[l] = (langCounts[l] || 0) + 1;

      // Folder
      if (item.folder) {
        folderCounts[item.folder] = (folderCounts[item.folder] || 0) + 1;
      }
    });

    return {
      total,
      activeCount,
      inactiveCount,
      nichoCounts,
      countryCounts,
      mediaCounts,
      langCounts,
      folderCounts
    };
  }, [savedAds]);

  // Sorting utilities for visual progress-bars
  const sortedNicho = useMemo(() => {
    return Object.entries(stats.nichoCounts)
      .map(([name, count]) => ({ name, count: Number(count) }))
      .sort((a, b) => b.count - a.count);
  }, [stats.nichoCounts]);

  const sortedCountry = useMemo(() => {
    return Object.entries(stats.countryCounts)
      .map(([name, count]) => ({ name, count: Number(count) }))
      .sort((a, b) => b.count - a.count);
  }, [stats.countryCounts]);

  const sortedLang = useMemo(() => {
    return Object.entries(stats.langCounts)
      .map(([name, count]) => ({ name, count: Number(count) }))
      .sort((a, b) => b.count - a.count);
  }, [stats.langCounts]);

  // Max count to normalize progress bar widths
  const maxNichoCount = sortedNicho[0]?.count || 1;
  const maxCountryCount = sortedCountry[0]?.count || 1;

  return (
    <div className="space-y-6">
      {/* Overview Cards Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {/* Total Card */}
        <motion.div 
          whileHover={{ y: -3 }}
          className="bg-slate-900 border border-slate-800 rounded-xl p-5 relative overflow-hidden flex items-center gap-4 shadow-lg shadow-black/40"
        >
          <div className="absolute right-0 top-0 translate-x-3 -translate-y-3 w-16 h-16 bg-blue-500/10 rounded-full blur-xl"></div>
          <div className="p-3 bg-blue-950/60 border border-blue-800 text-blue-400 rounded-lg">
            <Database className="w-6 h-6" />
          </div>
          <div>
            <p className="text-xs text-slate-500 font-medium uppercase tracking-wider">Total Garimpado</p>
            <h3 className="text-2xl font-bold text-white mt-1">{stats.total} <span className="text-xs text-slate-400 font-normal">anúncios</span></h3>
          </div>
        </motion.div>

        {/* Active Card */}
        <motion.div 
          whileHover={{ y: -3 }}
          className="bg-slate-900 border border-slate-800 rounded-xl p-5 relative overflow-hidden flex items-center gap-4 shadow-lg shadow-black/40"
        >
          <div className="absolute right-0 top-0 translate-x-3 -translate-y-3 w-16 h-16 bg-emerald-500/10 rounded-full blur-xl"></div>
          <div className="p-3 bg-emerald-950/60 border border-emerald-800 text-emerald-400 rounded-lg">
            <CheckCircle className="w-6 h-6" />
          </div>
          <div>
            <p className="text-xs text-slate-500 font-medium uppercase tracking-wider">Rodando Ativos</p>
            <h3 className="text-2xl font-bold text-white mt-1">
              {stats.activeCount} 
              <span className="text-xs text-slate-400 font-normal ml-1.5">
                ({stats.total > 0 ? Math.round((stats.activeCount / stats.total) * 100) : 0}%)
              </span>
            </h3>
          </div>
        </motion.div>

        {/* Media distribution micro-panel */}
        <motion.div 
          whileHover={{ y: -3 }}
          className="bg-slate-900 border border-slate-800 rounded-xl p-5 relative overflow-hidden flex items-center gap-4 shadow-lg shadow-black/40"
        >
          <div className="absolute right-0 top-0 translate-x-3 -translate-y-3 w-16 h-16 bg-amber-500/10 rounded-full blur-xl"></div>
          <div className="p-3 bg-amber-950/60 border border-amber-800 text-amber-400 rounded-lg">
            <Video className="w-6 h-6" />
          </div>
          <div className="flex-1 min-w-0">
            <p className="text-xs text-slate-500 font-medium uppercase tracking-wider mb-1">Mídias Vídeo / Img / Carros.</p>
            <div className="flex items-center gap-3 text-sm font-bold text-slate-200 mt-1">
              <span className="flex items-center gap-1"><Video className="w-3.5 h-3.5 text-blue-400" /> {stats.mediaCounts.video}</span>
              <span className="flex items-center gap-1"><ImageIcon className="w-3.5 h-3.5 text-emerald-400" /> {stats.mediaCounts.image}</span>
              <span className="flex items-center gap-1"><Layers className="w-3.5 h-3.5 text-amber-400" /> {stats.mediaCounts.carousel}</span>
            </div>
          </div>
        </motion.div>

        {/* Saved Searches / Collections counts */}
        <motion.div 
          whileHover={{ y: -3 }}
          className="bg-slate-900 border border-slate-800 rounded-xl p-5 relative overflow-hidden flex items-center gap-4 shadow-lg shadow-black/40"
        >
          <div className="absolute right-0 top-0 translate-x-3 -translate-y-3 w-16 h-16 bg-indigo-500/10 rounded-full blur-xl"></div>
          <div className="p-3 bg-indigo-950/60 border border-indigo-800 text-indigo-400 rounded-lg">
            <Briefcase className="w-6 h-6" />
          </div>
          <div>
            <p className="text-xs text-slate-500 font-medium uppercase tracking-wider">Pastas Utilizadas</p>
            <h3 className="text-2xl font-bold text-white mt-1">
              {Object.keys(stats.folderCounts).length} <span className="text-xs text-slate-400 font-normal">pastas ativas</span>
            </h3>
          </div>
        </motion.div>
      </div>

      {/* Main Charts area */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {/* Niche / Collection Stats Card */}
        <div className="bg-slate-900 border border-slate-800 rounded-xl p-5 shadow-lg">
          <h4 className="text-sm font-bold text-white flex items-center gap-2 mb-4 pb-2 border-b border-slate-800">
            <Tag className="w-4 h-4 text-blue-400" />
            Distribuição por Nicho / Coleção
          </h4>
          
          <div className="space-y-3.5">
            {sortedNicho.length > 0 ? (
              sortedNicho.map((nicho, idx) => {
                const percent = stats.total > 0 ? (nicho.count / stats.total) * 100 : 0;
                const progressWidth = (nicho.count / maxNichoCount) * 100;
                
                // Color variation based on index to look professional
                const colors = ["bg-blue-500", "bg-emerald-500", "bg-purple-500", "bg-amber-500", "bg-pink-500", "bg-cyan-500"];
                const barColor = colors[idx % colors.length];

                return (
                  <div key={nicho.name} className="space-y-1">
                    <div className="flex justify-between text-xs font-semibold">
                      <span className="text-slate-300">{nicho.name}</span>
                      <span className="text-slate-400 font-mono">
                        {nicho.count} ad(s) <span className="text-[10px] text-slate-500">({Math.round(percent)}%)</span>
                      </span>
                    </div>
                    <div className="h-2 bg-slate-950 rounded-full overflow-hidden relative border border-slate-850">
                      <motion.div 
                        initial={{ width: 0 }}
                        animate={{ width: `${progressWidth}%` }}
                        transition={{ duration: 0.8, ease: "easeOut" }}
                        className={`h-full rounded-full ${barColor}`}
                      ></motion.div>
                    </div>
                  </div>
                );
              })
            ) : (
              <div className="py-12 text-center text-slate-500 text-xs">
                Nenhum dado de nicho disponível. Comece a garimpar anúncios acima!
              </div>
            )}
          </div>
        </div>

        {/* Country & Language stats card */}
        <div className="bg-slate-900 border border-slate-800 rounded-xl p-5 shadow-lg flex flex-col justify-between">
          <div>
            <h4 className="text-sm font-bold text-white flex items-center gap-2 mb-4 pb-2 border-b border-slate-800">
              <Globe className="w-4 h-4 text-emerald-400" />
              Origem Geográfica & Idioma
            </h4>

            {/* Country bars */}
            <div className="space-y-4">
              <div>
                <span className="text-[11px] text-slate-500 uppercase font-bold tracking-wider block mb-2">Países de Veiculação:</span>
                <div className="space-y-3">
                  {sortedCountry.length > 0 ? (
                    sortedCountry.map((country, idx) => {
                      const percent = stats.total > 0 ? (country.count / stats.total) * 100 : 0;
                      const progressWidth = (country.count / maxCountryCount) * 100;
                      const countryNames: Record<string, string> = {
                        BR: "Brasil",
                        US: "Estados Unidos",
                        PT: "Portugal"
                      };

                      return (
                        <div key={country.name} className="flex items-center gap-3">
                          <span className="text-xs font-bold text-slate-400 w-16 font-mono text-center bg-slate-950 border border-slate-800 rounded py-0.5 uppercase">
                            {country.name}
                          </span>
                          <div className="flex-1">
                            <div className="flex justify-between text-[11px] font-semibold text-slate-400 mb-1">
                              <span>{countryNames[country.name] || country.name}</span>
                              <span className="font-mono">{country.count} ({Math.round(percent)}%)</span>
                            </div>
                            <div className="h-1.5 bg-slate-950 rounded-full overflow-hidden border border-slate-850">
                              <motion.div 
                                initial={{ width: 0 }}
                                animate={{ width: `${progressWidth}%` }}
                                transition={{ duration: 0.8 }}
                                className="h-full rounded-full bg-emerald-500"
                              ></motion.div>
                            </div>
                          </div>
                        </div>
                      );
                    })
                  ) : (
                    <div className="text-slate-600 text-xs py-2">Nenhum país registrado</div>
                  )}
                </div>
              </div>

              {/* Language split */}
              <div className="pt-3 border-t border-slate-800/60">
                <span className="text-[11px] text-slate-500 uppercase font-bold tracking-wider block mb-2">Idiomas Identificados:</span>
                <div className="flex items-center gap-2">
                  {sortedLang.length > 0 ? (
                    sortedLang.map((lang) => {
                      const percent = stats.total > 0 ? (lang.count / stats.total) * 100 : 0;
                      return (
                        <div 
                          key={lang.name} 
                          className="flex-1 bg-slate-950 border border-slate-800 rounded-lg p-2.5 text-center"
                        >
                          <div className="text-xs font-bold text-slate-400 uppercase font-mono">{lang.name}</div>
                          <div className="text-lg font-bold text-white mt-1">{lang.count}</div>
                          <div className="text-[10px] text-slate-500 font-medium">{Math.round(percent)}% do total</div>
                        </div>
                      );
                    })
                  ) : (
                    <div className="text-slate-600 text-xs py-2 w-full text-center">Nenhum idioma registrado</div>
                  )}
                </div>
              </div>
            </div>
          </div>
          
          <div className="text-[10px] text-slate-500 mt-4 text-center border-t border-slate-850/50 pt-2 flex items-center justify-center gap-1.5">
            <Clock className="w-3.5 h-3.5 text-blue-500" />
            Estatísticas calculadas em tempo real a partir dos anúncios favoritados.
          </div>
        </div>
      </div>
    </div>
  );
}
