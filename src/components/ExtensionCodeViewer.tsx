/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from "react";
import { 
  FileText, 
  Copy, 
  Download, 
  Check, 
  ArrowRight, 
  Chrome, 
  Info,
  Layers,
  Sparkles,
  Zap,
  FolderOpen
} from "lucide-react";
import { EXTENSION_FILES, ExtensionFile } from "../codeTemplates";

export default function ExtensionCodeViewer() {
  const [selectedFile, setSelectedFile] = useState<ExtensionFile>(EXTENSION_FILES[0]);
  const [copied, setCopied] = useState(false);

  // Trigger clipboard copy
  const handleCopyCode = () => {
    navigator.clipboard.writeText(selectedFile.content);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  // Trigger file download
  const handleDownloadFile = () => {
    const dataStr = "data:text/plain;charset=utf-8," + encodeURIComponent(selectedFile.content);
    const downloadAnchor = document.createElement("a");
    downloadAnchor.setAttribute("href", dataStr);
    downloadAnchor.setAttribute("download", selectedFile.name);
    document.body.appendChild(downloadAnchor);
    downloadAnchor.click();
    downloadAnchor.remove();
  };

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
      {/* LEFT: File selector & installation guide (5 columns) */}
      <div className="lg:col-span-5 space-y-6">
        {/* File selection list */}
        <div className="bg-slate-900 border border-slate-800 rounded-xl p-5 shadow-lg">
          <h4 className="text-sm font-bold text-white flex items-center gap-2 mb-4 pb-2 border-b border-slate-800">
            <Layers className="w-4 h-4 text-blue-400" />
            Arquivos do Pacote V3
          </h4>
          
          <div className="space-y-2">
            {EXTENSION_FILES.map((file) => {
              const active = file.name === selectedFile.name;
              return (
                <button
                  key={file.name}
                  onClick={() => {
                    setSelectedFile(file);
                    setCopied(false);
                  }}
                  className={`w-full flex items-start gap-3 p-3 rounded-lg text-left text-xs font-semibold transition-all border ${
                    active 
                      ? "bg-blue-950/40 text-blue-400 border-blue-800/80" 
                      : "bg-slate-950/50 hover:bg-slate-950 text-slate-400 border-slate-850 hover:border-slate-800"
                  }`}
                >
                  <FileText className={`w-4 h-4 mt-0.5 ${active ? "text-blue-400" : "text-slate-500"}`} />
                  <div className="min-w-0 flex-1">
                    <div className="font-bold text-slate-200">{file.name}</div>
                    <div className="text-[10px] text-slate-500 mt-1 line-clamp-1">{file.description}</div>
                  </div>
                </button>
              );
            })}
          </div>
        </div>

        {/* Dynamic detailed loading instructions */}
        <div className="bg-slate-900 border border-slate-800 rounded-xl p-5 shadow-lg">
          <h4 className="text-sm font-bold text-white flex items-center gap-2 mb-4 pb-2 border-b border-slate-800">
            <Chrome className="w-4 h-4 text-emerald-400" />
            Instalação no seu Navegador
          </h4>

          <div className="space-y-4">
            <div className="flex gap-3">
              <div className="w-5 h-5 bg-blue-950 border border-blue-800 rounded-full flex items-center justify-center text-[10px] font-bold text-blue-400 shrink-0 mt-0.5">1</div>
              <p className="text-xs text-slate-300 leading-relaxed">
                Baixe os 5 arquivos utilizando o botão <strong>"Baixar Arquivo"</strong> no painel de código.
              </p>
            </div>

            <div className="flex gap-3">
              <div className="w-5 h-5 bg-blue-950 border border-blue-800 rounded-full flex items-center justify-center text-[10px] font-bold text-blue-400 shrink-0 mt-0.5">2</div>
              <p className="text-xs text-slate-300 leading-relaxed">
                Crie uma pasta em sua máquina com o nome <code className="bg-slate-950 border border-slate-800 px-1.5 py-0.5 rounded font-mono text-[11px] text-amber-300">AdMiner-Extension</code> e mova os arquivos baixados para lá.
              </p>
            </div>

            <div className="flex gap-3">
              <div className="w-5 h-5 bg-blue-950 border border-blue-800 rounded-full flex items-center justify-center text-[10px] font-bold text-blue-400 shrink-0 mt-0.5">3</div>
              <p className="text-xs text-slate-300 leading-relaxed">
                Abra seu navegador (Chrome/Edge/Brave) e acesse <code className="bg-slate-950 border border-slate-800 px-1.5 py-0.5 rounded font-mono text-[11px] text-blue-400">chrome://extensions/</code>.
              </p>
            </div>

            <div className="flex gap-3">
              <div className="w-5 h-5 bg-blue-950 border border-blue-800 rounded-full flex items-center justify-center text-[10px] font-bold text-blue-400 shrink-0 mt-0.5">4</div>
              <p className="text-xs text-slate-300 leading-relaxed">
                Ative a chave **"Modo do desenvolvedor"** no canto superior direito da página de extensões.
              </p>
            </div>

            <div className="flex gap-3">
              <div className="w-5 h-5 bg-blue-950 border border-blue-800 rounded-full flex items-center justify-center text-[10px] font-bold text-blue-400 shrink-0 mt-0.5">5</div>
              <p className="text-xs text-slate-300 leading-relaxed">
                Clique no botão **"Carregar sem compactação"** (Load Unpacked) e selecione a pasta **AdMiner-Extension**. Pronto! 🎉
              </p>
            </div>
          </div>
          
          <div className="mt-5 pt-3.5 border-t border-slate-850 bg-slate-950/20 p-3 rounded-lg flex items-start gap-2 text-[10px] text-slate-500">
            <Info className="w-4 h-4 text-blue-500 shrink-0 mt-0.5" />
            <span className="leading-normal">
              Esta extensão atua estritamente em conformidade com as diretrizes de segurança Manifest V3, acessando informações puramente públicas disponibilizadas nas telas da biblioteca.
            </span>
          </div>
        </div>
      </div>

      {/* RIGHT: Code viewer panel (7 columns) */}
      <div className="lg:col-span-7 flex flex-col bg-slate-950 border border-slate-850 rounded-xl overflow-hidden shadow-2xl">
        {/* Editor Toolbar Header */}
        <div className="px-5 py-3 bg-slate-900 border-b border-slate-850 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <div className="flex gap-1.5 mr-2">
              <span className="w-2.5 h-2.5 bg-red-500 rounded-full"></span>
              <span className="w-2.5 h-2.5 bg-yellow-500 rounded-full"></span>
              <span className="w-2.5 h-2.5 bg-green-500 rounded-full"></span>
            </div>
            <span className="text-xs font-mono text-slate-300 font-bold">
              {selectedFile.path}
            </span>
          </div>

          <div className="flex items-center gap-2">
            {/* Copy code button */}
            <button
              onClick={handleCopyCode}
              className="flex items-center gap-1.5 px-3 py-1 bg-slate-800 hover:bg-slate-750 text-slate-300 font-semibold text-xs rounded border border-slate-700 transition-colors"
            >
              {copied ? (
                <>
                  <Check className="w-3.5 h-3.5 text-emerald-400" />
                  <span className="text-emerald-400">Copiado!</span>
                </>
              ) : (
                <>
                  <Copy className="w-3.5 h-3.5" />
                  <span>Copiar</span>
                </>
              )}
            </button>

            {/* Download file button */}
            <button
              onClick={handleDownloadFile}
              className="flex items-center gap-1.5 px-3 py-1 bg-blue-600 hover:bg-blue-700 text-white font-semibold text-xs rounded transition-colors"
            >
              <Download className="w-3.5 h-3.5" />
              <span>Baixar Arquivo</span>
            </button>
          </div>
        </div>

        {/* Actual Code Pre block styled nicely */}
        <div className="p-5 flex-1 overflow-auto bg-slate-950 font-mono text-xs text-slate-300 leading-relaxed max-h-[520px] custom-scrollbar">
          <pre className="whitespace-pre overflow-x-auto selection:bg-slate-800/80">
            <code>{selectedFile.content}</code>
          </pre>
        </div>

        {/* Code summary description footer */}
        <div className="p-4 bg-slate-900/50 border-t border-slate-850 flex items-center justify-between text-[11px] text-slate-400 font-medium">
          <span>Formato: <strong className="text-slate-300 uppercase">{selectedFile.language}</strong></span>
          <span>Pronto para produção V3</span>
        </div>
      </div>
    </div>
  );
}
