import React from 'react';
import { CellData } from '../types';
import { Flag, Bomb } from 'lucide-react';

interface CellProps {
  cell: CellData;
  onClick: (row: number, col: number) => void;
  onRightClick: (row: number, col: number) => void;
  isGameOver: boolean;
}

const NUMBER_COLORS = [
  'text-transparent', // 0
  'text-blue-500',    // 1
  'text-green-500',   // 2
  'text-red-500',     // 3
  'text-purple-600',  // 4
  'text-red-800',     // 5
  'text-teal-600',    // 6
  'text-black',       // 7
  'text-gray-600',    // 8
];

const Cell: React.FC<CellProps> = React.memo(({ cell, onClick, onRightClick, isGameOver }) => {
  
  const handleContextMenu = (e: React.MouseEvent) => {
    e.preventDefault();
    if (!isGameOver) {
      onRightClick(cell.row, cell.col);
    }
  };

  const handleClick = () => {
    if (!isGameOver) {
      onClick(cell.row, cell.col);
    }
  };

  const baseClasses = "w-8 h-8 sm:w-9 sm:h-9 flex items-center justify-center font-bold text-sm sm:text-base select-none transition-all duration-100 border-[1px] rounded-[2px]";
  
  if (!cell.isRevealed) {
    return (
      <div
        className={`${baseClasses} ${
          cell.isFlagged 
            ? 'bg-slate-700 border-slate-600' 
            : 'bg-slate-800 border-slate-600 hover:bg-slate-700 cursor-pointer shadow-[inset_2px_2px_4px_rgba(255,255,255,0.1),inset_-2px_-2px_4px_rgba(0,0,0,0.3)]'
        }`}
        onClick={handleClick}
        onContextMenu={handleContextMenu}
        role="button"
        aria-label={`Cell at row ${cell.row}, column ${cell.col}, ${cell.isFlagged ? 'flagged' : 'hidden'}`}
      >
        {cell.isFlagged && <Flag size={16} className="text-red-500 fill-red-500" />}
      </div>
    );
  }

  // Revealed State
  if (cell.isMine) {
    return (
      <div 
        className={`${baseClasses} bg-red-500/20 border-red-900/50`}
      >
        <Bomb size={20} className="text-red-500 animate-pulse" />
      </div>
    );
  }

  return (
    <div 
      className={`${baseClasses} bg-slate-900/50 border-slate-800/50 ${NUMBER_COLORS[cell.neighborMines]}`}
      onContextMenu={(e) => e.preventDefault()}
    >
      {cell.neighborMines > 0 ? cell.neighborMines : ''}
    </div>
  );
});

Cell.displayName = 'Cell';
export default Cell;