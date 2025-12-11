import * as THREE from 'three';

export default class ThreeSetup {
    constructor() {
        this.canvas = document.getElementById('game-canvas');

        // Scene
        this.scene = new THREE.Scene();
        this.scene.background = new THREE.Color(0x050505);
        this.scene.fog = new THREE.FogExp2(0x000000, 0.15); // Horror fog

        // Camera
        this.camera = new THREE.PerspectiveCamera(75, window.innerWidth / window.innerHeight, 0.1, 1000);
        this.camera.position.set(0, 1.6, 0); // Eye level
        this.camera.rotation.order = 'YXZ'; // Important for FPS look

        // Initial rotation
        this.camera.rotation.set(0, 0, 0);

        // Renderer
        this.renderer = new THREE.WebGLRenderer({ canvas: this.canvas, antialias: true });
        this.renderer.setSize(window.innerWidth, window.innerHeight);
        this.renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
        this.renderer.shadowMap.enabled = true;
        this.renderer.shadowMap.type = THREE.PCFSoftShadowMap;

        // Resize
        window.addEventListener('resize', () => {
            this.camera.aspect = window.innerWidth / window.innerHeight;
            this.camera.updateProjectionMatrix();
            this.renderer.setSize(window.innerWidth, window.innerHeight);
        });

        // Mouse Look
        this.mouseX = 0;
        this.mouseY = 0;
        this.targetRotationX = 0;
        this.targetRotationY = 0;
        this.mouseLookEnabled = true;

        document.addEventListener('mousemove', (e) => {
            if (!this.mouseLookEnabled) return;

            // Normalize -1 to 1
            const x = (e.clientX / window.innerWidth) * 2 - 1;
            const y = (e.clientY / window.innerHeight) * 2 - 1;

            // Limit looking: Left/Right 90 deg, Up/Down 45 deg
            this.targetRotationY = -x * 1.5; // Yaw
            this.targetRotationX = -y * 0.5; // Pitch
        });
    }

    update() {
        if (!this.mouseLookEnabled) return;

        // Smooth interpolation
        this.camera.rotation.y += (this.targetRotationY - this.camera.rotation.y) * 0.1;
        this.camera.rotation.x += (this.targetRotationX - this.camera.rotation.x) * 0.1;
    }

    render() {
        this.update();
        this.renderer.render(this.scene, this.camera);
    }

    raycast(mouse, objects) {
        if (!this.raycaster) this.raycaster = new THREE.Raycaster();
        this.raycaster.setFromCamera(mouse, this.camera);
        const intersects = this.raycaster.intersectObjects(objects);
        if (intersects.length > 0) {
            return intersects[0].object;
        }
        return null;
    }
}
