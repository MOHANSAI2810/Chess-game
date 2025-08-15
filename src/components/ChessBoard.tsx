import React from 'react';
import { ChessPiece, Position, GameState } from '../types';
import { PIECE_SYMBOLS, FILES, RANKS } from '../constants';

interface ChessBoardProps {
  gameState: GameState;
  onSquareClick: (position: Position) => void;
  onDragStart: (position: Position) => void;
  onDragOver: (e: React.DragEvent, position: Position) => void;
  onDrop: (e: React.DragEvent, position: Position) => void;
}

export function ChessBoard({ gameState, onSquareClick, onDragStart, onDragOver, onDrop }: ChessBoardProps) {
  const { board, selectedSquare, validMoves, status, currentPlayer, kingPositions } = gameState;

  const isSquareSelected = (row: number, col: number): boolean => {
    return selectedSquare?.row === row && selectedSquare?.col === col;
  };

  const isValidMove = (row: number, col: number): boolean => {
    return validMoves.some(move => move.row === row && move.col === col);
  };

  const isKingInCheck = (row: number, col: number): boolean => {
    const piece = board[row][col];
    return piece?.type === 'king' && 
           piece.color === currentPlayer && 
           status === 'check' &&
           kingPositions[currentPlayer].row === row && 
           kingPositions[currentPlayer].col === col;
  };

  const isLastMoveSquare = (row: number, col: number): boolean => {
    const lastMove = gameState.lastMove;
    if (!lastMove) return false;
    return (lastMove.from.row === row && lastMove.from.col === col) ||
           (lastMove.to.row === row && lastMove.to.col === col);
  };

  const getSquareClasses = (row: number, col: number): string => {
    const isLight = (row + col) % 2 === 0;
    let classes = `w-12 h-12 sm:w-14 sm:h-14 flex items-center justify-center text-2xl sm:text-3xl font-bold cursor-pointer relative transition-all duration-200 `;
    
    if (isLight) {
      classes += 'bg-yellow-200 ';
    } else {
      classes += 'bg-green-600 ';
    }

    if (isSquareSelected(row, col)) {
      classes += 'ring-4 ring-blue-400 ring-inset ';
    }

    if (isValidMove(row, col)) {
      if (board[row][col]) {
        classes += 'ring-4 ring-red-400 ring-inset ';
      } else {
        classes += 'after:absolute after:w-5 after:h-5 after:bg-green-500 after:rounded-full after:opacity-70 ';
      }
    }

    if (isKingInCheck(row, col)) {
      classes += 'bg-red-300 ring-4 ring-red-500 ring-inset ';
    }

    if (isLastMoveSquare(row, col)) {
      classes += 'bg-yellow-300 ';
    }

    classes += 'hover:brightness-110 ';

    return classes;
  };

  return (
    <div className="inline-block border-2 sm:border-4 border-gray-800 rounded-lg sm:rounded-xl shadow-2xl bg-gray-800/50 backdrop-blur-sm">
      <div className="flex">
        <div className="w-4 sm:w-6 md:w-8"></div>
        {FILES.map(file => (
          <div key={file} className="w-10 h-3 sm:w-12 sm:h-4 md:w-14 md:h-6 flex items-center justify-center text-white font-bold text-xs sm:text-sm">
            {file}
          </div>
        ))}
        <div className="w-4 sm:w-6 md:w-8"></div>
      </div>

      {board.map((row, rowIndex) => (
        <div key={rowIndex} className="flex">
          <div className="w-4 h-10 sm:w-6 sm:h-12 md:w-8 md:h-14 flex items-center justify-center text-white font-bold text-xs sm:text-sm">
            {RANKS[rowIndex]}
          </div>

          {row.map((piece, colIndex) => (
            <div
              key={`${rowIndex}-${colIndex}`}
              className={getSquareClasses(rowIndex, colIndex)}
              onClick={() => onSquareClick({ row: rowIndex, col: colIndex })}
              onDragOver={(e) => onDragOver(e, { row: rowIndex, col: colIndex })}
              onDrop={(e) => onDrop(e, { row: rowIndex, col: colIndex })}
            >
              {piece && (
                <div
                  className="cursor-grab active:cursor-grabbing select-none hover:scale-110 transition-transform"
                  draggable
                  onDragStart={() => onDragStart({ row: rowIndex, col: colIndex })}
                >
                  {PIECE_SYMBOLS[piece.color][piece.type]}
                </div>
              )}
            </div>
          ))}

          <div className="w-4 h-10 sm:w-6 sm:h-12 md:w-8 md:h-14 flex items-center justify-center text-white font-bold text-xs sm:text-sm">
            {RANKS[rowIndex]}
          </div>
        </div>
      ))}

      <div className="flex">
        <div className="w-4 sm:w-6 md:w-8"></div>
        {FILES.map(file => (
          <div key={file} className="w-10 h-3 sm:w-12 sm:h-4 md:w-14 md:h-6 flex items-center justify-center text-white font-bold text-xs sm:text-sm">
            {file}
          </div>
        ))}
        <div className="w-4 sm:w-6 md:w-8"></div>
      </div>
    </div>
  );
}