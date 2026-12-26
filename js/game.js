const canvas = document.getElementById("gameCanvas");
const ctx = canvas.getContext("2d");

const GRID_SIZE = 40;

// Training environment entities
const player = {
  x: 80,
  y: 520,
  radius: 14,
  color: "#38bdf8",
};

const exitPoint = {
  x: 700,
  y: 60,
  width: 56,
  height: 56,
  color: "#4ade80",
};

const obstacles = [
  // Outer border walls
  { x: 0, y: 0, width: 800, height: 20 },
  { x: 0, y: 580, width: 800, height: 20 },
  { x: 0, y: 0, width: 20, height: 600 },
  { x: 780, y: 0, width: 20, height: 600 },

  // Training cover blocks
  { x: 180, y: 380, width: 120, height: 40 },
  { x: 420, y: 260, width: 40, height: 180 },
  { x: 260, y: 140, width: 160, height: 40 },
  { x: 560, y: 180, width: 120, height: 40 },
];

const guards = [
  {
    x: 340,
    y: 460,
    radius: 14,
    angle: -Math.PI / 2, // Facing up
    fov: Math.PI / 3,    // 60 degrees
    range: 170,
    color: "#f87171",
  },
  {
    x: 600,
    y: 340,
    radius: 14,
    angle: Math.PI,       // Facing left
    fov: Math.PI / 3,    // 60 degrees
    range: 190,
    color: "#f87171",
  },
];

function drawGrid() {
  ctx.strokeStyle = "#1a2030";
  ctx.lineWidth = 1;

  for (let x = 0; x <= canvas.width; x += GRID_SIZE) {
    ctx.beginPath();
    ctx.moveTo(x, 0);
    ctx.lineTo(x, canvas.height);
    ctx.stroke();
  }

  for (let y = 0; y <= canvas.height; y += GRID_SIZE) {
    ctx.beginPath();
    ctx.moveTo(0, y);
    ctx.lineTo(canvas.width, y);
    ctx.stroke();
  }
}

function drawObstacles() {
  ctx.fillStyle = "#475569";
  ctx.strokeStyle = "#64748b";
  ctx.lineWidth = 1;

  for (const wall of obstacles) {
    ctx.fillRect(wall.x, wall.y, wall.width, wall.height);
    ctx.strokeRect(wall.x, wall.y, wall.width, wall.height);
  }
}

function drawExit() {
  ctx.fillStyle = "rgba(74, 222, 128, 0.2)";
  ctx.fillRect(exitPoint.x, exitPoint.y, exitPoint.width, exitPoint.height);

  ctx.strokeStyle = exitPoint.color;
  ctx.lineWidth = 2;
  ctx.strokeRect(exitPoint.x, exitPoint.y, exitPoint.width, exitPoint.height);

  ctx.fillStyle = exitPoint.color;
  ctx.font = "bold 12px system-ui, sans-serif";
  ctx.textAlign = "center";
  ctx.textBaseline = "middle";
  ctx.fillText(
    "EXIT",
    exitPoint.x + exitPoint.width / 2,
    exitPoint.y + exitPoint.height / 2
  );
}

function drawGuards() {
  for (const guard of guards) {
    // Vision cone sector
    ctx.beginPath();
    ctx.moveTo(guard.x, guard.y);
    ctx.arc(
      guard.x,
      guard.y,
      guard.range,
      guard.angle - guard.fov / 2,
      guard.angle + guard.fov / 2
    );
    ctx.closePath();
    ctx.fillStyle = "rgba(250, 204, 21, 0.22)";
    ctx.fill();
    ctx.strokeStyle = "rgba(250, 204, 21, 0.55)";
    ctx.lineWidth = 1.5;
    ctx.stroke();

    // Guard body
    ctx.beginPath();
    ctx.arc(guard.x, guard.y, guard.radius, 0, Math.PI * 2);
    ctx.fillStyle = guard.color;
    ctx.fill();
    ctx.strokeStyle = "#fecaca";
    ctx.lineWidth = 2;
    ctx.stroke();
  }
}

function drawPlayer() {
  ctx.beginPath();
  ctx.arc(player.x, player.y, player.radius, 0, Math.PI * 2);
  ctx.fillStyle = player.color;
  ctx.fill();
  ctx.strokeStyle = "#bae6fd";
  ctx.lineWidth = 2;
  ctx.stroke();
}

function render() {
  ctx.clearRect(0, 0, canvas.width, canvas.height);

  drawGrid();
  drawExit();
  drawObstacles();
  drawGuards();
  drawPlayer();

  requestAnimationFrame(render);
}

requestAnimationFrame(render);
