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
  const checkWinner = bd => {
    for (let line of winLines) {
      const [a, b, c] = line;
      if (bd[a] && bd[a] === bd[b] && bd[a] === bd[c]) {
        return bd[a]; // winner symbol
      }
    }
    if (bd.every(cell => cell)) return "Tie";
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
  const aiMove = symbol => {
    if (gameOver) return;
    let emptyIndexes = board.
    map((v, i) => v === null ? i : null).
    filter(i => i !== null);
    if (emptyIndexes.length === 0) return;
    // For better AI, implement minimax here (optional)
    // For brevity: random choice
    const choice =
    emptyIndexes[Math.floor(Math.random() * emptyIndexes.length)];
    makeMove(choice, symbol);
    setTurn(playerSymbol); // back to player after AI move
  };

  // Handle user clicking a cell
  const onCellClick = idx => {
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
  const chooseSymbol = sym => {
    if (!gameOver && board.some(cell => cell !== null)) return; // prevent change mid-game
    setPlayerSymbol(sym);
    setTurn("X"); // always X starts first
    setStatus(`Player ${sym} selected. Player X starts.`);
    setGameOver(false);
    setBoard(emptyBoard);
  };

  // Game mode selection handler
  const chooseMode = chosenMode => {
    setMode(chosenMode);
    resetGame();
  };

  // Placeholder for invite link feature (concept only)
  const generateInvite = () => {
    // Normally here you'd generate a game id & share, e.g. with server or WebRTC
    setInviteLink(window.location.href + "?game=1234");
  };

  return /*#__PURE__*/(
    React.createElement("div", { className: "app", role: "main", "aria-label": "Tic Tac Toe Game" }, /*#__PURE__*/
    React.createElement("h1", null, "Tic Tac Toe"), /*#__PURE__*/

    React.createElement("div", { className: "settings", "aria-label": "Game mode selection" }, /*#__PURE__*/
    React.createElement("div", null, /*#__PURE__*/
    React.createElement("strong", null, "Play against:")), /*#__PURE__*/

    React.createElement("div", { className: "btn-group", role: "radiogroup", "aria-label": "Game mode" }, /*#__PURE__*/
    React.createElement("button", {
      "aria-pressed": mode === "computer",
      className: mode === "computer" ? "active" : "",
      onClick: () => chooseMode("computer") }, "Computer"), /*#__PURE__*/



    React.createElement("button", {
      "aria-pressed": mode === "friend",
      className: mode === "friend" ? "active" : "",
      onClick: () => chooseMode("friend") }, "Friend"))), /*#__PURE__*/






    React.createElement("div", { className: "settings", "aria-label": "Player symbol selection" }, /*#__PURE__*/
    React.createElement("div", null, /*#__PURE__*/
    React.createElement("strong", null, "Choose your symbol:")), /*#__PURE__*/

    React.createElement("div", { className: "btn-group", role: "radiogroup", "aria-label": "Player symbol" }, /*#__PURE__*/
    React.createElement("button", {
      "aria-pressed": playerSymbol === "X",
      className: playerSymbol === "X" ? "active" : "",
      onClick: () => chooseSymbol("X") }, "X"), /*#__PURE__*/



    React.createElement("button", {
      "aria-pressed": playerSymbol === "O",
      className: playerSymbol === "O" ? "active" : "",
      onClick: () => chooseSymbol("O") }, "O"))), /*#__PURE__*/






    React.createElement("div", { className: "status", "aria-live": "polite", "aria-atomic": "true" },
    status), /*#__PURE__*/


    React.createElement("div", { className: "board", role: "grid", "aria-label": "Tic Tac Toe Board" },
    board.map((cell, idx) => /*#__PURE__*/
    React.createElement("div", {
      key: idx,
      role: "gridcell",
      "aria-label": "Cell " + (idx + 1),
      tabIndex: 0,
      className: "cell",
      onClick: () => onCellClick(idx),
      onKeyDown: (e) =>
      (e.key === "Enter" || e.key === " ") && onCellClick(idx) },


    cell))),





    mode === "friend" && /*#__PURE__*/
    React.createElement("div", { className: "options", "aria-label": "Invite friend to play" }, /*#__PURE__*/
    React.createElement("button", { onClick: generateInvite, "aria-label": "Generate invite link" }, "Generate Invite Link"),


    inviteLink && /*#__PURE__*/
    React.createElement("input", {
      type: "text",
      readOnly: true,
      value: inviteLink,
      className: "input-link",
      "aria-label": "Invite link to copy",
      onFocus: e => e.target.select(),
      onClick: e => e.target.select() }), /*#__PURE__*/


    React.createElement("p", { style: { fontSize: "0.85rem", marginTop: "6px", color: "#bbb" } }, "(Multiplayer hosting and invite link is a placeholder demo. Full implementation requires backend or peer-to-peer communication.)"))));







}

ReactDOM.render( /*#__PURE__*/React.createElement(TicTacToe, null), document.getElementById("root"));