
function Gameboard() {
    
    const row = 3;
    const col = 3;
    const board = [];

    for(let i = 0; i < row; i++){
        board[i] = [];
        for(let j = 0; j < col; j++){
            board[i].push(Cell());
        }
    }

    const getBoard = () => board;

    const printBoard = () => {
        const boardWithCellValues = board.map((row) => row.map((cell) => cell.getValue()));
        console.log(boardWithCellValues);
    }

    const playMove = (row, col, player) => {
        if(board[row][col].getValue() === 0){
            board[row][col].addToken(player);
            return true;
        }
        return false;
    }

    return {
        getBoard,
        printBoard,
        playMove
    }

}

function Cell(){
    let value = 0;

    const addToken = (player) => {
        value = player;
    }

    const getValue = () => value;

    return {
        addToken,
        getValue
    }
}

function GameController(playerOneName = "Player One", playerTwoName = "Player Two") {
    const players = [
        {
            name: playerOneName,
            token: "X"
        }, 
        {
            name: playerTwoName,
            token: "O"
        }
    ]
    const board = Gameboard();
    
    let activePlayer = players[0];

    let gameOver = false;

    const isGameOver = () => gameOver;

    const getActivePlayer = () => activePlayer;
    
    const switchActivePlayer = () => {
        activePlayer = activePlayer === players[0] ? players[1]: players[0];
    }

    const printNewRound = () => {
        board.printBoard();
        console.log(`${getActivePlayer().name}'s turn`);
    }

    const checkWinner = (b, token) => {
        for(let i = 0; i < 3; i++){
            if(b[i][0].getValue() === token && b[i][1].getValue() === token && b[i][2].getValue() === token) return true;
        }
        for (let j = 0; j < 3; j++){
            if(b[0][j].getValue() === token && b[1][j].getValue() === token && b[2][j].getValue() === token) return true;
        }

        if(b[0][0].getValue() === token && b[1][1].getValue() === token && b[2][2].getValue() === token) return true;
        if(b[0][2].getValue() === token && b[1][1].getValue() === token && b[2][0].getValue() === token) return true;

        return false;
    }

    const checkDraw = (b) => {
        const boardWithCellValues = b.map((row) => row.map((cell) => cell.getValue()));
        for(let i = 0; i < 3; i++){
            for(let j = 0; j < 3; j++){
                if(boardWithCellValues[i][j] === 0){
                    return false;
                }
            }
        }
        return true;
        
    }

    const playRound = (row, col) => {
        
        const token = getActivePlayer().token
        
        const validMove = board.playMove(row, col, getActivePlayer().token);
        if(!validMove){
            return { validMove: false, gameOver:false, winner:null, draw:false };
        }

        const winner = checkWinner(board.getBoard(), token);
        const draw = !winner && checkDraw(board.getBoard());

        if(winner){
            gameOver = true;
           return {validMove: true, gameOver: true, winner:getActivePlayer(), draw: false};
        }

        if(draw){
            gameOver = true;
            return {validMove: true, gameOver: true, winner: null, draw: true};
        }

        switchActivePlayer();
        return {validMove: true, gameOver: false, winner: null, draw: false};
    }

    printNewRound();

    return {
        playRound,
        getActivePlayer,
        isGameOver,
        getBoard: board.getBoard
    }

}

function ScreenController() {
    
    let game = null;

    const playerOne = document.querySelector("#player-one");
    const playerTwo = document.querySelector("#player-two");
    const submitButton = document.querySelector("#submit");
    const resetButton = document.querySelector("#reset");
    resetButton.disabled = true;

    const playerTurnDiv = document.querySelector(".turn");
    const boardDiv = document.querySelector(".board");
    
    const startGame = () => {
        if(game) {
            return;
        };
        submitButton.disabled = true;
        resetButton.disabled = false;
        const playerOneName = playerOne.value || "Player One";
        const playerTwoName = playerTwo.value || "Player Two";

        game = GameController(playerOneName, playerTwoName);
        render();
    }

    const resetGame = () => {
        if(!game) return;

        game = null;
        resetButton.disabled = true;
        submitButton.disabled = false;
        
        playerOne.value = "";
        playerTwo.value = "";

        playerTurnDiv.textContent = "";
        boardDiv.textContent = "";
    }

    const render = () => {
        // clear board
        if(!game) return;

        boardDiv.textContent = "";
        // get new board content
        const board = game.getBoard();

        const activePlayer = game.getActivePlayer();

        // update player turn div
        playerTurnDiv.textContent = `${activePlayer.name}'s turn`;

        // render board
        board.forEach((row, rowIndex) => {
            row.forEach((cell, colIndex) => {
                const cellButton = document.createElement("button");
                cellButton.classList.add("cell");

                // Create a data element to identify 
                cellButton.dataset.row = rowIndex;
                cellButton.dataset.column = colIndex;
                cellButton.textContent = cell.getValue() === 0 ? " " : cell.getValue();
                
                if(game.isGameOver()) {cellButton.disabled = true};

                boardDiv.appendChild(cellButton);


            });
        });
    }

    const endGameUI = (result) => {
        if(result.winner){
            playerTurnDiv.textContent = `${result.winner.name} wins! Play Again`;
        } else if (result.draw) {
            playerTurnDiv.textContent = `It's a draw! Play Again`;
        }
    }

    function clickHandlerBoard(e) {
        const selectedRow = e.target.dataset.row;
        const selectedCol = e.target.dataset.column;

        if(!(selectedRow && selectedCol)) return;

        const result = game.playRound(selectedRow, selectedCol);

        render();
        if(result.gameOver){
            endGameUI(result);
            submitButton.disabled = true;
            resetButton.disabled = false;
        }

        
    }

    boardDiv.addEventListener("click", clickHandlerBoard);
    submitButton.addEventListener("click", startGame);
    resetButton.addEventListener("click", resetGame);
}

ScreenController();