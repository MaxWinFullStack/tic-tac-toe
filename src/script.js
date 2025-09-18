const { useState, useEffect, useRef } = React;

function TicTacToe() {
  const emptyBoard = Array(9).fill(null);

  // Game state
  const [board, setBoard] = useState(emptyBoard);
  const [playerSymbol, setPlayerSymbol] = useState("X"); // Player chooses X or O
  const [turn, setTurn] = useState("X"); // Whose turn: X or O
  const [mode, setMode] = useState("computer"); // 'computer' or 'friend'
  const [status, setStatus] = useState("Choose your symbol");
  const [gameOver, setGameOver] = useState(false);
  const [inviteLink, setInviteLink] = useState(""); // Placeholder for invite functionality
  const resetTimerRef = useRef(null);

  // Winning lines
  const winLines = [
    [0, 1, 2],
    [3, 4, 5],
    [6, 7, 8], // rows
    [0, 3, 6],
    [1, 4, 7],
    [2, 5, 8], // cols
    [0, 4, 8],
    [2, 4, 6] // diagonals
  ];

  // Check winner or tie
  const checkWinner = (bd) => {
    for (let line of winLines) {
      const [a, b, c] = line;
      if (bd[a] && bd[a] === bd[b] && bd[a] === bd[c]) {
        return bd[a]; // winner symbol
      }
    }
    if (bd.every((cell) => cell)) return "Tie";
    return null;
  };

  // Make a move (index) for current player, returns boolean if successful
  const makeMove = (idx, symbol) => {
    if (board[idx] || gameOver) return false;
    const newBoard = [...board];
    newBoard[idx] = symbol;
    setBoard(newBoard);
    return true;
  };

  // AI move using simple strategy (random empty cell)
  const aiMove = (symbol) => {
    if (gameOver) return;
    let emptyIndexes = board
      .map((v, i) => (v === null ? i : null))
      .filter((i) => i !== null);
    if (emptyIndexes.length === 0) return;
    // For better AI, implement minimax here (optional)
    // For brevity: random choice
    const choice =
      emptyIndexes[Math.floor(Math.random() * emptyIndexes.length)];
    makeMove(choice, symbol);
    setTurn(playerSymbol); // back to player after AI move
  };

  // Handle user clicking a cell
  const onCellClick = (idx) => {
    if (gameOver || board[idx]) return;

    if (mode === "computer") {
      // Player move if it's player's turn
      if (turn === playerSymbol) {
        if (makeMove(idx, playerSymbol)) {
          setTurn(playerSymbol === "X" ? "O" : "X");
        }
      }
    } else {
      // Friend mode: just place symbol on current turn
      if (makeMove(idx, turn)) {
        setTurn(turn === "X" ? "O" : "X");
      }
    }
  };

  // Reset game automatically after 3 seconds
  const resetGame = () => {
    setBoard(emptyBoard);
    setTurn("X");
    setStatus("Choose your symbol");
    setGameOver(false);
    setInviteLink("");
  };

  // Check game status after board updates or turn change
  useEffect(() => {
    const winner = checkWinner(board);
    if (winner) {
      if (winner === "Tie") {
        setStatus("It's a tie!");
      } else {
        setStatus(`Player ${winner} wins!`);
      }
      setGameOver(true);
      // Auto reset in 3 seconds
      clearTimeout(resetTimerRef.current);
      resetTimerRef.current = setTimeout(resetGame, 3000);
    } else {
      if (mode === "computer" && turn !== playerSymbol && !gameOver) {
        // AI makes move after small delay
        const aiTimer = setTimeout(() => {
          aiMove(turn);
        }, 800);
        return () => clearTimeout(aiTimer);
      }
      setStatus(`Player ${turn}'s turn`);
    }
  }, [board, turn]);

  // Player symbol selection handler before game starts
  const chooseSymbol = (sym) => {
    if (!gameOver && board.some((cell) => cell !== null)) return; // prevent change mid-game
    setPlayerSymbol(sym);
    setTurn("X"); // always X starts first
    setStatus(`Player ${sym} selected. Player X starts.`);
    setGameOver(false);
    setBoard(emptyBoard);
  };

  // Game mode selection handler
  const chooseMode = (chosenMode) => {
    setMode(chosenMode);
    resetGame();
  };

  // Placeholder for invite link feature (concept only)
  const generateInvite = () => {
    // Normally here you'd generate a game id & share, e.g. with server or WebRTC
    setInviteLink(window.location.href + "?game=1234");
  };

  return (
    <div className="app" role="main" aria-label="Tic Tac Toe Game">
      <h1>Tic Tac Toe</h1>

      <div className="settings" aria-label="Game mode selection">
        <div>
          <strong>Play against:</strong>
        </div>
        <div className="btn-group" role="radiogroup" aria-label="Game mode">
          <button
            aria-pressed={mode === "computer"}
            className={mode === "computer" ? "active" : ""}
            onClick={() => chooseMode("computer")}
          >
            Computer
          </button>
          <button
            aria-pressed={mode === "friend"}
            className={mode === "friend" ? "active" : ""}
            onClick={() => chooseMode("friend")}
          >
            Friend
          </button>
        </div>
      </div>

      <div className="settings" aria-label="Player symbol selection">
        <div>
          <strong>Choose your symbol:</strong>
        </div>
        <div className="btn-group" role="radiogroup" aria-label="Player symbol">
          <button
            aria-pressed={playerSymbol === "X"}
            className={playerSymbol === "X" ? "active" : ""}
            onClick={() => chooseSymbol("X")}
          >
            X
          </button>
          <button
            aria-pressed={playerSymbol === "O"}
            className={playerSymbol === "O" ? "active" : ""}
            onClick={() => chooseSymbol("O")}
          >
            O
          </button>
        </div>
      </div>

      <div className="status" aria-live="polite" aria-atomic="true">
        {status}
      </div>

      <div className="board" role="grid" aria-label="Tic Tac Toe Board">
        {board.map((cell, idx) => (
          <div
            key={idx}
            role="gridcell"
            aria-label={"Cell " + (idx + 1)}
            tabIndex={0}
            className="cell"
            onClick={() => onCellClick(idx)}
            onKeyDown={(e) =>
              (e.key === "Enter" || e.key === " ") && onCellClick(idx)
            }
          >
            {cell}
          </div>
        ))}
      </div>

      {/* Placeholder section for invite link */}
      {mode === "friend" && (
        <div className="options" aria-label="Invite friend to play">
          <button onClick={generateInvite} aria-label="Generate invite link">
            Generate Invite Link
          </button>
          {inviteLink && (
            <input
              type="text"
              readOnly
              value={inviteLink}
              className="input-link"
              aria-label="Invite link to copy"
              onFocus={(e) => e.target.select()}
              onClick={(e) => e.target.select()}
            />
          )}
          <p style={{ fontSize: "0.85rem", marginTop: "6px", color: "#bbb" }}>
            (Multiplayer hosting and invite link is a placeholder demo. Full
            implementation requires backend or peer-to-peer communication.)
          </p>
        </div>
      )}
    </div>
  );
}

ReactDOM.render(<TicTacToe />, document.getElementById("root"));
