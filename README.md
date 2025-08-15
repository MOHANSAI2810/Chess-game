# Complete Chess Game with Beautiful UI

A modern, feature-rich chess game built with React, TypeScript, and Vite. Play against AI or another player with a beautiful, responsive interface.

## 🎮 Features

### Core Gameplay
- **Complete Chess Rules**: All standard chess rules implemented including:
  - Special moves (castling, en passant, pawn promotion)
  - Check and checkmate detection
  - Stalemate detection
  - Valid move highlighting
  - Move history tracking

### Game Modes
- **Player vs Player (PvP)**: Play against another human player
- **Player vs AI**: Challenge the computer with adjustable difficulty levels

### User Interface
- **Modern Design**: Clean, responsive UI built with Tailwind CSS
- **Interactive Board**: Drag and drop piece movement
- **Visual Feedback**: 
  - Highlighted valid moves
  - Last move indication
  - Check/checkmate notifications
- **Game Components**:
  - Move history panel
  - Captured pieces display
  - Game status indicators
  - Promotion modal for pawn promotions

### Game Features
- **Undo/Redo**: Step back and forward through moves
- **Reset Game**: Start fresh at any time
- **AI Engine**: Powered by Stockfish chess engine
- **Responsive Design**: Works on desktop and mobile devices

## 🚀 Getting Started

### Prerequisites
- Node.js (version 16 or higher)
- npm or yarn package manager

### Installation

1. **Clone the repository**
   ```bash
   git clone <repository-url>
   cd project
   ```

2. **Install dependencies**
   ```bash
   npm install
   ```

3. **Start the development server**
   ```bash
   npm run dev
   ```

4. **Open your browser**
   Navigate to `http://localhost:5173` to start playing!

### Building for Production

```bash
npm run build
```

The built files will be in the `dist` directory.

## 🛠️ Tech Stack

- **Frontend Framework**: React 18
- **Language**: TypeScript
- **Build Tool**: Vite
- **Styling**: Tailwind CSS
- **Chess Engine**: Stockfish
- **Icons**: Lucide React
- **Linting**: ESLint

## 📁 Project Structure

```
src/
├── components/          # React components
│   ├── ChessBoard.tsx   # Main chess board component
│   ├── GameStatus.tsx   # Game status display
│   ├── MoveHistory.tsx  # Move history panel
│   ├── CapturedPieces.tsx # Captured pieces display
│   ├── PromotionModal.tsx # Pawn promotion modal
│   └── GameSetup.tsx    # Game setup screen
├── chess-logic.ts       # Core chess game logic
├── stockfish-engine.ts  # AI engine integration
├── types.ts            # TypeScript type definitions
├── constants.ts        # Game constants
├── App.tsx             # Main application component
└── main.tsx            # Application entry point
```

## 🎯 How to Play

### Starting a Game
1. Choose your game mode (PvP or vs AI)
2. If playing against AI, select the difficulty level
3. Enter player names (optional)
4. Click "Start Game" to begin

### Making Moves
- **Click to Select**: Click on a piece to select it and see valid moves
- **Click to Move**: Click on a highlighted square to move your piece
- **Drag and Drop**: Alternatively, drag pieces directly to their destination

### Special Moves
- **Castling**: Move your king two squares toward a rook, and the rook jumps over
- **En Passant**: Capture an opponent's pawn that just moved two squares
- **Pawn Promotion**: When a pawn reaches the opposite end, choose what piece to promote to

### Game Controls
- **Undo**: Step back one move
- **Redo**: Step forward one move (if available)
- **Reset**: Return to the main menu
- **Rotate Board**: Flip the board perspective

## 🤖 AI Features

The game includes a sophisticated AI powered by the Stockfish chess engine:
- **Multiple Difficulty Levels**: From beginner to grandmaster
- **Smart Move Selection**: AI analyzes positions and chooses optimal moves
- **Realistic Timing**: AI takes time to "think" before making moves

## 🎨 Customization

The game is built with Tailwind CSS, making it easy to customize:
- Colors and themes can be modified in `tailwind.config.js`
- Component styling is in the respective `.tsx` files
- Chess piece designs can be updated in the components

## 📱 Browser Support

- Chrome (recommended)
- Firefox
- Safari
- Edge

## 🤝 Contributing

1. Fork the repository
2. Create a feature branch (`git checkout -b feature/amazing-feature`)
3. Commit your changes (`git commit -m 'Add some amazing feature'`)
4. Push to the branch (`git push origin feature/amazing-feature`)
5. Open a Pull Request

## 📄 License

This project is open source and available under the [MIT License](LICENSE).

## 🙏 Acknowledgments

- [Stockfish](https://stockfishchess.org/) - Chess engine
- [React](https://reactjs.org/) - UI framework
- [Tailwind CSS](https://tailwindcss.com/) - Styling
- [Lucide](https://lucide.dev/) - Icons

## 🐛 Known Issues

- AI moves may take a moment to process on slower devices
- Some browsers may require enabling JavaScript for full functionality

## 📞 Support

If you encounter any issues or have questions, please open an issue on the repository.

---

**Enjoy playing chess! ♟️**
