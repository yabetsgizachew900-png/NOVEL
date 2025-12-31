
import React, { useState, useEffect, useRef } from 'react';
import { INITIAL_CHAPTERS, INITIAL_STATS, NOVEL_TITLE, SYNOPSIS } from './constants';
import { Chapter, NovelState, ReaderSettings, ThemeType, FontSize, LineSpacing } from './types';
import { generateChapterContent } from './geminiService';
import ChapterList from './components/ChapterList';
import StatusWindow from './components/StatusWindow';

const STORAGE_KEY = 'vesper_veil_v3_core';
const SETTINGS_KEY = 'vesper_veil_v3_settings';

const THEMES: Record<ThemeType, string> = {
  void: 'bg-void-black text-[#b4b4b4]',
  sepia: 'bg-[#181512] text-[#b5a28f]',
  midnight: 'bg-[#05070a] text-[#94a3b8]',
  obsidian: 'bg-[#0c0c0e] text-[#a1a1aa]',
};

const App: React.FC = () => {
  const [state, setState] = useState<NovelState>(() => {
    const saved = localStorage.getItem(STORAGE_KEY);
    if (saved) {
      try {
        return JSON.parse(saved);
      } catch (e) {
        console.error("State lost in the void", e);
      }
    }
    return {
      currentChapterId: 0,
      chapters: INITIAL_CHAPTERS,
      stats: INITIAL_STATS,
    };
  });

  const [settings, setSettings] = useState<ReaderSettings>(() => {
    const saved = localStorage.getItem(SETTINGS_KEY);
    if (saved) {
      try {
        return JSON.parse(saved);
      } catch (e) {
        console.error("Settings corrupted", e);
      }
    }
    return {
      theme: 'void',
      fontSize: 'text-xl',
      lineSpacing: 'leading-[2.2]',
    };
  });
  
  const [isSidebarOpen, setSidebarOpen] = useState(false);
  const [isStatusOpen, setStatusOpen] = useState(false);
  const [isSettingsOpen, setSettingsOpen] = useState(false);
  const [isLoading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  
  const contentRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
  }, [state]);

  useEffect(() => {
    localStorage.setItem(SETTINGS_KEY, JSON.stringify(settings));
  }, [settings]);

  const currentChapter = state.chapters.find(c => c.id === state.currentChapterId)!;

  const handleGenerateChapter = async (chapterId: number) => {
    setLoading(true);
    setError(null);
    
    try {
      const prevChapterIndex = state.chapters.findIndex(c => c.id === chapterId) - 1;
      const previousSummary = prevChapterIndex >= 0 ? state.chapters[prevChapterIndex].summary || "" : "";
      
      const { content, summary } = await generateChapterContent({
        chapterId,
        chapterTitle: state.chapters.find(c => c.id === chapterId)!.title,
        previousSummary
      });
      
      setState(prev => ({
        ...prev,
        chapters: prev.chapters.map(c => 
          c.id === chapterId 
            ? { ...c, content, summary, isGenerated: true } 
            : c
        )
      }));
      
      if (contentRef.current) {
        contentRef.current.scrollTop = 0;
      }
    } catch (err: any) {
      setError(err.message || "The Nightmare Spell is flickering. Connection lost.");
    } finally {
      setLoading(false);
    }
  };

  const onChapterSelect = (id: number) => {
    setState(prev => ({ ...prev, currentChapterId: id }));
    setSidebarOpen(false);
    
    const chapter = state.chapters.find(c => c.id === id);
    if (chapter && !chapter.isGenerated) {
      handleGenerateChapter(id);
    }
    
    if (contentRef.current) {
      contentRef.current.scrollTo({ top: 0, behavior: 'smooth' });
    }
  };

  useEffect(() => {
    if (!currentChapter.isGenerated && !isLoading) {
      handleGenerateChapter(state.currentChapterId);
    }
  }, []);

  const goToNextChapter = () => {
    const nextId = state.currentChapterId + 1;
    if (state.chapters.some(c => c.id === nextId)) {
      onChapterSelect(nextId);
    }
  };

  const goToPrevChapter = () => {
    const prevId = state.currentChapterId - 1;
    if (state.chapters.some(c => c.id === prevId)) {
      onChapterSelect(prevId);
    }
  };

  const handleResetProgress = () => {
    if (window.confirm("WARNING: This will consume all your progress into the Void. Proceed?")) {
      const newState = {
        currentChapterId: 0,
        chapters: INITIAL_CHAPTERS,
        stats: INITIAL_STATS,
      };
      setState(newState);
      localStorage.removeItem(STORAGE_KEY);
      handleGenerateChapter(0);
    }
  };

  return (
    <div className={`flex h-screen ${THEMES[settings.theme]} font-sans overflow-hidden transition-all duration-1000`}>
      
      <ChapterList 
        chapters={state.chapters} 
        currentChapterId={state.currentChapterId} 
        onChapterSelect={onChapterSelect}
        onReset={handleResetProgress}
        isOpen={isSidebarOpen}
      />

      <div className="flex-1 flex flex-col h-full overflow-hidden relative">
        
        {/* Cinematic Header */}
        <div className="flex h-20 px-10 items-center justify-between sticky top-0 z-40 bg-void-black/80 backdrop-blur-xl border-b border-white/5">
          <div className="flex items-center gap-6">
            <button onClick={() => setSidebarOpen(true)} className="md:hidden text-zinc-500 hover:text-white transition-colors">
              <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M4 6h16M4 12h16m-7 6h7" /></svg>
            </button>
            <div className="flex flex-col">
              <h1 className="text-white font-display text-lg tracking-[0.2em] uppercase text-glow-blue">{NOVEL_TITLE}</h1>
              <span className="text-[9px] font-mono text-zinc-600 tracking-[0.5em] uppercase">Fragment ID: {state.currentChapterId}</span>
            </div>
          </div>

          <div className="flex items-center gap-4">
             <button 
                onClick={() => setSettingsOpen(!isSettingsOpen)}
                className={`p-2.5 rounded-full transition-all ${isSettingsOpen ? 'bg-system-blue/20 text-system-blue' : 'text-zinc-500 hover:text-white'}`}
             >
               <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M10.325 4.317c.426-1.756 2.924-1.756 3.35 0a1.724 1.724 0 002.573 1.066c1.543-.94 3.31.826 2.37 2.37a1.724 1.724 0 001.065 2.572c1.756.426 1.756 2.924 0 3.35a1.724 1.724 0 00-1.066 2.573c.94 1.543-.826 3.31-2.37 2.37a1.724 1.724 0 00-2.572 1.065c-.426 1.756-2.924 1.756-3.35 0a1.724 1.724 0 00-2.573-1.066c-1.543.94-3.31-.826-2.37-2.37a1.724 1.724 0 00-1.065-2.572c-1.756-.426-1.756-2.924 0-3.35a1.724 1.724 0 001.066-2.573c-.94-1.543.826-3.31 2.37-2.37.996.608 2.296.07 2.572-1.065z" /><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" /></svg>
             </button>
             <button 
                onClick={() => setStatusOpen(true)}
                className="group relative flex items-center gap-3 px-6 py-2.5 overflow-hidden rounded-sm border border-system-gold/20 bg-system-gold/[0.02] transition-all hover:border-system-gold/60"
             >
                <div className="absolute inset-0 bg-system-gold/5 -translate-x-full group-hover:translate-x-0 transition-transform duration-500" />
                <div className="w-2 h-2 bg-system-gold rotate-45 group-hover:animate-spin shadow-[0_0_15px_#ffd700]" />
                <span className="text-[10px] font-mono font-bold tracking-[0.4em] text-system-gold uppercase relative">Status</span>
             </button>
          </div>
        </div>

        {/* Settings Flyout */}
        {isSettingsOpen && (
          <div className="absolute right-10 top-24 z-50 w-80 bg-night-obsidian/95 backdrop-blur-2xl border border-white/10 rounded-lg p-8 space-y-8 animate-in fade-in slide-in-from-top-4 duration-300 shadow-2xl shadow-black/80">
            <div className="space-y-4">
              <label className="text-[10px] font-mono text-zinc-500 uppercase tracking-[0.5em]">Ambience</label>
              <div className="grid grid-cols-4 gap-3">
                {(['void', 'sepia', 'midnight', 'obsidian'] as ThemeType[]).map((t) => (
                  <button
                    key={t}
                    onClick={() => setSettings({ ...settings, theme: t })}
                    className={`h-12 rounded border-2 transition-all ${
                      settings.theme === t ? 'border-system-blue scale-105' : 'border-white/5 hover:border-white/20'
                    } ${t === 'void' ? 'bg-[#050505]' : t === 'sepia' ? 'bg-[#181512]' : t === 'midnight' ? 'bg-[#05070a]' : 'bg-[#0c0c0e]'}`}
                  />
                ))}
              </div>
            </div>

            <div className="space-y-4">
              <label className="text-[10px] font-mono text-zinc-500 uppercase tracking-[0.5em]">Lexicon</label>
              <div className="grid grid-cols-4 gap-2 bg-white/5 p-1 rounded-sm">
                {(['text-base', 'text-lg', 'text-xl', 'text-2xl'] as FontSize[]).map((s, idx) => (
                  <button
                    key={s}
                    onClick={() => setSettings({ ...settings, fontSize: s })}
                    className={`py-2 text-[10px] rounded transition-all ${
                      settings.fontSize === s ? 'bg-system-blue text-white' : 'text-zinc-500 hover:text-zinc-300'
                    }`}
                  >
                    {['S', 'M', 'L', 'XL'][idx]}
                  </button>
                ))}
              </div>
            </div>

            <button 
              onClick={() => setSettingsOpen(false)}
              className="w-full py-4 border border-white/5 bg-white/5 hover:bg-white/10 text-[9px] font-mono uppercase tracking-[0.8em] text-zinc-400 hover:text-white transition-all rounded-sm"
            >
              Seal Archive
            </button>
          </div>
        )}

        {/* Main Content Viewport */}
        <div ref={contentRef} className="flex-1 overflow-y-auto px-6 md:px-16 lg:px-48 py-16 scroll-smooth">
          <div className="max-w-3xl mx-auto pb-64">
            
            {isLoading ? (
              <div className="flex flex-col items-center justify-center py-64 space-y-24 opacity-80">
                <div className="relative w-40 h-40">
                  <div className="absolute inset-0 border-t-2 border-system-blue rounded-full animate-spin-slow" />
                  <div className="absolute inset-4 border-b-2 border-system-gold rounded-full animate-reverse-spin" />
                  <div className="absolute inset-0 flex items-center justify-center">
                    <div className="w-1 h-1 bg-white animate-ping" />
                  </div>
                </div>
                <div className="text-center space-y-4">
                  <h3 className="text-system-blue font-mono text-xs uppercase tracking-[0.8em] animate-pulse">Whispering to the Spell...</h3>
                  <p className="text-zinc-700 text-[10px] font-mono tracking-widest uppercase">Sequence {state.currentChapterId} Manifesting</p>
                </div>
              </div>
            ) : error ? (
              <div className="mt-40 p-20 border border-red-900/40 bg-red-950/5 rounded-sm text-center space-y-12 animate-in zoom-in-95 duration-500">
                <div className="w-14 h-14 border border-red-500/50 rotate-45 mx-auto flex items-center justify-center">
                  <span className="text-red-500 text-2xl font-bold animate-pulse">!</span>
                </div>
                <p className="text-red-400 font-mono text-xs tracking-widest leading-loose uppercase italic">{error}</p>
                <button 
                  onClick={() => handleGenerateChapter(state.currentChapterId)}
                  className="px-14 py-5 border border-red-500 text-red-500 hover:bg-red-500 hover:text-white transition-all text-[11px] font-bold uppercase tracking-[0.5em]"
                >
                  Force Connection
                </button>
              </div>
            ) : currentChapter.isGenerated ? (
              <article className="animate-in fade-in slide-in-from-bottom-12 duration-1000">
                <header className="mb-40 text-center space-y-10">
                   <div className="flex items-center justify-center gap-8 opacity-30">
                      <div className="h-[1px] w-16 bg-gradient-to-r from-transparent to-white" />
                      <span className="font-mono text-[10px] tracking-[0.6em] uppercase">Fragment {state.currentChapterId}</span>
                      <div className="h-[1px] w-16 bg-gradient-to-l from-transparent to-white" />
                   </div>
                   
                   <div className="space-y-6">
                      <h2 className="text-5xl md:text-7xl font-display text-white italic tracking-tight leading-tight">
                        {state.currentChapterId === 0 ? NOVEL_TITLE.toUpperCase() : currentChapter.title}
                      </h2>
                      {state.currentChapterId === 0 && (
                        <p className="text-system-blue font-mono text-xs tracking-[0.8em] uppercase opacity-60">The Origin Story</p>
                      )}
                   </div>
                   <div className="w-24 h-[1px] bg-gradient-to-r from-transparent via-system-gold/40 to-transparent mx-auto mt-20" />
                </header>
                
                <div className={`font-serif ${settings.fontSize} ${settings.lineSpacing} space-y-16 antialiased leading-relaxed tracking-wide drop-shadow-sm`}>
                  {currentChapter.content?.split('\n').map((para, i) => {
                    const trimmed = para.trim();
                    if (trimmed === '') return null;
                    
                    if (trimmed.startsWith('[SYSTEM:') || (trimmed.startsWith('[') && trimmed.endsWith(']'))) {
                        return (
                          <div key={i} className="my-24 px-12 py-10 border-l-2 border-system-blue bg-system-blue/[0.04] relative group overflow-hidden shadow-2xl shadow-system-blue/10">
                            <div className="absolute top-0 right-0 p-4 opacity-10 group-hover:opacity-40 transition-opacity">
                               <div className="w-4 h-4 border border-system-blue rotate-45 animate-spin-slow" />
                            </div>
                            <p className="font-mono text-sm text-system-blue leading-[2.2] tracking-wider italic text-glow-blue">
                                {trimmed.replace('[SYSTEM:', '').replace(']', '').trim()}
                            </p>
                          </div>
                        );
                    }
                    
                    return (
                      <p key={i} className="transition-all duration-700 hover:text-white/90">
                        {trimmed}
                      </p>
                    );
                  })}
                </div>

                <div className="mt-56 pt-24 border-t border-white/5 flex flex-col md:flex-row items-center justify-between gap-12">
                  <button 
                    onClick={goToPrevChapter}
                    disabled={state.currentChapterId === 0}
                    className="w-full md:w-auto px-16 py-6 text-[10px] font-mono uppercase tracking-[0.5em] border border-white/10 rounded-sm hover:border-white/30 disabled:opacity-5 transition-all text-zinc-500 hover:text-white group"
                  >
                    <span className="inline-block transition-transform group-hover:-translate-x-3 mr-3">←</span>
                    Previous Memory
                  </button>
                  <button 
                    onClick={goToNextChapter}
                    disabled={state.currentChapterId === state.chapters.length - 1}
                    className="w-full md:w-auto px-24 py-7 bg-white text-black text-[12px] font-black uppercase tracking-[0.6em] rounded-sm hover:bg-system-blue hover:text-white hover:scale-105 transition-all shadow-[0_0_50px_rgba(0,210,255,0.2)] active:scale-95 group"
                  >
                    Advance Soul
                    <span className="inline-block transition-transform group-hover:translate-x-3 ml-5">→</span>
                  </button>
                </div>
              </article>
            ) : (
              <div className="flex flex-col items-center justify-center py-56 text-center space-y-20 animate-in fade-in slide-in-from-top-4 duration-1000">
                 <div className="space-y-8">
                    <p className="font-mono text-[11px] text-system-gold tracking-[1em] uppercase opacity-50 text-glow-gold">Synchronization Required</p>
                    <h2 className="text-7xl md:text-9xl font-display text-white italic tracking-tighter drop-shadow-2xl">{NOVEL_TITLE.toUpperCase()}</h2>
                 </div>
                 <p className="text-zinc-500 font-serif leading-loose max-w-2xl italic text-2xl px-6 opacity-70">{SYNOPSIS}</p>
                 <button 
                  onClick={() => handleGenerateChapter(state.currentChapterId)}
                  className="group relative px-24 py-10 overflow-hidden bg-system-gold text-black rounded-sm font-black text-sm uppercase tracking-[0.8em] transition-all hover:scale-110 active:scale-95 shadow-[0_0_80px_rgba(255,215,0,0.3)]"
                >
                  <div className="absolute inset-0 bg-white/30 translate-x-full group-hover:translate-x-0 transition-transform duration-700 skew-x-12" />
                  <span className="relative">Initiate Sequence</span>
                </button>
              </div>
            )}
          </div>
        </div>
      </div>

      <StatusWindow 
        stats={state.stats} 
        isOpen={isStatusOpen} 
        onClose={() => setStatusOpen(false)} 
      />

      {isSidebarOpen && (
        <div 
          className="fixed inset-0 bg-black/95 backdrop-blur-3xl z-30 md:hidden transition-all duration-700"
          onClick={() => setSidebarOpen(false)}
        />
      )}

      <style>{`
        @keyframes reverse-spin {
          from { transform: rotate(0deg); }
          to { transform: rotate(-360deg); }
        }
        .animate-reverse-spin {
          animation: reverse-spin 4s linear infinite;
        }
        body {
          scrollbar-gutter: stable;
        }
      `}</style>
    </div>
  );
};

export default App;
