/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { useState, useEffect, useCallback, useRef } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { 
  Coins, 
  RotateCw, 
  Plus, 
  Minus, 
  Trophy, 
  Zap, 
  Info,
  Gem,
  Flame,
  Skull,
  Sun,
  Crown,
  Star
} from 'lucide-react';

// --- Constants & Types ---

const SYMBOLS = [
  { id: 'sun', icon: Sun, color: 'text-yellow-400', value: 100, label: 'Golden Sun' },
  { id: 'crown', icon: Crown, color: 'text-orange-500', value: 50, label: 'Mayan Crown' },
  { id: 'skull', icon: Skull, color: 'text-gray-300', value: 30, label: 'Ancient Skull' },
  { id: 'gem', icon: Gem, color: 'text-blue-400', value: 20, label: 'Sacred Gem' },
  { id: 'flame', icon: Flame, color: 'text-red-500', value: 15, label: 'Eternal Fire' },
  { id: 'star', icon: Star, color: 'text-purple-400', value: 10, label: 'Mystic Star' },
];

const GRID_ROWS = 3;
const GRID_COLS = 5;

type SymbolType = typeof SYMBOLS[number];

interface WinResult {
  symbolId: string;
  count: number;
  amount: number;
  positions: number[][]; // [row, col]
}

// --- Components ---

interface SymbolCardProps {
  key?: string | number;
  symbol: SymbolType;
  isWinning: boolean;
  delay: number;
}

const SymbolCard = ({ symbol, isWinning, delay }: SymbolCardProps) => {
  return (
    <motion.div
      initial={{ scale: 0.8, opacity: 0 }}
      animate={{ 
        scale: isWinning ? [1, 1.2, 1] : 1,
        opacity: 1,
        rotate: isWinning ? [0, 5, -5, 0] : 0
      }}
      transition={{ 
        duration: 0.3, 
        delay,
        scale: isWinning ? { repeat: Infinity, duration: 0.6 } : { duration: 0.3 }
      }}
      className={`relative flex items-center justify-center w-full h-24 rounded-lg bg-black/40 border ${isWinning ? 'border-yellow-400 shadow-[0_0_15px_rgba(250,204,21,0.5)]' : 'border-white/10'} backdrop-blur-sm overflow-hidden`}
    >
      <symbol.icon className={`w-12 h-12 ${symbol.color}`} />
      {isWinning && (
        <motion.div 
          initial={{ opacity: 0 }}
          animate={{ opacity: [0, 1, 0] }}
          transition={{ repeat: Infinity, duration: 1 }}
          className="absolute inset-0 bg-yellow-400/10"
        />
      )}
    </motion.div>
  );
};

export default function App() {
  const [balance, setBalance] = useState(10000);
  const [bet, setBet] = useState(100);
  const [grid, setGrid] = useState<SymbolType[][]>([]);
  const [isSpinning, setIsSpinning] = useState(false);
  const [wins, setWins] = useState<WinResult[]>([]);
  const [totalWin, setTotalWin] = useState(0);
  const [showPaytable, setShowPaytable] = useState(false);
  const [isTurbo, setIsTurbo] = useState(false);
  const [isAuto, setIsAuto] = useState(false);

  // Initialize grid
  useEffect(() => {
    const initialGrid = Array(GRID_ROWS).fill(null).map(() => 
      Array(GRID_COLS).fill(null).map(() => SYMBOLS[Math.floor(Math.random() * SYMBOLS.length)])
    );
    setGrid(initialGrid);
  }, []);

  const calculateWins = (currentGrid: SymbolType[][]) => {
    const foundWins: WinResult[] = [];
    let currentTotalWin = 0;

    // Simple check for horizontal lines
    for (let r = 0; r < GRID_ROWS; r++) {
      let count = 1;
      let symbolId = currentGrid[r][0].id;
      let positions = [[r, 0]];

      for (let c = 1; c < GRID_COLS; c++) {
        if (currentGrid[r][c].id === symbolId) {
          count++;
          positions.push([r, c]);
        } else {
          break;
        }
      }

      if (count >= 3) {
        const symbol = SYMBOLS.find(s => s.id === symbolId)!;
        const amount = symbol.value * (count - 2) * (bet / 10);
        foundWins.push({ symbolId, count, amount, positions });
        currentTotalWin += amount;
      }
    }

    // Check for diagonal lines
    const diagonals = [
      [[0, 0], [1, 1], [2, 2], [1, 3], [0, 4]], // V-shape
      [[2, 0], [1, 1], [0, 2], [1, 3], [2, 4]], // inverted V
    ];

    diagonals.forEach(line => {
      let count = 1;
      let symbolId = currentGrid[line[0][0]][line[0][1]].id;
      let positions = [[line[0][0], line[0][1]]];

      for (let i = 1; i < line.length; i++) {
        if (currentGrid[line[i][0]][line[i][1]].id === symbolId) {
          count++;
          positions.push([line[i][0], line[i][1]]);
        } else {
          break;
        }
      }

      if (count >= 3) {
        const symbol = SYMBOLS.find(s => s.id === symbolId)!;
        const amount = symbol.value * (count - 2) * (bet / 10);
        foundWins.push({ symbolId, count, amount, positions });
        currentTotalWin += amount;
      }
    });

    return { foundWins, currentTotalWin };
  };

  const spin = useCallback(() => {
    if (isSpinning || balance < bet) {
      if (balance < bet) setIsAuto(false);
      return;
    }

    setBalance(prev => prev - bet);
    setIsSpinning(true);
    setWins([]);
    setTotalWin(0);

    const spinDuration = isTurbo ? 300 : 1000;
    const resultDelay = isTurbo ? 100 : 500;

    // Simulate spinning delay
    setTimeout(() => {
      const newGrid = Array(GRID_ROWS).fill(null).map(() => 
        Array(GRID_COLS).fill(null).map(() => SYMBOLS[Math.floor(Math.random() * SYMBOLS.length)])
      );
      
      setGrid(newGrid);
      const { foundWins, currentTotalWin } = calculateWins(newGrid);
      
      setTimeout(() => {
        setIsSpinning(false);
        if (foundWins.length > 0) {
          setWins(foundWins);
          setTotalWin(currentTotalWin);
          setBalance(prev => prev + currentTotalWin);
        }
      }, resultDelay);
    }, spinDuration);
  }, [isSpinning, balance, bet, isTurbo]);

  // Auto Spin Logic
  useEffect(() => {
    let timeout: NodeJS.Timeout;
    if (isAuto && !isSpinning) {
      timeout = setTimeout(() => {
        spin();
      }, isTurbo ? 200 : 1000);
    }
    return () => clearTimeout(timeout);
  }, [isAuto, isSpinning, spin, isTurbo]);

  const isPosWinning = (r: number, c: number) => {
    return wins.some(win => win.positions.some(pos => pos[0] === r && pos[1] === c));
  };

  return (
    <div className="min-h-screen bg-[#0a0a0a] text-white font-sans selection:bg-yellow-500/30 overflow-hidden flex flex-col items-center justify-center p-4 relative">
      {/* Background Atmosphere */}
      <div className="absolute inset-0 z-0">
        <div className="absolute top-0 left-0 w-full h-full bg-[url('https://picsum.photos/seed/mayan/1920/1080?blur=10')] bg-cover bg-center opacity-20" />
        <div className="absolute inset-0 bg-gradient-to-b from-transparent via-black/60 to-black" />
        <div className="absolute top-1/4 left-1/4 w-96 h-96 bg-yellow-600/10 rounded-full blur-[120px]" />
        <div className="absolute bottom-1/4 right-1/4 w-96 h-96 bg-emerald-600/10 rounded-full blur-[120px]" />
      </div>

      {/* Main Game Container */}
      <div className="relative z-10 w-full max-w-5xl flex flex-col gap-6">
        
        {/* Header Stats */}
        <div className="flex justify-between items-end px-4">
          <div className="flex flex-col">
            <span className="text-[10px] uppercase tracking-[0.2em] text-white/40 font-mono">Balance</span>
            <div className="flex items-center gap-2">
              <Coins className="w-5 h-5 text-yellow-400" />
              <span className="text-3xl font-light tracking-tight">
                {balance.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
              </span>
            </div>
          </div>
          
          <div className="flex flex-col items-center">
            <h1 className="text-4xl font-black tracking-tighter italic uppercase text-transparent bg-clip-text bg-gradient-to-b from-yellow-200 to-yellow-600 drop-shadow-lg">
              Mayan Destiny
            </h1>
            <div className="h-1 w-32 bg-gradient-to-r from-transparent via-yellow-500/50 to-transparent mt-1" />
          </div>

          <div className="flex flex-col items-end">
            <span className="text-[10px] uppercase tracking-[0.2em] text-white/40 font-mono">Last Win</span>
            <div className="flex items-center gap-2">
              <Trophy className={`w-5 h-5 ${totalWin > 0 ? 'text-yellow-400' : 'text-white/20'}`} />
              <span className={`text-3xl font-light tracking-tight ${totalWin > 0 ? 'text-yellow-400' : 'text-white/20'}`}>
                {totalWin.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
              </span>
            </div>
          </div>
        </div>

        {/* Slot Grid */}
        <div className="relative p-3 rounded-2xl bg-white/5 border border-white/10 backdrop-blur-md shadow-2xl">
          <div className="grid grid-cols-5 gap-2">
            {grid.map((row, r) => (
              row.map((symbol, c) => (
                <SymbolCard 
                  key={`${r}-${c}`} 
                  symbol={symbol} 
                  isWinning={isPosWinning(r, c)} 
                  delay={(c * 0.1) + (r * 0.05)}
                />
              ))
            ))}
          </div>

          {/* Spinning Overlay */}
          <AnimatePresence>
            {isSpinning && (
              <motion.div 
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                className="absolute inset-0 bg-black/20 backdrop-blur-[2px] flex items-center justify-center pointer-events-none"
              >
                <div className="flex gap-4">
                  {[0, 1, 2, 3, 4].map(i => (
                    <motion.div
                      key={i}
                      animate={{ y: [0, 20, 0] }}
                      transition={{ repeat: Infinity, duration: 0.2, delay: i * 0.05 }}
                      className="w-1 h-12 bg-yellow-500/50 rounded-full"
                    />
                  ))}
                </div>
              </motion.div>
            )}
          </AnimatePresence>
        </div>

        {/* Controls */}
        <div className="flex items-center justify-between bg-black/40 p-6 rounded-3xl border border-white/5 backdrop-blur-xl">
          
          {/* Bet Controls */}
          <div className="flex items-center gap-6">
            <button 
              onClick={() => setShowPaytable(true)}
              className="p-3 rounded-full bg-white/5 hover:bg-white/10 transition-colors border border-white/10"
            >
              <Info className="w-5 h-5 text-white/60" />
            </button>
            
            <div className="flex flex-col">
              <span className="text-[10px] uppercase tracking-[0.2em] text-white/40 font-mono mb-1">Total Bet</span>
              <div className="flex items-center gap-4 bg-white/5 rounded-full p-1 border border-white/10">
                <button 
                  onClick={() => setBet(Math.max(10, bet - 10))}
                  className="w-10 h-10 flex items-center justify-center rounded-full hover:bg-white/10 transition-colors"
                >
                  <Minus className="w-4 h-4" />
                </button>
                <span className="text-xl font-medium min-w-[80px] text-center">{bet.toLocaleString()}</span>
                <button 
                  onClick={() => setBet(bet + 10)}
                  className="w-10 h-10 flex items-center justify-center rounded-full hover:bg-white/10 transition-colors"
                >
                  <Plus className="w-4 h-4" />
                </button>
              </div>
            </div>
          </div>

          {/* Spin Button */}
          <div className="relative group">
            <motion.div
              animate={isSpinning ? { rotate: 360 } : {}}
              transition={{ repeat: Infinity, duration: 1, ease: "linear" }}
              className="absolute -inset-4 bg-gradient-to-r from-yellow-500 via-orange-500 to-yellow-500 rounded-full opacity-20 blur-xl group-hover:opacity-40 transition-opacity"
            />
            <button
              onClick={spin}
              disabled={isSpinning || balance < bet}
              className={`relative w-24 h-24 rounded-full flex items-center justify-center transition-all transform active:scale-95 ${
                isSpinning || balance < bet 
                  ? 'bg-white/10 text-white/20 cursor-not-allowed' 
                  : 'bg-gradient-to-b from-yellow-400 to-orange-600 text-black shadow-[0_0_30px_rgba(251,191,36,0.4)] hover:shadow-[0_0_50px_rgba(251,191,36,0.6)]'
              }`}
            >
              {isSpinning ? (
                <RotateCw className="w-10 h-10 animate-spin" />
              ) : (
                <Zap className="w-10 h-10 fill-current" />
              )}
            </button>
          </div>

          {/* Auto/Turbo */}
          <div className="flex items-center gap-4">
            <div className="flex flex-col items-center">
              <span className="text-[10px] uppercase tracking-[0.2em] text-white/40 font-mono mb-1">Turbo</span>
              <button 
                onClick={() => setIsTurbo(!isTurbo)}
                className={`w-12 h-6 rounded-full relative border transition-colors ${isTurbo ? 'bg-yellow-500 border-yellow-400' : 'bg-white/5 border-white/10'}`}
              >
                <motion.div 
                  animate={{ x: isTurbo ? 24 : 0 }}
                  className={`absolute left-1 top-1 w-4 h-4 rounded-full ${isTurbo ? 'bg-black' : 'bg-white/20'}`} 
                />
              </button>
            </div>
            <div className="flex flex-col items-center">
              <span className="text-[10px] uppercase tracking-[0.2em] text-white/40 font-mono mb-1">Auto</span>
              <button 
                onClick={() => setIsAuto(!isAuto)}
                className={`px-4 py-2 rounded-full border text-xs font-bold transition-colors ${isAuto ? 'bg-yellow-500 border-yellow-400 text-black' : 'bg-white/5 border-white/10 text-white hover:bg-white/10'}`}
              >
                {isAuto ? 'STOP' : 'AUTO'}
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* Paytable Modal */}
      <AnimatePresence>
        {showPaytable && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-md"
            onClick={() => setShowPaytable(false)}
          >
            <motion.div
              initial={{ scale: 0.9, y: 20 }}
              animate={{ scale: 1, y: 0 }}
              exit={{ scale: 0.9, y: 20 }}
              className="bg-[#151515] border border-white/10 p-8 rounded-3xl max-w-2xl w-full"
              onClick={e => e.stopPropagation()}
            >
              <div className="flex justify-between items-center mb-8">
                <h2 className="text-2xl font-bold tracking-tight">Paytable</h2>
                <button onClick={() => setShowPaytable(false)} className="text-white/40 hover:text-white">
                  <Plus className="w-6 h-6 rotate-45" />
                </button>
              </div>
              
              <div className="grid grid-cols-2 gap-6">
                {SYMBOLS.map(symbol => (
                  <div key={symbol.id} className="flex items-center gap-4 p-4 bg-white/5 rounded-2xl border border-white/5">
                    <symbol.icon className={`w-10 h-10 ${symbol.color}`} />
                    <div className="flex flex-col">
                      <span className="font-bold">{symbol.label}</span>
                      <span className="text-sm text-white/40">5x: {symbol.value * 3}x</span>
                      <span className="text-sm text-white/40">4x: {symbol.value * 2}x</span>
                      <span className="text-sm text-white/40">3x: {symbol.value}x</span>
                    </div>
                  </div>
                ))}
              </div>
              
              <div className="mt-8 p-4 bg-yellow-500/10 border border-yellow-500/20 rounded-2xl text-sm text-yellow-200/80">
                <p>Winning combinations are calculated from left to right on horizontal lines. Bet multiplier applies to all wins.</p>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Win Notification */}
      <AnimatePresence>
        {totalWin > 0 && !isSpinning && (
          <motion.div
            initial={{ opacity: 0, scale: 0.5, y: 50 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.5, y: -50 }}
            className="fixed top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 z-40 pointer-events-none"
          >
            <div className="flex flex-col items-center">
              <motion.span 
                animate={{ scale: [1, 1.2, 1] }}
                transition={{ repeat: Infinity, duration: 0.5 }}
                className="text-6xl font-black italic uppercase text-transparent bg-clip-text bg-gradient-to-b from-yellow-200 to-yellow-600 drop-shadow-[0_0_30px_rgba(251,191,36,0.8)]"
              >
                Big Win!
              </motion.span>
              <span className="text-4xl font-light mt-2 text-yellow-400">
                +{totalWin.toLocaleString()}
              </span>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
