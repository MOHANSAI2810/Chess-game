export type PieceType = 'king' | 'queen' | 'rook' | 'bishop' | 'knight' | 'pawn';
export type PieceColor = 'white' | 'black';
export type GameMode = 'pvp' | 'ai';

export interface ChessPiece {
  type: PieceType;
  color: PieceColor;
  hasMoved?: boolean;
}

export interface Position {
  row: number;
  col: number;
}

export interface Move {
  from: Position;
  to: Position;
  piece: ChessPiece;
  captured?: ChessPiece;
  isPromotion?: boolean;
  isCastling?: boolean;
  isEnPassant?: boolean;
  notation?: string;
}

export type GameStatus = 'playing' | 'check' | 'checkmate' | 'stalemate';

export interface GameState {
  board: (ChessPiece | null)[][];
  currentPlayer: PieceColor;
  status: GameStatus;
  selectedSquare: Position | null;
  validMoves: Position[];
  moveHistory: Move[];
  lastMove: Move | null;
  kingPositions: { white: Position; black: Position };
  capturedPieces: { white: ChessPiece[]; black: ChessPiece[] };
}

export interface Player {
  name: string;
  color: PieceColor;
  isAI?: boolean;
}

export interface GameSettings {
  mode: GameMode;
  botDifficulty?: number;
  players: {
    white: Player;
    black: Player;
  };
}

export const PIECE_VALUES: Record<PieceType, number> = {
  pawn: 1,
  knight: 3,
  bishop: 3,
  rook: 5,
  queen: 9,
  king: 0
};