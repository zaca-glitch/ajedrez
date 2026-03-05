const boardElement = document.getElementById('myBoard');
const statusElement = document.getElementById('status');
const difficultySelect = document.getElementById('difficulty');
const startBtn = document.getElementById('startBtn');
const undoBtn = document.getElementById('undoBtn');
const nodesElement = document.getElementById('nodes-evaluated');
const timeElement = document.getElementById('time-taken');

let board = null;
const game = new Chess();
let isAITurn = false;
let nodesEvaluated = 0;

// Valores base de las piezas
const pieceValues = {
    p: 100, // Peón
    n: 320, // Caballo
    b: 330, // Alfil
    r: 500, // Torre
    q: 900, // Reina
    k: 20000 // Rey
};

// --- Mapas de calor posicionales (Piece-Square Tables) ---
// Para guiar a la IA hacia el centro y posiciones estratégicas

const pawnEvalWhite = [
    [0, 0, 0, 0, 0, 0, 0, 0],
    [50, 50, 50, 50, 50, 50, 50, 50],
    [10, 10, 20, 30, 30, 20, 10, 10],
    [5, 5, 10, 25, 25, 10, 5, 5],
    [0, 0, 0, 20, 20, 0, 0, 0],
    [5, -5, -10, 0, 0, -10, -5, 5],
    [5, 10, 10, -20, -20, 10, 10, 5],
    [0, 0, 0, 0, 0, 0, 0, 0]
];
const pawnEvalBlack = pawnEvalWhite.slice().reverse();

const knightEval = [
    [-50, -40, -30, -30, -30, -30, -40, -50],
    [-40, -20, 0, 0, 0, 0, -20, -40],
    [-30, 0, 10, 15, 15, 10, 0, -30],
    [-30, 5, 15, 20, 20, 15, 5, -30],
    [-30, 0, 15, 20, 20, 15, 0, -30],
    [-30, 5, 10, 15, 15, 10, 5, -30],
    [-40, -20, 0, 5, 5, 0, -20, -40],
    [-50, -40, -30, -30, -30, -30, -40, -50]
];

const bishopEvalWhite = [
    [-20, -10, -10, -10, -10, -10, -10, -20],
    [-10, 0, 0, 0, 0, 0, 0, -10],
    [-10, 0, 5, 10, 10, 5, 0, -10],
    [-10, 5, 5, 10, 10, 5, 5, -10],
    [-10, 0, 10, 10, 10, 10, 0, -10],
    [-10, 10, 10, 10, 10, 10, 10, -10],
    [-10, 5, 0, 0, 0, 0, 5, -10],
    [-20, -10, -10, -10, -10, -10, -10, -20]
];
const bishopEvalBlack = bishopEvalWhite.slice().reverse();

const rookEvalWhite = [
    [0, 0, 0, 0, 0, 0, 0, 0],
    [5, 10, 10, 10, 10, 10, 10, 5],
    [-5, 0, 0, 0, 0, 0, 0, -5],
    [-5, 0, 0, 0, 0, 0, 0, -5],
    [-5, 0, 0, 0, 0, 0, 0, -5],
    [-5, 0, 0, 0, 0, 0, 0, -5],
    [-5, 0, 0, 0, 0, 0, 0, -5],
    [0, 0, 0, 5, 5, 0, 0, 0]
];
const rookEvalBlack = rookEvalWhite.slice().reverse();

const evalQueen = [
    [-20, -10, -10, -5, -5, -10, -10, -20],
    [-10, 0, 0, 0, 0, 0, 0, -10],
    [-10, 0, 5, 5, 5, 5, 0, -10],
    [-5, 0, 5, 5, 5, 5, 0, -5],
    [0, 0, 5, 5, 5, 5, 0, -5],
    [-10, 5, 5, 5, 5, 5, 0, -10],
    [-10, 0, 5, 0, 0, 0, 0, -10],
    [-20, -10, -10, -5, -5, -10, -10, -20]
];

const kingEvalWhite = [
    [-30, -40, -40, -50, -50, -40, -40, -30],
    [-30, -40, -40, -50, -50, -40, -40, -30],
    [-30, -40, -40, -50, -50, -40, -40, -30],
    [-30, -40, -40, -50, -50, -40, -40, -30],
    [-20, -30, -30, -40, -40, -30, -30, -20],
    [-10, -20, -20, -20, -20, -20, -20, -10],
    [20, 20, 0, 0, 0, 0, 20, 20],
    [20, 30, 10, 0, 0, 10, 30, 20]
];
const kingEvalBlack = kingEvalWhite.slice().reverse();

// 1. EVALUAR EL TABLERO (¿Quién va ganando?)
function evaluateBoard(gameModel) {
    let totalEvaluation = 0;
    const currentBoard = gameModel.board();
    for (let i = 0; i < 8; i++) {
        for (let j = 0; j < 8; j++) {
            totalEvaluation += getPieceValue(currentBoard[i][j], i, j);
        }
    }
    return totalEvaluation;
}

function getPieceValue(piece, x, y) {
    if (piece === null) return 0;

    let isWhite = piece.color === 'w';
    let value = pieceValues[piece.type];

    // Sumar el valor de la posición actual de la pieza según su color
    switch (piece.type) {
        case 'p': value += isWhite ? pawnEvalWhite[x][y] : pawnEvalBlack[x][y]; break;
        case 'r': value += isWhite ? rookEvalWhite[x][y] : rookEvalBlack[x][y]; break;
        case 'n': value += knightEval[x][y]; break;
        case 'b': value += isWhite ? bishopEvalWhite[x][y] : bishopEvalBlack[x][y]; break;
        case 'q': value += evalQueen[x][y]; break;
        case 'k': value += isWhite ? kingEvalWhite[x][y] : kingEvalBlack[x][y]; break;
    }

    return isWhite ? value : -value;
}

// 2. ALGORITMO MINIMAX CON PODA ALFA-BETA
// Calcula unos turnos en el futuro para ver la mejor jugada
function minimax(gameModel, depth, alpha, beta, isMaximizingPlayer) {
    nodesEvaluated++;

    // Si llegamos a la profundidad límite o el juego terminó
    if (depth === 0 || gameModel.game_over()) {
        return evaluateBoard(gameModel);
    }

    const potentialMoves = gameModel.moves();

    if (isMaximizingPlayer) {
        let bestVal = -Infinity;
        for (let i = 0; i < potentialMoves.length; i++) {
            gameModel.move(potentialMoves[i]);
            bestVal = Math.max(bestVal, minimax(gameModel, depth - 1, alpha, beta, !isMaximizingPlayer));
            gameModel.undo();
            alpha = Math.max(alpha, bestVal);
            if (beta <= alpha) break; // Poda (no hace falta revisar esta rama)
        }
        return bestVal;
    } else {
        let bestVal = Infinity;
        for (let i = 0; i < potentialMoves.length; i++) {
            gameModel.move(potentialMoves[i]);
            bestVal = Math.min(bestVal, minimax(gameModel, depth - 1, alpha, beta, !isMaximizingPlayer));
            gameModel.undo();
            beta = Math.min(beta, bestVal);
            if (beta <= alpha) break; // Poda
        }
        return bestVal;
    }
}

// 3. DETERMINAR EL MEJOR MOVIMIENTO PARA LA IA (Negras)
function getBestMove(gameModel, depth) {
    const potentialMoves = gameModel.moves();
    let bestMove = null;
    let bestValue = Infinity; // La IA juega con Negras (Minimizando el valor del tablero)

    // Mezclar movimientos para que la IA no juegue siempre idéntico en aperturas
    potentialMoves.sort(() => Math.random() - 0.5);

    // Iterar sobre cada movimiento posible
    for (let i = 0; i < potentialMoves.length; i++) {
        const move = potentialMoves[i];
        gameModel.move(move);

        // Simular el movimiento y llamar a minimax
        // El siguiente turno es del jugador (Blancas -> Maximizando)
        const boardValue = minimax(gameModel, depth - 1, -Infinity, Infinity, true);
        gameModel.undo();

        // Si encontramos un movimiento mejor, lo guardamos
        if (boardValue < bestValue) {
            bestValue = boardValue;
            bestMove = move;
        }
    }

    return bestMove || potentialMoves[0];
}

// 4. EJECUTAR EL MOVIMIENTO
function makeAIMove() {
    if (game.game_over()) return;

    statusElement.innerHTML = "La IA está pensando... <span style='font-size:20px'>🤔</span>";
    isAITurn = true;
    nodesEvaluated = 0;

    // La profundidad depende de la dificultad elegida (1, 2 o 3 turnos vista)
    const depth = parseInt(difficultySelect.value);

    const startTime = new Date().getTime();

    // setTimeout sirve para permitir que primero se dibuje "Pensando..." en la pantalla
    // antes de que el procesador quede bloqueado calculando los movimientos.
    setTimeout(() => {
        const bestMove = getBestMove(game, depth);
        const endTime = new Date().getTime();

        game.move(bestMove);
        board.position(game.fen());

        nodesElement.innerText = nodesEvaluated;
        timeElement.innerText = ((endTime - startTime) / 1000).toFixed(2);

        isAITurn = false;
        updateStatus();
    }, 50);
}

// --- LIBRERÍA CHESSBOARD.JS ---
// Permite arrastrar piezas en la pantalla

const onDragStart = (source, piece, position, orientation) => {
    // No permitir mover si terminó, si está pensando la IA o si tocas las negras
    if (game.game_over() || isAITurn || piece.search(/^b/) !== -1) {
        return false;
    }
};

const onDrop = (source, target) => {
    // Intentar mover la pieza
    const move = game.move({
        from: source,
        to: target,
        promotion: 'q' // Si un peón llega al final, siempre será reina por defecto
    });

    // Si es movimiento ilegal, regresar pieza a su sitio
    if (move === null) return 'snapback';

    updateStatus();

    // Turno válido, la IA piensa su movimiento
    window.setTimeout(makeAIMove, 250);
};

// Actualizar posición de las piezas al terminar animación (evita bugs visuales)
const onSnapEnd = () => {
    board.position(game.fen());
};

// --- ESTADO DEL JUEGO ---
function updateStatus() {
    let statusHTML = '';
    let moveColor = game.turn() === 'b' ? 'Negras' : 'Blancas';

    if (game.in_checkmate()) {
        statusHTML = `¡Jaque Mate! Ganan las <span style="color:#ff3366">${moveColor === 'Blancas' ? 'Negras' : 'Blancas'}</span>.`;
    } else if (game.in_draw()) {
        statusHTML = 'Empate (Tablas).';
    } else {
        statusHTML = `Tu Turno (Blancas)`;
        if (game.in_check()) {
            statusHTML += ' - <span style="color: #ff3366">¡Jaque!</span>';
        }
    }
    statusElement.innerHTML = statusHTML;
}

// Configuración inicial del tablero visual
const config = {
    draggable: true,
    position: 'start',
    onDragStart: onDragStart,
    onDrop: onDrop,
    onSnapEnd: onSnapEnd,
    // Descarga las imágenes de las piezas desde la URL oficial de chessboardjs
    pieceTheme: 'https://chessboardjs.com/img/chesspieces/wikipedia/{piece}.png'
};

board = Chessboard('myBoard', config);
updateStatus();

// --- BOTONES ---
startBtn.addEventListener('click', () => {
    game.reset();
    board.start();
    isAITurn = false;
    updateStatus();
    nodesElement.innerText = '0';
    timeElement.innerText = '0';
});

undoBtn.addEventListener('click', () => {
    if (!isAITurn) {
        game.undo(); // Deshace la jugada de la IA
        game.undo(); // Deshace tu jugada
        board.position(game.fen());
        updateStatus();
    }
});
