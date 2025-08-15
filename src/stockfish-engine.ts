import { Position, Move, ChessPiece } from './types';

export class StockfishEngine {
  private engine: Worker | null = null;
  private isReady = false;
  private onBestMove: ((move: string) => void) | null = null;

  constructor() {
    this.initEngine();
  }

  private async initEngine() {
    try {
      // Create Stockfish worker
      this.engine = new Worker(
        URL.createObjectURL(
          new Blob([`
            importScripts('https://unpkg.com/stockfish@16.0.0/src/stockfish.js');
            const engine = new Stockfish();
            
            self.onmessage = function(e) {
              engine.postMessage(e.data);
            };
            
            engine.onmessage = function(line) {
              self.postMessage(line);
            };
          `], { type: 'application/javascript' })
        )
      );

      this.engine.onmessage = (e) => {
        const line = e.data;
        console.log('Stockfish:', line);
        
        if (line.includes('readyok')) {
          this.isReady = true;
        } else if (line.startsWith('bestmove')) {
          const move = line.split(' ')[1];
          if (this.onBestMove && move !== '(none)') {
            this.onBestMove(move);
          }
        }
      };

      // Initialize engine
      this.sendCommand('uci');
      this.sendCommand('isready');
    } catch (error) {
      console.error('Failed to initialize Stockfish:', error);
      // Fallback to simple random move AI
      this.isReady = true;
    }
  }

  private sendCommand(command: string) {
    if (this.engine) {
      this.engine.postMessage(command);
    }
  }

  public async getBestMove(fen: string, depth: number = 10): Promise<string> {
    return new Promise((resolve) => {
      if (!this.isReady) {
        // Fallback: return a random move notation
        setTimeout(() => resolve('e2e4'), 1000);
        return;
      }

      this.onBestMove = (move) => {
        resolve(move);
        this.onBestMove = null;
      };

      this.sendCommand(`position fen ${fen}`);
      this.sendCommand(`go depth ${depth}`);
    });
  }

  public destroy() {
    if (this.engine) {
      this.engine.terminate();
      this.engine = null;
    }
  }
}

// Simple fallback AI for when Stockfish is not available
export class SimpleAI {
  public static getBestMove(validMoves: { from: Position; to: Position }[], difficulty: number = 1000, board?: (ChessPiece | null)[][]): { from: Position; to: Position } | null {
    if (validMoves.length === 0) return null;
    
    // Adjust move quality based on difficulty
    if (difficulty <= 500) {
      // Very weak: completely random
      const randomIndex = Math.floor(Math.random() * validMoves.length);
      return validMoves[randomIndex];
    } else if (difficulty <= 1200) {
      // Weak: mostly random with slight preference for captures
      // Prefer captures and center control
      const scoredMoves = validMoves.map(move => {
        let score = Math.random() * 10;
        
        // Bonus for captures (if board is provided)
        if (board && board[move.to.row][move.to.col]) {
          score += 15;
        }
        
        // Bonus for center control
        const centerDistance = Math.abs(move.to.row - 3.5) + Math.abs(move.to.col - 3.5);
        if (centerDistance < 3) score += 5;
        
        return { move, score };
      });
      
      scoredMoves.sort((a, b) => b.score - a.score);
      const topMoves = scoredMoves.slice(0, Math.max(1, Math.floor(scoredMoves.length * 0.4)));
      return topMoves[Math.floor(Math.random() * topMoves.length)].move;
      
    } else if (difficulty <= 2000) {
      // Medium to strong: better evaluation
      const scoredMoves = validMoves.map(move => {
        let score = Math.random() * 5; // Less randomness
        
        // Strong bonus for captures
        if (board && board[move.to.row][move.to.col]) {
          const capturedPiece = board[move.to.row][move.to.col];
          const pieceValues = { pawn: 1, knight: 3, bishop: 3, rook: 5, queen: 9, king: 0 };
          score += pieceValues[capturedPiece!.type] * 10;
        }
        
        // Center control bonus
        const centerDistance = Math.abs(move.to.row - 3.5) + Math.abs(move.to.col - 3.5);
        score += (4 - centerDistance) * 2;
        
        // Development bonus (moving pieces from back rank)
        if (move.from.row === 0 && move.to.row > 0) score += 3;
        
        return { move, score };
      });
      
      scoredMoves.sort((a, b) => b.score - a.score);
      const topMoves = scoredMoves.slice(0, Math.max(1, Math.floor(scoredMoves.length * 0.3)));
      return topMoves[Math.floor(Math.random() * topMoves.length)].move;
      
    } else {
      // Very strong: best move selection
      const scoredMoves = validMoves.map(move => {
        let score = Math.random() * 2; // Minimal randomness
        
        // Very strong bonus for captures
        if (board && board[move.to.row][move.to.col]) {
          const capturedPiece = board[move.to.row][move.to.col];
          const pieceValues = { pawn: 1, knight: 3, bishop: 3, rook: 5, queen: 9, king: 0 };
          score += pieceValues[capturedPiece!.type] * 15;
        }
        
        // Strategic positioning
        const centerDistance = Math.abs(move.to.row - 3.5) + Math.abs(move.to.col - 3.5);
        score += (4 - centerDistance) * 3;
        
        // Development and activity
        if (move.from.row === 0 && move.to.row > 0) score += 5;
        if (move.to.row >= 4) score += 2; // Advancing pieces
        
        return { move, score };
      });
      
      scoredMoves.sort((a, b) => b.score - a.score);
      const topMoves = scoredMoves.slice(0, Math.max(1, Math.floor(scoredMoves.length * 0.2)));
      return topMoves[Math.floor(Math.random() * topMoves.length)].move;
      }
  }
}