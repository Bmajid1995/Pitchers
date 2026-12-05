import React, { useState } from 'react';
import { X, RotateCcw, Trophy, Check } from 'lucide-react';

interface ChessModalProps {
  isOpen: boolean;
  onClose: () => void;
}

// Simple interactive 4x4 or 8x8 tactical puzzle
export const ChessModal: React.FC<ChessModalProps> = ({ isOpen, onClose }) => {
  if (!isOpen) return null;

  // Tactical Puzzle: White to move and checkmate in 1 (Queen takes f7 or Knight mate)
  // Simplified interactive board for delight
  const [board, setBoard] = useState([
    ['♜', '♞', '♝', '♛', '♚', '♝', '.', '♜'],
    ['♟', '♟', '♟', '♟', '.', '♟', '♟', '♟'],
    ['.', '.', '.', '.', '.', '♞', '.', '.'],
    ['.', '.', '♗', '.', '♟', '.', '.', '.'],
    ['.', '.', '.', '.', '♙', '.', '.', '.'],
    ['.', '.', '.', '.', '.', '♘', '.', '.'],
    ['♙', '♙', '♙', '♙', '.', '♙', '♙', '♙'],
    ['♖', '♘', '♗', '♕', '♔', '.', '.', '♖'],
  ]);

  const [status, setStatus] = useState<string>('White to move: Scholar’s checkmate available! Click Queen at d1 then f7.');
  const [selectedSquare, setSelectedSquare] = useState<[number, number] | null>(null);
  const [isSolved, setIsSolved] = useState(false);

  const handleSquareClick = (r: number, c: number) => {
    if (isSolved) return;

    if (!selectedSquare) {
      // Select Queen at row 7, col 3
      if (r === 7 && c === 3) {
        setSelectedSquare([r, c]);
        setStatus('Queen selected. Now click f7 (row 1, col 5) to deliver checkmate!');
      } else {
        setStatus('Select Queen at D1 (row 8) to execute the tactical strike.');
      }
    } else {
      // If queen was selected, check if user clicks row 1, col 5
      if (r === 1 && c === 5) {
        const newBoard = board.map((row) => [...row]);
        newBoard[7][3] = '.';
        newBoard[1][5] = '♕';
        setBoard(newBoard);
        setIsSolved(true);
        setStatus('✨ Checkmate! Outstanding tactical vision. Puzzle completed.');
      } else {
        setSelectedSquare(null);
        setStatus('Incorrect move. Try moving Queen to f7.');
      }
    }
  };

  const handleReset = () => {
    setBoard([
      ['♜', '♞', '♝', '♛', '♚', '♝', '.', '♜'],
      ['♟', '♟', '♟', '♟', '.', '♟', '♟', '♟'],
      ['.', '.', '.', '.', '.', '♞', '.', '.'],
      ['.', '.', '♗', '.', '♟', '.', '.', '.'],
      ['.', '.', '.', '.', '♙', '.', '.', '.'],
      ['.', '.', '.', '.', '.', '♘', '.', '.'],
      ['♙', '♙', '♙', '♙', '.', '♙', '♙', '♙'],
      ['♖', '♘', '♗', '♕', '♔', '.', '.', '♖'],
    ]);
    setSelectedSquare(null);
    setIsSolved(false);
    setStatus('White to move: Scholar’s checkmate available! Click Queen at d1 then f7.');
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/70 backdrop-blur-xs animate-in fade-in duration-150">
      <div className="bg-[#12161D] border border-neutral-800 rounded-2xl w-full max-w-md shadow-2xl p-5 text-white space-y-4">
        <div className="flex items-center justify-between pb-3 border-b border-neutral-800">
          <div className="flex items-center gap-2">
            <span className="w-2.5 h-2.5 rounded-full bg-emerald-500 animate-pulse" />
            <h3 className="text-sm font-semibold tracking-tight">
              Pitchers Chess · Daily Puzzle #142
            </h3>
          </div>
          <button
            onClick={onClose}
            className="p-1 rounded-lg text-neutral-400 hover:text-white"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <p className="text-xs text-neutral-300 leading-snug">
          {status}
        </p>

        {/* 8x8 Board */}
        <div className="aspect-square w-full max-w-[320px] mx-auto grid grid-cols-8 border-2 border-neutral-700 rounded-lg overflow-hidden select-none shadow-lg">
          {board.map((row, r) =>
            row.map((piece, c) => {
              const isDarkSquare = (r + c) % 2 === 1;
              const isSelected = selectedSquare && selectedSquare[0] === r && selectedSquare[1] === c;
              return (
                <button
                  key={`${r}-${c}`}
                  onClick={() => handleSquareClick(r, c)}
                  className={`flex items-center justify-center text-xl sm:text-2xl transition-all ${
                    isDarkSquare ? 'bg-[#769656]' : 'bg-[#eeeed2]'
                  } ${
                    isSelected ? 'ring-4 ring-[#FFC928] z-10' : ''
                  } ${piece !== '.' ? 'cursor-pointer hover:opacity-80' : ''}`}
                >
                  <span
                    className={
                      piece === '♕' || piece === '♔' || piece === '♗' || piece === '♘' || piece === '♖' || piece === '♙'
                        ? 'text-white drop-shadow-[0_1px_2px_rgba(0,0,0,0.8)] font-bold'
                        : 'text-neutral-900 font-bold'
                    }
                  >
                    {piece !== '.' ? piece : ''}
                  </span>
                </button>
              );
            })
          )}
        </div>

        {/* Footer info & reset */}
        <div className="flex items-center justify-between pt-2 border-t border-neutral-800 text-xs text-neutral-400">
          <span className="flex items-center gap-1.5">
            <Trophy className="w-3.5 h-3.5 text-[#FFC928]" />
            <span>Elo rating: 1650</span>
          </span>
          <button
            onClick={handleReset}
            className="flex items-center gap-1 hover:text-white transition-colors"
          >
            <RotateCcw className="w-3.5 h-3.5" />
            <span>Reset</span>
          </button>
        </div>
      </div>
    </div>
  );
};
