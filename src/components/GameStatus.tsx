import React from 'react';
import { GameState, PieceColor, GameSettings } from '../types';
import { Crown, AlertTriangle, Users, Bot } from 'lucide-react';

interface GameStatusProps {
  gameState: GameState;
  gameSettings: GameSettings;
}

export function GameStatus({ gameState, gameSettings }: GameStatusProps) {
  const { status, currentPlayer, moveHistory } = gameState;
  const currentPlayerInfo = gameSettings.players[currentPlayer];

  const getStatusIcon = () => {
    switch (status) {
      case 'check':
        return <AlertTriangle className="w-6 h-6 text-red-500" />;
      case 'checkmate':
        return <Crown className="w-6 h-6 text-yellow-500" />;
      default:
        return currentPlayerInfo.isAI ? <Bot className="w-6 h-6 text-blue-500" /> : <Users className="w-6 h-6 text-blue-500" />;
    }
  };

  const getStatusText = () => {
    switch (status) {
      case 'check':
        return `${currentPlayerInfo.name} is in check!`;
      case 'checkmate':
        const winner = currentPlayer === 'white' ? gameSettings.players.black : gameSettings.players.white;
        return `Checkmate! ${winner.name} wins!`;
      case 'stalemate':
        return 'Stalemate! The game is a draw.';
      default:
        return `${currentPlayerInfo.isAI ? 'Bot' : currentPlayerInfo.name}'s turn`;
    }
  };

  const getStatusColor = () => {
    switch (status) {
      case 'check':
        return 'text-red-600 bg-red-50 border-red-200';
      case 'checkmate':
        return 'text-yellow-600 bg-yellow-50 border-yellow-200';
      case 'stalemate':
        return 'text-gray-600 bg-gray-50 border-gray-200';
      default:
        return currentPlayer === 'white' 
          ? 'text-slate-700 bg-slate-50 border-slate-200'
          : 'text-slate-800 bg-slate-100 border-slate-300';
    }
  };

  return (
    <div className={`flex items-center gap-3 p-3 sm:p-4 border-2 rounded-lg ${getStatusColor()}`}>
      {getStatusIcon()}
      <div>
        <p className="font-bold text-sm sm:text-lg">{getStatusText()}</p>
        <p className="text-xs sm:text-sm opacity-75">Move #{Math.ceil(moveHistory.length / 2)}</p>
      </div>
    </div>
  );
}