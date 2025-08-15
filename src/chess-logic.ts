import { ChessPiece, Position, Move, GameState, PieceColor, PieceType, GameStatus } from './types';
import { INITIAL_BOARD, FILES } from './constants';

export class ChessLogic {
  static createInitialState(): GameState {
    return {
      board: JSON.parse(JSON.stringify(INITIAL_BOARD)),
      currentPlayer: 'white',
      status: 'playing',
      selectedSquare: null,
      validMoves: [],
      moveHistory: [],
      lastMove: null,
      kingPositions: { white: { row: 7, col: 4 }, black: { row: 0, col: 4 } },
      capturedPieces: { white: [], black: [] }
    };
  }

  static isValidPosition(pos: Position): boolean {
    return pos.row >= 0 && pos.row < 8 && pos.col >= 0 && pos.col < 8;
  }

  static getPieceAt(board: (ChessPiece | null)[][], pos: Position): ChessPiece | null {
    if (!this.isValidPosition(pos)) return null;
    return board[pos.row][pos.col];
  }

  static positionToNotation(pos: Position): string {
    return FILES[pos.col] + (8 - pos.row);
  }

  static notationToPosition(notation: string): Position {
    const col = FILES.indexOf(notation[0]);
    const row = 8 - parseInt(notation[1]);
    return { row, col };
  }

  static moveToNotation(move: Move): string {
    const from = this.positionToNotation(move.from);
    const to = this.positionToNotation(move.to);
    
    if (move.isCastling) {
      return move.to.col === 6 ? 'O-O' : 'O-O-O';
    }
    
    let notation = '';
    if (move.piece.type !== 'pawn') {
      notation += move.piece.type.charAt(0).toUpperCase();
    }
    
    notation += from;
    
    if (move.captured) {
      notation += 'x';
    } else {
      notation += '-';
    }
    
    notation += to;
    
    if (move.isPromotion) {
      notation += '=Q'; // Assume queen promotion for notation
    }
    
    return notation;
  }

  static getAllValidMoves(board: (ChessPiece | null)[][], color: PieceColor, gameState: GameState): { from: Position; to: Position }[] {
    const moves: { from: Position; to: Position }[] = [];
    
    for (let row = 0; row < 8; row++) {
      for (let col = 0; col < 8; col++) {
        const piece = board[row][col];
        if (piece && piece.color === color) {
          const from = { row, col };
          const validMoves = this.getValidMoves(board, from, gameState);
          validMoves.forEach(to => {
            moves.push({ from, to });
          });
        }
      }
    }
    
    return moves;
  }

  static getValidMoves(board: (ChessPiece | null)[][], from: Position, gameState: GameState): Position[] {
    const piece = this.getPieceAt(board, from);
    if (!piece) return [];

    let moves: Position[] = [];

    switch (piece.type) {
      case 'pawn':
        moves = this.getPawnMoves(board, from, piece.color, gameState.lastMove);
        break;
      case 'rook':
        moves = this.getRookMoves(board, from, piece.color);
        break;
      case 'bishop':
        moves = this.getBishopMoves(board, from, piece.color);
        break;
      case 'knight':
        moves = this.getKnightMoves(board, from, piece.color);
        break;
      case 'queen':
        moves = [...this.getRookMoves(board, from, piece.color), ...this.getBishopMoves(board, from, piece.color)];
        break;
      case 'king':
        moves = this.getKingMoves(board, from, piece.color, gameState);
        break;
    }

    return moves.filter(to => !this.wouldBeInCheck(board, from, to, piece.color, gameState));
  }

  static getPawnMoves(board: (ChessPiece | null)[][], from: Position, color: PieceColor, lastMove: Move | null): Position[] {
    const moves: Position[] = [];
    const direction = color === 'white' ? -1 : 1;
    const startRow = color === 'white' ? 6 : 1;

    const oneSquareForward = { row: from.row + direction, col: from.col };
    if (this.isValidPosition(oneSquareForward) && !this.getPieceAt(board, oneSquareForward)) {
      moves.push(oneSquareForward);

      if (from.row === startRow) {
        const twoSquaresForward = { row: from.row + 2 * direction, col: from.col };
        if (this.isValidPosition(twoSquaresForward) && !this.getPieceAt(board, twoSquaresForward)) {
          moves.push(twoSquaresForward);
        }
      }
    }

    const captureLeft = { row: from.row + direction, col: from.col - 1 };
    const captureRight = { row: from.row + direction, col: from.col + 1 };

    [captureLeft, captureRight].forEach(capturePos => {
      if (this.isValidPosition(capturePos)) {
        const targetPiece = this.getPieceAt(board, capturePos);
        if (targetPiece && targetPiece.color !== color) {
          moves.push(capturePos);
        }
      }
    });

    if (lastMove && lastMove.piece.type === 'pawn' && Math.abs(lastMove.from.row - lastMove.to.row) === 2) {
      if (Math.abs(lastMove.to.col - from.col) === 1 && lastMove.to.row === from.row) {
        const enPassantTarget = { row: from.row + direction, col: lastMove.to.col };
        if (this.isValidPosition(enPassantTarget)) {
          moves.push(enPassantTarget);
        }
      }
    }

    return moves;
  }

  static getRookMoves(board: (ChessPiece | null)[][], from: Position, color: PieceColor): Position[] {
    const moves: Position[] = [];
    const directions = [[-1, 0], [1, 0], [0, -1], [0, 1]];

    for (const [dRow, dCol] of directions) {
      for (let i = 1; i < 8; i++) {
        const newPos = { row: from.row + i * dRow, col: from.col + i * dCol };
        if (!this.isValidPosition(newPos)) break;

        const piece = this.getPieceAt(board, newPos);
        if (!piece) {
          moves.push(newPos);
        } else {
          if (piece.color !== color) {
            moves.push(newPos);
          }
          break;
        }
      }
    }

    return moves;
  }

  static getBishopMoves(board: (ChessPiece | null)[][], from: Position, color: PieceColor): Position[] {
    const moves: Position[] = [];
    const directions = [[-1, -1], [-1, 1], [1, -1], [1, 1]];

    for (const [dRow, dCol] of directions) {
      for (let i = 1; i < 8; i++) {
        const newPos = { row: from.row + i * dRow, col: from.col + i * dCol };
        if (!this.isValidPosition(newPos)) break;

        const piece = this.getPieceAt(board, newPos);
        if (!piece) {
          moves.push(newPos);
        } else {
          if (piece.color !== color) {
            moves.push(newPos);
          }
          break;
        }
      }
    }

    return moves;
  }

  static getKnightMoves(board: (ChessPiece | null)[][], from: Position, color: PieceColor): Position[] {
    const moves: Position[] = [];
    const knightMoves = [
      [-2, -1], [-2, 1], [-1, -2], [-1, 2],
      [1, -2], [1, 2], [2, -1], [2, 1]
    ];

    for (const [dRow, dCol] of knightMoves) {
      const newPos = { row: from.row + dRow, col: from.col + dCol };
      if (this.isValidPosition(newPos)) {
        const piece = this.getPieceAt(board, newPos);
        if (!piece || piece.color !== color) {
          moves.push(newPos);
        }
      }
    }

    return moves;
  }

  static getKingMoves(board: (ChessPiece | null)[][], from: Position, color: PieceColor, gameState: GameState): Position[] {
    const moves: Position[] = [];
    const directions = [
      [-1, -1], [-1, 0], [-1, 1],
      [0, -1], [0, 1],
      [1, -1], [1, 0], [1, 1]
    ];

    for (const [dRow, dCol] of directions) {
      const newPos = { row: from.row + dRow, col: from.col + dCol };
      if (this.isValidPosition(newPos)) {
        const piece = this.getPieceAt(board, newPos);
        if (!piece || piece.color !== color) {
          moves.push(newPos);
        }
      }
    }

    const king = this.getPieceAt(board, from);
    if (king && !king.hasMoved && !this.isInCheck(board, color, gameState.kingPositions)) {
      const kingsideRook = this.getPieceAt(board, { row: from.row, col: 7 });
      if (kingsideRook && !kingsideRook.hasMoved &&
          !this.getPieceAt(board, { row: from.row, col: 5 }) &&
          !this.getPieceAt(board, { row: from.row, col: 6 })) {
        moves.push({ row: from.row, col: 6 });
      }

      const queensideRook = this.getPieceAt(board, { row: from.row, col: 0 });
      if (queensideRook && !queensideRook.hasMoved &&
          !this.getPieceAt(board, { row: from.row, col: 1 }) &&
          !this.getPieceAt(board, { row: from.row, col: 2 }) &&
          !this.getPieceAt(board, { row: from.row, col: 3 })) {
        moves.push({ row: from.row, col: 2 });
      }
    }

    return moves;
  }

  static isInCheck(board: (ChessPiece | null)[][], color: PieceColor, kingPositions: { white: Position; black: Position }): boolean {
    const kingPos = kingPositions[color];
    const opponentColor = color === 'white' ? 'black' : 'white';

    for (let row = 0; row < 8; row++) {
      for (let col = 0; col < 8; col++) {
        const piece = board[row][col];
        if (piece && piece.color === opponentColor) {
          const attackedSquares = this.getAttackedSquares(board, { row, col }, piece);
          if (attackedSquares.some(pos => pos.row === kingPos.row && pos.col === kingPos.col)) {
            return true;
          }
        }
      }
    }

    return false;
  }

  static getAttackedSquares(board: (ChessPiece | null)[][], from: Position, piece: ChessPiece): Position[] {
    switch (piece.type) {
      case 'pawn':
        const direction = piece.color === 'white' ? -1 : 1;
        const attacks: Position[] = [];
        const leftAttack = { row: from.row + direction, col: from.col - 1 };
        const rightAttack = { row: from.row + direction, col: from.col + 1 };
        if (this.isValidPosition(leftAttack)) attacks.push(leftAttack);
        if (this.isValidPosition(rightAttack)) attacks.push(rightAttack);
        return attacks;
      case 'rook':
        return this.getRookMoves(board, from, piece.color);
      case 'bishop':
        return this.getBishopMoves(board, from, piece.color);
      case 'knight':
        return this.getKnightMoves(board, from, piece.color);
      case 'queen':
        return [...this.getRookMoves(board, from, piece.color), ...this.getBishopMoves(board, from, piece.color)];
      case 'king':
        const directions = [
          [-1, -1], [-1, 0], [-1, 1],
          [0, -1], [0, 1],
          [1, -1], [1, 0], [1, 1]
        ];
        return directions
          .map(([dRow, dCol]) => ({ row: from.row + dRow, col: from.col + dCol }))
          .filter(pos => this.isValidPosition(pos));
      default:
        return [];
    }
  }

  static wouldBeInCheck(board: (ChessPiece | null)[][], from: Position, to: Position, color: PieceColor, gameState: GameState): boolean {
    const boardCopy = board.map(row => [...row]);
    const piece = boardCopy[from.row][from.col];
    boardCopy[to.row][to.col] = piece;
    boardCopy[from.row][from.col] = null;

    const newKingPositions = { ...gameState.kingPositions };
    if (piece?.type === 'king') {
      newKingPositions[color] = to;
    }

    return this.isInCheck(boardCopy, color, newKingPositions);
  }

  static makeMove(gameState: GameState, from: Position, to: Position, promotionPiece?: PieceType): GameState {
    const newBoard = gameState.board.map(row => [...row]);
    const piece = newBoard[from.row][from.col];
    if (!piece) return gameState;

    const captured = newBoard[to.row][to.col];
    let isPromotion = false;
    let isCastling = false;
    let isEnPassant = false;

    if (piece.type === 'pawn' && (to.row === 0 || to.row === 7)) {
      isPromotion = true;
      if (promotionPiece) {
        piece.type = promotionPiece;
      }
    }

    if (piece.type === 'king' && Math.abs(to.col - from.col) === 2) {
      isCastling = true;
      const rookFromCol = to.col === 6 ? 7 : 0;
      const rookToCol = to.col === 6 ? 5 : 3;
      const rook = newBoard[from.row][rookFromCol];
      if (rook) {
        newBoard[from.row][rookToCol] = { ...rook, hasMoved: true };
        newBoard[from.row][rookFromCol] = null;
      }
    }

    if (piece.type === 'pawn' && to.col !== from.col && !captured) {
      isEnPassant = true;
      newBoard[from.row][to.col] = null;
    }

    newBoard[to.row][to.col] = { ...piece, hasMoved: true };
    newBoard[from.row][from.col] = null;

    const newKingPositions = { ...gameState.kingPositions };
    if (piece.type === 'king') {
      newKingPositions[piece.color] = to;
    }

    const newCapturedPieces = { ...gameState.capturedPieces };
    if (captured) {
      const capturedBy = piece.color;
      newCapturedPieces[capturedBy] = [...newCapturedPieces[capturedBy], captured];
    }

    const move: Move = {
      from,
      to,
      piece,
      captured,
      isPromotion,
      isCastling,
      isEnPassant,
      notation: ''
    };

    move.notation = this.moveToNotation(move);

    const newCurrentPlayer = gameState.currentPlayer === 'white' ? 'black' : 'white';
    const newGameState: GameState = {
      ...gameState,
      board: newBoard,
      currentPlayer: newCurrentPlayer,
      selectedSquare: null,
      validMoves: [],
      moveHistory: [...gameState.moveHistory, move],
      lastMove: move,
      kingPositions: newKingPositions,
      capturedPieces: newCapturedPieces
    };

    newGameState.status = this.getGameStatus(newGameState);
    return newGameState;
  }

  static undoLastMove(gameState: GameState): GameState {
    if (gameState.moveHistory.length === 0) return gameState;

    const lastMove = gameState.moveHistory[gameState.moveHistory.length - 1];
    const newBoard = gameState.board.map(row => [...row]);

    // Restore the piece to its original position
    const originalPiece = { ...lastMove.piece };
    if (lastMove.from.row === (originalPiece.color === 'white' ? 7 : 0) && 
        (lastMove.from.col === 4 || lastMove.from.col === 0 || lastMove.from.col === 7)) {
      originalPiece.hasMoved = false;
    }

    newBoard[lastMove.from.row][lastMove.from.col] = originalPiece;
    newBoard[lastMove.to.row][lastMove.to.col] = lastMove.captured || null;

    // Handle special moves
    if (lastMove.isCastling) {
      const rookToCol = lastMove.to.col === 6 ? 7 : 0;
      const rookFromCol = lastMove.to.col === 6 ? 5 : 3;
      const rook = newBoard[lastMove.from.row][rookFromCol];
      if (rook) {
        newBoard[lastMove.from.row][rookToCol] = { ...rook, hasMoved: false };
        newBoard[lastMove.from.row][rookFromCol] = null;
      }
    }

    if (lastMove.isEnPassant) {
      const capturedPawnRow = lastMove.piece.color === 'white' ? lastMove.to.row + 1 : lastMove.to.row - 1;
      newBoard[capturedPawnRow][lastMove.to.col] = { type: 'pawn', color: lastMove.piece.color === 'white' ? 'black' : 'white' };
    }

    // Update king positions
    const newKingPositions = { ...gameState.kingPositions };
    if (lastMove.piece.type === 'king') {
      newKingPositions[lastMove.piece.color] = lastMove.from;
    }

    // Update captured pieces
    const newCapturedPieces = { ...gameState.capturedPieces };
    if (lastMove.captured) {
      const capturedBy = lastMove.piece.color;
      newCapturedPieces[capturedBy] = newCapturedPieces[capturedBy].slice(0, -1);
    }

    const newMoveHistory = gameState.moveHistory.slice(0, -1);
    const newLastMove = newMoveHistory.length > 0 ? newMoveHistory[newMoveHistory.length - 1] : null;

    const newGameState: GameState = {
      ...gameState,
      board: newBoard,
      currentPlayer: gameState.currentPlayer === 'white' ? 'black' : 'white',
      selectedSquare: null,
      validMoves: [],
      moveHistory: newMoveHistory,
      lastMove: newLastMove,
      kingPositions: newKingPositions,
      capturedPieces: newCapturedPieces,
      status: 'playing'
    };

    newGameState.status = this.getGameStatus(newGameState);
    return newGameState;
  }

  static getGameStatus(gameState: GameState): GameStatus {
    const { board, currentPlayer, kingPositions } = gameState;
    const inCheck = this.isInCheck(board, currentPlayer, kingPositions);
    
    let hasLegalMoves = false;
    for (let row = 0; row < 8 && !hasLegalMoves; row++) {
      for (let col = 0; col < 8 && !hasLegalMoves; col++) {
        const piece = board[row][col];
        if (piece && piece.color === currentPlayer) {
          const moves = this.getValidMoves(board, { row, col }, gameState);
          if (moves.length > 0) {
            hasLegalMoves = true;
          }
        }
      }
    }

    if (!hasLegalMoves) {
      return inCheck ? 'checkmate' : 'stalemate';
    }

    return inCheck ? 'check' : 'playing';
  }
}