import InputHandler from './InputHandler.js';
import UIManager from '../ui/UIManager.js';
import Inmate from './Inmate.js';
import ThreeSetup from '../engine/ThreeSetup.js';
import WorldBuilder from '../engine/WorldBuilder.js';
import * as THREE from 'three';

export default class Game {
    constructor() {
        this.health = 100;
        this.power = 100;
        this.sanity = 100;
        this.humidity = 0;
        this.ventDamaged = false;

        this.gameTime = 0; // minutes passed
        this.maxTime = 360; // 6 hours (6am)
        this.timeRate = 1; // 1 real sec = 1 game min? Maybe too fast. 
        // Let's do 1 real sec = 1 min = 6 mins total play time.
        this.lastHour = 0;

        this.gameOver = false;
        this.gameState = 'PLAY'; // Direct Start

        // 3D Engine
        this.threeSetup = new ThreeSetup();
        this.world = new WorldBuilder(this.threeSetup.scene);

        // Identify Office Camera Position
        this.officeCamPos = new THREE.Vector3(0, 1.6, 0);
        this.officeCamRot = new THREE.Euler(0, 0, 0, 'YXZ');

        this.input = new InputHandler(this);
        this.ui = new UIManager(this);

        this.inmates = [
            // Start in Cell (8)
            new Inmate("Patient Alpha", 8, 'left', 1),
            new Inmate("The Butcher", 8, 'right', 2),
            new Inmate("Crawler", 8, 'vent', 3),         // Moved from 1 to 8 for safety
            new Inmate("Watcher", 8, 'window', 2),       // Moved from 2 to 8 for safety
        ];

        this.sounds = {};
        // We'd load sounds here

        this.startGrace = 2.0; // 2 seconds grace period before logic runs
    }

    startGame(difficulty) {
        this.gameState = 'PLAY';

        // Difficulty Logic (Aggression Base)
        let baseAggro = 1;
        if (difficulty === 'easy') baseAggro = 0;
        if (difficulty === 'hard') baseAggro = 3;

        this.inmates.forEach(i => i.aggression = baseAggro);

        // Reset Time
        this.gameTime = 0;
        this.startGrace = 2.0;

        console.log(`Game Started. Difficulty: ${difficulty}`);
    }

    setBrightness(val) {
        // Simple CSS filter on container
        const container = document.getElementById('game-container');
        if (container) {
            container.style.filter = `brightness(${val})`;
        }
    }

    update(deltaTime) {
        // if (this.gameState !== 'PLAY') return; // Removed for direct start
        if (this.gameOver) return;

        // Grace Period to prevent instant death on load lag
        if (this.startGrace > 0) {
            this.startGrace -= deltaTime / 1000;
            return;
        }

        // Convert ms to seconds
        const dtSeconds = deltaTime / 1000;

        // Time Progress - SLOWER
        this.gameTime += dtSeconds * 1; // 1 real sec = 1 game minute (6 mins total)

        // Difficulty Scaling (Aggression increases every hour)
        const hour = Math.floor(this.gameTime / 60);
        if (hour > this.lastHour) {
            this.lastHour = hour;
            this.inmates.forEach(i => i.aggression += 2);
            console.log(`Hour ${hour}: Aggression increased!`);
        }

        if (this.gameTime >= this.maxTime) {
            this.winGame();
        }

        // Resources
        this.handleResources(dtSeconds);
        this.handleHumidity(dtSeconds);

        // Inmates
        this.inmates.forEach(inmate => inmate.update(deltaTime, this));

        // Check Interactions
        this.checkAttacks(dtSeconds);

        // UI Update
        this.ui.update(dtSeconds);
    }

    handleResources(dt) {
        // Power Drain
        let drainRate = 0.3;
        if (this.input.leftDoorClosed) drainRate += 1;
        if (this.input.rightDoorClosed) drainRate += 1;
        if (this.input.windowClosed) drainRate += 1;
        if (this.input.cameraActive) drainRate += 2;
        if (this.input.flashlightOn) drainRate += 3;

        this.power -= drainRate * dt;
        if (this.power <= 0) {
            this.power = 0;
            if (!this.powerOutage) {
                this.shutDownPower();
            }
        }

        // Sanity Drain
        let sanityDrain = 0;
        if (this.input.hiding) sanityDrain += 2;
        if (this.input.cameraActive && !this.powerOutage) sanityDrain += 0.5;
        if (this.humidity >= 100) sanityDrain += 3; // Panic from Alarm
        if (this.powerOutage) sanityDrain += 5; // Terror in the dark

        this.sanity -= sanityDrain * dt;

        if (this.sanity <= 0) {
            this.sanity = 0;
            this.gameOver = true;
            if (this.powerOutage) {
                this.ui.showGameOver("You died in the dark.\nYour ghost now haunts this facility.");
            } else {
                this.ui.showGameOver("You went INSANE!");
            }
        }

        // Health Drain from Alarm
        if (this.humidity >= 100) {
            this.health -= 2 * dt; // Suffocation/Gas?
            if (this.health <= 0) {
                this.gameOver = true;
                this.ui.showGameOver("Suffocated by Vent Failure!");
            }
        }
    }

    handleHumidity(dt) {
        if (!this.ventDamaged) {
            // Random chance to break: 1% per second?
            if (Math.random() < 0.005 * dt) { // Very rare per frame
                this.ventDamaged = true;
                this.playSound('steam'); // Placeholder
                console.log("Ventilation System Damaged!");
            }
        } else {
            // Humidity rises
            this.humidity += 5 * dt; // Fills in 20 seconds
            if (this.humidity >= 100) {
                this.humidity = 100;
                // Trigger Alarm UI handled in UIManager or here by flag
            }
        }
    }

    fixVent() {
        if (this.power >= 15) {
            this.power -= 15;
            this.ventDamaged = false;
            this.humidity = 0;
            console.log("Ventilation Fixed!");
            this.ui.showNotification("Vent Fixed -15 Power");
        } else {
            console.log("Not enough power to fix vent!");
        }
    }

    checkAttacks(dt) {
        // Agression Multiplier if Alarm is on
        const speedMult = (this.humidity >= 100) ? 2.0 : 1.0;

        this.inmates.forEach(inmate => {
            if (inmate.currentCam === 0) {
                // HIDING DEFENSE (Last Resort)
                if (this.input.hiding) {
                    if (inmate.attackRoute === 'left' || inmate.attackRoute === 'right') {
                        return; // Safe while hiding
                    }
                }

                // Check barriers
                let safe = false;
                if (inmate.attackRoute === 'left' && this.input.leftDoorClosed) safe = true;
                if (inmate.attackRoute === 'right' && this.input.rightDoorClosed) safe = true;
                if (inmate.attackRoute === 'window' && this.input.windowClosed) safe = true;

                if (safe) {
                    if (Math.random() < 0.05) {
                        inmate.currentCam = 4 + Math.floor(Math.random() * 4);
                        this.playSound('bump');
                    }
                    return;
                }

                // DEFENSE: Taser (T)
                if (this.input.taserActive && (inmate.attackRoute === 'left' || inmate.attackRoute === 'right')) {
                    console.log("Tased " + inmate.name);
                    inmate.currentCam = 8;
                    inmate.attackTimer = 0;
                    return;
                }

                // DEFENSE: Flashlight (F)
                if (this.input.flashlightOn && inmate.attackRoute === 'window') {
                    console.log("Flashed " + inmate.name);
                    inmate.currentCam = 5;
                    inmate.attackTimer = 0;
                    return;
                }

                // Attack Countdown
                // USE RANDOMIZED THRESHOLD FROM INMATE
                inmate.attackTimer += dt * speedMult;
                const threshold = inmate.attackThreshold || 4.0; // Default 4 if missing

                if (inmate.attackTimer >= threshold) {
                    this.ui.triggerBloodEffect();
                    this.takeDamage(20, inmate.name);
                    inmate.currentCam = 8;
                    inmate.attackTimer = 0;
                }
            } else {
                inmate.attackTimer = 0;
            }
        });
    }

    takeDamage(amount, source) {
        this.health -= amount;
        this.playSound('scream'); // Placeholder sound

        if (this.health <= 0) {
            this.health = 0;
            this.gameOver = true;
            try {
                if (this.ui) {
                    if (this.ui.triggerJumpscare) this.ui.triggerJumpscare(source);
                    if (this.ui.showGameOver) this.ui.showGameOver(`Killed by ${source}`);
                }
            } catch (e) {
                console.error("DEATH CRASH IGNORED:", e);
                // Fallback attempt to show game over
                const go = document.getElementById('game-over');
                if (go) {
                    go.classList.remove('hidden');
                    go.style.display = 'flex';
                }
            }
        }
    }

    playSound(id) {
        // Placeholder for audio system
        // console.log(`Playing Sound: ${id}`);
    }

    shutDownPower() {
        if (this.powerOutage) return;
        this.powerOutage = true;
        console.log("POWER OUTAGE!");

        // 1. Disable Inputs (Logical)
        this.input.flashlightOn = false;
        this.input.leftDoorClosed = false;
        this.input.rightDoorClosed = false;
        this.input.windowClosed = false;
        this.input.cameraActive = false;

        // 2. Visuals (Force open and dark)
        this.world.updateDoors(false, false);
        this.world.updateWindow(false);
        this.world.setPowerState(false); // Darken room

        // 3. UI
        this.ui.showNotification("POWER LOST - SYSTEMS FAILING");
        this.ui.togglePowerUI(false); // Dim HUD

        // 4. Sound
        this.playSound('power_down');
    }

    render() {
        if (this.world) {
            // Force disable systems visually if power is out, regardless of input
            if (this.powerOutage) {
                this.world.updateDoors(false, false);
                this.world.updateWindow(false);
                if (this.world.updateFlashlight) this.world.updateFlashlight(false);
                if (this.world.setPowerState) this.world.setPowerState(false);
            } else {
                this.world.updateDoors(this.input.leftDoorClosed, this.input.rightDoorClosed);
                this.world.updateWindow(this.input.windowClosed);
                this.world.updateVent(this.input.ventClosed);
                this.world.updateFlashlight(this.input.flashlightOn);
            }

            // ... rest of render ...

            if (this.input.flashlightOn && !this.powerOutage) { // Add check here too just in case
                const vector = new THREE.Vector3(0, 0, -1);
                vector.applyQuaternion(this.threeSetup.camera.quaternion);
                this.world.flashLight.target.position.copy(this.threeSetup.camera.position).add(vector);
            }

            if (this.input.cameraActive && !this.powerOutage) {
                this.threeSetup.mouseLookEnabled = false;
                const camId = this.input.currentCamera || 1;
                const targetPos = this.world.cameraPositions[camId];
                if (targetPos) {
                    this.threeSetup.camera.position.copy(targetPos);
                    this.threeSetup.camera.lookAt(targetPos.x, targetPos.y - 1.5, targetPos.z + 2);
                }
            } else {
                // OFFICE VIEW
                this.threeSetup.mouseLookEnabled = !this.input.hiding;

                if (this.input.hiding) {
                    this.threeSetup.camera.position.set(0, 0.5, 0);
                    this.threeSetup.camera.lookAt(0, 0.5, -1);
                } else {
                    this.threeSetup.camera.position.copy(this.officeCamPos);
                }
            }

            this.world.updateInmates(this.inmates);

            // Motion Detectors (Only work with power?)
            if (!this.powerOutage) {
                const activeRoutes = new Set();
                this.inmates.forEach(inmate => {
                    if (inmate.currentCam === 0) {
                        activeRoutes.add(inmate.attackRoute);
                    }
                });
                this.world.updateDetectors(activeRoutes);
            } else {
                this.world.updateDetectors(new Set()); // No lights
            }
        }

        if (this.threeSetup) {
            this.threeSetup.render();
        }
    }
}
