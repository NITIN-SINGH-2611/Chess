# Chess Game

A fully functional, interactive chess game built with HTML, CSS, and JavaScript. Play chess directly in your browser with a beautiful, modern interface.

## Features

- ✅ Complete chess rules implementation
- ✅ All piece movements (pawn, rook, knight, bishop, queen, king)
- ✅ Check and checkmate detection
- ✅ Stalemate detection
- ✅ Move history tracking
- ✅ Captured pieces display
- ✅ Drag and drop piece movement
- ✅ Click to select and move pieces
- ✅ Visual indicators for:
  - Selected pieces
  - Possible moves
  - Possible captures
  - King in check
- ✅ Undo move functionality
- ✅ New game button
- ✅ Responsive design for mobile and desktop

## How to Play

1. **Opening the Game**: Simply open `index.html` in your web browser
2. **Moving Pieces**: 
   - Click on a piece to select it, then click on a valid square to move
   - Or drag and drop pieces to move them
3. **Game Rules**: Standard chess rules apply
   - White moves first
   - Pieces move according to their standard rules
   - You cannot move into check
   - Pawns promote to queens automatically when reaching the opposite side

## Setup Instructions

### Option 1: Direct File Opening
1. Navigate to the `Chess` folder
2. Double-click `index.html` to open it in your default web browser
3. Start playing!

### Option 2: Using a Local Server (Recommended)

#### Python (if installed):
```bash
cd Chess
python -m http.server 8000
```
Then open `http://localhost:8000` in your browser.

#### Node.js (if installed):
```bash
cd Chess
npx http-server
```
Then open the URL shown in the terminal.

#### VS Code Live Server:
If you're using VS Code, install the "Live Server" extension and right-click on `index.html` → "Open with Live Server"

## File Structure

```
Chess/
├── index.html      # Main HTML structure
├── styles.css      # Styling and layout
├── chess.js        # Game logic and mechanics
└── README.md       # This file
```

## Game Controls

- **Select Piece**: Click on any piece of your color
- **Move Piece**: Click on a highlighted square or drag the piece
- **New Game**: Click the "New Game" button to reset
- **Undo Move**: Click the "Undo Move" button to take back the last move

## Technical Details

The game is built using vanilla JavaScript with:
- Object-oriented design with a `ChessGame` class
- Complete move validation for all piece types
- Check detection by testing if the king is under attack
- Checkmate detection by checking if there are any valid moves when in check
- Stalemate detection by checking if there are no valid moves when not in check

## Browser Compatibility

Works on all modern browsers:
- Chrome/Edge (recommended)
- Firefox
- Safari
- Opera

## Future Enhancements

Potential features that could be added:
- Castling
- En passant
- Move notation (algebraic notation)
- Timer/clock
- AI opponent
- Online multiplayer
- Save/load game state

## License

Free to use and modify for personal projects.

Enjoy playing chess! 🎮♟️
