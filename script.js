const cells = Array.from(document.querySelectorAll(".cell"));
const statusText = document.getElementById("status");
const resetButton = document.getElementById("reset-button");
const newRoundButton = document.getElementById("new-round-button");
const clearScoreButton = document.getElementById("clear-score-button");
const modeButtons = Array.from(document.querySelectorAll(".mode-button"));
const scoreNodes = {
  X: document.getElementById("x-score"),
  O: document.getElementById("o-score"),
  draw: document.getElementById("draw-score"),
};

const winningLines = [
  [0, 1, 2],
  [3, 4, 5],
  [6, 7, 8],
  [0, 3, 6],
  [1, 4, 7],
  [2, 5, 8],
  [0, 4, 8],
  [2, 4, 6],
];

let board = Array(9).fill("");
let currentPlayer = "X";
let gameMode = "friend";
let gameOver = false;
let aiTimer = null;
let scores = {
  X: 0,
  O: 0,
  draw: 0,
};

function handleCellClick(event) {
  const index = Number(event.currentTarget.dataset.index);

  if (gameOver || board[index] || (gameMode === "ai" && currentPlayer === "O")) {
    return;
  }

  playMove(index, currentPlayer);

  if (!gameOver && gameMode === "ai" && currentPlayer === "O") {
    statusText.textContent = "AI is thinking...";
    aiTimer = window.setTimeout(playAiMove, 420);
  }
}

function playMove(index, player) {
  board[index] = player;
  renderBoard();

  const result = getGameResult(board);

  if (result.winner) {
    finishGame(result.winner, result.line);
    return;
  }

  if (result.draw) {
    finishGame("draw");
    return;
  }

  currentPlayer = player === "X" ? "O" : "X";
  statusText.textContent = gameMode === "ai" && currentPlayer === "O"
    ? "AI's turn"
    : `Player ${currentPlayer}'s turn`;
  renderBoard();
}

function playAiMove() {
  aiTimer = null;

  if (gameOver) {
    return;
  }

  const bestMove = findBestMove();
  playMove(bestMove, "O");
}

function findBestMove() {
  const emptyIndexes = board
    .map((value, index) => value ? null : index)
    .filter((index) => index !== null);

  for (const index of emptyIndexes) {
    const copy = [...board];
    copy[index] = "O";
    if (getGameResult(copy).winner === "O") {
      return index;
    }
  }

  for (const index of emptyIndexes) {
    const copy = [...board];
    copy[index] = "X";
    if (getGameResult(copy).winner === "X") {
      return index;
    }
  }

  if (!board[4]) {
    return 4;
  }

  const corners = [0, 2, 6, 8].filter((index) => !board[index]);
  if (corners.length) {
    return corners[Math.floor(Math.random() * corners.length)];
  }

  return emptyIndexes[Math.floor(Math.random() * emptyIndexes.length)];
}

function getGameResult(squares) {
  for (const line of winningLines) {
    const [a, b, c] = line;
    if (squares[a] && squares[a] === squares[b] && squares[a] === squares[c]) {
      return {
        winner: squares[a],
        line,
        draw: false,
      };
    }
  }

  return {
    winner: null,
    line: [],
    draw: squares.every(Boolean),
  };
}

function finishGame(winner, line = []) {
  gameOver = true;

  if (winner === "draw") {
    scores.draw += 1;
    statusText.textContent = "It's a draw";
  } else {
    scores[winner] += 1;
    line.forEach((index) => cells[index].classList.add("win"));
    statusText.textContent = gameMode === "ai" && winner === "O"
      ? "AI wins this round"
      : `Player ${winner} wins`;
  }

  renderScores();
  cells.forEach((cell) => {
    cell.disabled = true;
  });
}

function renderBoard() {
  cells.forEach((cell, index) => {
    cell.textContent = board[index];
    cell.classList.toggle("o", board[index] === "O");
    cell.disabled = Boolean(board[index]) || gameOver || (gameMode === "ai" && currentPlayer === "O");
  });
}

function renderScores() {
  scoreNodes.X.textContent = scores.X;
  scoreNodes.O.textContent = scores.O;
  scoreNodes.draw.textContent = scores.draw;
}

function resetRound() {
  clearPendingAiMove();
  board = Array(9).fill("");
  currentPlayer = "X";
  gameOver = false;
  statusText.textContent = "Player X's turn";
  cells.forEach((cell) => {
    cell.classList.remove("win", "o");
  });
  renderBoard();
}

function clearScore() {
  scores = {
    X: 0,
    O: 0,
    draw: 0,
  };
  renderScores();
  resetRound();
}

function setMode(nextMode) {
  clearPendingAiMove();
  gameMode = nextMode;
  modeButtons.forEach((button) => {
    button.classList.toggle("active", button.dataset.mode === nextMode);
  });
  resetRound();
}

function clearPendingAiMove() {
  if (aiTimer) {
    window.clearTimeout(aiTimer);
    aiTimer = null;
  }
}

cells.forEach((cell) => {
  cell.addEventListener("click", handleCellClick);
});

modeButtons.forEach((button) => {
  button.addEventListener("click", () => setMode(button.dataset.mode));
});

resetButton.addEventListener("click", resetRound);
newRoundButton.addEventListener("click", resetRound);
clearScoreButton.addEventListener("click", clearScore);

renderBoard();
renderScores();
