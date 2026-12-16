var canvas = document.getElementById("lifeCanvas");
var ctx = canvas.getContext("2d");

// Функція-конструктор об'єкта ігрового поля "Життя"
function LifeGame(rowsCount, colsCount, canvasWidth) {
    this.rows = rowsCount;
    this.cols = colsCount;
    this.cellSize = canvasWidth / colsCount;
    this.grid = this.createEmptyGrid();
    this.generation = 0;
    this.isRunning = false;
    this.timerId = null;
}

LifeGame.prototype.createEmptyGrid = function () {
    var arr = [];
    for (var r = 0; r < this.rows; r++) {
        arr[r] = [];
        for (var c = 0; c < this.cols; c++) {
            arr[r][c] = 0;
        }
    }
    return arr;
};

LifeGame.prototype.setSize = function (newSize) {
    this.stop();
    this.rows = newSize;
    this.cols = newSize;
    this.cellSize = canvas.width / this.cols;
    this.grid = this.createEmptyGrid();
    this.generation = 0;
    this.render();
};

LifeGame.prototype.randomize = function (densityPercent) {
    this.stop();
    var chance = densityPercent / 100;
    this.grid = this.createEmptyGrid();

    for (var r = 0; r < this.rows; r++) {
        for (var c = 0; c < this.cols; c++) {
            if (Math.random() < chance) {
                this.grid[r][c] = 1;
            }
        }
    }
    this.generation = 0;
    this.render();
};

LifeGame.prototype.clear = function () {
    this.stop();
    this.grid = this.createEmptyGrid();
    this.generation = 0;
    this.render();
};

LifeGame.prototype.loadGlider = function () {
    this.clear();
    if (this.rows >= 6 && this.cols >= 6) {
        this.grid[1][2] = 1;
        this.grid[2][3] = 1;
        this.grid[3][1] = 1;
        this.grid[3][2] = 1;
        this.grid[3][3] = 1;
    }
    this.render();
};

LifeGame.prototype.countNeighbors = function (r, c, wrapMode) {
    var count = 0;

    for (var dr = -1; dr <= 1; dr++) {
        for (var dc = -1; dc <= 1; dc++) {
            if (dr === 0 && dc === 0) {
                continue;
            }
            var nr = r + dr;
            var nc = c + dc;

            if (wrapMode === "torus") {
                nr = (nr + this.rows) % this.rows;
                nc = (nc + this.cols) % this.cols;
                count += this.grid[nr][nc];
            } else {
                if (nr >= 0 && nr < this.rows && nc >= 0 && nc < this.cols) {
                    count += this.grid[nr][nc];
                }
            }
        }
    }
    return count;
};

LifeGame.prototype.nextStep = function () {
    var wrapMode = document.getElementById("wrapMode").value;
    var nextGrid = this.createEmptyGrid();

    for (var r = 0; r < this.rows; r++) {
        for (var c = 0; c < this.cols; c++) {
            var neighbors = this.countNeighbors(r, c, wrapMode);
            var alive = this.grid[r][c] === 1;

            if (alive && (neighbors === 2 || neighbors === 3)) {
                nextGrid[r][c] = 1;
            } else if (!alive && neighbors === 3) {
                nextGrid[r][c] = 1;
            } else {
                nextGrid[r][c] = 0;
            }
        }
    }

    this.grid = nextGrid;
    this.generation++;
    this.render();
};

LifeGame.prototype.start = function (intervalMs) {
    if (this.isRunning) {
        return;
    }
    var self = this;
    this.isRunning = true;
    document.getElementById("toggleBtn").value = "Пауза";
    this.timerId = setInterval(function () {
        self.nextStep();
    }, intervalMs);
};

LifeGame.prototype.stop = function () {
    this.isRunning = false;
    if (this.timerId !== null) {
        clearInterval(this.timerId);
        this.timerId = null;
    }
    document.getElementById("toggleBtn").value = "Старт";
};

LifeGame.prototype.render = function () {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    var aliveCount = 0;

    for (var r = 0; r < this.rows; r++) {
        for (var c = 0; c < this.cols; c++) {
            var x = c * this.cellSize;
            var y = r * this.cellSize;

            if (this.grid[r][c] === 1) {
                aliveCount++;
                ctx.fillStyle = "#2e8b57";
                ctx.fillRect(x + 1, y + 1, this.cellSize - 2, this.cellSize - 2);
            }

            ctx.strokeStyle = "#dddddd";
            ctx.strokeRect(x, y, this.cellSize, this.cellSize);
        }
    }

    document.getElementById("genCount").innerHTML = this.generation;
    document.getElementById("aliveCount").innerHTML = aliveCount;
};

LifeGame.prototype.toggleCellAt = function (clientX, clientY, forcedState) {
    var rect = canvas.getBoundingClientRect();
    var x = clientX - rect.left;
    var y = clientY - rect.top;
    var c = Math.floor(x / this.cellSize);
    var r = Math.floor(y / this.cellSize);

    if (r >= 0 && r < this.rows && c >= 0 && c < this.cols) {
        if (typeof forcedState === "undefined") {
            this.grid[r][c] = this.grid[r][c] === 1 ? 0 : 1;
        } else {
            this.grid[r][c] = forcedState;
        }
        this.render();
        return this.grid[r][c];
    }
    return null;
};

// Створення екземпляра гри через оператор new
var game = new LifeGame(30, 30, canvas.width);
var isDrawing = false;
var drawState = 1;

function applyGridSize() {
    var size = parseInt(document.getElementById("gridSize").value, 10);
    if (isNaN(size) || size < 10) {
        size = 10;
    }
    if (size > 80) {
        size = 80;
    }
    document.getElementById("gridSize").value = size;
    game.setSize(size);
}

function runRandom() {
    var density = parseInt(document.getElementById("density").value, 10);
    if (isNaN(density) || density < 5) {
        density = 30;
    }
    game.randomize(density);
}

function togglePlay() {
    if (game.isRunning) {
        game.stop();
    } else {
        var speed = parseInt(document.getElementById("speed").value, 10);
        if (isNaN(speed) || speed < 30) {
            speed = 150;
        }
        game.start(speed);
    }
}

window.onload = function () {
    runRandom();
};

canvas.onmousedown = function (event) {
    isDrawing = true;
    var newState = game.toggleCellAt(event.clientX, event.clientY);
    if (newState !== null) {
        drawState = newState;
    }
};

canvas.onmousemove = function (event) {
    if (!isDrawing) {
        return;
    }
    game.toggleCellAt(event.clientX, event.clientY, drawState);
};

window.onmouseup = function () {
    isDrawing = false;
};