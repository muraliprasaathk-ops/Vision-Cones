# Vision Cones

A top-down 2D stealth-puzzle game built with **HTML5 Canvas**, **CSS3**, and **vanilla JavaScript**.

## Concept & Objective
Navigate through security-patrolled facilities by reading guard patrol patterns, hiding behind walls and moving blockers, and using designated safe zones to reach the green **EXIT** zone without entering any guard's field of vision.

---

## Controls
- **Move**: `W A S D` or `Arrow Keys` (4-directional & normalized diagonal movement)
- **Pause / Resume**: `P` key or the **Pause** button in the HUD
- **Restart / Next Level**: `R` key or the **Restart** button in the HUD

---

## Gameplay Mechanics
- **Guard Vision Cones**: Guards project wall-occluded raycasted fields of view (`castRay()`). Entering an unoccluded cone or touching a guard triggers detection.
- **Safe Zones**: Teal dashed `SAFE` areas temporarily shield the player from guard vision cones.
- **Alert System**: Two-tier proximity warnings (**Caution** in amber, **Danger** in orange) appear around the player and in the top-center HUD when approaching a guard's sightline.
- **Moving Blockers**: Sliding indigo obstacles in Level 2 block both player movement and guard vision cones, creating dynamic timing windows.
- **Timer & Scoring**: Each level has a countdown timer (`60s` for Level 1, `90s` for Level 2). Completing a level awards `500 + (remaining seconds × 10)` points.
- **Audio & Visual Feedback**: Synthesized Web Audio API sound effects (footsteps, detection alert, level clear chime, UI clicks) and subtle screen-flash transitions.

---

## Level Progression
1. **Level 1: Training Ground** — Open floor with 2 predictable guards, 2 cover blocks, and 1 safe zone.
2. **Level 2: Security Wing** — Narrow corridors, 4 independent guards (rotating sentries + patrolling guards), 2 moving blockers, and 2 strategic safe zones.
Reaching an exit displays a level-complete message, then automatically loads the next level and resets the player and guards. After the final level, press `R` to play again.

---

## Project Structure
- `index.html` — Main Menu, Instructions screen (with visual color guide), Exit screen, HUD bar, and `960×640` Canvas.
- `css/style.css` — Responsive dark stealth UI, menu cards, HUD bar, and legend styling.
- `js/game.js` — Game loop (`requestAnimationFrame`), level loader, collision detection, raycasted vision cones, guard AI, Web Audio synthesizer, and state management.
- `assets/` — Directory for game assets.

---

## How to Run
Open `index.html` directly in any modern desktop or mobile web browser. No build step or external dependencies required.
