// Chess Game Logic
class ChessGame {
    constructor() {
        this.board = this.initializeBoard();
        this.currentPlayer = 'white';
        this.selectedSquare = null;
        this.moveHistory = [];
        this.capturedPieces = { white: [], black: [] };
        this.gameOver = false;
        this.inCheck = { white: false, black: false };
        
        this.pieceSymbols = {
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
        
        this.init();
    }

    initializeBoard() {
        const board = Array(8).fill(null).map(() => Array(8).fill(null));
        
        // Place pawns
        for (let i = 0; i < 8; i++) {
            board[1][i] = { type: 'pawn', color: 'black' };
            board[6][i] = { type: 'pawn', color: 'white' };
        }
        
        // Place other pieces
        const backRow = ['rook', 'knight', 'bishop', 'queen', 'king', 'bishop', 'knight', 'rook'];
        for (let i = 0; i < 8; i++) {
            board[0][i] = { type: backRow[i], color: 'black' };
            board[7][i] = { type: backRow[i], color: 'white' };
        }
        
        return board;
    }

    init() {
        const boardElement = document.getElementById('chess-board');
        if (!boardElement) {
            console.error('Chess board element not found!');
            return;
        }
        
        this.renderBoard();
        this.attachEventListeners();
        this.updateGameStatus();
        this.updateCapturedPieces();
        this.updateMoveHistory();
    }

    renderBoard() {
        const boardElement = document.getElementById('chess-board');
        if (!boardElement) {
            console.error('Chess board element not found!');
            return;
        }
        
        boardElement.innerHTML = '';
        
        for (let row = 0; row < 8; row++) {
            for (let col = 0; col < 8; col++) {
                const square = document.createElement('div');
                square.className = 'square';
                square.classList.add((row + col) % 2 === 0 ? 'light' : 'dark');
                square.dataset.row = row;
                square.dataset.col = col;
                
                const piece = this.board[row][col];
                if (piece) {
                    const pieceElement = document.createElement('div');
                    pieceElement.className = `piece ${piece.color}`;
                    pieceElement.textContent = this.pieceSymbols[piece.color][piece.type];
                    pieceElement.draggable = true;
                    square.appendChild(pieceElement);
                }
                
                boardElement.appendChild(square);
            }
        }
        
        this.updateSquareStates();
    }

    attachEventListeners() {
        const board = document.getElementById('chess-board');
        if (!board) {
            console.error('Chess board element not found!');
            return;
        }
        
        // Use event delegation for better handling
        board.addEventListener('click', (e) => {
            e.stopPropagation();
            
            // Find the square element (could be clicked directly or contain a piece)
            let square = e.target;
            
            // If clicked on a piece, get its parent square
            if (square.classList && square.classList.contains('piece')) {
                square = square.parentElement;
            }
            
            // If still not a square, try closest
            if (!square || !square.classList || !square.classList.contains('square')) {
                square = e.target.closest('.square');
            }
            
            if (!square || !square.dataset) return;
            
            const row = parseInt(square.dataset.row);
            const col = parseInt(square.dataset.col);
            
            if (isNaN(row) || isNaN(col)) return;
            
            this.handleSquareClick(row, col);
        });
        
        board.addEventListener('dragstart', (e) => {
            if (e.target.classList.contains('piece')) {
                const square = e.target.closest('.square');
                const row = parseInt(square.dataset.row);
                const col = parseInt(square.dataset.col);
                const piece = this.board[row][col];
                
                if (piece && piece.color === this.currentPlayer && !this.gameOver) {
                    e.dataTransfer.setData('text/plain', `${row},${col}`);
                    e.target.classList.add('dragging');
                    this.selectedSquare = { row, col };
                    this.updateSquareStates();
                } else {
                    e.preventDefault();
                }
            }
        });
        
        board.addEventListener('dragover', (e) => {
            e.preventDefault();
        });
        
        board.addEventListener('drop', (e) => {
            e.preventDefault();
            const square = e.target.closest('.square');
            if (!square) return;
            
            const data = e.dataTransfer.getData('text/plain');
            if (!data) return;
            
            const [fromRow, fromCol] = data.split(',').map(Number);
            const toRow = parseInt(square.dataset.row);
            const toCol = parseInt(square.dataset.col);
            
            const draggingPiece = document.querySelector('.piece.dragging');
            if (draggingPiece) {
                draggingPiece.classList.remove('dragging');
            }
            
            this.handleMove(fromRow, fromCol, toRow, toCol);
        });
        
        document.getElementById('reset-btn').addEventListener('click', () => this.resetGame());
        document.getElementById('undo-btn').addEventListener('click', () => this.undoMove());
    }

    handleSquareClick(row, col) {
        if (this.gameOver) return;
        
        // Validate coordinates
        if (row < 0 || row > 7 || col < 0 || col > 7) return;
        
        const piece = this.board[row][col];
        
        if (this.selectedSquare) {
            const { row: fromRow, col: fromCol } = this.selectedSquare;
            
            if (fromRow === row && fromCol === col) {
                // Deselect
                this.selectedSquare = null;
            } else if (piece && piece.color === this.currentPlayer) {
                // Select new piece
                this.selectedSquare = { row, col };
            } else {
                // Try to move
                this.handleMove(fromRow, fromCol, row, col);
            }
        } else if (piece && piece.color === this.currentPlayer) {
            // Select piece
            this.selectedSquare = { row, col };
        }
        
        this.updateSquareStates();
    }

    handleMove(fromRow, fromCol, toRow, toCol) {
        if (this.gameOver) return;
        
        const move = {
            from: { row: fromRow, col: fromCol },
            to: { row: toRow, col: toCol },
            piece: this.board[fromRow][fromCol],
            captured: this.board[toRow][toCol]
        };
        
        if (this.isValidMove(fromRow, fromCol, toRow, toCol)) {
            // Make the move
            this.board[toRow][toCol] = this.board[fromRow][fromCol];
            this.board[fromRow][fromCol] = null;
            
            // Handle pawn promotion
            if (move.piece.type === 'pawn' && (toRow === 0 || toRow === 7)) {
                this.board[toRow][toCol] = { type: 'queen', color: move.piece.color };
            }
            
            // Track captured piece
            if (move.captured) {
                this.capturedPieces[move.captured.color].push(move.captured);
            }
            
            // Record move
            this.moveHistory.push(move);
            
            // Switch player
            this.currentPlayer = this.currentPlayer === 'white' ? 'black' : 'white';
            this.selectedSquare = null;
            
            // Check for check/checkmate
            this.updateCheckStatus();
            this.updateGameStatus();
            this.renderBoard();
            this.updateCapturedPieces();
            this.updateMoveHistory();
        } else {
            this.selectedSquare = null;
            this.updateSquareStates();
        }
    }

    isValidMove(fromRow, fromCol, toRow, toCol) {
        const piece = this.board[fromRow][fromCol];
        if (!piece || piece.color !== this.currentPlayer) return false;
        
        const targetPiece = this.board[toRow][toCol];
        if (targetPiece && targetPiece.color === piece.color) return false;
        
        // Check piece-specific rules
        if (!this.isValidPieceMove(piece, fromRow, fromCol, toRow, toCol)) {
            return false;
        }
        
        // Check if move would put own king in check
        const testBoard = this.copyBoard();
        testBoard[toRow][toCol] = testBoard[fromRow][fromCol];
        testBoard[fromRow][fromCol] = null;
        
        if (this.isKingInCheck(testBoard, piece.color)) {
            return false;
        }
        
        return true;
    }

    isValidPieceMove(piece, fromRow, fromCol, toRow, toCol) {
        const rowDiff = toRow - fromRow;
        const colDiff = toCol - fromCol;
        
        switch (piece.type) {
            case 'pawn':
                return this.isValidPawnMove(piece, fromRow, fromCol, toRow, toCol, rowDiff, colDiff);
            case 'rook':
                return this.isValidRookMove(fromRow, fromCol, toRow, toCol);
            case 'knight':
                return (Math.abs(rowDiff) === 2 && Math.abs(colDiff) === 1) ||
                       (Math.abs(rowDiff) === 1 && Math.abs(colDiff) === 2);
            case 'bishop':
                return this.isValidBishopMove(fromRow, fromCol, toRow, toCol);
            case 'queen':
                return this.isValidRookMove(fromRow, fromCol, toRow, toCol) ||
                       this.isValidBishopMove(fromRow, fromCol, toRow, toCol);
            case 'king':
                return Math.abs(rowDiff) <= 1 && Math.abs(colDiff) <= 1;
            default:
                return false;
        }
    }

    isValidPawnMove(piece, fromRow, fromCol, toRow, toCol, rowDiff, colDiff) {
        const direction = piece.color === 'white' ? -1 : 1;
        const startRow = piece.color === 'white' ? 6 : 1;
        const targetPiece = this.board[toRow][toCol];
        
        // Forward move
        if (colDiff === 0 && !targetPiece) {
            if (rowDiff === direction) return true;
            if (fromRow === startRow && rowDiff === 2 * direction) {
                // Check if path is clear
                return !this.board[fromRow + direction][fromCol];
            }
        }
        
        // Capture move
        if (Math.abs(colDiff) === 1 && rowDiff === direction && targetPiece) {
            return targetPiece.color !== piece.color;
        }
        
        return false;
    }

    isValidRookMove(fromRow, fromCol, toRow, toCol) {
        if (fromRow !== toRow && fromCol !== toCol) return false;
        
        const rowStep = fromRow === toRow ? 0 : (toRow > fromRow ? 1 : -1);
        const colStep = fromCol === toCol ? 0 : (toCol > fromCol ? 1 : -1);
        
        let row = fromRow + rowStep;
        let col = fromCol + colStep;
        
        while (row !== toRow || col !== toCol) {
            if (this.board[row][col]) return false;
            row += rowStep;
            col += colStep;
        }
        
        return true;
    }

    isValidBishopMove(fromRow, fromCol, toRow, toCol) {
        if (Math.abs(toRow - fromRow) !== Math.abs(toCol - fromCol)) return false;
        
        const rowStep = toRow > fromRow ? 1 : -1;
        const colStep = toCol > fromCol ? 1 : -1;
        
        let row = fromRow + rowStep;
        let col = fromCol + colStep;
        
        while (row !== toRow && col !== toCol) {
            if (this.board[row][col]) return false;
            row += rowStep;
            col += colStep;
        }
        
        return true;
    }

    isKingInCheck(board, color) {
        const kingPos = this.findKing(board, color);
        if (!kingPos) return false;
        
        const opponentColor = color === 'white' ? 'black' : 'white';
        
        for (let row = 0; row < 8; row++) {
            for (let col = 0; col < 8; col++) {
                const piece = board[row][col];
                if (piece && piece.color === opponentColor) {
                    if (this.canAttackSquare(board, piece, row, col, kingPos.row, kingPos.col)) {
                        return true;
                    }
                }
            }
        }
        
        return false;
    }

    canAttackSquare(board, piece, fromRow, fromCol, toRow, toCol) {
        const rowDiff = toRow - fromRow;
        const colDiff = toCol - fromCol;
        
        switch (piece.type) {
            case 'pawn':
                const direction = piece.color === 'white' ? -1 : 1;
                return Math.abs(colDiff) === 1 && rowDiff === direction;
            case 'rook':
                if (fromRow !== toRow && fromCol !== toCol) return false;
                return this.isPathClear(board, fromRow, fromCol, toRow, toCol);
            case 'knight':
                return (Math.abs(rowDiff) === 2 && Math.abs(colDiff) === 1) ||
                       (Math.abs(rowDiff) === 1 && Math.abs(colDiff) === 2);
            case 'bishop':
                if (Math.abs(rowDiff) !== Math.abs(colDiff)) return false;
                return this.isPathClear(board, fromRow, fromCol, toRow, toCol);
            case 'queen':
                if (fromRow === toRow || fromCol === toCol || Math.abs(rowDiff) === Math.abs(colDiff)) {
                    return this.isPathClear(board, fromRow, fromCol, toRow, toCol);
                }
                return false;
            case 'king':
                return Math.abs(rowDiff) <= 1 && Math.abs(colDiff) <= 1;
            default:
                return false;
        }
    }

    isPathClear(board, fromRow, fromCol, toRow, toCol) {
        const rowStep = fromRow === toRow ? 0 : (toRow > fromRow ? 1 : -1);
        const colStep = fromCol === toCol ? 0 : (toCol > fromCol ? 1 : -1);
        
        let row = fromRow + rowStep;
        let col = fromCol + colStep;
        
        while (row !== toRow || col !== toCol) {
            if (board[row][col]) return false;
            row += rowStep;
            col += colStep;
        }
        
        return true;
    }

    findKing(board, color) {
        for (let row = 0; row < 8; row++) {
            for (let col = 0; col < 8; col++) {
                const piece = board[row][col];
                if (piece && piece.type === 'king' && piece.color === color) {
                    return { row, col };
                }
            }
        }
        return null;
    }

    hasValidMoves(color) {
        for (let row = 0; row < 8; row++) {
            for (let col = 0; col < 8; col++) {
                const piece = this.board[row][col];
                if (piece && piece.color === color) {
                    for (let toRow = 0; toRow < 8; toRow++) {
                        for (let toCol = 0; toCol < 8; toCol++) {
                            if (this.isValidMove(row, col, toRow, toCol)) {
                                return true;
                            }
                        }
                    }
                }
            }
        }
        return false;
    }

    updateCheckStatus() {
        this.inCheck.white = this.isKingInCheck(this.board, 'white');
        this.inCheck.black = this.isKingInCheck(this.board, 'black');
    }

    updateGameStatus() {
        const statusElement = document.getElementById('game-status');
        const turnElement = document.getElementById('current-turn');
        
        if (this.gameOver) {
            return;
        }
        
        const currentColor = this.currentPlayer;
        const inCheck = this.inCheck[currentColor];
        const hasMoves = this.hasValidMoves(currentColor);
        
        if (inCheck && !hasMoves) {
            // Checkmate
            const winner = currentColor === 'white' ? 'Black' : 'White';
            statusElement.textContent = `Checkmate! ${winner} wins!`;
            statusElement.style.background = 'rgba(255, 71, 87, 0.3)';
            this.gameOver = true;
        } else if (!inCheck && !hasMoves) {
            // Stalemate
            statusElement.textContent = 'Stalemate! Game is a draw.';
            statusElement.style.background = 'rgba(255, 193, 7, 0.3)';
            this.gameOver = true;
        } else if (inCheck) {
            statusElement.textContent = 'Check!';
            statusElement.style.background = 'rgba(255, 71, 87, 0.3)';
        } else {
            statusElement.textContent = '';
            statusElement.style.background = '';
        }
        
        turnElement.textContent = `${currentColor.charAt(0).toUpperCase() + currentColor.slice(1)} to move`;
    }

    updateSquareStates() {
        const squares = document.querySelectorAll('.square');
        squares.forEach(square => {
            square.classList.remove('selected', 'possible-move', 'possible-capture', 'in-check');
        });
        
        if (this.selectedSquare) {
            const { row, col } = this.selectedSquare;
            const square = document.querySelector(`[data-row="${row}"][data-col="${col}"]`);
            if (square) square.classList.add('selected');
            
            // Highlight possible moves
            for (let toRow = 0; toRow < 8; toRow++) {
                for (let toCol = 0; toCol < 8; toCol++) {
                    if (this.isValidMove(row, col, toRow, toCol)) {
                        const targetSquare = document.querySelector(`[data-row="${toRow}"][data-col="${toCol}"]`);
                        if (targetSquare) {
                            if (this.board[toRow][toCol]) {
                                targetSquare.classList.add('possible-capture');
                            } else {
                                targetSquare.classList.add('possible-move');
                            }
                        }
                    }
                }
            }
        }
        
        // Highlight king in check
        const kingPos = this.findKing(this.board, this.currentPlayer);
        if (kingPos && this.inCheck[this.currentPlayer]) {
            const kingSquare = document.querySelector(`[data-row="${kingPos.row}"][data-col="${kingPos.col}"]`);
            if (kingSquare) kingSquare.classList.add('in-check');
        }
    }

    updateCapturedPieces() {
        const whiteCaptured = document.getElementById('white-captured');
        const blackCaptured = document.getElementById('black-captured');
        
        whiteCaptured.innerHTML = '';
        blackCaptured.innerHTML = '';
        
        this.capturedPieces.white.forEach(piece => {
            const pieceElement = document.createElement('div');
            pieceElement.className = 'piece white';
            pieceElement.textContent = this.pieceSymbols.white[piece.type];
            whiteCaptured.appendChild(pieceElement);
        });
        
        this.capturedPieces.black.forEach(piece => {
            const pieceElement = document.createElement('div');
            pieceElement.className = 'piece black';
            pieceElement.textContent = this.pieceSymbols.black[piece.type];
            blackCaptured.appendChild(pieceElement);
        });
    }

    updateMoveHistory() {
        const historyElement = document.getElementById('move-history');
        historyElement.innerHTML = '';
        
        this.moveHistory.forEach((move, index) => {
            const item = document.createElement('div');
            item.className = 'history-item';
            
            const fromSquare = String.fromCharCode(97 + move.from.col) + (8 - move.from.row);
            const toSquare = String.fromCharCode(97 + move.to.col) + (8 - move.to.row);
            const capture = move.captured ? 'x' : '';
            
            item.innerHTML = `
                <span>${index + 1}. ${move.piece.color.charAt(0).toUpperCase() + move.piece.color.slice(1)} ${move.piece.type}</span>
                <span>${fromSquare}${capture}${toSquare}</span>
            `;
            
            historyElement.appendChild(item);
        });
        
        historyElement.scrollTop = historyElement.scrollHeight;
    }

    copyBoard() {
        return this.board.map(row => row.map(cell => cell ? { ...cell } : null));
    }

    resetGame() {
        this.board = this.initializeBoard();
        this.currentPlayer = 'white';
        this.selectedSquare = null;
        this.moveHistory = [];
        this.capturedPieces = { white: [], black: [] };
        this.gameOver = false;
        this.inCheck = { white: false, black: false };
        
        this.renderBoard();
        this.updateGameStatus();
        this.updateCapturedPieces();
        this.updateMoveHistory();
    }

    undoMove() {
        if (this.moveHistory.length === 0 || this.gameOver) return;
        
        const lastMove = this.moveHistory.pop();
        
        // Restore board state
        this.board[lastMove.from.row][lastMove.from.col] = lastMove.piece;
        this.board[lastMove.to.row][lastMove.to.col] = lastMove.captured;
        
        // Restore captured piece
        if (lastMove.captured) {
            this.capturedPieces[lastMove.captured.color].pop();
        }
        
        // Switch player back
        this.currentPlayer = this.currentPlayer === 'white' ? 'black' : 'white';
        this.selectedSquare = null;
        
        this.updateCheckStatus();
        this.updateGameStatus();
        this.renderBoard();
        this.updateCapturedPieces();
        this.updateMoveHistory();
    }
}

// Initialize game when page loads
document.addEventListener('DOMContentLoaded', () => {
    try {
        window.chessGame = new ChessGame();
    } catch (error) {
        console.error('Error initializing chess game:', error);
        alert('Error loading chess game. Please check the console for details.');
    }
});
