import React from 'react';
import { PieceType, PieceColor } from '../types';
import { PIECE_SYMBOLS } from '../constants';

interface PromotionModalProps {
  color: PieceColor;
  onSelect: (piece: PieceType) => void;
}

export function PromotionModal({ color, onSelect }: PromotionModalProps) {
  const promotionPieces: PieceType[] = ['queen', 'rook', 'bishop', 'knight'];

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
      <div className="bg-white p-6 sm:p-8 rounded-xl shadow-2xl mx-4">
        <h3 className="text-xl sm:text-2xl font-bold mb-4 sm:mb-6 text-center text-gray-800">👑 Choose promotion piece</h3>
        <div className="grid grid-cols-4 gap-4">
          {promotionPieces.map(piece => (
            <button
              key={piece}
              onClick={() => onSelect(piece)}
              className="w-16 h-16 sm:w-20 sm:h-20 bg-gradient-to-br from-amber-100 to-amber-200 hover:from-amber-200 hover:to-amber-300 rounded-xl flex items-center justify-center text-3xl sm:text-4xl transition-all border-2 border-amber-300 hover:border-amber-400 hover:scale-105 shadow-lg"
            >
              {PIECE_SYMBOLS[color][piece]}
            </button>
          ))}
        </div>
      </div>
    </div>
  );
}