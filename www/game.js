const canvas = document.getElementById('board');
const ctx = canvas.getContext('2d');
const COLS = 10, ROWS = 20, BLOCK = 24;

const SHAPES = [
  [[1,1,1,1]],                    // I
  [[1,1],[1,1]],                  // O
  [[0,1,0],[1,1,1]],              // T
  [[1,0,0],[1,1,1]],              // J
  [[0,0,1],[1,1,1]],              // L
  [[0,1,1],[1,1,0]],              // S
  [[1,1,0],[0,1,1]]               // Z
];
const COLORS = ['#0ff','#ff0','#f0f','#00f','#fa0','#0f0','#f00'];

let board = Array.from({length: ROWS}, () => Array(COLS).fill(0));
let score = 0, lines = 0;
let piece = null, dropCounter = 0, dropInterval = 500, lastTime = 0;

function newPiece() {
  const i = Math.floor(Math.random() * SHAPES.length);
  piece = {
    shape: SHAPES[i].map(r => [...r]),
    color: i + 1,
    x: Math.floor((COLS - SHAPES[i][0].length) / 2),
    y: 0
  };
  if (collide()) { gameOver(); }
}

function collide() {
  for (let y = 0; y < piece.shape.length; y++)
    for (let x = 0; x < piece.shape[y].length; x++)
      if (piece.shape[y][x]) {
        const nx = piece.x + x, ny = piece.y + y;
        if (nx < 0 || nx >= COLS || ny >= ROWS || (ny >= 0 && board[ny][nx])) return true;
      }
  return false;
}

function merge() {
  piece.shape.forEach((row, y) => row.forEach((v, x) => {
    if (v) board[piece.y + y][piece.x + x] = piece.color;
  }));
}

function rotate() {
  const s = piece.shape;
  const r = s[0].map((_, i) => s.map(row => row[i]).reverse());
  const old = piece.shape;
  piece.shape = r;
  if (collide()) piece.shape = old;
}

function move(dir) {
  piece.x += dir;
  if (collide()) piece.x -= dir;
}

function drop() {
  piece.y++;
  if (collide()) {
    piece.y--;
    merge();
    clearLines();
    newPiece();
  }
  dropCounter = 0;
}

function hardDrop() {
  while (!collide()) piece.y++;
  piece.y--;
  merge(); clearLines(); newPiece(); dropCounter = 0;
}

function clearLines() {
  for (let y = ROWS - 1; y >= 0; y--) {
    if (board[y].every(v => v)) {
      board.splice(y, 1);
      board.unshift(Array(COLS).fill(0));
      lines++;
      score += 100;
      y++;
    }
  }
  document.getElementById('score').textContent = score;
  document.getElementById('lines').textContent = lines;
}

function draw() {
  ctx.fillStyle = '#000';
  ctx.fillRect(0, 0, canvas.width, canvas.height);
  for (let y = 0; y < ROWS; y++)
    for (let x = 0; x < COLS; x++)
      if (board[y][x]) drawBlock(x, y, COLORS[board[y][x] - 1]);
  if (piece) piece.shape.forEach((row, y) => row.forEach((v, x) => {
    if (v) drawBlock(piece.x + x, piece.y + y, COLORS[piece.color - 1]);
  }));
}

function drawBlock(x, y, color) {
  ctx.fillStyle = color;
  ctx.fillRect(x * BLOCK, y * BLOCK, BLOCK - 1, BLOCK - 1);
}

function gameOver() {
  alert('Game Over! Score: ' + score);
  board = Array.from({length: ROWS}, () => Array(COLS).fill(0));
  score = 0; lines = 0;
  document.getElementById('score').textContent = 0;
  document.getElementById('lines').textContent = 0;
  newPiece();
}

function update(time = 0) {
  const dt = time - lastTime;
  lastTime = time;
  dropCounter += dt;
  if (dropCounter > dropInterval) drop();
  draw();
  requestAnimationFrame(update);
}

document.getElementById('left').onclick = () => move(-1);
document.getElementById('right').onclick = () => move(1);
document.getElementById('rotate').onclick = rotate;
document.getElementById('down').onclick = hardDrop;

document.addEventListener('keydown', e => {
  if (e.key === 'ArrowLeft') move(-1);
  if (e.key === 'ArrowRight') move(1);
  if (e.key === 'ArrowUp') rotate();
  if (e.key === 'ArrowDown') drop();
  if (e.key === ' ') { e.preventDefault(); hardDrop(); }
});

newPiece();
update();
