import React, { useState } from 'react';
import { GameSettings, GameMode } from '../types';
import { Play, Users, Bot, Settings } from 'lucide-react';

interface GameSetupProps {
  onStartGame: (settings: GameSettings) => void;
}

export function GameSetup({ onStartGame }: GameSetupProps) {
  const [gameMode, setGameMode] = useState<GameMode>('human');
  const [player1Name, setPlayer1Name] = useState('Player 1');
  const [player2Name, setPlayer2Name] = useState('Player 2');
  const [botRating, setBotRating] = useState(1200);

  const handleStartGame = () => {
    const settings: GameSettings = {
      mode: gameMode,
      players: {
        white: { name: player1Name, type: 'human' },
        black: gameMode === 'ai' 
          ? { name: 'Bot', type: 'ai' }
          : { name: player2Name, type: 'human' }
      },
      botDifficulty: gameMode === 'ai' ? 1200 : undefined
    };
    onStartGame(settings);
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-900 via-slate-800 to-slate-900 flex items-center justify-center p-4">
      <div className="bg-white/10 backdrop-blur-lg rounded-2xl shadow-2xl border border-white/20 p-8 w-full max-w-md">
        <div className="text-center mb-8">
          <h1 className="text-4xl font-bold text-white mb-2">♟️ Chess Game</h1>
          <p className="text-white/70">Choose your game mode and start playing</p>
        </div>

        <div className="space-y-6">
          {/* Game Mode Selection */}
          <div>
            <label className="block text-white font-medium mb-3">Game Mode</label>
            <div className="grid grid-cols-2 gap-3">
              <button
                onClick={() => setGameMode('human')}
                className={`flex items-center justify-center gap-2 p-4 rounded-xl font-medium transition-all ${
                  gameMode === 'human'
                    ? 'bg-gradient-to-r from-blue-600 to-blue-700 text-white shadow-lg'
                    : 'bg-white/10 text-white/70 hover:bg-white/20'
                }`}
              >
                <Users className="w-5 h-5" />
                vs Human
              </button>
              <button
                onClick={() => setGameMode('ai')}
                className={`flex items-center justify-center gap-2 p-4 rounded-xl font-medium transition-all ${
                  gameMode === 'ai'
                    ? 'bg-gradient-to-r from-purple-600 to-purple-700 text-white shadow-lg'
                    : 'bg-white/10 text-white/70 hover:bg-white/20'
                }`}
              >
                <Bot className="w-5 h-5" />
                vs Bot
              </button>
            </div>
          </div>

          {/* Player Names */}
          <div className="space-y-4">
            <div>
              <label className="block text-white font-medium mb-2">White Player</label>
              <input
                type="text"
                value={player1Name}
                onChange={(e) => setPlayer1Name(e.target.value)}
                className="w-full px-4 py-3 bg-white/10 border border-white/20 rounded-xl text-white placeholder-white/50 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent backdrop-blur-sm"
                placeholder="Enter player name"
              />
            </div>

            {gameMode === 'human' && (
              <div>
                <label className="block text-white font-medium mb-2">Black Player</label>
                <input
                  type="text"
                  value={player2Name}
                  onChange={(e) => setPlayer2Name(e.target.value)}
                  className="w-full px-4 py-3 bg-white/10 border border-white/20 rounded-xl text-white placeholder-white/50 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent backdrop-blur-sm"
                  placeholder="Enter player name"
                />
              </div>
            )}
          </div>

          {/* Start Game Button */}
          <button
            onClick={handleStartGame}
            className="w-full flex items-center justify-center gap-3 bg-gradient-to-r from-green-600 to-green-700 hover:from-green-700 hover:to-green-800 text-white font-bold py-4 px-6 rounded-xl transition-all duration-200 shadow-lg hover:shadow-xl transform hover:scale-[1.02]"
          >
            <Play className="w-6 h-6" />
            Start Game 🚀
          </button>
        </div>

        <div className="mt-8 text-center text-white/50 text-sm">
          <p>Good luck and have fun! 🎮</p>
        </div>
      </div>
    </div>
  );
}