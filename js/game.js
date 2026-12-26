const canvas = document.getElementById("gameCanvas");
const ctx = canvas.getContext("2d");

const hudLevelEl = document.getElementById("hudLevel");
const hudScoreEl = document.getElementById("hudScore");
const hudTimeEl = document.getElementById("hudTime");
const hudStatusEl = document.getElementById("hudStatus");
const pauseBtn = document.getElementById("pauseBtn");
const restartBtn = document.getElementById("restartBtn");

const GRID_SIZE = 40;

const levels = [
  {
    name: "Level 1: Training Ground",
    movementZones: [{ x: 40, y: 40, width: 880, height: 560 }],
    startPoint: { x: 60, y: 500, width: 80, height: 80, color: "#60a5fa" },
    exitPoint: { x: 820, y: 60, width: 80, height: 80, color: "#4ade80" },
    safeZones: [
      { x: 260, y: 420, width: 64, height: 64 },
      { x: 580, y: 200, width: 64, height: 64 },
    ],
    safeZones: [{ x: 180, y: 260, width: 64, height: 64 }],
    obstacles: [
      { x: 0, y: 0, width: 960, height: 20 },
      { x: 0, y: 620, width: 960, height: 20 },
      { x: 0, y: 0, width: 20, height: 640 },
      { x: 940, y: 0, width: 20, height: 640 },
      { x: 260, y: 340, width: 120, height: 40 },
      { x: 560, y: 220, width: 120, height: 40 },
    ],
    movingObstacles: [],
    guards: [
      {
        x: 420,
        y: 440,
        radius: 15,
        speed: 75,
        angle: -Math.PI / 2,
        fov: Math.PI / 3,
        range: 170,
        rotationSpeed: 0.75,
        scanAngles: [-Math.PI / 2, 0, Math.PI / 2, 0],
        scanIndex: 0,
        pauseTimer: 0.8,
        pauseDuration: 1.0,
        color: "#ef4444",
      },
      {
        x: 620,
        y: 160,
        radius: 15,
        speed: 75,
        angle: Math.PI,
        fov: Math.PI / 3,
        range: 170,
        rotationSpeed: 0.75,
        waypoints: [
          { x: 620, y: 160 },
          { x: 460, y: 160 },
        ],
        waypointIndex: 1,
        pauseTimer: 0.8,
        pauseDuration: 1.0,
        color: "#ef4444",
      },
    ],
  },
  {
    name: "Level 2: Security Wing",
    movementZones: [
      { x: 40, y: 460, width: 220, height: 140 },
      { x: 220, y: 240, width: 480, height: 240 },
      { x: 660, y: 60, width: 260, height: 260 },
      { x: 140, y: 60, width: 540, height: 140 },
    ],
    startPoint: { x: 60, y: 500, width: 80, height: 80, color: "#60a5fa" },
    exitPoint: { x: 820, y: 60, width: 80, height: 80, color: "#4ade80" },
    safeZones: [
      { x: 260, y: 420, width: 64, height: 64 },
      { x: 580, y: 200, width: 64, height: 64 },
    ],
    safeZones: [{ x: 180, y: 260, width: 64, height: 64 }],
    obstacles: [
      { x: 0, y: 0, width: 960, height: 20 },
      { x: 0, y: 620, width: 960, height: 20 },
      { x: 0, y: 0, width: 20, height: 640 },
      { x: 940, y: 0, width: 20, height: 640 },
      // Narrow passages & strategic cover
      { x: 200, y: 420, width: 40, height: 200 },
      { x: 200, y: 200, width: 220, height: 40 },
      { x: 520, y: 200, width: 40, height: 220 },
      { x: 680, y: 380, width: 180, height: 40 },
      { x: 360, y: 60, width: 40, height: 100 },
      { x: 660, y: 160, width: 140, height: 40 },
    ],
    movingObstacles: [
      {
        x: 320,
        y: 340,
        width: 80,
        height: 28,
        startX: 280,
        endX: 420,
        speed: 70,
        dir: 1,
      },
      {
        x: 680,
        y: 260,
        width: 28,
        height: 80,
        startY: 220,
        endY: 320,
        speed: 65,
        dir: 1,
      },
    ],
    guards: [
      {
        x: 360,
        y: 480,
        radius: 15,
        speed: 95,
        angle: -Math.PI / 2,
        fov: Math.PI / 3,
        range: 180,
        rotationSpeed: 1.1,
        scanAngles: [-Math.PI / 2, -Math.PI / 6, -Math.PI * 0.83, -Math.PI / 6],
        scanIndex: 0,
        pauseTimer: 0.5,
        pauseDuration: 0.7,
        color: "#ef4444",
      },
      {
        x: 620,
        y: 300,
        radius: 15,
        speed: 105,
        angle: Math.PI,
        fov: Math.PI / 3,
        range: 185,
        rotationSpeed: 1.2,
        waypoints: [
          { x: 620, y: 300 },
          { x: 620, y: 500 },
          { x: 440, y: 500 },
          { x: 620, y: 500 },
        ],
        waypointIndex: 1,
        pauseTimer: 0.4,
        pauseDuration: 0.6,
        color: "#ef4444",
      },
      {
        x: 480,
        y: 120,
        radius: 15,
        speed: 90,
        angle: 0,
        fov: Math.PI / 2.5,
        range: 190,
        rotationSpeed: 1.0,
        waypoints: [
          { x: 440, y: 120 },
          { x: 620, y: 120 },
        ],
        waypointIndex: 1,
        pauseTimer: 0.5,
        pauseDuration: 0.7,
        color: "#ef4444",
      },
      {
        x: 780,
        y: 260,
        radius: 15,
        speed: 90,
        angle: Math.PI,
        fov: Math.PI / 3,
        range: 175,
        rotationSpeed: 1.1,
        scanAngles: [Math.PI, -Math.PI / 2, Math.PI / 2, -Math.PI / 2],
        scanIndex: 0,
        pauseTimer: 0.6,
        pauseDuration: 0.8,
        color: "#ef4444",
      },
    ],
  },
];

let currentLevelIndex = 0;
let movementZones = [];
let startPoint = {};
let exitPoint = {};
let obstacles = [];
let movingObstacles = [];
let safeZones = [];
let guards = [];

const player = {
  x: 100,
  y: 540,
  radius: 14,
  speed: 220,
  angle: 0,
  renderAngle: 0,
  animTime: 0,
  isMoving: false,
  dx: 0,
  dy: 0,
  color: "#38bdf8",
};

let gameState = "playing"; // "playing" | "detected" | "won" | "timeout" | "menu"
let isPaused = false;
let alertLevel = "none"; // "none" | "caution" | "danger"
let score = 0;
let timeRemaining = 60;
let stepSoundTimer = 0;
let flashAlpha = 0;
let flashColor = "#f87171";

// Lightweight Web Audio API synthesizer (no external audio files required)
let audioCtx = null;
function getAudioContext() {
  if (!audioCtx) {
    const AudioCtx = window.AudioContext || window.webkitAudioContext;
    if (AudioCtx) audioCtx = new AudioCtx();
  }
  if (audioCtx && audioCtx.state === "suspended") {
    audioCtx.resume();
  }
  return audioCtx;
}

function playTone(freq, duration, type = "sine", volume = 0.08, delay = 0) {
  const ctxAudio = getAudioContext();
  if (!ctxAudio) return;

  const osc = ctxAudio.createOscillator();
  const gain = ctxAudio.createGain();
  const startTime = ctxAudio.currentTime + delay;

  osc.type = type;
  osc.frequency.setValueAtTime(freq, startTime);

  gain.gain.setValueAtTime(volume, startTime);
  gain.gain.exponentialRampToValueAtTime(0.001, startTime + duration);

  osc.connect(gain);
  gain.connect(ctxAudio.destination);

  osc.start(startTime);
  osc.stop(startTime + duration);
}

function playSound(event) {
  if (event === "step") {
    playTone(180, 0.04, "triangle", 0.025);
  } else if (event === "detected") {
    playTone(440, 0.14, "sawtooth", 0.09, 0);
    playTone(310, 0.22, "sawtooth", 0.09, 0.12);
  } else if (event === "win") {
    playTone(523.25, 0.12, "sine", 0.09, 0);
    playTone(659.25, 0.12, "sine", 0.09, 0.1);
    playTone(783.99, 0.22, "sine", 0.1, 0.2);
  } else if (event === "restart") {
    playTone(320, 0.07, "sine", 0.05);
  }
}

function updateHud() {
  hudLevelEl.textContent = `${currentLevelIndex + 1} / ${levels.length}`;
  hudScoreEl.textContent = score;
  hudTimeEl.textContent = `${Math.ceil(timeRemaining)}s`;

  hudStatusEl.className = "hud-value";
  if (flashAlpha > 0) {
    flashAlpha = Math.max(0, flashAlpha - dt * 1.2);
  }

  if (gameState === "playing") {
    hudStatusEl.textContent = "Stealth";
    hudStatusEl.classList.add("status-playing");
  } else if (gameState === "detected") {
    hudStatusEl.textContent = "Detected!";
    hudStatusEl.classList.add("status-detected");
  } else if (gameState === "won") {
    hudStatusEl.textContent = "Cleared!";
    hudStatusEl.classList.add("status-won");
  } else if (gameState === "timeout") {
    hudStatusEl.textContent = "Time's Up!";
    hudStatusEl.classList.add("status-timeout");
  } else if (gameState === "timeout") {
    ctx.fillStyle = "#fbbf24";
    ctx.font = "bold 42px system-ui, sans-serif";
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    ctx.fillText("TIME'S UP!", canvas.width / 2, canvas.height / 2 - 18);

    ctx.fillStyle = "#e2e8f0";
    ctx.font = "18px system-ui, sans-serif";
    ctx.fillText("Press R to Restart", canvas.width / 2, canvas.height / 2 + 24);
  }
}

function loadLevel(index) {
  currentLevelIndex = index;
  const lvl = levels[currentLevelIndex];
  movementZones = lvl.movementZones;
  startPoint = lvl.startPoint;
  exitPoint = lvl.exitPoint;
  obstacles = lvl.obstacles;
  movingObstacles = lvl.movingObstacles.map((m) => ({ ...m }));
  safeZones = lvl.safeZones || [];
  guards = lvl.guards.map((g) => ({
    ...g,
    waypoints: g.waypoints ? g.waypoints.map((w) => ({ ...w })) : undefined,
    alerted: false,
  }));
  timeRemaining = currentLevelIndex === 0 ? 60 : 90;
  isPaused = false;
  pauseBtn.textContent = "Pause";
  resetPlayer();
  updateHud();
}

// Track keyboard input
const keys = {};
window.addEventListener("keydown", (e) => {
  const key = e.key.toLowerCase();
  keys[key] = true;

  if (key === "p" && gameState === "playing") {
    togglePause();
  }

  if (key === "r") {
    if (gameState === "detected" || gameState === "timeout") {
      loadLevel(currentLevelIndex);
    } else if (gameState === "won") {
      const nextIndex = (currentLevelIndex + 1) % levels.length;
      if (nextIndex === 0) score = 0;
      loadLevel(nextIndex);
    }
  } else if (gameState === "timeout") {
    ctx.fillStyle = "#fbbf24";
    ctx.font = "bold 42px system-ui, sans-serif";
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    ctx.fillText("TIME'S UP!", canvas.width / 2, canvas.height / 2 - 18);

    ctx.fillStyle = "#e2e8f0";
    ctx.font = "18px system-ui, sans-serif";
    ctx.fillText("Press R to Restart", canvas.width / 2, canvas.height / 2 + 24);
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

function getAllObstacles() {
  return obstacles.concat(movingObstacles);
}

function updateMovingObstacles(dt) {
  for (const m of movingObstacles) {
    if (m.startX !== undefined && m.endX !== undefined) {
      m.x += m.dir * m.speed * dt;
      if (m.x >= m.endX) {
        m.x = m.endX;
        m.dir = -1;
      } else if (m.x <= m.startX) {
        m.x = m.startX;
        m.dir = 1;
      }
    }
    if (m.startY !== undefined && m.endY !== undefined) {
      m.y += m.dir * m.speed * dt;
      if (m.y >= m.endY) {
        m.y = m.endY;
        m.dir = -1;
      } else if (m.y <= m.startY) {
        m.y = m.startY;
        m.dir = 1;
      }
    }

    // Gently push player out if a moving blocker slides into them
    if (circleRectCollide(player.x, player.y, player.radius, m)) {
      const pushX = m.startX !== undefined ? m.dir * m.speed * dt : 0;
      const pushY = m.startY !== undefined ? m.dir * m.speed * dt : 0;
      if (!collidesWithObstacles(player.x + pushX, player.y + pushY, player.radius)) {
        player.x += pushX;
        player.y += pushY;
      }
    }
  } else if (gameState === "timeout") {
    ctx.fillStyle = "#fbbf24";
    ctx.font = "bold 42px system-ui, sans-serif";
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    ctx.fillText("TIME'S UP!", canvas.width / 2, canvas.height / 2 - 18);

    ctx.fillStyle = "#e2e8f0";
    ctx.font = "18px system-ui, sans-serif";
    ctx.fillText("Press R to Restart", canvas.width / 2, canvas.height / 2 + 24);
  }
}
const obstacles = [
  // Outer perimeter walls
  { x: 0, y: 0, width: 960, height: 20 },
  { x: 0, y: 620, width: 960, height: 20 },
  { x: 0, y: 0, width: 20, height: 640 },
  { x: 940, y: 0, width: 20, height: 640 },

  // Two simple cover blocks for learning line-of-sight
  { x: 260, y: 340, width: 120, height: 40 },
  { x: 560, y: 220, width: 120, height: 40 },
];

// Two guards with predictable, beginner-friendly patterns
const guards = [
  {
    x: 420,
    y: 440,
    radius: 15,
    speed: 75,
    angle: -Math.PI / 2,
    fov: Math.PI / 3,       // 60-degree vision cone
    range: 170,
    rotationSpeed: 0.75,    // slow, predictable rotation
    scanAngles: [-Math.PI / 2, 0, Math.PI / 2, 0],
    scanIndex: 0,
    pauseTimer: 0.8,
    pauseDuration: 1.0,
    color: "#ef4444",
  },
  {
    x: 620,
    y: 160,
    radius: 15,
    speed: 75,
    angle: Math.PI,
    fov: Math.PI / 3,
    range: 170,
    rotationSpeed: 0.75,
    waypoints: [
      { x: 620, y: 160 },
      { x: 460, y: 160 },
    ],
    waypointIndex: 1,
    pauseTimer: 0.8,
    pauseDuration: 1.0,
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
  } else if (gameState === "timeout") {
    ctx.fillStyle = "#fbbf24";
    ctx.font = "bold 42px system-ui, sans-serif";
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    ctx.fillText("TIME'S UP!", canvas.width / 2, canvas.height / 2 - 18);

    ctx.fillStyle = "#e2e8f0";
    ctx.font = "18px system-ui, sans-serif";
    ctx.fillText("Press R to Restart", canvas.width / 2, canvas.height / 2 + 24);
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

function drawSafeZones() {
  for (const sz of safeZones) {
    ctx.fillStyle = "rgba(20, 184, 166, 0.18)";
    ctx.fillRect(sz.x, sz.y, sz.width, sz.height);

    ctx.save();
    ctx.setLineDash([5, 4]);
    ctx.strokeStyle = "#14b8a6";
    ctx.lineWidth = 2;
    ctx.strokeRect(sz.x, sz.y, sz.width, sz.height);
    ctx.restore();

    ctx.fillStyle = "#2dd4bf";
    ctx.font = "bold 11px system-ui, sans-serif";
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    ctx.fillText("SAFE", sz.x + sz.width / 2, sz.y + sz.height / 2);
  }
}

function drawObstacles() {
  ctx.fillStyle = "#475569";
  ctx.strokeStyle = "#64748b";
  ctx.lineWidth = 1.5;

  for (const wall of obstacles) {
    ctx.fillRect(wall.x, wall.y, wall.width, wall.height);
    ctx.strokeRect(wall.x, wall.y, wall.width, wall.height);
  }

  // Moving environmental blockers
  ctx.fillStyle = "#6366f1";
  ctx.strokeStyle = "#a5b4fc";
  for (const m of movingObstacles) {
    ctx.fillRect(m.x, m.y, m.width, m.height);
    ctx.strokeRect(m.x, m.y, m.width, m.height);
  } else if (gameState === "timeout") {
    ctx.fillStyle = "#fbbf24";
    ctx.font = "bold 42px system-ui, sans-serif";
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    ctx.fillText("TIME'S UP!", canvas.width / 2, canvas.height / 2 - 18);

    ctx.fillStyle = "#e2e8f0";
    ctx.font = "18px system-ui, sans-serif";
    ctx.fillText("Press R to Restart", canvas.width / 2, canvas.height / 2 + 24);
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
  for (const wall of getAllObstacles()) {
    if (segmentIntersectsRect(x1, y1, x2, y2, wall)) {
      return false;
    }
  }
  return true;
}

function isPlayerInSafeZone() {
  for (const sz of safeZones) {
    if (
      player.x >= sz.x &&
      player.x <= sz.x + sz.width &&
      player.y >= sz.y &&
      player.y <= sz.y + sz.height
    ) {
      return true;
    }
  }
  return false;
}

function isPlayerInGuardCone(guard) {
  if (isPlayerInSafeZone()) {
    return false;
  }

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
    guard.animTime = (guard.animTime || 0) + dt;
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
        const angleDiff = normalizeAngle(moveAngle - guard.angle);
        const maxTurn = (guard.rotationSpeed || 2.0) * 2.5 * dt;

        // Smoothly turn toward the waypoint before/while walking
        if (Math.abs(angleDiff) > maxTurn) {
          guard.angle = normalizeAngle(guard.angle + Math.sign(angleDiff) * maxTurn);
        } else {
          guard.angle = moveAngle;
          guard.x = Math.max(
            20 + guard.radius,
            Math.min(canvas.width - 20 - guard.radius, guard.x + (dx / dist) * step)
          );
          guard.y = Math.max(
            20 + guard.radius,
            Math.min(canvas.height - 20 - guard.radius, guard.y + (dy / dist) * step)
          );
        }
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
  } else if (gameState === "timeout") {
    ctx.fillStyle = "#fbbf24";
    ctx.font = "bold 42px system-ui, sans-serif";
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    ctx.fillText("TIME'S UP!", canvas.width / 2, canvas.height / 2 - 18);

    ctx.fillStyle = "#e2e8f0";
    ctx.font = "18px system-ui, sans-serif";
    ctx.fillText("Press R to Restart", canvas.width / 2, canvas.height / 2 + 24);
  }
}

function circleCircleCollide(a, b) {
  const dist = Math.hypot(a.x - b.x, a.y - b.y);
  return dist < a.radius + b.radius;
}

function getGuardProximityAlert(guard) {
  if (isPlayerInSafeZone()) return "none";

  const dx = player.x - guard.x;
  const dy = player.y - guard.y;
  const dist = Math.hypot(dx, dy);

  if (dist > guard.range + 75) return "none";
  if (!hasLineOfSight(guard.x, guard.y, player.x, player.y)) return "none";

  const angleToPlayer = Math.atan2(dy, dx);
  const angleDiff = Math.abs(normalizeAngle(angleToPlayer - guard.angle));

  if (dist <= guard.range + 30 && angleDiff <= guard.fov * 0.65) {
    return "danger";
  }
  if (angleDiff <= guard.fov * 0.85) {
    return "caution";
  }
  return "none";
}

function checkDetection() {
  alertLevel = "none";

  for (const guard of guards) {
    // Trigger detection on either vision cone entry or direct physical contact
    guard.alerted = isPlayerInGuardCone(guard) || circleCircleCollide(player, guard);
    if (guard.alerted) {
      gameState = "detected";
      flashColor = "#ef4444";
      flashAlpha = 0.35;
      playSound("detected");
      return;
    }

    const prox = getGuardProximityAlert(guard);
    if (prox === "danger") {
      alertLevel = "danger";
    } else if (prox === "caution" && alertLevel === "none") {
      alertLevel = "caution";
    }
  }

  // Check if player reached the exit zone
  if (circleRectCollide(player.x, player.y, player.radius, exitPoint)) {
    gameState = "won";
    score += 500 + Math.ceil(timeRemaining) * 10;
    flashColor = "#4ade80";
    flashAlpha = 0.3;
    playSound("win");
    updateHud();
  } else if (gameState === "timeout") {
    ctx.fillStyle = "#fbbf24";
    ctx.font = "bold 42px system-ui, sans-serif";
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    ctx.fillText("TIME'S UP!", canvas.width / 2, canvas.height / 2 - 18);

    ctx.fillStyle = "#e2e8f0";
    ctx.font = "18px system-ui, sans-serif";
    ctx.fillText("Press R to Restart", canvas.width / 2, canvas.height / 2 + 24);
  }
}

function castRay(originX, originY, angle, maxRange) {
  const step = 4;
  const cos = Math.cos(angle);
  const sin = Math.sin(angle);

  for (let dist = 0; dist <= maxRange; dist += step) {
    const px = originX + cos * dist;
    const py = originY + sin * dist;

    for (const wall of getAllObstacles()) {
      if (
        px >= wall.x &&
        px <= wall.x + wall.width &&
        py >= wall.y &&
        py <= wall.y + wall.height
      ) {
        return { x: px, y: py };
      }
    }
  }

  return {
    x: originX + cos * maxRange,
    y: originY + sin * maxRange,
  };
}

function drawGuards() {
  const rayCount = 40;

  for (const guard of guards) {
    // Wall-occluded vision cone
    const startAngle = guard.angle - guard.fov / 2;
    const angleStep = guard.fov / rayCount;

    ctx.beginPath();
    ctx.moveTo(guard.x, guard.y);
    for (let i = 0; i <= rayCount; i++) {
      const rayAngle = startAngle + i * angleStep;
      const hit = castRay(guard.x, guard.y, rayAngle, guard.range);
      ctx.lineTo(hit.x, hit.y);
    }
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

    // Center badge & pulsing directional emitter
    ctx.beginPath();
    ctx.arc(0, 0, 5, 0, Math.PI * 2);
    ctx.fillStyle = "#7f1d1d";
    ctx.fill();

    const emitterRadius =
      3 + Math.sin((guard.animTime || 0) * 8) * 0.7;
    ctx.beginPath();
    ctx.arc(guard.radius - 3, 0, emitterRadius, 0, Math.PI * 2);
    ctx.fillStyle = "#fde047";
    ctx.fill();

    ctx.restore();
  } else if (gameState === "timeout") {
    ctx.fillStyle = "#fbbf24";
    ctx.font = "bold 42px system-ui, sans-serif";
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    ctx.fillText("TIME'S UP!", canvas.width / 2, canvas.height / 2 - 18);

    ctx.fillStyle = "#e2e8f0";
    ctx.font = "18px system-ui, sans-serif";
    ctx.fillText("Press R to Restart", canvas.width / 2, canvas.height / 2 + 24);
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

  for (const wall of getAllObstacles()) {
    if (circleRectCollide(x, y, radius, wall)) {
      return true;
    }
  }
  return false;
}

function updatePlayer(dt) {
  player.animTime += dt;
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
  player.isMoving = moveX !== 0 || moveY !== 0;

  if (player.isMoving) {
    player.angle = Math.atan2(moveY, moveX);
    stepSoundTimer -= dt;
    if (stepSoundTimer <= 0) {
      playSound("step");
      stepSoundTimer = 0.28;
    }
  } else {
    stepSoundTimer = 0;
  }

  // Smoothly interpolate visual facing angle
  const angleDiff = normalizeAngle(player.angle - player.renderAngle);
  player.renderAngle = normalizeAngle(
    player.renderAngle + angleDiff * Math.min(1, dt * 16)
  );

  // Axis-separated movement for smooth wall sliding
  const nextX = player.x + player.dx * dt;
  if (!collidesWithObstacles(nextX, player.y, player.radius)) {
    player.x = nextX;
  }

  const nextY = player.y + player.dy * dt;
  if (!collidesWithObstacles(player.x, nextY, player.radius)) {
    player.y = nextY;
  } else if (gameState === "timeout") {
    ctx.fillStyle = "#fbbf24";
    ctx.font = "bold 42px system-ui, sans-serif";
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    ctx.fillText("TIME'S UP!", canvas.width / 2, canvas.height / 2 - 18);

    ctx.fillStyle = "#e2e8f0";
    ctx.font = "18px system-ui, sans-serif";
    ctx.fillText("Press R to Restart", canvas.width / 2, canvas.height / 2 + 24);
  }
}

function drawPlayer() {
  // Alert proximity ring around player
  if (gameState === "playing" && alertLevel !== "none") {
    ctx.beginPath();
    ctx.arc(player.x, player.y, player.radius + 7, 0, Math.PI * 2);
    ctx.strokeStyle = alertLevel === "danger" ? "#f97316" : "#fbbf24";
    ctx.lineWidth = 2.5;
    ctx.stroke();
  }

  const pulse = player.isMoving
    ? 1 + Math.sin(player.animTime * 14) * 0.06
    : 1 + Math.sin(player.animTime * 3) * 0.025;

  ctx.save();
  ctx.translate(player.x, player.y);
  ctx.rotate(player.renderAngle);
  ctx.scale(pulse, pulse);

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
  if (flashAlpha > 0) {
    ctx.fillStyle = flashColor;
    ctx.globalAlpha = flashAlpha;
    ctx.fillRect(0, 0, canvas.width, canvas.height);
    ctx.globalAlpha = 1;
  }

  if (gameState === "playing" && isPaused) {
    ctx.fillStyle = "rgba(15, 23, 42, 0.7)";
    ctx.fillRect(0, 0, canvas.width, canvas.height);

    ctx.fillStyle = "#38bdf8";
    ctx.font = "bold 42px system-ui, sans-serif";
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    ctx.fillText("PAUSED", canvas.width / 2, canvas.height / 2 - 18);

    ctx.fillStyle = "#e2e8f0";
    ctx.font = "18px system-ui, sans-serif";
    ctx.fillText("Click Resume or Press P to Continue", canvas.width / 2, canvas.height / 2 + 24);
    return;
  }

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
    const nextLabel =
      currentLevelIndex < levels.length - 1
        ? "Press R for Next Level"
        : "Press R to Play Again";
    ctx.fillText(nextLabel, canvas.width / 2, canvas.height / 2 + 24);
  } else if (gameState === "timeout") {
    ctx.fillStyle = "#fbbf24";
    ctx.font = "bold 42px system-ui, sans-serif";
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    ctx.fillText("TIME'S UP!", canvas.width / 2, canvas.height / 2 - 18);

    ctx.fillStyle = "#e2e8f0";
    ctx.font = "18px system-ui, sans-serif";
    ctx.fillText("Press R to Restart", canvas.width / 2, canvas.height / 2 + 24);
  }
}

function drawHud() {
  ctx.fillStyle = "rgba(15, 23, 42, 0.75)";
  ctx.fillRect(28, 28, 230, 32);
  ctx.strokeStyle = "#334155";
  ctx.lineWidth = 1;
  ctx.strokeRect(28, 28, 230, 32);

  ctx.fillStyle = "#f8fafc";
  ctx.font = "bold 14px system-ui, sans-serif";
  ctx.textAlign = "left";
  ctx.textBaseline = "middle";
  ctx.fillText(levels[currentLevelIndex].name, 40, 44);

  // Top-center proximity warning pill
  if (gameState === "playing" && alertLevel !== "none") {
    const isDanger = alertLevel === "danger";
    const msg = isDanger ? "DANGER: Almost Spotted!" : "CAUTION: Guard Nearby";
    const pillColor = isDanger ? "#f97316" : "#fbbf24";

    ctx.fillStyle = "rgba(15, 23, 42, 0.85)";
    ctx.fillRect(canvas.width / 2 - 115, 28, 230, 32);
    ctx.strokeStyle = pillColor;
    ctx.lineWidth = 1.5;
    ctx.strokeRect(canvas.width / 2 - 115, 28, 230, 32);

    ctx.fillStyle = pillColor;
    ctx.font = "bold 13px system-ui, sans-serif";
    ctx.textAlign = "center";
    ctx.fillText(msg, canvas.width / 2, 44);
  }
}

let lastTime = performance.now();

function gameLoop(now) {
  const dt = Math.min((now - lastTime) / 1000, 0.05); // Cap delta time
  lastTime = now;

  if (flashAlpha > 0) {
    flashAlpha = Math.max(0, flashAlpha - dt * 1.2);
  }

  if (gameState === "playing" && !isPaused) {
    timeRemaining = Math.max(0, timeRemaining - dt);
    if (timeRemaining <= 0) {
      gameState = "timeout";
    }
    updatePlayer(dt);
    updateMovingObstacles(dt);
    updateGuards(dt);
    checkDetection();
    updateHud();
  }

  ctx.clearRect(0, 0, canvas.width, canvas.height);

  drawBackground();
  drawZone(startPoint, "START");
  drawZone(exitPoint, "EXIT");
  drawSafeZones();
  drawObstacles();
  drawGuards();
  drawPlayer();
  drawHud();
  drawOverlay();

  requestAnimationFrame(gameLoop);
}

const mainMenu = document.getElementById("mainMenu");
const instructionsScreen = document.getElementById("instructionsScreen");
const exitScreen = document.getElementById("exitScreen");
const gameContainer = document.getElementById("gameContainer");

const playBtn = document.getElementById("playBtn");
const instructionsBtn = document.getElementById("instructionsBtn");
const exitBtn = document.getElementById("exitBtn");
const backToMenuBtn = document.getElementById("backToMenuBtn");
const returnMenuBtn = document.getElementById("returnMenuBtn");

function showScreen(screen) {
  mainMenu.classList.add("hidden");
  instructionsScreen.classList.add("hidden");
  exitScreen.classList.add("hidden");
  gameContainer.classList.add("hidden");
  screen.classList.remove("hidden");
}

playBtn.addEventListener("click", () => {
  playSound("restart");
  score = 0;
  showScreen(gameContainer);
  loadLevel(0);
});

instructionsBtn.addEventListener("click", () => {
  playSound("restart");
  showScreen(instructionsScreen);
});

exitBtn.addEventListener("click", () => {
  playSound("restart");
  showScreen(exitScreen);
});

backToMenuBtn.addEventListener("click", () => {
  playSound("restart");
  showScreen(mainMenu);
});

returnMenuBtn.addEventListener("click", () => {
  playSound("restart");
  showScreen(mainMenu);
});

function togglePause() {
  if (gameState !== "playing") return;
  isPaused = !isPaused;
  pauseBtn.textContent = isPaused ? "Resume" : "Pause";
  playSound("restart");
}

pauseBtn.addEventListener("click", () => {
  togglePause();
  pauseBtn.blur();
});

restartBtn.addEventListener("click", () => {
  playSound("restart");
  loadLevel(currentLevelIndex);
  restartBtn.blur();
});

loadLevel(0);
gameState = "menu";
requestAnimationFrame(gameLoop);
