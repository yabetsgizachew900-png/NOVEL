
import React from 'react';
import { Chapter } from '../types';

interface ChapterListProps {
  chapters: Chapter[];
  currentChapterId: number;
  onChapterSelect: (id: number) => void;
  onReset?: () => void;
  isOpen: boolean;
}

const ChapterList: React.FC<ChapterListProps> = ({ chapters, currentChapterId, onChapterSelect, onReset, isOpen }) => {
  return (
    <div className={`fixed inset-y-0 left-0 z-40 w-72 bg-zinc-900 border-r border-zinc-800 transform transition-transform duration-300 ease-in-out ${isOpen ? 'translate-x-0' : '-translate-x-full'} md:relative md:translate-x-0`}>
      <div className="h-full flex flex-col">
        <div className="p-4 border-b border-zinc-800 bg-zinc-950">
          <h2 className="text-system-gold font-bold text-lg">Index</h2>
          <p className="text-xs text-slate-500">100 Chapters Revealed</p>
        </div>
        
        <div className="flex-1 overflow-y-auto custom-scrollbar">
          {chapters.map((chapter) => (
            <button
              key={chapter.id}
              onClick={() => onChapterSelect(chapter.id)}
              className={`w-full text-left p-4 border-b border-zinc-800/50 transition-colors flex items-center gap-3 ${
                currentChapterId === chapter.id 
                  ? 'bg-system-gold/5 text-system-gold' 
                  : 'hover:bg-zinc-800/50 text-slate-400'
              }`}
            >
              <span className={`text-xs font-mono ${currentChapterId === chapter.id ? 'text-system-gold' : 'text-slate-600'}`}>
                {String(chapter.id).padStart(3, '0')}
              </span>
              <span className="text-sm truncate font-medium">{chapter.title}</span>
              {chapter.isGenerated && <div className="w-1.5 h-1.5 rounded-full bg-system-blue ml-auto shadow-[0_0_8px_rgba(79,172,254,0.5)]" />}
            </button>
          ))}
        </div>

        {onReset && (
          <div className="p-4 border-t border-zinc-800 bg-zinc-950">
            <button 
              onClick={onReset}
              className="w-full py-2 px-4 text-xs font-mono text-red-500/60 hover:text-red-500 border border-red-500/20 hover:border-red-500/50 rounded transition-all"
            >
              RESET PROGRESS
            </button>
          </div>
        )}
      </div>
    </div>
  );
};

export default ChapterList;
