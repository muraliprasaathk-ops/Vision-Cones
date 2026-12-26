const canvas = document.getElementById("gameCanvas");
const ctx = canvas.getContext("2d");

const GRID_SIZE = 40;

// Designated movement zones (pathways & safe areas)
const movementZones = [
  { x: 40, y: 480, width: 200, height: 120 },  // Lower-left entry corridor
  { x: 240, y: 360, width: 480, height: 160 }, // Central stealth hall
  { x: 680, y: 120, width: 200, height: 280 }, // Right-side approach
  { x: 160, y: 80, width: 520, height: 160 },  // Upper corridor to exit
];

// Visible starting point
const startPoint = {
  x: 60,
  y: 500,
  width: 80,
  height: 80,
  color: "#60a5fa",
};

// Visible destination area
const exitPoint = {
  x: 820,
  y: 60,
  width: 80,
  height: 80,
  color: "#4ade80",
};

// Player positioned at the start zone
const player = {
  x: startPoint.x + startPoint.width / 2,
  y: startPoint.y + startPoint.height / 2,
  radius: 14,
  speed: 220, // pixels per second
  angle: 0,   // facing direction in radians
  dx: 0,
  dy: 0,
  color: "#38bdf8",
};

let gameState = "playing"; // "playing" | "detected"

// Track keyboard input
const keys = {};
window.addEventListener("keydown", (e) => {
  const key = e.key.toLowerCase();
  keys[key] = true;

  if (key === "r" && (gameState === "detected" || gameState === "won")) {
    resetPlayer();
  }
});
window.addEventListener("keyup", (e) => {
  keys[e.key.toLowerCase()] = false;
});

function resetPlayer() {
  player.x = startPoint.x + startPoint.width / 2;
  player.y = startPoint.y + startPoint.height / 2;
  player.angle = 0;
  gameState = "playing";
}

// Walls and cover obstacles
const obstacles = [
  // Outer perimeter walls
  { x: 0, y: 0, width: 960, height: 20 },
  { x: 0, y: 620, width: 960, height: 20 },
  { x: 0, y: 0, width: 20, height: 640 },
  { x: 940, y: 0, width: 20, height: 640 },

  // Interior walls & cover pillars
  { x: 200, y: 440, width: 40, height: 180 },
  { x: 200, y: 240, width: 240, height: 40 },
  { x: 520, y: 240, width: 40, height: 200 },
  { x: 680, y: 400, width: 160, height: 40 },
  { x: 360, y: 80, width: 40, height: 120 },
  { x: 680, y: 160, width: 140, height: 40 },
];

// Guards positioned with clear patrol/visibility areas
const guards = [
  {
    x: 380,
    y: 440,
    radius: 15,
    speed: 90,
    angle: -Math.PI / 2,
    fov: Math.PI / 3,
    range: 180,
    rotationSpeed: 1.1,     // rad/s
    scanAngles: [-Math.PI / 2, -Math.PI / 6, -Math.PI * 0.83],
    scanIndex: 0,
    pauseTimer: 0.6,
    pauseDuration: 0.8,
    color: "#ef4444",
  },
  {
    x: 620,
    y: 320,
    radius: 15,
    speed: 95,
    angle: Math.PI,
    fov: Math.PI / 3,
    range: 180,
    rotationSpeed: 1.2,
    waypoints: [
      { x: 620, y: 320 },
      { x: 620, y: 480 },
      { x: 420, y: 480 },
      { x: 620, y: 480 },
    ],
    waypointIndex: 1,
    pauseTimer: 0.4,
    pauseDuration: 0.6,
    color: "#ef4444",
  },
  {
    x: 540,
    y: 140,
    radius: 15,
    speed: 85,
    angle: 0,
    fov: Math.PI / 2.5,
    range: 200,
    rotationSpeed: 0.9,
    scanAngles: [0, Math.PI / 3, -Math.PI / 4],
    scanIndex: 0,
    pauseTimer: 0.7,
    pauseDuration: 0.9,
    color: "#ef4444",
  },
];

function drawBackground() {
  // Subtle grid across the floor
  ctx.strokeStyle = "#192030";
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

  // Designated movement pathways
  ctx.fillStyle = "rgba(30, 41, 59, 0.45)";
  for (const zone of movementZones) {
    ctx.fillRect(zone.x, zone.y, zone.width, zone.height);
  }
}

function drawZone(zone, label) {
  ctx.fillStyle = zone.color + "26"; // ~15% opacity
  ctx.fillRect(zone.x, zone.y, zone.width, zone.height);

  ctx.strokeStyle = zone.color;
  ctx.lineWidth = 2;
  ctx.strokeRect(zone.x, zone.y, zone.width, zone.height);

  ctx.fillStyle = zone.color;
  ctx.font = "bold 12px system-ui, sans-serif";
  ctx.textAlign = "center";
  ctx.textBaseline = "top";
  ctx.fillText(label, zone.x + zone.width / 2, zone.y + 8);
}

function drawObstacles() {
  ctx.fillStyle = "#475569";
  ctx.strokeStyle = "#64748b";
  ctx.lineWidth = 1.5;

  for (const wall of obstacles) {
    ctx.fillRect(wall.x, wall.y, wall.width, wall.height);
    ctx.strokeRect(wall.x, wall.y, wall.width, wall.height);
  }
}

function normalizeAngle(angle) {
  while (angle > Math.PI) angle -= Math.PI * 2;
  while (angle < -Math.PI) angle += Math.PI * 2;
  return angle;
}

function segmentIntersectsRect(x1, y1, x2, y2, rect) {
  let t0 = 0;
  let t1 = 1;
  const dx = x2 - x1;
  const dy = y2 - y1;

  const checks = [
    [-dx, x1 - rect.x],
    [dx, rect.x + rect.width - x1],
    [-dy, y1 - rect.y],
    [dy, rect.y + rect.height - y1],
  ];

  for (const [p, q] of checks) {
    if (p === 0) {
      if (q < 0) return false;
    } else {
      const r = q / p;
      if (p < 0) {
        if (r > t1) return false;
        if (r > t0) t0 = r;
      } else {
        if (r < t0) return false;
        if (r < t1) t1 = r;
      }
    }
  }
  return t0 <= t1;
}

function hasLineOfSight(x1, y1, x2, y2) {
  for (const wall of obstacles) {
    if (segmentIntersectsRect(x1, y1, x2, y2, wall)) {
      return false;
    }
  }
  return true;
}

function isPlayerInGuardCone(guard) {
  const dx = player.x - guard.x;
  const dy = player.y - guard.y;
  const dist = Math.hypot(dx, dy);

  // 1. Check detection range
  if (dist > guard.range + player.radius) {
    return false;
  }

  // 2. Check viewing angle
  const angleToPlayer = Math.atan2(dy, dx);
  const angleDiff = Math.abs(normalizeAngle(angleToPlayer - guard.angle));
  if (angleDiff > guard.fov / 2) {
    return false;
  }

  // 3. Check line of sight (walls block vision)
  return hasLineOfSight(guard.x, guard.y, player.x, player.y);
}

function updateGuards(dt) {
  for (const guard of guards) {
    if (guard.pauseTimer > 0) {
      guard.pauseTimer -= dt;
      continue;
    }

    // Waypoint patrol behaviour
    if (guard.waypoints && guard.waypoints.length > 1) {
      const target = guard.waypoints[guard.waypointIndex];
      const dx = target.x - guard.x;
      const dy = target.y - guard.y;
      const dist = Math.hypot(dx, dy);
      const step = guard.speed * dt;

      if (dist <= step) {
        guard.x = target.x;
        guard.y = target.y;
        guard.waypointIndex = (guard.waypointIndex + 1) % guard.waypoints.length;
        guard.pauseTimer = guard.pauseDuration;
      } else {
        const moveAngle = Math.atan2(dy, dx);
        guard.angle = moveAngle; // Connect movement direction to vision cone
        guard.x = Math.max(
          20 + guard.radius,
          Math.min(canvas.width - 20 - guard.radius, guard.x + (dx / dist) * step)
        );
        guard.y = Math.max(
          20 + guard.radius,
          Math.min(canvas.height - 20 - guard.radius, guard.y + (dy / dist) * step)
        );
      }
      continue;
    }

    // Stationary rotation behaviour
    if (!guard.scanAngles || guard.scanAngles.length === 0) continue;

    const targetAngle = guard.scanAngles[guard.scanIndex];
    const diff = normalizeAngle(targetAngle - guard.angle);
    const maxStep = guard.rotationSpeed * dt;

    if (Math.abs(diff) <= maxStep) {
      guard.angle = targetAngle;
      guard.scanIndex = (guard.scanIndex + 1) % guard.scanAngles.length;
      guard.pauseTimer = guard.pauseDuration;
    } else {
      guard.angle = normalizeAngle(guard.angle + Math.sign(diff) * maxStep);
    }
  }
}

function circleCircleCollide(a, b) {
  const dist = Math.hypot(a.x - b.x, a.y - b.y);
  return dist < a.radius + b.radius;
}

function checkDetection() {
  for (const guard of guards) {
    // Trigger detection on either vision cone entry or direct physical contact
    guard.alerted = isPlayerInGuardCone(guard) || circleCircleCollide(player, guard);
    if (guard.alerted) {
      gameState = "detected";
      return;
    }
  }

  // Check if player reached the exit zone
  if (circleRectCollide(player.x, player.y, player.radius, exitPoint)) {
    gameState = "won";
  }
}

function drawGuards() {
  for (const guard of guards) {
    // Vision cone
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
    ctx.fillStyle = guard.alerted
      ? "rgba(239, 68, 68, 0.35)"
      : "rgba(250, 204, 21, 0.2)";
    ctx.fill();
    ctx.strokeStyle = guard.alerted
      ? "rgba(239, 68, 68, 0.85)"
      : "rgba(250, 204, 21, 0.55)";
    ctx.lineWidth = 1.5;
    ctx.stroke();

    // Guard sprite (distinct red diamond/armored shape with directional emitter)
    ctx.save();
    ctx.translate(guard.x, guard.y);
    ctx.rotate(guard.angle);

    // Armored diamond body
    ctx.beginPath();
    ctx.moveTo(guard.radius, 0);
    ctx.lineTo(0, guard.radius);
    ctx.lineTo(-guard.radius, 0);
    ctx.lineTo(0, -guard.radius);
    ctx.closePath();
    ctx.fillStyle = guard.color;
    ctx.fill();
    ctx.strokeStyle = "#fca5a5";
    ctx.lineWidth = 2;
    ctx.stroke();

    // Center badge & directional emitter
    ctx.beginPath();
    ctx.arc(0, 0, 5, 0, Math.PI * 2);
    ctx.fillStyle = "#7f1d1d";
    ctx.fill();

    ctx.beginPath();
    ctx.arc(guard.radius - 3, 0, 3, 0, Math.PI * 2);
    ctx.fillStyle = "#fde047";
    ctx.fill();

    ctx.restore();
  }
}

function circleRectCollide(cx, cy, radius, rect) {
  const closestX = Math.max(rect.x, Math.min(cx, rect.x + rect.width));
  const closestY = Math.max(rect.y, Math.min(cy, rect.y + rect.height));
  const distX = cx - closestX;
  const distY = cy - closestY;
  return distX * distX + distY * distY < radius * radius;
}

function collidesWithObstacles(x, y, radius) {
  // Keep within canvas bounds
  if (
    x - radius < 0 ||
    x + radius > canvas.width ||
    y - radius < 0 ||
    y + radius > canvas.height
  ) {
    return true;
  }

  for (const wall of obstacles) {
    if (circleRectCollide(x, y, radius, wall)) {
      return true;
    }
  }
  return false;
}

function updatePlayer(dt) {
  let moveX = 0;
  let moveY = 0;

  if (keys["w"] || keys["arrowup"]) moveY -= 1;
  if (keys["s"] || keys["arrowdown"]) moveY += 1;
  if (keys["a"] || keys["arrowleft"]) moveX -= 1;
  if (keys["d"] || keys["arrowright"]) moveX += 1;

  // Normalize diagonal movement
  if (moveX !== 0 && moveY !== 0) {
    const inv = 1 / Math.SQRT2;
    moveX *= inv;
    moveY *= inv;
  }

  player.dx = moveX * player.speed;
  player.dy = moveY * player.speed;

  if (moveX !== 0 || moveY !== 0) {
    player.angle = Math.atan2(moveY, moveX);
  }

  // Axis-separated movement for smooth wall sliding
  const nextX = player.x + player.dx * dt;
  if (!collidesWithObstacles(nextX, player.y, player.radius)) {
    player.x = nextX;
  }

  const nextY = player.y + player.dy * dt;
  if (!collidesWithObstacles(player.x, nextY, player.radius)) {
    player.y = nextY;
  }
}

function drawPlayer() {
  ctx.save();
  ctx.translate(player.x, player.y);
  ctx.rotate(player.angle);

  // Outer glow / body
  ctx.beginPath();
  ctx.arc(0, 0, player.radius, 0, Math.PI * 2);
  ctx.fillStyle = player.color;
  ctx.fill();
  ctx.strokeStyle = "#bae6fd";
  ctx.lineWidth = 2.5;
  ctx.stroke();

  // Directional visor/nose indicator
  ctx.beginPath();
  ctx.moveTo(player.radius - 2, 0);
  ctx.lineTo(4, -5);
  ctx.lineTo(4, 5);
  ctx.closePath();
  ctx.fillStyle = "#f8fafc";
  ctx.fill();

  ctx.restore();
}

function drawOverlay() {
  if (gameState === "playing") return;

  ctx.fillStyle = "rgba(15, 23, 42, 0.7)";
  ctx.fillRect(0, 0, canvas.width, canvas.height);

  if (gameState === "detected") {
    ctx.fillStyle = "#f87171";
    ctx.font = "bold 42px system-ui, sans-serif";
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    ctx.fillText("DETECTED!", canvas.width / 2, canvas.height / 2 - 18);

    ctx.fillStyle = "#e2e8f0";
    ctx.font = "18px system-ui, sans-serif";
    ctx.fillText("Press R to Restart", canvas.width / 2, canvas.height / 2 + 24);
  } else if (gameState === "won") {
    ctx.fillStyle = "#4ade80";
    ctx.font = "bold 42px system-ui, sans-serif";
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    ctx.fillText("LEVEL COMPLETE!", canvas.width / 2, canvas.height / 2 - 18);

    ctx.fillStyle = "#e2e8f0";
    ctx.font = "18px system-ui, sans-serif";
    ctx.fillText("Press R to Play Again", canvas.width / 2, canvas.height / 2 + 24);
  }
}

let lastTime = performance.now();

function gameLoop(now) {
  const dt = Math.min((now - lastTime) / 1000, 0.05); // Cap delta time
  lastTime = now;

  if (gameState === "playing") {
    updatePlayer(dt);
    updateGuards(dt);
    checkDetection();
  }

  ctx.clearRect(0, 0, canvas.width, canvas.height);

  drawBackground();
  drawZone(startPoint, "START");
  drawZone(exitPoint, "EXIT");
  drawObstacles();
  drawGuards();
  drawPlayer();
  drawOverlay();

  requestAnimationFrame(gameLoop);
}

requestAnimationFrame(gameLoop);
