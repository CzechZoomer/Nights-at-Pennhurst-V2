export default class UIManager {
    constructor(game) {
        this.game = game;

        this.healthBar = document.getElementById('health-bar');
        this.powerBar = document.getElementById('power-bar');
        this.sanityBar = document.getElementById('sanity-bar');
        this.timeDisplay = document.getElementById('time-display');

        this.cameraFeed = document.getElementById('camera-feed');
        this.cameraLabel = document.getElementById('camera-label');
    }

    update(dt) {
        // Update Bars
        this.healthBar.style.width = `${Math.max(0, this.game.health)}%`;
        this.powerBar.style.width = `${Math.max(0, this.game.power)}%`;
        this.sanityBar.style.width = `${Math.max(0, this.game.sanity)}%`;

        // Color warnings
        if (this.game.power < 20) this.powerBar.style.backgroundColor = '#f00';
        else this.powerBar.style.backgroundColor = '#dd0';

        // Update Humidity
        const humBar = document.getElementById('humidity-bar');
        if (humBar) humBar.style.width = `${this.game.humidity}%`;

        // Alarm Overlay
        const alarm = document.getElementById('alarm-overlay');
        if (alarm) {
            if (this.game.humidity >= 100) alarm.classList.remove('hidden');
            else alarm.classList.add('hidden');
        }

        // Update Time
        // 1 real second = 1 game minute usually? Or something.
        // Let's say game runs from 12 AM to 6 AM.
        const hour = Math.floor(this.game.gameTime / 60);
        const ampm = hour >= 12 ? 'PM' : 'AM';
        const displayHour = hour === 0 ? 12 : hour;
        this.timeDisplay.innerText = `${displayHour}:00 ${ampm}`;
    }

    updateCameraMap(camId) {
        this.cameraLabel.innerText = `CAM 0${camId}`;

        // Update Active Class
        document.querySelectorAll('.cam-select').forEach(b => b.classList.remove('active'));
        const activeBtn = document.querySelector(`.cam-select[data-cam="${camId}"]`);
        if (activeBtn) {
            activeBtn.classList.add('active');
        } else {
            console.log(`UI: Map button not found for camId ${camId} (Might be intentional if hidden)`);
        }

        this.renderCameraFeed(camId);
    }

    renderCameraFeed(camId) {
        // 3D View: We rely on the Game.js moving the camera.
        // We just need to ensure this element is transparent.
        this.cameraFeed.style.backgroundImage = 'none';

        // Remove old 2D overlays
        const oldInmates = this.cameraFeed.querySelectorAll('.inmate-sprite');
        oldInmates.forEach(el => el.remove());

        // Check for inmates for label
        const inmatesHere = this.game.inmates.filter(i => i.currentCam === camId);
        if (inmatesHere.length > 0) {
            this.cameraLabel.innerText += " [DETECTED]";
        }
    }

    // getInmateImage removed as we are using white squares

    triggerBloodEffect() {
        const blood = document.getElementById('blood-overlay');
        if (blood) {
            blood.classList.remove('hidden');
            blood.classList.add('active');
            setTimeout(() => {
                blood.classList.remove('active');
                blood.classList.add('hidden');
            }, 1000);
        }
    }

    triggerJumpscare(inmateName) {
        const jump = document.getElementById('jumpscare');
        jump.classList.remove('hidden');

        // Hide after 0.5s unless game over
        setTimeout(() => {
            // If Game Over, we might want to keep it or fade it
            // For now, let's clear it so Game Over text is visible
            if (!this.game.gameOver) {
                jump.classList.add('hidden');
            } else {
                // If game over, hide jumpscare after a moment to reveal Game Over screen?
                // Or keep it as background? 
                // Let's fade it out to Game Over
                setTimeout(() => {
                    jump.classList.add('hidden');
                }, 2000);
            }
        }, 500);
    }

    showGameOver(reason) {
        // Delay showing game over slightly to let jumpscare happen
        setTimeout(() => {
            const go = document.getElementById('game-over');
            go.classList.remove('hidden');
            go.style.display = 'flex'; // Force display
            document.getElementById('death-reason').innerText = reason;
        }, 1000);
    }

    showNotification(msg) {
        console.log("NOTIFY: " + msg);
        // Could be a UI element
    }

    togglePowerUI(hasPower) {
        const hud = document.getElementById('hud');
        if (hud) {
            hud.style.opacity = hasPower ? '1' : '0.3';
            // Disable interactions visually?
        }
        const inter = document.getElementById('interactables');
        if (inter) {
            inter.style.display = hasPower ? 'block' : 'none';
        }
    }
}
