// Configuración de los niveles de dificultad
const DIFFICULTY_LEVELS = {
    easy: {
        rows: 9,
        cols: 9,
        mines: 10,
        name: 'Fácil'
    },
    medium: {
        rows: 16,
        cols: 16,
        mines: 40,
        name: 'Intermedio'
    },
    hard: {
        rows: 16,
        cols: 30,
        mines: 99,
        name: 'Difícil'
    }
};

// Variables del juego
let board = [];
let revealed = [];
let flags = [];
let gameOver = false;
let gameWon = false;
let firstClick = true;
let startTime;
let timerInterval;
let currentDifficulty = null;

// Elementos del DOM
const boardElement = document.getElementById('board');
const minesCountElement = document.getElementById('mines-count');
const timeElement = document.getElementById('time');
const gameMessageElement = document.getElementById('game-message');

// Inicializar el juego con la dificultad seleccionada
function startGame(difficulty) {
    // Detener el temporizador anterior si existe
    if (timerInterval) {
        clearInterval(timerInterval);
    }
    
    // Configurar la dificultad
    currentDifficulty = DIFFICULTY_LEVELS[difficulty];
    
    // Reiniciar el tablero
    resetBoard();
    
    // Actualizar la interfaz
    updateMinesCount();
    timeElement.textContent = '0';
    gameMessageElement.textContent = '';
    gameMessageElement.className = '';
    
    // Crear el tablero
    createBoard();
    
    // Iniciar el temporizador
    startTime = Date.now();
    updateTimer();
    timerInterval = setInterval(updateTimer, 1000);
}

// Reiniciar el juego
function resetGame() {
    if (currentDifficulty) {
        startGame(Object.keys(DIFFICULTY_LEVELS).find(
            key => DIFFICULTY_LEVELS[key].name === currentDifficulty.name
        ));
    }
}

// Actualizar el contador de minas
function updateMinesCount() {
    const flagsPlaced = flags.flat().filter(flag => flag).length;
    minesCountElement.textContent = currentDifficulty.mines - flagsPlaced;
}

// Actualizar el temporizador
function updateTimer() {
    if (!gameOver && !gameWon) {
        const elapsed = Math.floor((Date.now() - startTime) / 1000);
        timeElement.textContent = elapsed;
    }
}

// Crear el tablero
function createBoard() {
    // Limpiar el tablero
    boardElement.innerHTML = '';
    boardElement.style.gridTemplateColumns = `repeat(${currentDifficulty.cols}, 1fr)`;
    
    // Inicializar matrices
    board = [];
    revealed = [];
    flags = [];
    
    // Crear celdas vacías
    for (let i = 0; i < currentDifficulty.rows; i++) {
        board[i] = [];
        revealed[i] = [];
        flags[i] = [];
        
        for (let j = 0; j < currentDifficulty.cols; j++) {
            board[i][j] = 0;
            revealed[i][j] = false;
            flags[i][j] = false;
            
            const cell = document.createElement('div');
            cell.className = 'cell';
            cell.dataset.row = i;
            cell.dataset.col = j;
            
            // Eventos del ratón
            cell.addEventListener('click', handleCellClick);
            cell.addEventListener('contextmenu', handleRightClick);
            
            boardElement.appendChild(cell);
        }
    }
    
    // El tablero se llenará de minas después del primer clic
}

// Colocar minas después del primer clic
function placeMines(firstClickRow, firstClickCol) {
    let minesPlaced = 0;
    
    while (minesPlaced < currentDifficulty.mines) {
        const row = Math.floor(Math.random() * currentDifficulty.rows);
        const col = Math.floor(Math.random() * currentDifficulty.cols);
        
        // No colocar mina en la primera celda clickeada ni en sus adyacentes
        const isAdjacent = Math.abs(row - firstClickRow) <= 1 && Math.abs(col - firstClickCol) <= 1;
        
        if (board[row][col] !== -1 && !(row === firstClickRow && col === firstClickCol) && !isAdjacent) {
            board[row][col] = -1; // -1 representa una mina
            minesPlaced++;
            
            // Incrementar el contador de minas adyacentes para las celdas vecinas
            for (let i = Math.max(0, row - 1); i <= Math.min(currentDifficulty.rows - 1, row + 1); i++) {
                for (let j = Math.max(0, col - 1); j <= Math.min(currentDifficulty.cols - 1, col + 1); j++) {
                    if (board[i][j] !== -1) {
                        board[i][j]++;
                    }
                }
            }
        }
    }
}

// Manejar clic izquierdo en una celda
function handleCellClick(event) {
    if (gameOver || gameWon) return;
    
    const cell = event.target;
    const row = parseInt(cell.dataset.row);
    const col = parseInt(cell.dataset.col);
    
    // Si la celda ya está revelada o tiene una bandera, no hacer nada
    if (revealed[row][col] || flags[row][col]) return;
    
    // Si es el primer clic, colocar las minas
    if (firstClick) {
        firstClick = false;
        placeMines(row, col);
    }
    
    // Revelar la celda
    revealCell(row, col);
    
    // Verificar si el juego ha terminado
    checkGameStatus();
}

// Manejar clic derecho en una celda (para colocar/quitar bandera)
function handleRightClick(event) {
    event.preventDefault();
    
    if (gameOver || gameWon) return;
    
    const cell = event.target;
    const row = parseInt(cell.dataset.row);
    const col = parseInt(cell.dataset.col);
    
    // No hacer nada si la celda ya está revelada
    if (revealed[row][col]) return;
    
    // Alternar la bandera
    flags[row][col] = !flags[row][col];
    
    // Actualizar la apariencia de la celda
    if (flags[row][col]) {
        cell.classList.add('flagged');
        cell.textContent = '🚩';
    } else {
        cell.classList.remove('flagged');
        cell.textContent = '';
    }
    
    // Actualizar el contador de minas
    updateMinesCount();
    
    // Verificar si el juego ha terminado
    checkGameStatus();
}

// Revelar una celda
function revealCell(row, col) {
    // Si la celda está fuera de los límites, ya está revelada o tiene una bandera, no hacer nada
    if (row < 0 || row >= currentDifficulty.rows || col < 0 || col >= currentDifficulty.cols || 
        revealed[row][col] || flags[row][col]) {
        return;
    }
    
    // Marcar la celda como revelada
    revealed[row][col] = true;
    const cell = document.querySelector(`[data-row="${row}"][data-col="${col}"]`);
    cell.classList.add('revealed');
    
    // Si es una mina, mostrar la explosión
    if (board[row][col] === -1) {
        cell.classList.add('mine');
        cell.textContent = '💣';
        gameOver = true;
        revealAllMines();
        showMessage('¡Has perdido! 😢', 'lose');
        clearInterval(timerInterval);
        return;
    }
    
    // Mostrar el número de minas adyacentes si es mayor que 0
    if (board[row][col] > 0) {
        cell.textContent = board[row][col];
        cell.dataset.mines = board[row][col];
    } else {
        // Si no hay minas adyacentes, revelar recursivamente las celdas vecinas
        for (let i = Math.max(0, row - 1); i <= Math.min(currentDifficulty.rows - 1, row + 1); i++) {
            for (let j = Math.max(0, col - 1); j <= Math.min(currentDifficulty.cols - 1, col + 1); j++) {
                if (i !== row || j !== col) {
                    revealCell(i, j);
                }
            }
        }
    }
}

// Revelar todas las minas (cuando el jugador pierde)
function revealAllMines() {
    for (let i = 0; i < currentDifficulty.rows; i++) {
        for (let j = 0; j < currentDifficulty.cols; j++) {
            if (board[i][j] === -1 && !flags[i][j]) {
                const cell = document.querySelector(`[data-row="${i}"][data-col="${j}"]`);
                cell.classList.add('mine');
                cell.textContent = '💣';
            } else if (board[i][j] !== -1 && flags[i][j]) {
                // Mostrar banderas incorrectas
                const cell = document.querySelector(`[data-row="${i}"][data-col="${j}"]`);
                cell.textContent = '❌';
            }
        }
    }
}

// Verificar si el juego ha terminado (victoria o derrota)
function checkGameStatus() {
    // Verificar si todas las celdas que no son minas han sido reveladas
    let allRevealed = true;
    let correctFlags = 0;
    
    for (let i = 0; i < currentDifficulty.rows; i++) {
        for (let j = 0; j < currentDifficulty.cols; j++) {
            if (board[i][j] !== -1 && !revealed[i][j]) {
                allRevealed = false;
                break;
            }
            if (board[i][j] === -1 && flags[i][j]) {
                correctFlags++;
            }
        }
        if (!allRevealed) break;
    }
    
    // Si todas las celdas que no son minas están reveladas o todas las minas están marcadas con banderas
    if (allRevealed || correctFlags === currentDifficulty.mines) {
        gameWon = true;
        clearInterval(timerInterval);
        
        // Marcar todas las minas con banderas
        for (let i = 0; i < currentDifficulty.rows; i++) {
            for (let j = 0; j < currentDifficulty.cols; j++) {
                if (board[i][j] === -1 && !flags[i][j]) {
                    const cell = document.querySelector(`[data-row="${i}"][data-col="${j}"]`);
                    cell.classList.add('flagged');
                    cell.textContent = '🚩';
                }
            }
        }
        
        showMessage('¡Felicidades, has ganado! 🎉', 'win');
    }
}

// Mostrar un mensaje en el juego
function showMessage(message, type) {
    gameMessageElement.textContent = message;
    gameMessageElement.className = type;
}

// Reiniciar el estado del juego
function resetBoard() {
    board = [];
    revealed = [];
    flags = [];
    gameOver = false;
    gameWon = false;
    firstClick = true;
    
    if (timerInterval) {
        clearInterval(timerInterval);
        timerInterval = null;
    }
}

// Iniciar el juego en modo fácil por defecto
document.addEventListener('DOMContentLoaded', () => {
    startGame('easy');
});
