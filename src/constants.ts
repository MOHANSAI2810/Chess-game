import { ChessPiece, PieceColor, PieceType } from './types';

export const PIECE_SYMBOLS: Record<PieceColor, Record<PieceType, string>> = {
  white: {
    king: '♔',
    queen: '♕',
    rook: '♖',
    bishop: '♗',
    knight: '♘',
    pawn: '♙'
  },
  black: {
    king: '♚',
    queen: '♛',
    rook: '♜',
    bishop: '♝',
    knight: '♞',
    pawn: '♟'
  }
};

export const PIECE_SYMBOLS_ENHANCED: Record<PieceColor, Record<PieceType, string>> = {
  white: {
    king: '🤴',
    queen: '👸',
    rook: '🏰',
    bishop: '⛪',
    knight: '🐎',
    pawn: '👤'
  },
  black: {
    king: '🤴🏿',
    queen: '👸🏿',
    rook: '🏯',
    bishop: '🕌',
    knight: '🐴',
    pawn: '👥'
  }
};

export const INITIAL_BOARD: (ChessPiece | null)[][] = [
  // Row 8 (Black back rank)
  [
    { type: 'rook', color: 'black' },
    { type: 'knight', color: 'black' },
    { type: 'bishop', color: 'black' },
    { type: 'queen', color: 'black' },
    { type: 'king', color: 'black' },
    { type: 'bishop', color: 'black' },
    { type: 'knight', color: 'black' },
    { type: 'rook', color: 'black' }
  ],
  // Row 7 (Black pawns)
  Array(8).fill({ type: 'pawn', color: 'black' }),
  // Rows 6-3 (Empty)
  Array(8).fill(null),
  Array(8).fill(null),
  Array(8).fill(null),
  Array(8).fill(null),
  // Row 2 (White pawns)
  Array(8).fill({ type: 'pawn', color: 'white' }),
  // Row 1 (White back rank)
  [
    { type: 'rook', color: 'white' },
    { type: 'knight', color: 'white' },
    { type: 'bishop', color: 'white' },
    { type: 'queen', color: 'white' },
    { type: 'king', color: 'white' },
    { type: 'bishop', color: 'white' },
    { type: 'knight', color: 'white' },
    { type: 'rook', color: 'white' }
  ]
];

export const FILES = ['a', 'b', 'c', 'd', 'e', 'f', 'g', 'h'];
export const RANKS = ['8', '7', '6', '5', '4', '3', '2', '1'];