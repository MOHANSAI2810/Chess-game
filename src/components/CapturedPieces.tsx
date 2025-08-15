import React from 'react';
import { ChessPiece, PieceColor } from '../types';
import { PIECE_SYMBOLS } from '../constants';
import { PIECE_VALUES } from '../types';

interface CapturedPiecesProps {
  pieces: ChessPiece[];
  playerName: string;
  color: PieceColor;
}

export function CapturedPieces({ pieces, playerName, color }: CapturedPiecesProps) {
  const totalValue = pieces.reduce((sum, piece) => sum + PIECE_VALUES[piece.type], 0);

  return (
    <div className={`bg-white rounded-lg p-3 sm:p-4 shadow-lg border-2 ${
      color === 'white' ? 'border-slate-200' : 'border-slate-800'
    }`}>
      <div className="flex items-center justify-between mb-3">
        <h3 className="font-bold text-gray-800 text-sm sm:text-base truncate">{playerName}</h3>
        <div className="text-xs sm:text-sm font-medium text-green-600 bg-green-50 px-2 py-1 rounded">+{totalValue}</div>
      </div>
      
      <div className="flex flex-wrap gap-1 min-h-[2rem] sm:min-h-[2.5rem]">
        {pieces.map((piece, index) => (
          <div
            key={index}
            className="relative group"
          >
            <span className="text-lg sm:text-2xl">{PIECE_SYMBOLS[piece.color][piece.type]}</span>
            <div className="absolute -top-8 left-1/2 transform -translate-x-1/2 bg-black text-white text-xs px-2 py-1 rounded opacity-0 group-hover:opacity-100 transition-opacity whitespace-nowrap z-10">
              {piece.type} (+{PIECE_VALUES[piece.type]})
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}