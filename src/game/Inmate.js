export default class Inmate {
    constructor(name, startCam, attackRoute, aggression) {
        this.name = name;
        this.currentCam = startCam; // 1-8
        this.attackRoute = attackRoute; // 'left', 'right', 'window', 'vent'
        this.aggression = aggression; // 1-20

        // Start with a delay so they don't move immediately
        // Start with a delay so they don't move immediately
        this.moveTimer = (Math.random() * 5000) + 15000; // 15-20s delay
        this.moveInterval = 5000 - (aggression * 100); // Higher aggression = faster

        this.attackTimer = 0; // Time spent at door
        this.state = 'idle'; // idle, moving, attacking, retreated
    }

    update(dt, game) {
        this.moveTimer -= dt;

        if (this.moveTimer <= 0) {
            this.move(game);
            // Slower: 10-20 seconds + scaling
            this.moveTimer = (Math.random() * 10000) + (10000 - (this.aggression * 300));
        }
    }

    move(game) {
        // Path logic based on currentCam
        // ... (truncated for brevity if unchanged logic is same, but I'll assume logic matches context)
        // 8->7, 7->5/6, 5->3, 6->4, 3->0, 4->0, 1->0, 2->0

        if (this.currentCam === 0) return; // Attacking

        // 30% chance to stay (Idle) -> Increase to 50% for slower feel?
        if (Math.random() < 0.5) return;

        let target = this.currentCam;

        switch (this.currentCam) {
            case 8: target = 7; break; // Cell to Hall
            case 7: target = (Math.random() > 0.5) ? 6 : 5; break; // Hall to Split
            case 6: target = 4; break; // LR Right to Corner Right
            case 5: target = 3; break; // LR Left to Corner Left
            case 4: target = 0; this.attackRoute = 'right'; break; // Corner to Attack
            case 3: target = 0; this.attackRoute = 'left'; break; // Corner to Attack
            case 1: target = 0; this.attackRoute = 'vent'; break;
            case 2: target = 0; this.attackRoute = 'window'; break;
        }

        this.currentCam = target;
        if (target === 0) this.attemptAttack(game);

        console.log(`${this.name} moved to Cam ${this.currentCam}`);
    }

    attemptAttack(game) {
        // Check barriers
        let blocked = false;

        if (this.attackRoute === 'left' && game.input.leftDoorClosed) blocked = true;
        if (this.attackRoute === 'right' && game.input.rightDoorClosed) blocked = true;
        if (this.attackRoute === 'window' && game.input.windowClosed) blocked = true;
        if (this.attackRoute === 'vent' && game.input.ventClosed) blocked = true;

        if (blocked) {
            console.log(`${this.name} blocked! Retreating.`);
            this.currentCam = 4 + Math.floor(Math.random() * 4); // Reset to far cam
            game.playSound('bump');
        } else {
            console.log(`${this.name} at the door!`);
            // Set Dynamic Attack Threshold (3 to 5 seconds)
            this.attackThreshold = 3.0 + Math.random() * 2.0;
        }
    }
}
