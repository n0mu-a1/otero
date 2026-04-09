import { useState, useEffect, useCallback } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { Trophy, RotateCcw, User, Cpu, Info } from 'lucide-react';
import confetti from 'canvas-confetti';
import { 
  Board, 
  Player, 
  INITIAL_BOARD, 
  getValidMoves, 
  makeMove, 
  countPieces, 
  BOARD_SIZE 
} from './lib/othello';
import { cn } from './lib/utils';

export default function App() {
  const [board, setBoard] = useState<Board>(INITIAL_BOARD);
  const [currentPlayer, setCurrentPlayer] = useState<Player>(1);
  const [gameOver, setGameOver] = useState(false);
  const [winner, setWinner] = useState<Player | 'draw' | null>(null);
  const [scores, setScores] = useState({ black: 2, white: 2 });
  const [validMoves, setValidMoves] = useState<[number, number][]>([]);
  const [isSkipped, setIsSkipped] = useState(false);

  const updateGameState = useCallback((currentBoard: Board, player: Player) => {
    const moves = getValidMoves(currentBoard, player);
    const currentScores = countPieces(currentBoard);
    setScores(currentScores);
    setValidMoves(moves);

    if (moves.length === 0) {
      const nextPlayer = player === 1 ? 2 : 1;
      const nextMoves = getValidMoves(currentBoard, nextPlayer);
      
      if (nextMoves.length === 0) {
        setGameOver(true);
        if (currentScores.black > currentScores.white) setWinner(1);
        else if (currentScores.white > currentScores.black) setWinner(2);
        else setWinner('draw');
        
        if (currentScores.black !== currentScores.white) {
          confetti({
            particleCount: 150,
            spread: 70,
            origin: { y: 0.6 },
            colors: currentScores.black > currentScores.white ? ['#000000', '#333333'] : ['#ffffff', '#cccccc']
          });
        }
      } else {
        setIsSkipped(true);
        setTimeout(() => {
          setIsSkipped(false);
          setCurrentPlayer(nextPlayer);
        }, 1500);
      }
    }
  }, []);

  useEffect(() => {
    updateGameState(board, currentPlayer);
  }, [board, currentPlayer, updateGameState]);

  const handleCellClick = (r: number, c: number) => {
    if (gameOver || isSkipped) return;
    
    const isValid = validMoves.some(([vr, vc]) => vr === r && vc === c);
    if (!isValid) return;

    const newBoard = makeMove(board, r, c, currentPlayer);
    setBoard(newBoard);
    setCurrentPlayer(currentPlayer === 1 ? 2 : 1);
  };

  const resetGame = () => {
    setBoard(INITIAL_BOARD);
    setCurrentPlayer(1);
    setGameOver(false);
    setWinner(null);
    setScores({ black: 2, white: 2 });
    setIsSkipped(false);
  };

  return (
    <div className="min-h-screen bg-[#121212] text-white font-sans selection:bg-emerald-500/30 flex flex-col items-center justify-center p-4 md:p-8">
      {/* Header */}
      <motion.div 
        initial={{ opacity: 0, y: -20 }}
        animate={{ opacity: 1, y: 0 }}
        className="mb-8 text-center"
      >
        <h1 className="text-4xl md:text-6xl font-black tracking-tighter uppercase italic mb-2 bg-gradient-to-br from-white to-white/40 bg-clip-text text-transparent">
          Othello Master
        </h1>
        <p className="text-white/40 text-sm font-mono tracking-widest uppercase">
          Tactical Board Game Strategy
        </p>
      </motion.div>

      <div className="w-full max-w-5xl grid grid-cols-1 lg:grid-cols-[1fr_auto_1fr] gap-8 items-center">
        
        {/* Player 1 (Black) Stats */}
        <motion.div 
          initial={{ opacity: 0, x: -20 }}
          animate={{ opacity: 1, x: 0 }}
          className={cn(
            "p-6 rounded-3xl border transition-all duration-500",
            currentPlayer === 1 && !gameOver ? "bg-emerald-500/10 border-emerald-500/50 shadow-[0_0_30px_rgba(16,185,129,0.1)]" : "bg-white/5 border-white/10"
          )}
        >
          <div className="flex items-center gap-4 mb-4">
            <div className="w-12 h-12 rounded-full bg-black border border-white/20 flex items-center justify-center shadow-lg">
              <User className="w-6 h-6 text-white" />
            </div>
            <div>
              <h2 className="font-bold text-xl uppercase tracking-tight">Player 1</h2>
              <p className="text-xs text-white/40 font-mono">BLACK PIECES</p>
            </div>
          </div>
          <div className="text-5xl font-black italic">{scores.black}</div>
          {currentPlayer === 1 && !gameOver && (
            <motion.div 
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              className="mt-4 text-emerald-400 text-xs font-bold uppercase tracking-widest flex items-center gap-2"
            >
              <div className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse" />
              Your Turn
            </motion.div>
          )}
        </motion.div>

        {/* Game Board */}
        <div className="relative group">
          <motion.div 
            initial={{ scale: 0.9, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            className="bg-[#1a1a1a] p-3 md:p-4 rounded-[2rem] border border-white/10 shadow-2xl relative z-10"
          >
            <div className="grid grid-cols-8 gap-1 md:gap-2 bg-emerald-900/20 p-1 md:p-2 rounded-2xl border border-emerald-500/20">
              {board.map((row, r) => 
                row.map((cell, c) => {
                  const isValid = validMoves.some(([vr, vc]) => vr === r && vc === c);
                  return (
                    <div 
                      key={`${r}-${c}`}
                      onClick={() => handleCellClick(r, c)}
                      className={cn(
                        "w-8 h-8 sm:w-10 sm:h-10 md:w-14 md:h-14 rounded-lg flex items-center justify-center transition-all duration-300 cursor-pointer relative overflow-hidden",
                        "bg-emerald-800/40 hover:bg-emerald-700/60",
                        isValid && "ring-2 ring-emerald-400/30 bg-emerald-700/40"
                      )}
                    >
                      {/* Valid move indicator */}
                      {isValid && (
                        <div className="w-2 h-2 rounded-full bg-emerald-400/40" />
                      )}

                      {/* Piece */}
                      <AnimatePresence mode="popLayout">
                        {cell && (
                          <motion.div
                            key={`${r}-${c}-${cell}`}
                            initial={{ rotateY: 90, opacity: 0, scale: 0.5 }}
                            animate={{ rotateY: 0, opacity: 1, scale: 1 }}
                            exit={{ rotateY: -90, opacity: 0, scale: 0.5 }}
                            transition={{ type: "spring", stiffness: 300, damping: 20 }}
                            className={cn(
                              "w-[80%] h-[80%] rounded-full shadow-xl border-b-4",
                              cell === 1 
                                ? "bg-gradient-to-br from-zinc-800 to-black border-zinc-900" 
                                : "bg-gradient-to-br from-white to-zinc-300 border-zinc-400"
                            )}
                          />
                        )}
                      </AnimatePresence>
                    </div>
                  );
                })
              )}
            </div>
          </motion.div>

          {/* Board Decorations */}
          <div className="absolute -inset-4 bg-emerald-500/5 blur-3xl rounded-full -z-10 group-hover:bg-emerald-500/10 transition-colors duration-1000" />
        </div>

        {/* Player 2 (White) Stats */}
        <motion.div 
          initial={{ opacity: 0, x: 20 }}
          animate={{ opacity: 1, x: 0 }}
          className={cn(
            "p-6 rounded-3xl border transition-all duration-500",
            currentPlayer === 2 && !gameOver ? "bg-emerald-500/10 border-emerald-500/50 shadow-[0_0_30px_rgba(16,185,129,0.1)]" : "bg-white/5 border-white/10"
          )}
        >
          <div className="flex items-center gap-4 mb-4">
            <div className="w-12 h-12 rounded-full bg-white border border-black/10 flex items-center justify-center shadow-lg">
              <User className="w-6 h-6 text-black" />
            </div>
            <div>
              <h2 className="font-bold text-xl uppercase tracking-tight">Player 2</h2>
              <p className="text-xs text-white/40 font-mono">WHITE PIECES</p>
            </div>
          </div>
          <div className="text-5xl font-black italic">{scores.white}</div>
          {currentPlayer === 2 && !gameOver && (
            <motion.div 
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              className="mt-4 text-emerald-400 text-xs font-bold uppercase tracking-widest flex items-center gap-2"
            >
              <div className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse" />
              Your Turn
            </motion.div>
          )}
        </motion.div>
      </div>

      {/* Controls & Info */}
      <div className="mt-12 flex flex-wrap items-center justify-center gap-4">
        <button 
          onClick={resetGame}
          className="flex items-center gap-2 px-6 py-3 bg-white/5 hover:bg-white/10 border border-white/10 rounded-2xl transition-all active:scale-95 font-bold uppercase tracking-widest text-xs"
        >
          <RotateCcw className="w-4 h-4" />
          Reset Game
        </button>
        
        <div className="px-6 py-3 bg-white/5 border border-white/10 rounded-2xl flex items-center gap-3 text-white/60 text-xs font-mono uppercase tracking-tighter">
          <Info className="w-4 h-4" />
          Capture opponent pieces to win
        </div>
      </div>

      {/* Overlays */}
      <AnimatePresence>
        {isSkipped && (
          <motion.div 
            initial={{ opacity: 0, scale: 0.9 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0, scale: 0.9 }}
            className="fixed inset-0 z-50 flex items-center justify-center pointer-events-none"
          >
            <div className="bg-black/80 backdrop-blur-xl border border-white/10 px-12 py-6 rounded-3xl shadow-2xl text-center">
              <h3 className="text-2xl font-black uppercase italic tracking-tighter mb-2">No Moves!</h3>
              <p className="text-white/40 text-sm">Skipping to next player...</p>
            </div>
          </motion.div>
        )}

        {gameOver && (
          <motion.div 
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-md p-4"
          >
            <motion.div 
              initial={{ y: 50, opacity: 0 }}
              animate={{ y: 0, opacity: 1 }}
              className="bg-[#1a1a1a] border border-white/10 p-8 md:p-12 rounded-[3rem] shadow-2xl max-w-md w-full text-center relative overflow-hidden"
            >
              <div className="absolute top-0 left-0 w-full h-2 bg-emerald-500" />
              
              <div className="w-20 h-20 bg-emerald-500/20 rounded-full flex items-center justify-center mx-auto mb-6">
                <Trophy className="w-10 h-10 text-emerald-400" />
              </div>

              <h2 className="text-4xl font-black uppercase italic tracking-tighter mb-2">
                {winner === 'draw' ? "It's a Draw!" : `Player ${winner} Wins!`}
              </h2>
              <p className="text-white/40 mb-8 font-mono uppercase tracking-widest text-xs">
                Final Score: {scores.black} - {scores.white}
              </p>

              <button 
                onClick={resetGame}
                className="w-full py-4 bg-emerald-500 hover:bg-emerald-400 text-black font-black uppercase tracking-widest rounded-2xl transition-all active:scale-95 shadow-[0_0_30px_rgba(16,185,129,0.3)]"
              >
                Play Again
              </button>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Footer */}
      <div className="mt-auto pt-12 text-white/20 text-[10px] font-mono uppercase tracking-[0.3em]">
        Designed for Strategic Excellence
      </div>
    </div>
  );
}
