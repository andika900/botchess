// Wait for DOM to be fully loaded
$(document).ready(function () {
    let board = null;
    let game = null;
    let stockfish = null;

    // Initialize chess game
    try {
        game = new Chess();
    } catch (e) {
        console.error('Failed to initialize Chess.js:', e);
    }

    // Initialize chess board
    try {
        const config = {
            draggable: true,
            dropOffBoard: 'trash',
            sparePieces: true,
            position: 'start',
            pieceTheme: 'img/chesspieces/wikipedia/{piece}.png',
            onDrop: (source, target) => {
                // see if the move is legal
                const move = game.move({
                    from: source,
                    to: target,
                    promotion: 'q' // always promote to queen for simplicity
                });

                // illegal move
                if (move === null) return 'snapback';

                // Update the board position after a valid move
                updateStatus();
            }
        };

        board = Chessboard('board', config);
        console.log('Board initialized:', board);
    } catch (e) {
        console.error('Failed to initialize Chessboard:', e);
    }

    // Initialize Stockfish
    try {
        stockfish = new Worker('stockfish.js');
        console.log('Stockfish worker created');

        // Initialize the engine
        stockfish.postMessage('uci');
        stockfish.postMessage('setoption name Threads value 4');
        stockfish.postMessage('setoption name Hash value 32');
        stockfish.postMessage('setoption name Skill Level value 20');
        stockfish.postMessage('isready');

        // Listen for engine ready
        stockfish.onmessage = function (event) {
            console.log('Stockfish:', event.data);
            if (event.data === 'readyok') {
                console.log('Stockfish engine ready');
            }
        };
    } catch (e) {
        console.error('Failed to initialize Stockfish:', e);
    }

    // Update status including FEN and castling rights
    function updateStatus() {
        try {
            const fen = board.fen();
            $('#fenInput').val(fen);
            updateCastlingRights(fen);
        } catch (e) {
            console.error('Error updating status:', e);
        }
    }

    // Update castling rights based on piece positions
    function updateCastlingRights(fen) {
        try {
            const fenParts = fen.split(' ');
            const castlingRights = fenParts[2] || '-';

            $('#whiteOO').prop('checked', castlingRights.includes('K'));
            $('#whiteOOO').prop('checked', castlingRights.includes('Q'));
            $('#blackOO').prop('checked', castlingRights.includes('k'));
            $('#blackOOO').prop('checked', castlingRights.includes('q'));
        } catch (e) {
            console.error('Error updating castling rights:', e);
        }
    }

    // Generate FEN string from current position and settings
    function generateFEN() {
        try {
            const fen = board.fen();
            const fenParts = fen.split(' ');

            // Position
            let newFen = fenParts[0];

            // Turn
            newFen += ' ' + ($('#whiteMove').prop('checked') ? 'w' : 'b');

            // Castling rights
            let castling = '';
            if ($('#whiteOO').prop('checked')) castling += 'K';
            if ($('#whiteOOO').prop('checked')) castling += 'Q';
            if ($('#blackOO').prop('checked')) castling += 'k';
            if ($('#blackOOO').prop('checked')) castling += 'q';
            newFen += ' ' + (castling || '-');

            // En passant, halfmove, and fullmove (default values)
            newFen += ' - 0 1';

            return newFen;
        } catch (e) {
            console.error('Error generating FEN:', e);
            return game.fen(); // fallback to current game position
        }
    }

    // Button event listeners using jQuery
    $('#startPosBtn').on('click', function () {
        try {
            board.start();
            game.reset();
            updateStatus();
        } catch (e) {
            console.error('Error setting start position:', e);
        }
    });

    $('#setFenBtn').on('click', function () {
        try {
            const fen = $('#fenInput').val();
            if (game.validate_fen(fen).valid) {
                board.position(fen);
                game.load(fen);
                updateStatus();
            } else {
                alert('Invalid FEN string');
            }
        } catch (e) {
            console.error('Error setting FEN:', e);
        }
    });

    $('#clearBtn').on('click', function () {
        try {
            board.clear();
            game.clear();
            updateStatus();
        } catch (e) {
            console.error('Error clearing board:', e);
        }
    });

    $('#flipBtn').on('click', function () {
        try {
            board.flip();
        } catch (e) {
            console.error('Error flipping board:', e);
        }
    });



    $('#calculateBtn').on('click', function () {
        try {
            if (!stockfish) {
                console.error('Stockfish not initialized');
                alert('Chess engine not ready. Please try again in a moment.');
                return;
            }
            calculateBestMove();
        } catch (e) {
            console.error('Error calculating best move:', e);
        }
    });

    // Function to calculate best move using Stockfish
    function calculateBestMove() {
        clearInfo();

        const fen = generateFEN();
        console.log('Calculating for position:', fen);

        const thinkTime = parseInt($('#thinkTime').val()) * 1000;

        // Reset Stockfish message handler
        stockfish.onmessage = function (event) {
            let message = event.data;
            console.log('Stockfish:', message);

            if (typeof message === 'object') {
                message = message.data;
            }

            if (message.includes('bestmove')) {
                const parts = message.split(' ');
                const bestMove = parts[1];
                $('#bestMove').val(bestMove);

                if ($('#makeMove').prop('checked')) {
                    const move = game.move({
                        from: bestMove.substring(0, 2),
                        to: bestMove.substring(2, 4),
                        promotion: bestMove.length > 4 ? bestMove[4] : undefined
                    });

                    if (move) {
                        board.position(game.fen());
                        updateStatus();
                    }
                }
            }

            if (message.includes('score cp')) {
                const scoreMatch = message.match(/score cp (-?\d+)/);
                if (scoreMatch) {
                    const score = parseInt(scoreMatch[1]);
                    $('#score').val((score / 100).toFixed(2));
                }
            }

            if (message.includes('depth')) {
                const depthMatch = message.match(/depth (\d+)/);
                if (depthMatch) {
                    $('#depth').val(depthMatch[1]);
                }
            }

            if (message.includes('pv')) {
                const pvMatch = message.match(/pv (.+)/);
                if (pvMatch) {
                    $('#pv').val(pvMatch[1]);
                }
            }
        };

        // Send commands to Stockfish
        stockfish.postMessage('ucinewgame');
        stockfish.postMessage('position fen ' + fen);
        stockfish.postMessage('go movetime ' + thinkTime);
    }

    // Function to clear info display
    function clearInfo() {
        $('#bestMove').val('');
        $('#score').val('');
        $('#depth').val('');
        $('#pv').val('');
    }

    // Initialize board position
    try {
        board.position('start');
        updateStatus();
    } catch (e) {
        console.error('Error initializing board position:', e);
    }

    // Add event listener for FEN input changes
    $('#fenInput').on('change', function () {
        try {
            const fen = $(this).val();
            if (game.validate_fen(fen).valid) {
                board.position(fen);
                game.load(fen);
                updateStatus();
            } else {
                alert('Invalid FEN string');
            }
        } catch (e) {
            console.error('Error handling FEN input change:', e);
        }
    });

    // Make sure the board is properly sized
    $(window).resize(function () {
        try {
            board.resize();
        } catch (e) {
            console.error('Error resizing board:', e);
        }
    });
}); 