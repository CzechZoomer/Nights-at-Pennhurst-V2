import Game from './game/Game.js';

console.log("Asylum Watch Initializing (Direct Mode)...");

// Global Game Instance
window.game = new Game();

// Auto-start logic if needed (Game.js constructor checks this too)
if (window.game) {
    // Optional: set default difficulty if startGame needs it
    // window.game.startGame('normal'); 
    // But we set gameState='PLAY' in constructor, so it should just run.
}

// Start Main Loop
let lastTime = performance.now();
function gameLoop(timestamp) {
    const deltaTime = timestamp - lastTime;
    lastTime = timestamp;

    const cappedDelta = Math.min(deltaTime, 100);

    if (window.game) {
        window.game.update(cappedDelta);
        window.game.render();
    }

    requestAnimationFrame(gameLoop);
}

requestAnimationFrame(gameLoop);

// Simple pointer lock on click anywhere
// Smart pointer lock: Only on non-UI clicks
document.addEventListener('click', (e) => {
    // Ignore clicks on buttons or inputs
    if (e.target.closest('button') || e.target.tagName === 'INPUT' || e.target.tagName === 'SELECT') {
        return;
    }

    // Also ignore clicks inside the camera map if it's active? 
    // Actually, button check covers the map buttons. 
    // If clicking empty map space, maybe we DO want to keep cursor?
    // Let's stick to just ignoring explicit interactive elements for now.

    document.body.requestPointerLock();
});
