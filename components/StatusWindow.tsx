
import React from 'react';
import { CharacterStats } from '../types';

interface StatusWindowProps {
  stats: CharacterStats;
  isOpen: boolean;
  onClose: () => void;
}

const StatusWindow: React.FC<StatusWindowProps> = ({ stats, isOpen, onClose }) => {
  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/95 backdrop-blur-md">
      <div className="w-full max-w-lg bg-[#0a0a0c] border border-system-gold/20 rounded-sm shadow-[0_0_50px_rgba(255,215,0,0.05)] overflow-hidden font-mono text-xs">
        <div className="bg-system-gold/[0.02] border-b border-system-gold/10 p-5 flex justify-between items-center">
          <div className="flex items-center gap-3">
            <div className="w-2 h-2 bg-system-gold rotate-45" />
            <h2 className="text-system-gold font-bold uppercase tracking-[0.4em]">Soul Summary</h2>
          </div>
          <button onClick={onClose} className="text-zinc-600 hover:text-white transition-colors text-lg">&times;</button>
        </div>
        
        <div className="p-8 space-y-8">
          <div className="grid grid-cols-2 gap-8 border-b border-white/5 pb-8">
            <div className="space-y-1">
              <span className="text-zinc-600 uppercase text-[9px] tracking-widest">True Name</span>
              <p className="text-white text-sm italic font-serif">{stats.name}</p>
            </div>
            <div className="space-y-1">
              <span className="text-zinc-600 uppercase text-[9px] tracking-widest">Rank</span>
              <p className="text-system-blue text-sm">{stats.rank}</p>
            </div>
          </div>
          
          <div className="space-y-3">
            <div className="flex justify-between items-end">
              <span className="text-zinc-600 uppercase text-[9px] tracking-widest">Soul Essence</span>
              <span className="text-zinc-400 font-mono">{stats.essence} / {stats.maxEssence}</span>
            </div>
            <div className="w-full bg-white/5 h-[2px] relative overflow-hidden">
              <div 
                className="bg-system-blue h-full transition-all duration-1000 shadow-[0_0_10px_#4facfe]" 
                style={{ width: `${(stats.essence / stats.maxEssence) * 100}%` }}
              />
            </div>
          </div>

          <div className="space-y-4 pt-4">
            <h3 className="text-system-gold/40 uppercase text-[9px] tracking-[0.3em] font-bold">Innate Attributes</h3>
            <div className="space-y-2">
              {stats.attributes.map((attr, idx) => (
                <div key={idx} className="bg-white/[0.02] p-4 rounded-sm border border-white/5 text-zinc-400 leading-relaxed italic">
                  {attr}
                </div>
              ))}
            </div>
          </div>

          <div className="space-y-4">
            <h3 className="text-system-gold/40 uppercase text-[9px] tracking-[0.3em] font-bold">Memories</h3>
            <div className="grid grid-cols-1 gap-2">
              {stats.memories.map((mem, idx) => (
                <div key={idx} className="bg-system-blue/[0.03] p-4 rounded-sm border border-system-blue/10 text-system-blue/80 flex items-center gap-4">
                   <div className="w-1 h-1 bg-system-blue" />
                   {mem}
                </div>
              ))}
            </div>
          </div>
        </div>
        
        <div className="p-5 bg-black/40 text-center text-[9px] text-zinc-700 border-t border-white/5 tracking-[0.5em] uppercase">
          The Spell remembers your deeds
        </div>
      </div>
    </div>
  );
};

export default StatusWindow;
