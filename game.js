const MODEL_URL = 'https://cdn.jsdelivr.net/gh/GantMan/learn-tfjs@master/chapter5/simple/simple-ttt-model/model.json';

let model;
let board = [0, 0, 0, 0, 0, 0, 0, 0, 0];
let gameActive = false;

const statusDiv = document.getElementById('status');
const cells = document.querySelectorAll('.cell');

async function init() {
    try {
        model = await tf.loadLayersModel(MODEL_URL);
        statusDiv.innerText = "¡Modelo cargado! Tu turno (X).";
        gameActive = true;
        setupEventListeners();
    } catch (error) {
        statusDiv.innerText = "Error al cargar el modelo.";
        console.error(error);
    }
}

function setupEventListeners() {
    cells.forEach(cell => {
        cell.addEventListener('click', (e) => {
            const index = parseInt(e.target.getAttribute('data-index'));
            
            if (board[index] === 0 && gameActive) {
                makeMove(index, -1, 'X');
                
                if (checkWinner()) return;
                if (board.every(cell => cell !== 0)) {
                    statusDiv.innerText = "¡Empate!";
                    gameActive = false;
                    return;
                }

                statusDiv.innerText = "Pensando IA...";
                setTimeout(iaMove, 500);
            }
        });
    });
}

function makeMove(index, playerValue, symbol) {
    board[index] = playerValue;
    cells[index].innerText = symbol;
    cells[index].classList.add('taken');
}

function iaMove() {
    if (!gameActive) return;

    tf.tidy(() => {
        const inputTensor = tf.tensor2d([board], [1, 9]);
        const prediction = model.predict(inputTensor);
        const probabilities = prediction.dataSync();

        let bestMove = -1;
        let highestScore = -Infinity;

        for (let i = 0; i < probabilities.length; i++) {
            if (board[i] === 0) {
                if (probabilities[i] > highestScore) {
                    highestScore = probabilities[i];
                    bestMove = i;
                }
            }
        }

        if (bestMove !== -1) {
            makeMove(bestMove, 1, 'O');
            
            if (checkWinner()) return;
            if (board.every(cell => cell !== 0)) {
                statusDiv.innerText = "¡Empate!";
                gameActive = false;
                return;
            }
            
            statusDiv.innerText = "Tu turno (X).";
        }
    });
}

function checkWinner() {
    const winPatterns = [
        [0, 1, 2], [3, 4, 5], [6, 7, 8],
        [0, 3, 6], [1, 4, 7], [2, 5, 8],
        [0, 4, 8], [2, 4, 6]
    ];

    for (let pattern of winPatterns) {
        const [a, b, c] = pattern;
        if (board[a] !== 0 && board[a] === board[b] && board[a] === board[c]) {
            gameActive = false;
            if (board[a] === -1) {
                statusDiv.innerText = "¡Ganaste tú (X)!";
            } else {
                statusDiv.innerText = "¡Ganó la IA (O)!";
            }
            return true;
        }
    }
    return false;
}

init();