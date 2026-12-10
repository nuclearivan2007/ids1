const canvas = document.getElementById('lifeCanvas');
const ctx = canvas.getContext('2d');

// Поточні параметри клітинного автомата
let rows = 40;
let cols = 40;
let cellSize = canvas.width / cols;
let grid = createEmptyGrid(rows, cols);

let isRunning = false;       // Чи запущена безперервна симуляція
let timerId = null;          // Ідентифікатор таймера setInterval
let generation = 0;          // Лічильник поколінь
let isDrawing = false;       // Прапорець малювання мишею
let drawState = 1;           // Який стан встановлювати при перетягуванні (1 — жива, 0 — мертва)

// Створення двовимірного масиву, заповненого нулями (мертвими клітинами)
function createEmptyGrid(r, c) {
    return Array.from({ length: r }, () => Array(c).fill(0));
}

// Застосування нових розмірів поля від користувача
function applySettings() {
    stopSimulation();
    const size = Math.max(10, Math.min(100, parseInt(document.getElementById('gridSize').value) || 40));
    document.getElementById('gridSize').value = size;
    rows = size;
    cols = size;
    cellSize = canvas.width / cols;
    grid = createEmptyGrid(rows, cols);
    generation = 0;
    render();
}

// Випадкове заповнення поля відповідно до заданої щільності у відсотках
function randomizeGrid() {
    stopSimulation();
    const density = Math.max(5, Math.min(90, parseInt(document.getElementById('density').value) || 30)) / 100;
    for (let r = 0; r < rows; r++) {
        for (let c = 0; c < cols; c++) {
            grid[r][c] = Math.random() < density ? 1 : 0;
        }
    }
    generation = 0;
    render();
}

// Очищення всього ігрового поля
function clearGrid() {
    stopSimulation();
    grid = createEmptyGrid(rows, cols);
    generation = 0;
    render();
}

// Встановлення класичної фігури «Планер» (Glider) у лівому верхньому куті
function loadGlider() {
    clearGrid();
    if (rows >= 6 && cols >= 6) {
        grid[1][2] = 1;
        grid[2][3] = 1;
        grid[3][1] = 1;
        grid[3][2] = 1;
        grid[3][3] = 1;
    }
    render();
}

// Підрахунок кількості живих сусідів навколо клітини (r, c)
function countNeighbors(r, c) {
    const wrapMode = document.getElementById('wrapMode').value;
    let count = 0;

    for (let dr = -1; dr <= 1; dr++) {
        for (let dc = -1; dc <= 1; dc++) {
            if (dr === 0 && dc === 0) continue; // Пропускаємо саму клітину

            let nr = r + dr;
            let nc = c + dc;

            if (wrapMode === 'torus') {
                // Замкнений простір: вихід за край переносить на протилежний бік
                nr = (nr + rows) % rows;
                nc = (nc + cols) % cols;
                count += grid[nr][nc];
            } else {
                // Обмежене поле: клітини за межами вважаються мертвими
                if (nr >= 0 && nr < rows && nc >= 0 && nc < cols) {
                    count += grid[nr][nc];
                }
            }
        }
    }
    return count;
}

// Обчислення наступного покоління за правилами Конвея (B3/S23)
function computeNextGeneration() {
    const nextGrid = createEmptyGrid(rows, cols);

    for (let r = 0; r < rows; r++) {
        for (let c = 0; c < cols; c++) {
            const neighbors = countNeighbors(r, c);
            const alive = grid[r][c] === 1;

            if (alive && (neighbors === 2 || neighbors === 3)) {
                nextGrid[r][c] = 1; // Клітина виживає
            } else if (!alive && neighbors === 3) {
                nextGrid[r][c] = 1; // Зароджується нове життя
            } else {
                nextGrid[r][c] = 0; // Клітина гине від самотності або перенаселення
            }
        }
    }

    grid = nextGrid;
    generation++;
    render();
}

// Виконання одного кроку симуляції вручну
function stepOnce() {
    stopSimulation();
    computeNextGeneration();
}

// Запуск або призупинення автоматичної симуляції
function toggleSimulation() {
    if (isRunning) {
        stopSimulation();
    } else {
        startSimulation();
    }
}

function startSimulation() {
    if (isRunning) return;
    isRunning = true;
    const btn = document.getElementById('toggleBtn');
    btn.textContent = 'Пауза';
    btn.className = 'btn-stop';

    const speed = Math.max(20, Math.min(1000, parseInt(document.getElementById('speed').value) || 120));
    timerId = setInterval(computeNextGeneration, speed);
}

function stopSimulation() {
    isRunning = false;
    if (timerId !== null) {
        clearInterval(timerId);
        timerId = null;
    }
    const btn = document.getElementById('toggleBtn');
    btn.textContent = 'Старт';
    btn.className = 'btn-start';
}

// Відмальовування сітки, живих клітин та оновлення лічильників статистики
function render() {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    let aliveTotal = 0;

    for (let r = 0; r < rows; r++) {
        for (let c = 0; c < cols; c++) {
            const x = c * cellSize;
            const y = r * cellSize;

            if (grid[r][c] === 1) {
                aliveTotal++;
                ctx.fillStyle = '#2ecc71';
                ctx.fillRect(x + 1, y + 1, cellSize - 2, cellSize - 2);
            }

            ctx.strokeStyle = '#1f2833';
            ctx.strokeRect(x, y, cellSize, cellSize);
        }
    }

    document.getElementById('genCount').textContent = generation;
    document.getElementById('aliveCount').textContent = aliveTotal;
}

// Обчислення координат комірки за позицією курсора миші
function getCellFromMouse(event) {
    const rect = canvas.getBoundingClientRect();
    const x = event.clientX - rect.left;
    const y = event.clientY - rect.top;
    const c = Math.floor(x / cellSize);
    const r = Math.floor(y / cellSize);
    if (r >= 0 && r < rows && c >= 0 && c < cols) {
        return { r, c };
    }
    return null;
}

// Прив'язка обробників подій до кнопок інтерфейсу
document.getElementById('applySizeBtn').addEventListener('click', applySettings);
document.getElementById('toggleBtn').addEventListener('click', toggleSimulation);
document.getElementById('stepBtn').addEventListener('click', stepOnce);
document.getElementById('randomBtn').addEventListener('click', randomizeGrid);
document.getElementById('gliderBtn').addEventListener('click', loadGlider);
document.getElementById('clearBtn').addEventListener('click', clearGrid);

// Події миші для ручного редагування клітин на Canvas
canvas.addEventListener('mousedown', (e) => {
    const cell = getCellFromMouse(e);
    if (!cell) return;
    isDrawing = true;
    drawState = grid[cell.r][cell.c] === 1 ? 0 : 1;
    grid[cell.r][cell.c] = drawState;
    render();
});

canvas.addEventListener('mousemove', (e) => {
    if (!isDrawing) return;
    const cell = getCellFromMouse(e);
    if (!cell) return;
    grid[cell.r][cell.c] = drawState;
    render();
});

window.addEventListener('mouseup', () => {
    isDrawing = false;
});

// Початкова генерація поля при відкритті сторінки
randomizeGrid();