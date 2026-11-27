import React, { useState } from 'react';
import { 
  Code2, 
  Copy, 
  Check, 
  FileCode, 
  Download, 
  Smartphone, 
  ExternalLink,
  FolderGit2
} from 'lucide-react';
import { 
  FLUTTER_CODE_SNIPPETS, 
  REACT_NATIVE_CODE_SNIPPETS, 
  CodeSnippet 
} from '../data/codeSnippets';
import { CodebaseLanguage } from '../types';
import { haptics } from '../services/haptics';

export const CodebaseHub: React.FC = () => {
  const [activeLang, setActiveLang] = useState<CodebaseLanguage>('flutter');
  const [selectedSnippetId, setSelectedSnippetId] = useState<string>(
    FLUTTER_CODE_SNIPPETS[0].id
  );
  const [copiedId, setCopiedId] = useState<string | null>(null);

  const snippets = activeLang === 'flutter' ? FLUTTER_CODE_SNIPPETS : REACT_NATIVE_CODE_SNIPPETS;
  const currentSnippet = snippets.find((s) => s.id === selectedSnippetId) || snippets[0];

  const handleCopy = (code: string, id: string) => {
    haptics.lightImpact();
    navigator.clipboard?.writeText(code).catch(() => {});
    setCopiedId(id);
    setTimeout(() => setCopiedId(null), 2200);
  };

  const handleLanguageChange = (lang: CodebaseLanguage) => {
    haptics.lightImpact();
    setActiveLang(lang);
    setSelectedSnippetId(lang === 'flutter' ? FLUTTER_CODE_SNIPPETS[0].id : REACT_NATIVE_CODE_SNIPPETS[0].id);
  };

  return (
    <div className="space-y-6 py-2 pb-6">
      {/* Header & Framework Selector */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 border-b border-white/10 pb-6">
        <div>
          <div className="inline-flex items-center gap-2 rounded-full bg-emerald-500/10 px-3 py-1 text-xs font-semibold text-emerald-400 border border-emerald-500/20 mb-2">
            <Code2 className="h-3.5 w-3.5" />
            <span>Production Codebase & Implementation</span>
          </div>
          <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight text-white">
            Cross-Platform Implementation
          </h1>
          <p className="text-xs sm:text-sm text-slate-400 mt-1">
            Production-grade implementations for Flutter and React Native / Expo, including native Swift & Kotlin bridges.
          </p>
        </div>

        {/* Framework Switcher Tabs */}
        <div className="flex items-center rounded-2xl bg-white/5 p-1 border border-white/10 backdrop-blur-md shrink-0">
          <button
            onClick={() => handleLanguageChange('flutter')}
            className={`flex items-center gap-2 rounded-xl px-4 py-2 text-xs font-bold transition-all ${
              activeLang === 'flutter'
                ? 'bg-gradient-to-r from-cyan-500 to-blue-600 text-white shadow-lg shadow-cyan-500/20'
                : 'text-slate-400 hover:text-slate-200'
            }`}
          >
            <Smartphone className="h-4 w-4" />
            <span>Flutter (Dart)</span>
          </button>

          <button
            onClick={() => handleLanguageChange('react_native')}
            className={`flex items-center gap-2 rounded-xl px-4 py-2 text-xs font-bold transition-all ${
              activeLang === 'react_native'
                ? 'bg-gradient-to-r from-violet-500 to-indigo-600 text-white shadow-lg shadow-violet-500/20'
                : 'text-slate-400 hover:text-slate-200'
            }`}
          >
            <Smartphone className="h-4 w-4" />
            <span>React Native (Expo)</span>
          </button>
        </div>
      </div>

      {/* Code Studio Layout: Left Sidebar + Right Code Viewer */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Left: File Tree & Module Selector */}
        <div className="lg:col-span-4 rounded-3xl liquid-glass p-4 space-y-2 border border-white/10">
          <div className="flex items-center justify-between px-2 py-1 text-xs font-bold uppercase tracking-wider text-slate-400 border-b border-white/10 pb-2">
            <span className="flex items-center gap-1.5">
              <FolderGit2 className="h-3.5 w-3.5 text-cyan-400" />
              <span>Project Files</span>
            </span>
            <span className="font-mono text-[11px] text-slate-500">{snippets.length} modules</span>
          </div>

          <div className="space-y-1.5 pt-1">
            {snippets.map((snip) => {
              const isSelected = snip.id === currentSnippet.id;
              return (
                <button
                  key={snip.id}
                  onClick={() => {
                    setSelectedSnippetId(snip.id);
                    haptics.lightImpact();
                  }}
                  className={`w-full flex items-start gap-2.5 rounded-xl p-2.5 text-left transition-all ${
                    isSelected
                      ? 'bg-white/15 border border-white/20 text-white shadow-md'
                      : 'hover:bg-white/5 text-slate-300 border border-transparent'
                  }`}
                >
                  <FileCode className={`h-4 w-4 shrink-0 mt-0.5 ${
                    isSelected ? 'text-cyan-400' : 'text-slate-500'
                  }`} />
                  <div className="min-w-0 flex-1">
                    <p className="text-xs font-semibold truncate text-white">{snip.title}</p>
                    <p className="font-mono text-[10px] text-slate-400 truncate mt-0.5">{snip.path}</p>
                  </div>
                </button>
              );
            })}
          </div>
        </div>

        {/* Right: Code Viewer & Explanation */}
        <div className="lg:col-span-8 rounded-3xl liquid-glass-elevated overflow-hidden border border-white/15 flex flex-col">
          {/* Header of code card */}
          <div className="flex flex-wrap items-center justify-between gap-2 px-5 py-3.5 bg-black/40 border-b border-white/10">
            <div className="min-w-0">
              <div className="flex items-center gap-2">
                <span className="text-xs font-bold text-white truncate">{currentSnippet.title}</span>
                <span className="font-mono text-[10px] rounded bg-white/10 px-1.5 py-0.5 text-slate-300">
                  {currentSnippet.language}
                </span>
              </div>
              <p className="font-mono text-[11px] text-cyan-400 truncate mt-0.5">
                {currentSnippet.path}
              </p>
            </div>

            <button
              onClick={() => handleCopy(currentSnippet.code, currentSnippet.id)}
              className="flex items-center gap-1.5 rounded-xl bg-white/10 px-3 py-1.5 text-xs font-semibold text-white hover:bg-white/20 transition-colors shrink-0"
            >
              {copiedId === currentSnippet.id ? (
                <>
                  <Check className="h-3.5 w-3.5 text-emerald-400" />
                  <span className="text-emerald-400">Copied to Clipboard</span>
                </>
              ) : (
                <>
                  <Copy className="h-3.5 w-3.5 text-slate-300" />
                  <span>Copy Snippet</span>
                </>
              )}
            </button>
          </div>

          {/* Description banner */}
          <div className="px-5 py-2.5 bg-white/5 border-b border-white/5 text-xs text-slate-300 flex items-center gap-2">
            <span className="text-cyan-400 font-bold">Architecture Note:</span>
            <span>{currentSnippet.description}</span>
          </div>

          {/* Code Box */}
          <div className="relative overflow-x-auto p-5 bg-[#090b10] font-mono text-xs leading-relaxed text-slate-200">
            <pre>
              <code>{currentSnippet.code}</code>
            </pre>
          </div>
        </div>
      </div>
    </div>
  );
};
