
const cells = document.querySelectorAll(".cell");
const statusText = document.getElementById("status");

const humanScore = document.getElementById("humanScore");
const aiScore = document.getElementById("aiScore");
const drawScore = document.getElementById("drawScore");

let board = Array(9).fill("");
let gameOver = false;
let humanTurn = true;

let scores = {
    human: 0,
    ai: 0,
    draw: 0
};

const HUMAN = "X";
const AI = "O";

const winningCombinations = [
    [0, 1, 2],
    [3, 4, 5],
    [6, 7, 8],
    [0, 3, 6],
    [1, 4, 7],
    [2, 5, 8],
    [0, 4, 8],
    [2, 4, 6]
];

// Check winner
function checkWinner(state) {
    for (let combination of winningCombinations) {
        const [a, b, c] = combination;

        if (
            state[a] &&
            state[a] === state[b] &&
            state[b] === state[c]
        ) {
            return state[a];
        }
    }

    return null;
}

// Check whether board is full
function isDraw(state) {
    return state.every(cell => cell !== "");
}

// Minimax with Alpha-Beta Pruning
function minimax(state, depth, isMaximizing, alpha, beta) {

    const winner = checkWinner(state);

    if (winner === AI) return 10 - depth;
    if (winner === HUMAN) return depth - 10;
    if (isDraw(state)) return 0;

    if (isMaximizing) {
        let bestScore = -Infinity;

        for (let i = 0; i < 9; i++) {
            if (state[i] === "") {
                state[i] = AI;

                const score = minimax(
                    state, depth + 1, false, alpha, beta
                );

                state[i] = "";

                bestScore = Math.max(bestScore, score);
                alpha = Math.max(alpha, bestScore);

                if (beta <= alpha) break;
            }
        }

        return bestScore;

    } else {
        let bestScore = Infinity;

        for (let i = 0; i < 9; i++) {
            if (state[i] === "") {
                state[i] = HUMAN;

                const score = minimax(
                    state, depth + 1, true, alpha, beta
                );

                state[i] = "";

                bestScore = Math.min(bestScore, score);
                beta = Math.min(beta, bestScore);

                if (beta <= alpha) break;
            }
        }

        return bestScore;
    }
}

// Find best move for AI
function findBestMove() {
    let bestScore = -Infinity;
    let bestMove = -1;

    for (let i = 0; i < 9; i++) {
        if (board[i] === "") {
            board[i] = AI;

            const score = minimax(
                board, 0, false, -Infinity, Infinity
            );

            board[i] = "";

            if (score > bestScore) {
                bestScore = score;
                bestMove = i;
            }
        }
    }

    return bestMove;
}

// Human move
function handleHumanMove(event) {
    const index = Number(event.target.dataset.index);

    if (!humanTurn || gameOver || board[index] !== "") {
        return;
    }

    board[index] = HUMAN;
    updateBoard();

    if (checkGameEnd()) return;

    humanTurn = false;
    statusText.textContent = "AI is thinking...";

    setTimeout(makeAIMove, 300);
}

// AI move
function makeAIMove() {
    if (gameOver) return;

    const bestMove = findBestMove();

    if (bestMove !== -1) {
        board[bestMove] = AI;
    }

    updateBoard();

    if (checkGameEnd()) return;

    humanTurn = true;
    statusText.textContent = "Your Turn (X)";
}

// Check game result
function checkGameEnd() {
    const winner = checkWinner(board);

    if (winner) {
        gameOver = true;

        if (winner === AI) {
            scores.ai++;
            statusText.textContent = "AI Wins! 🤖";
        } else {
            scores.human++;
            statusText.textContent = "You Win! 🎉";
        }

        updateScores();
        return true;
    }

    if (isDraw(board)) {
        gameOver = true;
        scores.draw++;

        statusText.textContent = "It's a Draw! 🤝";
        updateScores();

        return true;
    }

    return false;
}

// Update board UI
function updateBoard() {
    cells.forEach((cell, index) => {
        cell.textContent = board[index];
        cell.disabled = board[index] !== "" || gameOver;

        cell.style.color =
            board[index] === HUMAN ? "#00d9ff" : "#ff6688";
    });
}

// Update scores
function updateScores() {
    humanScore.textContent = scores.human;
    aiScore.textContent = scores.ai;
    drawScore.textContent = scores.draw;
}

// Restart game
function restartGame() {
    board = Array(9).fill("");
    gameOver = false;
    humanTurn = true;

    cells.forEach(cell => {
        cell.textContent = "";
        cell.disabled = false;
    });

    statusText.textContent = "Your Turn (X)";
}

// Event listeners
cells.forEach(cell => {
    cell.addEventListener("click", handleHumanMove);
});

document.getElementById("restart")
    .addEventListener("click", restartGame);
