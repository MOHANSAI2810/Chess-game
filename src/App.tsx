import React, { useState, useEffect } from 'react';
import { ChessLogic } from './chess-logic';
import { GameState, Position, PieceType, GameSettings, GameMode } from './types';
import { ChessBoard } from './components/ChessBoard';
import { GameStatus } from './components/GameStatus';
import { PromotionModal } from './components/PromotionModal';
import { CapturedPieces } from './components/CapturedPieces';
import { MoveHistory } from './components/MoveHistory';
import { GameSetup } from './components/GameSetup';
import { StockfishEngine, SimpleAI } from './stockfish-engine';
import { RotateCcw, Undo, Redo, Home } from 'lucide-react';

function App() {
  const [gameSettings, setGameSettings] = useState<GameSettings | null>(null);
  const [gameState, setGameState] = useState<GameState>(() => ChessLogic.createInitialState());
  const [draggedPiece, setDraggedPiece] = useState<Position | null>(null);
  const [pendingPromotion, setPendingPromotion] = useState<{from: Position; to: Position} | null>(null);
  const [stockfishEngine, setStockfishEngine] = useState<StockfishEngine | null>(null);
  const [undoStack, setUndoStack] = useState<GameState[]>([]);

  useEffect(() => {
    if (gameSettings?.mode === 'ai') {
      const engine = new StockfishEngine();
      setStockfishEngine(engine);
      return () => engine.destroy();
    }
  }, [gameSettings]);

  useEffect(() => {
    if (gameSettings?.mode === 'ai' && 
        gameState.currentPlayer === 'black' && 
        (gameState.status === 'playing' || gameState.status === 'check') &&
        gameState.status !== 'checkmate' &&
        gameState.status !== 'stalemate') {
      makeAIMove();
    }
  }, [gameState.currentPlayer, gameState.status, gameSettings, gameState.board]);

  const makeAIMove = async () => {
    if (!gameSettings || gameSettings.mode !== 'ai') return;
    if (gameState.currentPlayer !== 'black') return;
    if (gameState.status === 'checkmate' || gameState.status === 'stalemate') return;
    
    try {
      const validMoves = ChessLogic.getAllValidMoves(gameState.board, 'black', gameState);
      
      if (validMoves.length === 0) {
        return;
      }

      // Use simple AI as fallback
      const aiMove = SimpleAI.getBestMove(validMoves, gameSettings.botDifficulty || 1000);
      
      if (aiMove) {
        setTimeout(() => {
          makeMove(aiMove.from, aiMove.to);
        }, 1000); // Add delay for better UX
      }
    } catch (error) {
      console.error('AI move error:', error);
    }
  };

  const handleStartGame = (settings: GameSettings) => {
    setGameSettings(settings);
    setGameState(ChessLogic.createInitialState());
    setUndoStack([]);
  };

  const handleBackToMenu = () => {
    setGameSettings(null);
    setGameState(ChessLogic.createInitialState());
    setUndoStack([]);
    if (stockfishEngine) {
      stockfishEngine.destroy();
      setStockfishEngine(null);
    }
  };

  const handleSquareClick = (position: Position) => {
    // Prevent human moves when it's AI's turn or AI is thinking, but allow if game is over
    if (gameSettings?.mode === 'ai' && gameState.currentPlayer === 'black' && 
        gameState.status !== 'checkmate' && gameState.status !== 'stalemate') return;
    
    const piece = ChessLogic.getPieceAt(gameState.board, position);

    if (!gameState.selectedSquare) {
      if (piece && piece.color === gameState.currentPlayer) {
        const validMoves = ChessLogic.getValidMoves(gameState.board, position, gameState);
        setGameState(prev => ({
          ...prev,
          selectedSquare: position,
          validMoves
        }));
      }
      return;
    }

    if (gameState.selectedSquare.row === position.row && gameState.selectedSquare.col === position.col) {
      setGameState(prev => ({
        ...prev,
        selectedSquare: null,
        validMoves: []
      }));
      return;
    }

    if (piece && piece.color === gameState.currentPlayer) {
      const validMoves = ChessLogic.getValidMoves(gameState.board, position, gameState);
      setGameState(prev => ({
        ...prev,
        selectedSquare: position,
        validMoves
      }));
      return;
    }

    const isValidMove = gameState.validMoves.some(
      move => move.row === position.row && move.col === position.col
    );

    if (isValidMove) {
      makeMove(gameState.selectedSquare, position);
    } else {
      setGameState(prev => ({
        ...prev,
        selectedSquare: null,
        validMoves: []
      }));
    }
  };

  const makeMove = (from: Position, to: Position, promotionPiece?: PieceType) => {
    const piece = ChessLogic.getPieceAt(gameState.board, from);
    
    if (piece && piece.type === 'pawn' && (to.row === 0 || to.row === 7) && !promotionPiece) {
      setPendingPromotion({ from, to });
      return;
    }

    // Save current state for undo
    setUndoStack(prev => [...prev, gameState]);

    const newGameState = ChessLogic.makeMove(gameState, from, to, promotionPiece);
    setGameState(newGameState);
    setPendingPromotion(null);
  };

  const handlePromotionSelect = (pieceType: PieceType) => {
    if (pendingPromotion) {
      makeMove(pendingPromotion.from, pendingPromotion.to, pieceType);
    }
  };

  const handleDragStart = (position: Position) => {
    // Prevent human moves when it's AI's turn or AI is thinking, but allow if game is over
    if (gameSettings?.mode === 'ai' && gameState.currentPlayer === 'black' && 
        gameState.status !== 'checkmate' && gameState.status !== 'stalemate') return;
    
    const piece = ChessLogic.getPieceAt(gameState.board, position);
    if (piece && piece.color === gameState.currentPlayer) {
      setDraggedPiece(position);
      const validMoves = ChessLogic.getValidMoves(gameState.board, position, gameState);
      setGameState(prev => ({
        ...prev,
        selectedSquare: position,
        validMoves
      }));
    }
  };

  const handleDragOver = (e: React.DragEvent, position: Position) => {
    e.preventDefault();
  };

  const handleDrop = (e: React.DragEvent, position: Position) => {
    e.preventDefault();
    // Prevent human moves when it's AI's turn or AI is thinking, but allow if game is over
    if (draggedPiece &&
        !(gameSettings?.mode === 'ai' && gameState.currentPlayer === 'black' && 
          gameState.status !== 'checkmate' && gameState.status !== 'stalemate')) {
      const isValidMove = gameState.validMoves.some(
        move => move.row === position.row && move.col === position.col
      );

      if (isValidMove) {
        makeMove(draggedPiece, position);
      } else {
        setGameState(prev => ({
          ...prev,
          selectedSquare: null,
          validMoves: []
        }));
      }
    }
    setDraggedPiece(null);
  };

  const resetGame = () => {
    setGameState(ChessLogic.createInitialState());
    setPendingPromotion(null);
    setDraggedPiece(null);
    setUndoStack([]);
  };

  const handleUndo = () => {
    if (undoStack.length > 0) {
      const previousState = undoStack[undoStack.length - 1];
      setGameState(previousState);
      setUndoStack(prev => prev.slice(0, -1));
    }
  };

  const canUndo = undoStack.length > 0;

  if (!gameSettings) {
    return <GameSetup onStartGame={handleStartGame} />;
  }

  return (
    <div className="h-screen overflow-hidden bg-gradient-to-br from-slate-900 via-slate-800 to-slate-900 p-2 sm:p-4 flex items-center justify-center">
      <div className="w-full max-w-6xl flex flex-col items-center justify-center">
        {/* Header */}
        <div className="w-full flex justify-between items-center mb-2 px-2">
          <h1 className="text-xl sm:text-2xl font-bold text-white">♟️ Chess Game</h1>
          <button
            onClick={handleBackToMenu}
            className="flex items-center gap-1 px-2 py-1 sm:px-3 sm:py-2 bg-gradient-to-r from-gray-600 to-gray-700 hover:from-gray-700 hover:to-gray-800 text-white rounded-lg transition-all text-xs sm:text-sm shadow-lg"
          >
            <Home className="w-3 h-3 sm:w-4 sm:h-4" />
            Menu
          </button>
        </div>

        {/* Move History */}
        <div className="w-full mb-2 px-2">
          <MoveHistory moves={gameState.moveHistory} />
        </div>

        <div className="w-full flex flex-col lg:flex-row gap-2 lg:gap-3 items-center lg:items-start justify-center">
          {/* Left Panel - White Player */}
          <div className="flex flex-col gap-2 w-full max-w-xs lg:w-56 order-3 lg:order-1">
            <CapturedPieces
              pieces={gameState.capturedPieces.white}
              playerName={gameSettings.players.white.name}
              color="white"
            />
          </div>

          {/* Center - Chess Board */}
          <div className="flex flex-col items-center order-1 lg:order-2">
            <ChessBoard
              gameState={gameState}
              onSquareClick={handleSquareClick}
              onDragStart={handleDragStart}
              onDragOver={handleDragOver}
              onDrop={handleDrop}
            />
          </div>

          {/* Right Panel - Black Player & Controls */}
          <div className="flex flex-col gap-2 w-full max-w-xs lg:w-56 order-2 lg:order-3">
            <CapturedPieces
              pieces={gameState.capturedPieces.black}
              playerName={gameSettings.players.black.name}
              color="black"
            />
            
            <GameStatus gameState={gameState} gameSettings={gameSettings} />
            
            <div className="flex gap-1 flex-col sm:flex-row">
              <button
                onClick={handleUndo}
                disabled={!canUndo}
                className="flex-1 flex items-center justify-center gap-1 px-2 py-1.5 sm:px-3 sm:py-2 bg-gradient-to-r from-orange-600 to-orange-700 hover:from-orange-700 hover:to-orange-800 disabled:from-gray-400 disabled:to-gray-500 disabled:cursor-not-allowed text-white rounded-lg font-medium transition-all text-xs sm:text-sm shadow-lg"
              >
                <Undo className="w-3 h-3 sm:w-4 sm:h-4" />
                Undo
              </button>
              
              <button
                onClick={resetGame}
                className="flex-1 flex items-center justify-center gap-1 px-2 py-1.5 sm:px-3 sm:py-2 bg-gradient-to-r from-blue-600 to-blue-700 hover:from-blue-700 hover:to-blue-800 text-white rounded-lg font-medium transition-all text-xs sm:text-sm shadow-lg"
              >
                <RotateCcw className="w-3 h-3 sm:w-4 sm:h-4" />
                Reset
              </button>
            </div>
          </div>
        </div>
      </div>

      {pendingPromotion && (
        <PromotionModal
          color={gameState.currentPlayer}
          onSelect={handlePromotionSelect}
        />
      )}
    </div>
  );
}

export default App;