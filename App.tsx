import React, { useState, useEffect, useCallback, useRef } from 'react';
import { CellData, DifficultyLevel, GameStatus, DIFFICULTIES } from './types';
import { createEmptyBoard, placeMines, revealCell, toggleFlag, revealAllMines, checkWin } from './utils/gameLogic';
import Cell from './components/Cell';
import { GameControls } from './components/GameControls';

const App: React.FC = () => {
  const [difficulty, setDifficulty] = useState<DifficultyLevel>(DifficultyLevel.BEGINNER);
  const [board, setBoard] = useState<CellData[][]>([]);
  const [status, setStatus] = useState<GameStatus>(GameStatus.IDLE);
  const [minesLeft, setMinesLeft] = useState(0);
  const [timer, setTimer] = useState(0);
  const [isFlagMode, setIsFlagMode] = useState(false); // For mobile/touch
  
  const timerRef = useRef<number | null>(null);

  // Initialize board on load or difficulty change
  const initGame = useCallback(() => {
    const config = DIFFICULTIES[difficulty];
    const newBoard = createEmptyBoard(config.rows, config.cols);
    setBoard(newBoard);
    setStatus(GameStatus.IDLE);
    setMinesLeft(config.mines);
    setTimer(0);
    if (timerRef.current) clearInterval(timerRef.current);
  }, [difficulty]);

  useEffect(() => {
    initGame();
  }, [initGame]);

  // Timer logic
  useEffect(() => {
    if (status === GameStatus.PLAYING) {
      timerRef.current = window.setInterval(() => {
        setTimer(t => t + 1);
      }, 1000);
    } else {
      if (timerRef.current) clearInterval(timerRef.current);
    }
    return () => {
      if (timerRef.current) clearInterval(timerRef.current);
    };
  }, [status]);

  const handleCellClick = (row: number, col: number) => {
    // If in flag mode (useful for mobile), treat click as right click
    if (isFlagMode) {
      handleRightClick(row, col);
      return;
    }

    if (status === GameStatus.WON || status === GameStatus.LOST || board[row][col].isFlagged) return;

    // First click logic: Generate mines ensuring safety
    if (status === GameStatus.IDLE) {
      const config = DIFFICULTIES[difficulty];
      const newBoardWithMines = placeMines(board, config, row, col);
      
      const { board: newBoard, exploded } = revealCell(newBoardWithMines, row, col);
      setBoard(newBoard);
      setStatus(GameStatus.PLAYING);
      
      if (exploded) {
         // This theoretically shouldn't happen on first click with our logic, 
         // but type-safety wise we handle it.
         setStatus(GameStatus.LOST);
         setBoard(revealAllMines(newBoard));
      }
      return;
    }

    const { board: newBoard, exploded } = revealCell(board, row, col);
    setBoard(newBoard);

    if (exploded) {
      setStatus(GameStatus.LOST);
      setBoard(revealAllMines(newBoard));
    } else {
      if (checkWin(newBoard)) {
        setStatus(GameStatus.WON);
        setMinesLeft(0); // Cosmetic: show 0 mines left on win
      }
    }
  };

  const handleRightClick = (row: number, col: number) => {
    if (status === GameStatus.WON || status === GameStatus.LOST) return;
    if (status === GameStatus.IDLE) return; // Can't flag before starting really, or allowed? Standard is allowed.
    // Actually, if IDLE, we haven't placed mines yet. 
    // If user flags in IDLE, we technically haven't started. 
    // For simplicity, let's start timer on first REVEAL, flags don't start game.
    // So if IDLE, just update board state (which is empty mines).
    // But wait, if we generate mines on first click, the board will change reference.
    // If we flag first, then click, the mines generation must respect the flag? 
    // Standard implementation: First CLICK (left) starts the game. Flags before that are just visual on empty board.
    
    // To avoid complex re-mapping, let's say flags are allowed in IDLE but don't trigger mine generation.
    // When mine generation happens later, it ignores flags (or we could preserve them).
    // Easiest: Only allow Play after first reveal.
    // But advanced players might want to flag first.
    // Let's keep it simple: Flags allowed in IDLE. Mine gen preserves them if possible, but our `placeMines` returns new board.
    // We will just let flags persist.

    const newBoard = toggleFlag(board, row, col);
    setBoard(newBoard);
    
    // Update mine counter
    const flaggedCount = newBoard.flat().filter(c => c.isFlagged).length;
    setMinesLeft(DIFFICULTIES[difficulty].mines - flaggedCount);
  };

  return (
    <div className="min-h-screen bg-slate-950 flex flex-col items-center py-8 px-4 overflow-auto relative">
      
      {/* Background Decor */}
      <div className="absolute top-0 left-0 w-full h-full overflow-hidden pointer-events-none z-0">
          <div className="absolute top-[-10%] left-[-10%] w-[40%] h-[40%] bg-blue-500/5 rounded-full blur-3xl"></div>
          <div className="absolute bottom-[-10%] right-[-10%] w-[40%] h-[40%] bg-purple-500/5 rounded-full blur-3xl"></div>
      </div>

      <div className="w-full max-w-6xl z-10 flex flex-col gap-6 h-full">
        
        <GameControls 
          minesLeft={minesLeft}
          timer={timer}
          status={status}
          difficulty={difficulty}
          onReset={initGame}
          onDifficultyChange={setDifficulty}
          isFlagMode={isFlagMode}
          toggleFlagMode={() => setIsFlagMode(!isFlagMode)}
        />

        {/* Board Container */}
        <div className="flex-1 flex items-center justify-center min-h-0 overflow-auto py-4 no-context-menu">
          <div 
            className="grid gap-1 bg-slate-800 p-2 sm:p-4 rounded-lg shadow-2xl border border-slate-700 select-none"
            style={{
              gridTemplateColumns: `repeat(${DIFFICULTIES[difficulty].cols}, min-content)`,
            }}
          >
            {board.map((row, rIndex) => (
              row.map((cell, cIndex) => (
                <Cell
                  key={`${rIndex}-${cIndex}`}
                  cell={cell}
                  onClick={handleCellClick}
                  onRightClick={handleRightClick}
                  isGameOver={status === GameStatus.WON || status === GameStatus.LOST}
                />
              ))
            ))}
          </div>
        </div>

        {/* Status Message (Win/Loss) */}
        {(status === GameStatus.WON || status === GameStatus.LOST) && (
          <div className={`fixed bottom-8 left-1/2 -translate-x-1/2 px-8 py-4 rounded-full shadow-2xl backdrop-blur-md border animate-bounce ${
            status === GameStatus.WON 
              ? 'bg-green-500/90 border-green-400 text-white' 
              : 'bg-red-500/90 border-red-400 text-white'
          }`}>
             <span className="text-xl font-bold tracking-wide">
               {status === GameStatus.WON ? "🎉 YOU WON! 🎉" : "💥 GAME OVER 💥"}
             </span>
          </div>
        )}
      </div>
    </div>
  );
};

export default App;