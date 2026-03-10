# Chess Bot

A web-based chess application that uses Stockfish engine to calculate the best moves. Built with chess.js, chessboard.js, and Stockfish.

## Features

- Interactive chess board
- Drag and drop piece movement
- Calculate best moves using Stockfish engine
- Display move information including score, depth, and principal variation
- Reset to starting position
- Clear the board

## How to Use

1. Open `index.html` in a web browser
2. You can:
   - Drag and drop pieces to set up any position
   - Click "Start Position" to reset to the initial chess position
   - Click "Clear Board" to remove all pieces
   - Click "Calculate Best Move" to get Stockfish's analysis

## Technical Details

- Uses chess.js for chess logic
- Uses chessboard.js for the visual board
- Uses Stockfish 14.1 for move calculation
- All dependencies are loaded from CDN

## Requirements

- Modern web browser with JavaScript enabled
- Internet connection (for loading dependencies)

## Note

The Stockfish engine runs in a Web Worker, so it won't block the main thread while calculating moves. 