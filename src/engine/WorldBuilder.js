import * as THREE from 'three';

export default class WorldBuilder {
    constructor(scene) {
        this.scene = scene;
        this.loader = new THREE.TextureLoader();

        // Materials
        this.materials = {
            wall: new THREE.MeshStandardMaterial({ map: this.loadTexture('public/assets/wall.png') }),
            floor: new THREE.MeshStandardMaterial({ map: this.loadTexture('public/assets/floor.png') }),
            metal: new THREE.MeshStandardMaterial({ map: this.loadTexture('public/assets/metal.png') }),
            wood: new THREE.MeshStandardMaterial({ map: this.loadTexture('public/assets/wood.png') }),
            black: new THREE.MeshBasicMaterial({ color: 0x000000 }),
            screen: new THREE.MeshBasicMaterial({ color: 0x005500 }) // Simple green screen
        };

        this.textures = {
            recruit: this.loadTexture('assets/poster_recruit.png'),
            food: this.loadTexture('assets/poster_food.png'),
            safety: this.loadTexture('assets/poster_safety.png')
        };

        // Materials for posters
        this.materials.posterRecruit = new THREE.MeshStandardMaterial({ map: this.textures.recruit });
        this.materials.posterFood = new THREE.MeshStandardMaterial({ map: this.textures.food });
        this.materials.posterSafety = new THREE.MeshStandardMaterial({ map: this.textures.safety });

        this.objects = {
            leftDoor: null,
            rightDoor: null,
            windowShutter: null,
            ventCover: null
        };

        this.buttons = [];

        this.buildRoom();
    }

    loadTexture(path) {
        const tex = this.loader.load(path);
        tex.wrapS = THREE.RepeatWrapping;
        tex.wrapT = THREE.RepeatWrapping;
        return tex;
    }

    buildRoom() {
        // Room Dimensions: 5m wide, 3m high, 5m deep. Center is 0,0,0
        // Walls
        const wallGeo = new THREE.BoxGeometry(5, 3, 0.1);
        const sideWallGeo = new THREE.BoxGeometry(0.1, 3, 5);

        // Back Wall (Behind player)
        const back = new THREE.Mesh(wallGeo, this.materials.wall);
        back.position.set(0, 1.5, 2.5);
        this.scene.add(back);

        // Front Wall (With window)
        // Creating frame instead of solid wall for window hole?
        // Simpler: Three parts. Left, Right, Top, Bottom.

        // Floor
        const floorGeo = new THREE.PlaneGeometry(5, 5);
        const floor = new THREE.Mesh(floorGeo, this.materials.floor);
        floor.rotation.x = -Math.PI / 2;
        floor.position.y = 0;
        this.scene.add(floor);

        // Ceiling
        const ceil = new THREE.Mesh(floorGeo, this.materials.wall);
        ceil.rotation.x = Math.PI / 2;
        ceil.position.y = 3;
        this.scene.add(ceil);

        // --- Layout ---
        // Left Door Frame
        const leftWall = new THREE.Mesh(new THREE.BoxGeometry(0.1, 3, 5), this.materials.wall);
        leftWall.position.set(-2.5, 1.5, 0);
        // Cutout for door? Boolean is hard.
        // Let's just make the door be ON the wall and slide.
        // Or better: Gaps.
        // Left Wall Part 1 (Back)
        const l1 = new THREE.Mesh(new THREE.BoxGeometry(0.1, 3, 2), this.materials.wall);
        l1.position.set(-2.5, 1.5, 1.5);
        this.scene.add(l1);
        // Left Wall Part 2 (Front)
        const l2 = new THREE.Mesh(new THREE.BoxGeometry(0.1, 3, 1), this.materials.wall);
        l2.position.set(-2.5, 1.5, -2);
        this.scene.add(l2);
        // Doorway L: z from -1.5 to 0.5 (Width 2)

        // Right Wall Similar
        const r1 = new THREE.Mesh(new THREE.BoxGeometry(0.1, 3, 2), this.materials.wall);
        r1.position.set(2.5, 1.5, 1.5);
        this.scene.add(r1);
        const r2 = new THREE.Mesh(new THREE.BoxGeometry(0.1, 3, 1), this.materials.wall);
        r2.position.set(2.5, 1.5, -2);
        this.scene.add(r2);

        // Front Wall (Window)
        // Bottom part
        const fBot = new THREE.Mesh(new THREE.BoxGeometry(5, 1, 0.1), this.materials.wall);
        fBot.position.set(0, 0.5, -2.5);
        this.scene.add(fBot);
        // Top part
        const fTop = new THREE.Mesh(new THREE.BoxGeometry(5, 1, 0.1), this.materials.wall);
        fTop.position.set(0, 2.5, -2.5);
        this.scene.add(fTop);
        // Sides
        const fL = new THREE.Mesh(new THREE.BoxGeometry(1.5, 1, 0.1), this.materials.wall);
        fL.position.set(-1.75, 1.5, -2.5);
        this.scene.add(fL);
        const fR = new THREE.Mesh(new THREE.BoxGeometry(1.5, 1, 0.1), this.materials.wall);
        fR.position.set(1.75, 1.5, -2.5);
        this.scene.add(fR);

        // --- Doors ---
        // Left Door Mesh
        const doorGeo = new THREE.BoxGeometry(0.2, 2.5, 1.5);
        this.objects.leftDoor = new THREE.Mesh(doorGeo, this.materials.metal);
        this.objects.leftDoor.position.set(-2.5, 1.25, -0.5); // Closed pos
        this.scene.add(this.objects.leftDoor);

        // Right Door Mesh
        this.objects.rightDoor = new THREE.Mesh(doorGeo, this.materials.metal);
        this.objects.rightDoor.position.set(2.5, 1.25, -0.5); // Closed pos
        this.scene.add(this.objects.rightDoor);

        // Window Shutter
        const shutterGeo = new THREE.BoxGeometry(2, 1, 0.15);
        this.objects.windowShutter = new THREE.Mesh(shutterGeo, this.materials.metal);
        this.objects.windowShutter.position.set(0, 2, -2.5); // Open (hidden in top wall conceptually or just up)
        this.scene.add(this.objects.windowShutter);

        // Vent (On ground right)
        const ventFrame = new THREE.Mesh(new THREE.BoxGeometry(0.8, 0.8, 0.1), this.materials.metal);
        ventFrame.position.set(1.5, 0.4, -2.4);
        this.scene.add(ventFrame);
        this.objects.ventCover = new THREE.Mesh(new THREE.BoxGeometry(0.7, 0.7, 0.1), this.materials.black); // Using simple black for closed/open distinction?
        this.objects.ventCover.position.set(1.5, 0.4, -2.35);
        this.scene.add(this.objects.ventCover);

        // Desk
        const deskTop = new THREE.Mesh(new THREE.BoxGeometry(3, 0.1, 1), this.materials.wood);
        deskTop.position.set(0, 1, -1.5);
        this.scene.add(deskTop);

        // --- DECOR: Computer ---
        this.addComputer(0, 1.05, -1.5);

        // --- DECOR: Posters ---
        // Back Wall (z=2.5) -> Place at z=2.35
        this.addPoster(1.5, 2, 2.35, Math.PI, 'posterRecruit');
        this.addPoster(-1.5, 2, 2.35, Math.PI, 'posterSafety');

        // Side Walls (x=+-2.5) -> Place at x=+-2.35
        // Move Left Poster to z=1.5 (Solid wall section, behind door)
        this.addPoster(-2.35, 2, 1.5, Math.PI / 2, 'posterFood');

        // Move Right Poster to z=1.5 (Solid wall section)
        // Previous was z=1, which is valid, but let's align with left.
        this.addPoster(2.35, 2, 1.5, -Math.PI / 2, 'posterSafety');

        // Add Ambient Light
        const ambient = new THREE.AmbientLight(0x404040, 0.5); // Soft white light
        this.scene.add(ambient);

        // Ceiling Light (Main)
        this.mainLight = new THREE.PointLight(0xffaa00, 0.5, 10);
        this.mainLight.position.set(0, 2.8, 0);
        this.scene.add(this.mainLight);

        // Flashlight Spotlight
        this.flashLight = new THREE.SpotLight(0xffffff, 0, 15, Math.PI / 4, 0.5, 1);
        this.flashLight.position.set(0, 1.6, 0); // Player eye pos
        this.flashLight.target.position.set(0, 1.6, -5);
        this.scene.add(this.flashLight);
        this.scene.add(this.flashLight.target);

        this.createButton(-2.4, 1.4, 0.5, 'door-left'); // Left Door Button
        this.createButton(2.4, 1.4, 0.5, 'door-right'); // Right Door Button

        // Motion Detectors (Red Lights)
        this.detectors = {
            left: this.createDetector(-2.4, 2.2, 0.5),
            right: this.createDetector(2.4, 2.2, 0.5),
            window: this.createDetector(0, 2.8, -2.4)
        };

        // Camera Rooms
        this.cameraPositions = {}; // camId -> {x,y,z}
        this.inmateCubes = {}; // name -> Mesh
        this.buildCameraRooms();
        this.buildHallways();
    }

    createDetector(x, y, z) {
        const geo = new THREE.SphereGeometry(0.1, 8, 8);
        const mat = new THREE.MeshStandardMaterial({ color: 0x330000, emissive: 0x000000 });
        const mesh = new THREE.Mesh(geo, mat);
        mesh.position.set(x, y, z);
        this.scene.add(mesh);
        return mesh;
    }

    updateDetectors(activeRoutes) {
        // activeRoutes is set of 'left', 'right', 'window'
        const time = Date.now();
        const flash = Math.floor(time / 250) % 2 === 0; // Fast flash

        ['left', 'right', 'window'].forEach(route => {
            const mesh = this.detectors[route];
            if (activeRoutes.has(route) && flash) {
                mesh.material.emissive.setHex(0xff0000);
                mesh.material.color.setHex(0xff0000);
            } else {
                mesh.material.emissive.setHex(0x000000);
                mesh.material.color.setHex(0x330000);
            }
        });
    }

    addPoster(x, y, z, rotY, matName) {
        const geo = new THREE.PlaneGeometry(0.8, 1.2);
        const mesh = new THREE.Mesh(geo, this.materials[matName]);
        mesh.position.set(x, y, z);
        mesh.rotation.y = rotY;
        this.scene.add(mesh);
    }

    addComputer(x, y, z) {
        const grp = new THREE.Group();
        grp.position.set(x, y, z);

        // Monitor
        const monGeo = new THREE.BoxGeometry(0.5, 0.4, 0.3);
        const mon = new THREE.Mesh(monGeo, this.materials.metal);
        mon.position.set(0, 0.2, 0);
        grp.add(mon);

        // Screen
        const scrGeo = new THREE.PlaneGeometry(0.4, 0.3);
        const scr = new THREE.Mesh(scrGeo, this.materials.screen);
        scr.position.set(0, 0.2, 0.16); // Slightly in front
        grp.add(scr);

        // Keyboard
        const keyGeo = new THREE.BoxGeometry(0.6, 0.05, 0.25);
        const key = new THREE.Mesh(keyGeo, this.materials.black);
        key.position.set(0, 0, 0.3);
        grp.add(key);

        this.scene.add(grp);
    }

    buildCameraRooms() {
        // We now have specific rooms for cams 1-8
        // Positions (Far away grid)
        this.buildCell(0, 100, 0);       // Cam 8
        this.buildHall(20, 100, 0);      // Cam 7
        this.buildLivingRoom(40, 100, 0, 0xffaa00); // Cam 6 (Right - Orange light)
        this.buildLivingRoom(60, 100, 0, 0x00aaff); // Cam 5 (Left - Blue light)
        this.buildCorner(80, 100, 0);    // Cam 4
        this.buildCorner(100, 100, 0);   // Cam 3
        this.buildWindowExt(120, 100, 0); // Cam 2
        this.buildVentSys(140, 100, 0);  // Cam 1
    }

    // --- Specific Room Builders ---
    // Moved cameras back closer to -2.4 (Front Wall) to see more room

    buildCell(x, y, z) {
        // Cold, barred room
        this.buildBoxRoom(x, y, z, 5, 5, 4, 0x444455, 0.1);
        this.cameraPositions[8] = new THREE.Vector3(x, y + 2.5, z - 2.4); // Pulled back

        // Bars
        const barGeo = new THREE.CylinderGeometry(0.05, 0.05, 4);
        const barMat = this.materials.metal;
        for (let i = -2; i <= 2; i += 1) {
            const bar = new THREE.Mesh(barGeo, barMat);
            bar.position.set(x + i, y + 2, z + 1);
            this.scene.add(bar);
        }
    }

    buildHall(x, y, z) {
        // Long narrow hall
        this.buildBoxRoom(x, y, z, 4, 10, 4, 0xaaaaaa, 0.3); // Deep Z
        this.cameraPositions[7] = new THREE.Vector3(x, y + 2.5, z - 4.5); // Pulled back significantly
        // Pillars 
        for (let dz = -3; dz <= 3; dz += 3) {
            const pL = new THREE.Mesh(new THREE.BoxGeometry(0.5, 4, 0.5), this.materials.wall);
            pL.position.set(x - 1.5, y + 2, z + dz);
            this.scene.add(pL);
            const pR = new THREE.Mesh(new THREE.BoxGeometry(0.5, 4, 0.5), this.materials.wall);
            pR.position.set(x + 1.5, y + 2, z + dz);
            this.scene.add(pR);
        }
    }

    buildLivingRoom(x, y, z, lightColor) {
        // Wider room, furniture
        this.buildBoxRoom(x, y, z, 6, 6, 4, lightColor, 0.4);
        // Cam 6/5
        const isRight = (lightColor === 0xffaa00);
        const id = isRight ? 6 : 5;
        this.cameraPositions[id] = new THREE.Vector3(x + 2, y + 3, z - 2.8); // High corner

        // Props: Simple blocks
        const table = new THREE.Mesh(new THREE.BoxGeometry(2, 0.5, 2), this.materials.wood);
        table.position.set(x, y + 0.25, z);
        this.scene.add(table);
    }

    buildCorner(x, y, z) {
        // Tight L shape or just small
        this.buildBoxRoom(x, y, z, 3, 3, 4, 0x222222, 0.1);

        if (!this.cameraPositions[4]) this.cameraPositions[4] = new THREE.Vector3(x, y + 2.5, z - 1.4);
        else this.cameraPositions[3] = new THREE.Vector3(x, y + 2.5, z - 1.4);
    }

    buildWindowExt(x, y, z) {
        // Outside window (brick wall?)
        this.buildBoxRoom(x, y, z, 6, 4, 6, 0x050510, 0.2);
        this.cameraPositions[2] = new THREE.Vector3(x, y + 2, z - 2.8);
    }

    buildVentSys(x, y, z) {
        // Low ceiling
        this.buildBoxRoom(x, y, z, 4, 4, 1.5, 0x00ff00, 0.1);
        this.cameraPositions[1] = new THREE.Vector3(x, y + 1, z - 1.8);
    }

    buildBoxRoom(x, y, z, w, d, h, color, intensity) {
        const wallMat = this.materials.wall;
        const floorMat = this.materials.floor;

        // Floor
        const f = new THREE.Mesh(new THREE.PlaneGeometry(w, d), floorMat);
        f.rotation.x = -Math.PI / 2;
        f.position.set(x, y, z);
        this.scene.add(f);

        // Ceiling
        const c = new THREE.Mesh(new THREE.PlaneGeometry(w, d), wallMat);
        c.rotation.x = Math.PI / 2;
        c.position.set(x, y + h, z);
        this.scene.add(c);

        // Walls
        const back = new THREE.Mesh(new THREE.BoxGeometry(w, h, 0.1), wallMat);
        back.position.set(x, y + h / 2, z - d / 2);
        this.scene.add(back);

        const front = new THREE.Mesh(new THREE.BoxGeometry(w, h, 0.1), wallMat);
        front.position.set(x, y + h / 2, z + d / 2);
        this.scene.add(front);

        const left = new THREE.Mesh(new THREE.BoxGeometry(0.1, h, d), wallMat);
        left.position.set(x - w / 2, y + h / 2, z);
        this.scene.add(left);

        const right = new THREE.Mesh(new THREE.BoxGeometry(0.1, h, d), wallMat);
        right.position.set(x + w / 2, y + h / 2, z);
        this.scene.add(right);

        // Light
        const l = new THREE.PointLight(color, intensity, 10);
        l.position.set(x, y + h - 0.5, z);
        this.scene.add(l);
    }

    getInmateCube(name) {
        if (!this.inmateCubes[name]) {
            const geo = new THREE.BoxGeometry(0.6, 1.8, 0.6);
            const mat = new THREE.MeshStandardMaterial({ color: 0xffffff });
            const mesh = new THREE.Mesh(geo, mat);
            this.scene.add(mesh);
            this.inmateCubes[name] = mesh;
        }
        return this.inmateCubes[name];
    }

    updateInmates(inmates) {
        // Reset all to hidden
        Object.values(this.inmateCubes).forEach(c => c.visible = false);

        const time = Date.now() * 0.002; // Global animation time

        inmates.forEach(inmate => {
            let mesh = this.getInmateCube(inmate.name);

            if (inmate.currentCam > 0 && inmate.currentCam <= 8) {
                // Room logic
                mesh.visible = true;
                const roomPos = this.cameraPositions[inmate.currentCam];

                // Base Pos
                const cx = roomPos.x;
                const cy = roomPos.y - 2.5; // Floor level roughly
                const cz = roomPos.z + 2.5; // Center of room? Usually they stand in center

                // Add Movement: Bobbing and slight wandering
                const bob = Math.sin(time + inmate.name.length) * 0.1;
                const wanderX = Math.cos(time * 0.5 + inmate.name.length) * 0.5;
                const wanderZ = Math.sin(time * 0.3 + inmate.name.length) * 0.5;

                mesh.position.set(cx + wanderX, cy + 0.9 + bob, cz + wanderZ - 3); // -3 pushes them deeper into room so camera sees them

            } else if (inmate.currentCam === 0) {
                // ATTACK POSITION (Visible from Office)
                mesh.visible = true;

                // Jitter effect for attackers
                const jitter = (Math.random() - 0.5) * 0.05;

                if (inmate.attackRoute === 'left') {
                    mesh.position.set(-3.5 + jitter, 1.5, 0 + jitter);
                } else if (inmate.attackRoute === 'right') {
                    mesh.position.set(3.5 + jitter, 1.5, 0 + jitter);
                } else if (inmate.attackRoute === 'window') {
                    mesh.position.set(0 + jitter, 1.5, -4);
                } else if (inmate.attackRoute === 'vent') {
                    mesh.position.set(2, 0.5, -2);
                    mesh.scale.set(0.5, 0.5, 0.5);
                }
            }
        });
    }

    // Add Hallway Geometry method
    buildHallways() {
        const wallMat = this.materials.wall;
        const floorMat = this.materials.floor;

        // Left Hallway (visible through door)
        // Floor
        const fL = new THREE.Mesh(new THREE.PlaneGeometry(3, 3), floorMat);
        fL.rotation.x = -Math.PI / 2;
        fL.position.set(-4, 0, 0);
        this.scene.add(fL);
        // Back Wall
        const wL = new THREE.Mesh(new THREE.BoxGeometry(0.1, 3, 3), wallMat);
        wL.position.set(-5.5, 1.5, 0);
        this.scene.add(wL);

        // Right Hallway
        const fR = new THREE.Mesh(new THREE.PlaneGeometry(3, 3), floorMat);
        fR.rotation.x = -Math.PI / 2;
        fR.position.set(4, 0, 0);
        this.scene.add(fR);
        const wR = new THREE.Mesh(new THREE.BoxGeometry(0.1, 3, 3), wallMat);
        wR.position.set(5.5, 1.5, 0);
        this.scene.add(wR);

        // Front Hallway (Window view)
        const fF = new THREE.Mesh(new THREE.PlaneGeometry(5, 3), floorMat);
        fF.rotation.x = -Math.PI / 2;
        fF.position.set(0, 0, -4);
        this.scene.add(fF);
        const wF = new THREE.Mesh(new THREE.BoxGeometry(5, 3, 0.1), wallMat);
        wF.position.set(0, 1.5, -5.5);
        this.scene.add(wF);
    }

    createButton(x, y, z, id) {
        const btnGeo = new THREE.BoxGeometry(0.1, 0.2, 0.2);
        const btnMat = new THREE.MeshStandardMaterial({ color: 0x00ff00, emissive: 0x004400 });
        const mesh = new THREE.Mesh(btnGeo, btnMat);
        mesh.position.set(x, y, z);
        mesh.userData = { id: id, type: 'button' };

        this.scene.add(mesh);
        this.buttons.push(mesh);
        return mesh;
    }

    updateFlashlight(isOn, quaternion) {
        this.flashLight.intensity = isOn ? 2 : 0;
        if (isOn && quaternion) {
            // Move flashlight with camera rotation?
            // Actually Three.js SpotLight orientation is via Target.
            // We need to update the target to be in front of the camera.
            // But checking Game.js render logic is better for this.
            // Wait, WorldBuilder doesn't have reference to Camera.
            // Pass camera position/direction?
            // Simplified: Just set intensity here. Game.js handles direction if possible.
            // Or assumes it follows camera.
        }
    }

    updateDoors(leftClosed, rightClosed) {
        // Simple slide animation target
        // Left
        const targetL = leftClosed ? 1.25 : 4; // Slide up to open? Or down? Let's say slide UP into ceiling is weird. Slide down? 
        // FNAF doors slide down to close.
        // Closed = 1.25 (visible). Open = 4 (up inside wall).

        this.objects.leftDoor.position.y += (targetL - this.objects.leftDoor.position.y) * 0.1;

        // Right
        const targetR = rightClosed ? 1.25 : 4;
        this.objects.rightDoor.position.y += (targetR - this.objects.rightDoor.position.y) * 0.1;

        // Button Colors (Green = Open, Red = Closed)
        const leftBtn = this.buttons.find(b => b.userData.id === 'door-left');
        if (leftBtn) leftBtn.material.color.setHex(leftClosed ? 0xff0000 : 0x00ff00);

        const rightBtn = this.buttons.find(b => b.userData.id === 'door-right');
        if (rightBtn) rightBtn.material.color.setHex(rightClosed ? 0xff0000 : 0x00ff00);
    }

    updateWindow(closed) {
        // Window shutter slides down to close
        // Open = 2.5 (High), Closed = 1.5 (Center)
        const target = closed ? 1.5 : 2.5;
        this.objects.windowShutter.position.y += (target - this.objects.windowShutter.position.y) * 0.1;
    }

    updateVent(closed) {
        // Vent cover slide
        this.objects.ventCover.visible = closed;
    }

    setPowerState(hasPower) {
        // Toggle light intensity
        this.mainLight.intensity = hasPower ? 0.5 : 0;
        // Dim buttons?
        this.buttons.forEach(b => {
            b.visible = hasPower; // Hide buttons in dark? Or dim emissive
            b.material.emissive.setHex(hasPower ? 0x004400 : 0x000000);
        });
    }
}
