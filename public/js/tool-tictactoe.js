const LINES = [
  [0,1,2],[3,4,5],[6,7,8],
  [0,3,6],[1,4,7],[2,5,8],
  [0,4,8],[2,4,6],
];

function checkWin(board) {
  for (const [a, b, c] of LINES) {
    if (board[a] && board[a] === board[b] && board[a] === board[c]) return [a, b, c];
  }
  return null;
}

export function renderTicTacToeTool(root) {
  let vsAi = true;
  let qX = [];
  let qO = [];
  let turn = "X";
  let winLine = null;
  let score = { X: 0, O: 0 };

  root.innerHTML = `
    <div class="tool-header">
      <div>
        <h1>⭕ Infinite Tic-Tac-Toe (No Draws)</h1>
        <p class="tool-sub">Max 3 pieces each — place a 4th and your oldest piece vanishes! Zero dead games.</p>
      </div>
    </div>

    <div class="panel" style="text-align:center;">
      <div class="chip-row" style="justify-content:center;margin-bottom:12px;" role="group" aria-label="Game mode">
        <button type="button" class="chip active" aria-pressed="true" id="tttAiBtn">🤖 vs Computer</button>
        <button type="button" class="chip" aria-pressed="false" id="ttt2pBtn">👥 2 Players (Same Phone)</button>
      </div>

      <div class="stat-bar" id="tttStatus" style="justify-content:center;margin-bottom:14px;"></div>

      <div id="tttBoard" style="display:grid;grid-template-columns:repeat(3,minmax(0,96px));gap:10px;justify-content:center;margin:0 auto 16px;"></div>

      <div class="btn-row" style="justify-content:center;">
        <button type="button" class="btn btn-primary" id="tttNewBtn">↻ New Round</button>
        <button type="button" class="btn" id="tttResetScore">Reset Score</button>
      </div>
    </div>
  `;

  const boardEl = root.querySelector("#tttBoard");
  const statusEl = root.querySelector("#tttStatus");

  function buildBoard(qx = qX, qo = qO) {
    const b = Array(9).fill("");
    qx.forEach((i) => { b[i] = "X"; });
    qo.forEach((i) => { b[i] = "O"; });
    return b;
  }

  function simMove(qx, qo, player, cell) {
    const nx = [...qx];
    const no = [...qo];
    const q = player === "X" ? nx : no;
    if (q.length >= 3) q.shift();
    q.push(cell);
    return [nx, no];
  }

  function pickAiMove() {
    const b = buildBoard();
    const empties = b.map((v, i) => (v ? -1 : i)).filter((i) => i >= 0);
    // 1. Win immediately
    for (const c of empties) {
      const [nx, no] = simMove(qX, qO, "O", c);
      if (checkWin(buildBoard(nx, no))) return c;
    }
    // 2. Block X winning next move
    for (const c of empties) {
      const [nx, no] = simMove(qX, qO, "X", c);
      if (checkWin(buildBoard(nx, no))) return c;
    }
    // 3. Center if open, else corners, else any
    if (empties.includes(4)) return 4;
    const corners = [0, 2, 6, 8].filter((c) => empties.includes(c));
    if (corners.length) return corners[Math.floor(Math.random() * corners.length)];
    return empties[Math.floor(Math.random() * empties.length)];
  }

  function draw() {
    const b = buildBoard();
    const fadingX = !winLine && turn === "X" && qX.length === 3 ? qX[0] : -1;
    const fadingO = !winLine && turn === "O" && qO.length === 3 ? qO[0] : -1;

    if (winLine) {
      const winner = b[winLine[0]];
      statusEl.innerHTML = `<span class="badge ok">🏆 ${winner === "X" ? "X Wins!" : vsAi ? "Computer (O) Wins!" : "O Wins!"}</span><span>Score · X: ${score.X} · O: ${score.O}</span>`;
    } else {
      const fadeHint = (fadingX >= 0 || fadingO >= 0) ? " · Faded piece vanishes next!" : "";
      statusEl.innerHTML = `<span class="badge ${turn === "X" ? "ok" : "warn"}">${turn === "X" ? "X's Turn" : vsAi ? "Computer thinking..." : "O's Turn"}</span><span>Score · X: ${score.X} · O: ${score.O}${fadeHint}</span>`;
    }

    boardEl.innerHTML = b.map((v, i) => {
      const isWin = winLine && winLine.includes(i);
      const isFade = i === fadingX || i === fadingO;
      const bg = isWin ? "#DCFCE7" : "#FFFFFF";
      const col = v === "X" ? "#2563EB" : "#DC2626";
      const border = isWin ? "#16A34A" : isFade ? "#F59E0B" : "var(--border)";
      return `
        <button type="button" data-i="${i}" aria-label="Cell ${i + 1}${v ? ` ${v}` : " empty"}"
          style="aspect-ratio:1/1;border-radius:16px;border:2px ${isFade ? "dashed" : "solid"} ${border};background:${bg};color:${col};font-size:40px;font-weight:900;cursor:${v || winLine ? "default" : "pointer"};opacity:${isFade ? "0.45" : "1"};display:grid;place-items:center;transition:0.15s;">
          ${v}
        </button>`;
    }).join("");

    boardEl.querySelectorAll("button").forEach((btn) =>
      btn.addEventListener("click", () => handleMove(Number(btn.dataset.i)))
    );
  }

  function handleMove(idx) {
    if (winLine) return;
    const b = buildBoard();
    if (b[idx]) return;
    if (turn === "X") {
      if (qX.length >= 3) qX.shift();
      qX.push(idx);
    } else {
      if (qO.length >= 3) qO.shift();
      qO.push(idx);
    }
    winLine = checkWin(buildBoard());
    if (winLine) {
      score[turn]++;
      draw();
      return;
    }
    turn = turn === "X" ? "O" : "X";
    draw();

    if (vsAi && turn === "O") {
      setTimeout(() => {
        if (winLine || turn !== "O") return;
        const aiCell = pickAiMove();
        if (aiCell !== undefined) handleMove(aiCell);
      }, 280);
    }
  }

  function newRound() {
    qX = []; qO = []; turn = "X"; winLine = null;
    draw();
  }

  const aiBtn = root.querySelector("#tttAiBtn");
  const p2Btn = root.querySelector("#ttt2pBtn");
  aiBtn.addEventListener("click", () => {
    vsAi = true; aiBtn.classList.add("active"); aiBtn.setAttribute("aria-pressed", "true");
    p2Btn.classList.remove("active"); p2Btn.setAttribute("aria-pressed", "false");
    newRound();
  });
  p2Btn.addEventListener("click", () => {
    vsAi = false; p2Btn.classList.add("active"); p2Btn.setAttribute("aria-pressed", "true");
    aiBtn.classList.remove("active"); aiBtn.setAttribute("aria-pressed", "false");
    newRound();
  });
  root.querySelector("#tttNewBtn").addEventListener("click", newRound);
  root.querySelector("#tttResetScore").addEventListener("click", () => { score = { X: 0, O: 0 }; newRound(); });

  draw();
}
