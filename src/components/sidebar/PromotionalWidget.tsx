import React, { useState } from 'react';
import { Play } from 'lucide-react';
import { ChessModal } from './ChessModal';

export const PromotionalWidget: React.FC<{ onToast?: (msg: string) => void }> = ({ onToast }) => {
  const [showChessModal, setShowChessModal] = useState(false);

  return (
    <>
      <div className="rounded-2xl p-4.5 bg-[#16171B] border border-neutral-800 text-white shadow-2xs space-y-3">
        {/* Top Info Row */}
        <div className="flex items-start gap-3">
          {/* Mini 4x4 Chessboard Icon */}
          <div className="w-10 h-10 rounded-lg bg-neutral-900 border border-neutral-700/80 p-1 grid grid-cols-4 grid-rows-4 shrink-0 shadow-inner">
            {Array.from({ length: 16 }).map((_, i) => {
              const row = Math.floor(i / 4);
              const col = i % 4;
              const isDark = (row + col) % 2 === 1;
              return (
                <div
                  key={i}
                  className={isDark ? 'bg-neutral-800' : 'bg-neutral-300'}
                />
              );
            })}
          </div>

          <div className="space-y-0.5 min-w-0">
            <h4 className="text-sm font-bold text-white tracking-tight leading-tight">
              Play chess
            </h4>
            <p className="text-[11px] text-neutral-400 leading-snug">
              Quick games with people in your network.
            </p>
          </div>
        </div>

        {/* Live Status Row */}
        <div className="flex items-center gap-1.5 text-xs text-neutral-400 pt-0.5">
          <span className="w-2 h-2 rounded-full bg-emerald-500 shrink-0" />
          <span>12 players live now</span>
        </div>

        {/* Action Buttons Row */}
        <div className="flex items-center gap-2 pt-1">
          <button
            type="button"
            onClick={() => setShowChessModal(true)}
            className="flex-1 flex items-center justify-center gap-1.5 py-2 px-3 rounded-lg bg-[#FFC928] hover:bg-[#F0BC1F] text-neutral-950 text-xs font-bold shadow-xs transition-all active:scale-95 cursor-pointer"
          >
            <Play className="w-3.5 h-3.5 fill-current" />
            <span>Play now</span>
          </button>

          <button
            type="button"
            onClick={() => {
              if (onToast) onToast('🏆 Pitchers Chess Leaderboard: Ranked #1 Grandmaster Magnus, #2 Alex Rivera');
              else setShowChessModal(true);
            }}
            className="py-2 px-3.5 rounded-lg border border-neutral-700 hover:bg-neutral-800 text-white text-xs font-medium transition-colors cursor-pointer"
          >
            Leaderboard
          </button>
        </div>
      </div>

      <ChessModal
        isOpen={showChessModal}
        onClose={() => setShowChessModal(false)}
      />
    </>
  );
};
