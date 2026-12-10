const boardEl = document.getElementById("board");
const ultimateEl = document.getElementById("ultimateBoard");
const statusEl = document.getElementById("status");
const scoreXEl = document.getElementById("scoreX");
const scoreOEl = document.getElementById("scoreO");
const scoreDrawEl = document.getElementById("scoreDraw");
const pvpBtn = document.getElementById("pvpBtn");
const aiBtn = document.getElementById("aiBtn");
const ultBtn = document.getElementById("ultBtn");
const difficultyRow = document.getElementById("difficultyRow");
const newRoundBtn = document.getElementById("newRoundBtn");
const resetAllBtn = document.getElementById("resetAllBtn");
const diffBtns = Array.from(document.querySelectorAll(".diff-btn"));

const winPatterns = [
  [0, 1, 2],
  [3, 4, 5],
  [6, 7, 8],
  [0, 3, 6],
  [1, 4, 7],
  [2, 5, 8],
  [0, 4, 8],
  [2, 4, 6]
];

let board = Array(9).fill("");
let currentPlayer = "X";
let gameOver = false;
let mode = "pvp"; // "pvp" | "ai" | "ultimate"
let difficulty = "medium"; // "easy" | "medium" | "impossible"
let aiTimer = null;
let winningLine = null;

// Ultimate Tic-Tac-Toe state (9 mini boards, each 9 cells)
let ultBoards = Array.from({ length: 9 }, () => Array(9).fill(""));
let ultWinners = Array(9).fill(""); // "", "X", "O" or "D" (drawn board)
let activeBoard = -1; // board the current player must play in (-1 = any)
let metaLine = null;

const scores = {
  X: 0,
  O: 0,
  draw: 0
};

// Persist scores + mode + difficulty (+ ultimate game) in localStorage
const SCORE_KEY = "ticTacToeScoresV1";
const MODE_KEY = "ticTacToeModeV1";
const DIFF_KEY = "ticTacToeDifficultyV1";
const ULT_KEY = "ticTacToeUltimateV1";

function saveScores() {
  try {
    localStorage.setItem(SCORE_KEY, JSON.stringify(scores));
    localStorage.setItem(MODE_KEY, mode);
    localStorage.setItem(DIFF_KEY, difficulty);
  } catch (e) { /* storage unavailable — scores still work in-memory */ }
}

function saveUltimate() {
  try {
    localStorage.setItem(ULT_KEY, JSON.stringify({
      boards: ultBoards,
      winners: ultWinners,
      active: activeBoard,
      current: currentPlayer,
      gameOver: gameOver,
    }));
  } catch (e) {}
}

function loadScores() {
  try {
    const saved = JSON.parse(localStorage.getItem(SCORE_KEY) || "null");
    if (saved) {
      scores.X = saved.X || 0;
      scores.O = saved.O || 0;
      scores.draw = saved.draw || 0;
    }
    const savedMode = localStorage.getItem(MODE_KEY);
    if (["pvp", "ai", "ultimate"].includes(savedMode)) mode = savedMode;
    const savedDiff = localStorage.getItem(DIFF_KEY);
    if (["easy", "medium", "impossible"].includes(savedDiff)) difficulty = savedDiff;
  } catch (e) { /* fall back to defaults */ }
}

function loadUltimate() {
  try {
    const saved = JSON.parse(localStorage.getItem(ULT_KEY) || "null");
    if (!saved || !Array.isArray(saved.boards) || saved.boards.length !== 9) return false;
    if (!saved.boards.every((b) => Array.isArray(b) && b.length === 9)) return false;
    ultBoards = saved.boards;
    ultWinners = Array.isArray(saved.winners) ? saved.winners : Array(9).fill("");
    activeBoard = typeof saved.active === "number" ? saved.active : -1;
    currentPlayer = saved.current === "O" ? "O" : "X";
    gameOver = Boolean(saved.gameOver);
    return true;
  } catch (e) {
    return false;
  }
}

function updateStatus(text) {
  statusEl.textContent = text;
}

function updateScore() {
  scoreXEl.textContent = String(scores.X);
  scoreOEl.textContent = String(scores.O);
  scoreDrawEl.textContent = String(scores.draw);
}

function getWinningLine(state) {
  for (const [a, b, c] of winPatterns) {
    if (state[a] && state[a] === state[b] && state[b] === state[c]) {
      return [a, b, c];
    }
  }
  return null;
}

function isBoardFull(state) {
  return state.every((cell) => cell !== "");
}

function launchConfetti() {
  if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
  const canvas = document.createElement("canvas");
  canvas.className = "confetti-canvas";
  canvas.width = window.innerWidth;
  canvas.height = window.innerHeight;
  document.body.appendChild(canvas);
  const ctx = canvas.getContext("2d");
  const colors = ["#f04b22", "#ff7a45", "#7dd3fc", "#ffffff", "#fbbf24"];
  const parts = Array.from({ length: 90 }, (_, i) => ({
    x: window.innerWidth / 2 + (Math.random() - 0.5) * 240,
    y: window.innerHeight * 0.35,
    vx: (Math.random() - 0.5) * 9,
    vy: -Math.random() * 9 - 3,
    w: 6 + Math.random() * 7,
    h: 8 + Math.random() * 8,
    c: colors[i % colors.length],
    r: Math.random() * Math.PI,
    vr: (Math.random() - 0.5) * 0.25,
  }));
  const t0 = performance.now();
  (function frame(now) {
    const elapsed = now - t0;
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    const alpha = elapsed > 700 ? Math.max(0, 1 - (elapsed - 700) / 300) : 1;
    for (const p of parts) {
      p.vy += 0.22;
      p.x += p.vx;
      p.y += p.vy;
      p.r += p.vr;
      ctx.save();
      ctx.globalAlpha = alpha;
      ctx.translate(p.x, p.y);
      ctx.rotate(p.r);
      ctx.fillStyle = p.c;
      ctx.fillRect(-p.w / 2, -p.h / 2, p.w, p.h);
      ctx.restore();
    }
    if (elapsed < 1000) requestAnimationFrame(frame);
    else canvas.remove();
  })(t0);
}

/* ---------------- Classic board ---------------- */

function renderBoard() {
  boardEl.innerHTML = "";
  const isAiTurn = mode === "ai" && currentPlayer === "O" && !gameOver;

  board.forEach((value, index) => {
    const btn = document.createElement("button");
    btn.type = "button";
    btn.className = "cell";
    btn.dataset.index = String(index);
    if (winningLine && winningLine.includes(index)) {
      btn.classList.add("win");
    }
    if (value) btn.classList.add("filled", value.toLowerCase());

    btn.textContent = value;
    btn.disabled = gameOver || value !== "" || isAiTurn;
    btn.setAttribute("aria-label", `Cell ${index + 1}, ${value || "empty"}`);
    btn.addEventListener("click", () => handleMove(index));

    boardEl.appendChild(btn);
  });
}

function endRound(winner, line) {
  gameOver = true;
  winningLine = line || null;

  if (aiTimer) {
    clearTimeout(aiTimer);
    aiTimer = null;
  }

  if (winner === "X" || winner === "O") {
    scores[winner] += 1;
    updateStatus(mode === "ai" && winner === "O" ? "Computer wins!" : `Player ${winner} wins!`);
    launchConfetti();
  } else {
    scores.draw += 1;
    updateStatus("Draw!");
  }

  updateScore();
  saveScores();
  renderBoard();
}

function switchTurn() {
  currentPlayer = currentPlayer === "X" ? "O" : "X";
  updateStatus(mode === "ai" && currentPlayer === "O" ? "Computer turn..." : `Player ${currentPlayer} Turn`);
  renderBoard();
}

function handleMove(index) {
  if (gameOver || board[index] !== "") return;
  if (mode === "ai" && currentPlayer === "O") return;

  board[index] = currentPlayer;

  const line = getWinningLine(board);
  if (line) {
    endRound(currentPlayer, line);
    return;
  }

  if (isBoardFull(board)) {
    endRound(null, null);
    return;
  }

  switchTurn();

  if (mode === "ai" && currentPlayer === "O" && !gameOver) {
    aiTimer = window.setTimeout(() => {
      aiTimer = null;
      aiMove();
    }, 220);
  }
}

function minimax(state, player, depth = 0, alpha = -Infinity, beta = Infinity) {
  const line = getWinningLine(state);
  if (line) {
    const winner = state[line[0]];
    if (winner === "O") return { score: 10 - depth };
    if (winner === "X") return { score: depth - 10 };
  }

  if (isBoardFull(state)) {
    return { score: 0 };
  }

  const moves = state
    .map((cell, i) => (cell === "" ? i : -1))
    .filter((i) => i !== -1);

  let bestIndex = moves[0];

  if (player === "O") {
    let bestScore = -Infinity;
    for (const idx of moves) {
      state[idx] = "O";
      const result = minimax(state, "X", depth + 1, alpha, beta);
      state[idx] = "";

      if (result.score > bestScore) {
        bestScore = result.score;
        bestIndex = idx;
      }

      alpha = Math.max(alpha, bestScore);
      if (beta <= alpha) break;
    }
    return { score: bestScore, index: bestIndex };
  }

  let bestScore = Infinity;
  for (const idx of moves) {
    state[idx] = "X";
    const result = minimax(state, "O", depth + 1, alpha, beta);
    state[idx] = "";

    if (result.score < bestScore) {
      bestScore = result.score;
      bestIndex = idx;
    }

    beta = Math.min(beta, bestScore);
    if (beta <= alpha) break;
  }
  return { score: bestScore, index: bestIndex };
}

/* Win if possible, block the opponent, take centre, then a corner. */
function heuristicBestMove(state, player) {
  const opponent = player === "O" ? "X" : "O";
  const moves = state
    .map((cell, i) => (cell === "" ? i : -1))
    .filter((i) => i !== -1);
  if (!moves.length) return -1;

  for (const mark of [player, opponent]) {
    for (const idx of moves) {
      state[idx] = mark;
      const wins = Boolean(getWinningLine(state));
      state[idx] = "";
      if (wins) return idx;
    }
  }
  if (state[4] === "") return 4;
  const corner = [0, 2, 6, 8].find((i) => state[i] === "");
  return corner === undefined ? moves[0] : corner;
}

function aiMove() {
  if (gameOver || mode !== "ai" || currentPlayer !== "O") return;
  const moves = board
    .map((cell, i) => (cell === "" ? i : -1))
    .filter((i) => i !== -1);
  if (!moves.length) return;

  let idx;
  if (difficulty === "impossible") {
    idx = minimax(board.slice(), "O").index;
  } else {
    const mistakeChance = difficulty === "easy" ? 0.55 : 0.3;
    idx = Math.random() < mistakeChance
      ? moves[Math.floor(Math.random() * moves.length)]
      : heuristicBestMove(board.slice(), "O");
  }
  if (typeof idx !== "number" || idx < 0) idx = moves[0];

  board[idx] = "O";

  const line = getWinningLine(board);
  if (line) {
    endRound("O", line);
    return;
  }

  if (isBoardFull(board)) {
    endRound(null, null);
    return;
  }

  switchTurn();
}

/* ---------------- Ultimate Tic-Tac-Toe ---------------- */

function resetUltimateState() {
  ultBoards = Array.from({ length: 9 }, () => Array(9).fill(""));
  ultWinners = Array(9).fill("");
  activeBoard = -1;
  metaLine = null;
  try { localStorage.removeItem(ULT_KEY); } catch (e) {}
}

function ultimateStatusText() {
  if (gameOver) return statusEl.textContent;
  return activeBoard === -1
    ? `Player ${currentPlayer} Turn — play in any board`
    : `Player ${currentPlayer} Turn — play in board ${activeBoard + 1}`;
}

function renderUltimate() {
  ultimateEl.innerHTML = "";

  ultBoards.forEach((mini, b) => {
    const wrap = document.createElement("div");
    wrap.className = "mini-board";
    wrap.dataset.board = String(b);
    if (!gameOver && activeBoard === b) wrap.classList.add("active-board");
    if (metaLine && metaLine.includes(b)) wrap.classList.add("meta-win");
    if (ultWinners[b] === "X") wrap.classList.add("won-x");
    if (ultWinners[b] === "O") wrap.classList.add("won-o");

    const label = document.createElement("span");
    label.className = "mini-label";
    label.textContent = String(b + 1);
    wrap.appendChild(label);

    mini.forEach((value, c) => {
      const btn = document.createElement("button");
      btn.type = "button";
      btn.className = "mini-cell";
      if (value) btn.classList.add("filled", value.toLowerCase());
      btn.textContent = value;
      btn.disabled =
        gameOver || ultWinners[b] !== "" || value !== "" ||
        (activeBoard !== -1 && activeBoard !== b);
      btn.setAttribute("aria-label", `Board ${b + 1}, cell ${c + 1}, ${value || "empty"}`);
      btn.addEventListener("click", () => handleUltimateMove(b, c));
      wrap.appendChild(btn);
    });

    ultimateEl.appendChild(wrap);
  });
}

function endUltimate(winner) {
  gameOver = true;
  if (winner === "X" || winner === "O") {
    scores[winner] += 1;
    updateStatus(`Player ${winner} wins Ultimate Tic Tac Toe!`);
    launchConfetti();
  } else {
    scores.draw += 1;
    updateStatus("Ultimate game is a draw!");
  }
  updateScore();
  saveScores();
  renderUltimate();
  saveUltimate();
}

function handleUltimateMove(b, c) {
  if (gameOver || mode !== "ultimate") return;
  if (ultWinners[b] || ultBoards[b][c] !== "") return;
  if (activeBoard !== -1 && b !== activeBoard) return;

  const mover = currentPlayer;
  ultBoards[b][c] = mover;

  let wonBoardMsg = "";
  const miniLine = getWinningLine(ultBoards[b]);
  if (miniLine) {
    ultWinners[b] = mover;
    wonBoardMsg = `Player ${mover} wins board ${b + 1}! `;
  } else if (isBoardFull(ultBoards[b])) {
    ultWinners[b] = "D";
  }

  const line = getWinningLine(ultWinners);
  const metaWinner = line && (ultWinners[line[0]] === "X" || ultWinners[line[0]] === "O")
    ? ultWinners[line[0]]
    : null;
  if (metaWinner) {
    metaLine = line;
    endUltimate(metaWinner);
    return;
  }

  if (ultWinners.every((w) => w !== "")) {
    endUltimate(null);
    return;
  }

  currentPlayer = mover === "X" ? "O" : "X";
  activeBoard = !ultWinners[c] && !isBoardFull(ultBoards[c]) ? c : -1;
  updateStatus(wonBoardMsg + ultimateStatusText());
  renderUltimate();
  saveUltimate();
}

/* ---------------- Mode / difficulty / resets ---------------- */

function setActiveModeButton() {
  pvpBtn.classList.toggle("active", mode === "pvp");
  aiBtn.classList.toggle("active", mode === "ai");
  ultBtn.classList.toggle("active", mode === "ultimate");
}

function setDifficultyButtons() {
  diffBtns.forEach((btn) => {
    btn.classList.toggle("active", btn.dataset.diff === difficulty);
  });
}

function applyModeVisibility() {
  difficultyRow.hidden = mode !== "ai";
  boardEl.hidden = mode === "ultimate";
  ultimateEl.hidden = mode !== "ultimate";
}

function resetBoard() {
  if (aiTimer) {
    clearTimeout(aiTimer);
    aiTimer = null;
  }

  if (mode === "ultimate") {
    resetUltimateState();
    currentPlayer = "X";
    gameOver = false;
    updateStatus(ultimateStatusText());
    renderUltimate();
    saveUltimate();
    return;
  }

  board = Array(9).fill("");
  currentPlayer = "X";
  gameOver = false;
  winningLine = null;

  updateStatus("Player X Turn");
  renderBoard();
}

function resetAll() {
  scores.X = 0;
  scores.O = 0;
  scores.draw = 0;
  updateScore();
  saveScores();
  resetBoard();
}

function setMode(nextMode) {
  mode = nextMode;
  setActiveModeButton();
  applyModeVisibility();
  saveScores();
  resetBoard();
}

function setDifficulty(next) {
  difficulty = next;
  setDifficultyButtons();
  saveScores();
}

pvpBtn.addEventListener("click", () => setMode("pvp"));
aiBtn.addEventListener("click", () => setMode("ai"));
ultBtn.addEventListener("click", () => setMode("ultimate"));
diffBtns.forEach((btn) => {
  btn.addEventListener("click", () => setDifficulty(btn.dataset.diff));
});
newRoundBtn.addEventListener("click", resetBoard);
resetAllBtn.addEventListener("click", resetAll);

/* Keyboard play: arrows move focus, 1-9 plays a cell in Classic mode */
boardEl.addEventListener("keydown", (e) => {
  const btn = e.target.closest(".cell");
  if (!btn) return;
  const idx = Number(btn.dataset.index);
  let target = -1;
  if (e.key === "ArrowRight" && idx % 3 < 2) target = idx + 1;
  else if (e.key === "ArrowLeft" && idx % 3 > 0) target = idx - 1;
  else if (e.key === "ArrowDown" && idx < 6) target = idx + 3;
  else if (e.key === "ArrowUp" && idx > 2) target = idx - 3;
  if (target >= 0) {
    e.preventDefault();
    const t = boardEl.children[target];
    if (t) t.focus();
  }
});

document.addEventListener("keydown", (e) => {
  if (mode === "ultimate" || gameOver) return;
  if (e.metaKey || e.ctrlKey || e.altKey) return;
  const tag = document.activeElement ? document.activeElement.tagName : "";
  if (tag === "INPUT" || tag === "TEXTAREA") return;
  if (e.key >= "1" && e.key <= "9") handleMove(Number(e.key) - 1);
});

/* ---------------- Init ---------------- */
loadScores();
setActiveModeButton();
setDifficultyButtons();
applyModeVisibility();
updateScore();

if (mode === "ultimate" && loadUltimate()) {
  if (!gameOver) updateStatus(ultimateStatusText());
  renderUltimate();
} else {
  renderBoard();
}
