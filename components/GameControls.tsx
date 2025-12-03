import React from 'react';
import { RefreshCw, Clock, Flag, Trophy } from 'lucide-react';
import { DifficultyLevel, GameStatus } from '../types';

interface GameControlsProps {
  minesLeft: number;
  timer: number;
  status: GameStatus;
  difficulty: DifficultyLevel;
  onReset: () => void;
  onDifficultyChange: (diff: DifficultyLevel) => void;
  isFlagMode: boolean;
  toggleFlagMode: () => void;
}

export const GameControls: React.FC<GameControlsProps> = ({
  minesLeft,
  timer,
  status,
  difficulty,
  onReset,
  onDifficultyChange,
  isFlagMode,
  toggleFlagMode,
}) => {
  const formatTime = (seconds: number) => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`;
  };

  return (
    <div className="w-full max-w-4xl mx-auto p-4 bg-slate-800 rounded-xl shadow-2xl border border-slate-700 flex flex-col gap-4">
      {/* Top Bar: Title & Difficulty */}
      <div className="flex flex-col sm:flex-row justify-between items-center gap-4">
        <h1 className="text-2xl font-bold bg-gradient-to-r from-blue-400 to-emerald-400 bg-clip-text text-transparent">
          Minesweeper
        </h1>
        
        <div className="flex p-1 bg-slate-900 rounded-lg">
          {(Object.values(DifficultyLevel) as DifficultyLevel[]).map((level) => (
            <button
              key={level}
              onClick={() => onDifficultyChange(level)}
              className={`px-3 py-1.5 text-xs sm:text-sm font-medium rounded-md transition-all ${
                difficulty === level
                  ? 'bg-blue-600 text-white shadow-lg'
                  : 'text-slate-400 hover:text-white hover:bg-slate-800'
              }`}
            >
              {level.charAt(0) + level.slice(1).toLowerCase()}
            </button>
          ))}
        </div>
      </div>

      {/* Stats Bar */}
      <div className="grid grid-cols-3 gap-2 sm:gap-4 p-4 bg-slate-900/50 rounded-lg border border-slate-800">
        <div className="flex items-center justify-center gap-2 sm:gap-3">
          <div className="p-2 bg-red-500/10 rounded-lg">
            <Flag size={20} className="text-red-500" />
          </div>
          <div className="flex flex-col">
            <span className="text-xs text-slate-400 font-medium uppercase tracking-wider">Mines</span>
            <span className="text-xl sm:text-2xl font-mono font-bold text-white">{minesLeft}</span>
          </div>
        </div>

        <div className="flex items-center justify-center">
          <button
            onClick={onReset}
            className={`p-3 rounded-full transition-all duration-200 hover:scale-105 active:scale-95 ${
              status === GameStatus.WON 
                ? 'bg-green-500 text-white shadow-[0_0_15px_rgba(34,197,94,0.5)]' 
                : status === GameStatus.LOST 
                ? 'bg-red-500 text-white shadow-[0_0_15px_rgba(239,68,68,0.5)]'
                : 'bg-blue-600 text-white hover:bg-blue-500 shadow-lg'
            }`}
            aria-label="Reset Game"
          >
            {status === GameStatus.WON ? (
              <Trophy size={24} />
            ) : (
              <RefreshCw size={24} className={status === GameStatus.PLAYING ? '' : ''} />
            )}
          </button>
        </div>

        <div className="flex items-center justify-center gap-2 sm:gap-3">
          <div className="p-2 bg-blue-500/10 rounded-lg">
            <Clock size={20} className="text-blue-500" />
          </div>
          <div className="flex flex-col">
            <span className="text-xs text-slate-400 font-medium uppercase tracking-wider">Time</span>
            <span className="text-xl sm:text-2xl font-mono font-bold text-white w-20 text-right">
              {formatTime(timer)}
            </span>
          </div>
        </div>
      </div>

      {/* Mobile Toggle */}
      <div className="sm:hidden flex justify-center mt-2">
         <button
            onClick={toggleFlagMode}
            className={`flex items-center gap-2 px-6 py-2 rounded-full font-semibold transition-all ${
              isFlagMode 
              ? 'bg-red-500 text-white shadow-lg shadow-red-500/20' 
              : 'bg-slate-700 text-slate-300'
            }`}
         >
           {isFlagMode ? <Flag size={18} fill="currentColor" /> : <Flag size={18} />}
           {isFlagMode ? 'Flag Mode ON' : 'Dig Mode'}
         </button>
      </div>
    </div>
  );
};