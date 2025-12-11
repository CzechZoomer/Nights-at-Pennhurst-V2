export default class InputHandler {
    constructor(game) {
        this.game = game;

        // State of interactables
        this.leftDoorClosed = false;
        this.rightDoorClosed = false;
        this.windowOpen = false; // Actually "window light" or "check window"? Requirement says "Window (B) ... openings you will have to check". 
        // Usually means light or closing. Let's assume closure/blocking or checking.
        // "Window... Vent... openings you will have to check". 
        // Usually in FNAF you check lights. Close doors.
        // Let's assume toggleable barriers for now.
        this.windowClosed = false;
        this.ventClosed = false;

        this.flashlightOn = false;
        this.taserActive = false;
        this.hiding = false;

        this.cameraActive = false;
        this.currentCamera = 1;

        this.initListeners();
    }

    initListeners() {
        // Keyboard Controls
        document.addEventListener('keydown', (e) => {
            if (this.game.gameOver) return;

            const key = e.key.toLowerCase();

            // Doors (A/D)
            if (key === 'a') {
                this.leftDoorClosed = !this.leftDoorClosed;
                this.game.playSound('door');
                this.game.world.updateDoors(this.leftDoorClosed, this.rightDoorClosed);
            }
            if (key === 'd') {
                this.rightDoorClosed = !this.rightDoorClosed;
                this.game.playSound('door');
                this.game.world.updateDoors(this.leftDoorClosed, this.rightDoorClosed);
            }

            // Window (W)
            if (key === 'w') {
                this.windowClosed = !this.windowClosed;
                this.game.playSound('metal');
                this.game.world.updateWindow(this.windowClosed);
            }

            // Taser (T)
            if (key === 't') {
                this.triggerTaser();
            }

            // Flashlight / Kill Window Enemy (F)
            if (key === 'f') {
                this.flashlightOn = !this.flashlightOn;
                // Immediate check for window kill handled in Game.js checkAttacks or we can flag it here
            }

            // Hide (H)
            if (key === 'h') {
                this.hiding = !this.hiding;
                // Visual toggle handled in Game.render
            }

            // Camera Toggle (S)
            if (key === 's') {
                if (this.cameraActive) {
                    this.toggleCamera(false);
                } else if (!this.hiding && this.game.sanity > 0) {
                    this.toggleCamera(true);
                }
            }

            // Fix Vent (V)
            if (key === 'v') {
                this.game.fixVent();
            }
        });

        // Keep Camera Button & Map clicks
        const camBtn = document.getElementById('camera-btn');
        if (camBtn) {
            camBtn.addEventListener('click', (e) => {
                e.preventDefault();
                e.stopPropagation();
                if (!this.hiding && this.game.sanity > 0) {
                    this.toggleCamera(true);
                }
            });
        }

        const closeCamBtn = document.getElementById('close-camera');
        if (closeCamBtn) {
            closeCamBtn.addEventListener('click', (e) => {
                e.preventDefault();
                e.stopPropagation();
                this.toggleCamera(false);
            });
        }

        // Camera Selection Logic
        document.querySelectorAll('.cam-select').forEach(btn => {
            btn.addEventListener('click', (e) => {
                e.preventDefault();
                e.stopPropagation();
                const target = e.target.closest('.cam-select');
                if (target && target.dataset.cam) {
                    this.currentCamera = parseInt(target.dataset.cam);
                    this.game.ui.updateCameraMap(this.currentCamera);
                }
            });
        });
    }

    triggerTaser() {
        if (this.game.power > 10) {
            this.taserActive = true;
            this.game.consumePower(10);
            this.game.playSound('zap');
            setTimeout(() => {
                this.taserActive = false;
            }, 500);
        }
    }

    updateButtonState(id, isActive) {
        const el = document.getElementById(id);
        if (isActive) el.classList.add('active');
        else el.classList.remove('active');
    }

    toggleCamera(active) {
        this.cameraActive = active;
        const camUI = document.getElementById('camera-ui');
        if (active) {
            camUI.classList.remove('hidden');
            this.game.playSound('camera_up');
        } else {
            camUI.classList.add('hidden');
            this.game.playSound('camera_down');
        }

        // Reset Mouse Look for instant alignment when closing/opening
        if (this.game.threeSetup) {
            this.game.threeSetup.targetRotationX = 0;
            this.game.threeSetup.targetRotationY = 0;
        }
    }
}
