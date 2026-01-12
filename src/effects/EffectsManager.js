import * as THREE from 'three';
import { HolographicMenu } from '../ui-3d/HolographicMenu.js';

export class EffectsManager {
    constructor(scene3D) {
        this.scene3D = scene3D;
        this.scene = scene3D.getScene();

        // Particle systems
        this.handTrails = [];
        this.particleBursts = [];

        // UI components
        this.holographicMenu = new HolographicMenu(this.scene);

        // Trail configuration
        this.maxTrailPoints = 50;
        this.trailFadeSpeed = 0.02;

        this.init();
    }

    init() {
        console.log('EffectsManager initialized');
    }

    updateHandPositions(handLandmarks) {
        if (!handLandmarks || handLandmarks.length === 0) {
            return;
        }

        // Update trails for each hand
        handLandmarks.forEach((landmarks, handIndex) => {
            // Use index finger tip (landmark 8) for trail
            const indexTip = landmarks[8];

            if (!this.handTrails[handIndex]) {
                this.handTrails[handIndex] = this.createHandTrail();
            }

            this.updateTrail(this.handTrails[handIndex], indexTip);

            // Update holographic menu if visible
            if (this.holographicMenu.isVisible) {
                this.holographicMenu.update(indexTip);
            }
        });

        // Clean up trails for removed hands
        if (handLandmarks.length < this.handTrails.length) {
            for (let i = handLandmarks.length; i < this.handTrails.length; i++) {
                this.removeTrail(this.handTrails[i]);
            }
            this.handTrails = this.handTrails.slice(0, handLandmarks.length);
        }
    }

    createHandTrail() {
        const geometry = new THREE.BufferGeometry();
        const positions = new Float32Array(this.maxTrailPoints * 3);
        const colors = new Float32Array(this.maxTrailPoints * 3);
        const sizes = new Float32Array(this.maxTrailPoints);

        // Initialize arrays
        for (let i = 0; i < this.maxTrailPoints; i++) {
            positions[i * 3] = 0;
            positions[i * 3 + 1] = 0;
            positions[i * 3 + 2] = 0;

            colors[i * 3] = 0;
            colors[i * 3 + 1] = 1;
            colors[i * 3 + 2] = 1;

            sizes[i] = 10;
        }

        geometry.setAttribute('position', new THREE.BufferAttribute(positions, 3));
        geometry.setAttribute('color', new THREE.BufferAttribute(colors, 3));
        geometry.setAttribute('size', new THREE.BufferAttribute(sizes, 1));

        const material = new THREE.PointsMaterial({
            size: 10,
            vertexColors: true,
            transparent: true,
            opacity: 0.6,
            blending: THREE.AdditiveBlending,
            sizeAttenuation: true
        });

        const trail = new THREE.Points(geometry, material);
        this.scene.add(trail);

        return {
            mesh: trail,
            points: [],
            currentIndex: 0
        };
    }

    updateTrail(trail, position) {
        // Convert normalized coordinates to 3D space
        const x = (position.x - 0.5) * 10;
        const y = -(position.y - 0.5) * 10;
        const z = position.z * 5 || 0;

        // Add new point
        trail.points.push({ x, y, z, age: 0 });

        // Limit trail length
        if (trail.points.length > this.maxTrailPoints) {
            trail.points.shift();
        }

        // Update geometry
        const positions = trail.mesh.geometry.attributes.position.array;
        const sizes = trail.mesh.geometry.attributes.size.array;

        trail.points.forEach((point, i) => {
            positions[i * 3] = point.x;
            positions[i * 3 + 1] = point.y;
            positions[i * 3 + 2] = point.z;

            // Fade out older points
            point.age += this.trailFadeSpeed;
            sizes[i] = Math.max(0, 10 * (1 - point.age));
        });

        // Remove fully faded points
        trail.points = trail.points.filter(p => p.age < 1);

        trail.mesh.geometry.attributes.position.needsUpdate = true;
        trail.mesh.geometry.attributes.size.needsUpdate = true;
    }

    removeTrail(trail) {
        if (trail && trail.mesh) {
            this.scene.remove(trail.mesh);
            trail.mesh.geometry.dispose();
            trail.mesh.material.dispose();
        }
    }

    triggerGestureEffect(gesture) {
        switch (gesture.type) {
            case 'PINCH':
                this.createPinchEffect(gesture.data.position);
                break;

            case 'GRAB':
                this.createGrabEffect(gesture.data.position);
                break;

            case 'SWIPE_LEFT':
            case 'SWIPE_RIGHT':
            case 'SWIPE_UP':
            case 'SWIPE_DOWN':
                this.createSwipeEffect(gesture.data.position, gesture.type);
                break;

            case 'PEACE':
                this.holographicMenu.toggle();
                break;

            case 'THUMBS_UP':
                this.createBurstEffect(gesture.data.position, 0x00ff00);
                break;

            case 'THUMBS_DOWN':
                this.createBurstEffect(gesture.data.position, 0xff0000);
                break;
        }
    }

    createPinchEffect(position) {
        // Create ripple effect
        const geometry = new THREE.RingGeometry(0.1, 0.2, 32);
        const material = new THREE.MeshBasicMaterial({
            color: 0x00ffff,
            transparent: true,
            opacity: 0.8,
            side: THREE.DoubleSide
        });

        const ripple = new THREE.Mesh(geometry, material);
        ripple.position.set(
            (position.x - 0.5) * 10,
            -(position.y - 0.5) * 10,
            0
        );

        this.scene.add(ripple);

        // Animate ripple
        let scale = 1;
        const animate = () => {
            scale += 0.1;
            material.opacity -= 0.05;

            if (material.opacity > 0) {
                ripple.scale.set(scale, scale, 1);
                requestAnimationFrame(animate);
            } else {
                this.scene.remove(ripple);
                geometry.dispose();
                material.dispose();
            }
        };
        animate();
    }

    createGrabEffect(position) {
        // Create pulsing sphere
        const geometry = new THREE.SphereGeometry(0.3, 16, 16);
        const material = new THREE.MeshBasicMaterial({
            color: 0xffff00,
            transparent: true,
            opacity: 0.6,
            wireframe: true
        });

        const sphere = new THREE.Mesh(geometry, material);
        sphere.position.set(
            (position.x - 0.5) * 10,
            -(position.y - 0.5) * 10,
            0
        );

        this.scene.add(sphere);

        // Animate pulse
        let pulsePhase = 0;
        const animate = () => {
            pulsePhase += 0.1;
            const scale = 1 + Math.sin(pulsePhase) * 0.2;
            material.opacity -= 0.02;

            if (material.opacity > 0) {
                sphere.scale.set(scale, scale, scale);
                requestAnimationFrame(animate);
            } else {
                this.scene.remove(sphere);
                geometry.dispose();
                material.dispose();
            }
        };
        animate();
    }

    createSwipeEffect(position, direction) {
        // Create directional particles
        const particleCount = 20;
        const geometry = new THREE.BufferGeometry();
        const positions = new Float32Array(particleCount * 3);
        const velocities = [];

        const x = (position.x - 0.5) * 10;
        const y = -(position.y - 0.5) * 10;

        // Determine direction vector
        let dx = 0, dy = 0;
        switch (direction) {
            case 'SWIPE_LEFT': dx = -1; break;
            case 'SWIPE_RIGHT': dx = 1; break;
            case 'SWIPE_UP': dy = 1; break;
            case 'SWIPE_DOWN': dy = -1; break;
        }

        for (let i = 0; i < particleCount; i++) {
            positions[i * 3] = x;
            positions[i * 3 + 1] = y;
            positions[i * 3 + 2] = 0;

            velocities.push({
                x: dx * (0.1 + Math.random() * 0.1),
                y: dy * (0.1 + Math.random() * 0.1),
                z: (Math.random() - 0.5) * 0.05
            });
        }

        geometry.setAttribute('position', new THREE.BufferAttribute(positions, 3));

        const material = new THREE.PointsMaterial({
            color: 0x00ffff,
            size: 5,
            transparent: true,
            opacity: 0.8,
            blending: THREE.AdditiveBlending
        });

        const particles = new THREE.Points(geometry, material);
        this.scene.add(particles);

        // Animate particles
        let frame = 0;
        const animate = () => {
            frame++;
            material.opacity -= 0.02;

            const pos = geometry.attributes.position.array;
            for (let i = 0; i < particleCount; i++) {
                pos[i * 3] += velocities[i].x;
                pos[i * 3 + 1] += velocities[i].y;
                pos[i * 3 + 2] += velocities[i].z;
            }
            geometry.attributes.position.needsUpdate = true;

            if (material.opacity > 0) {
                requestAnimationFrame(animate);
            } else {
                this.scene.remove(particles);
                geometry.dispose();
                material.dispose();
            }
        };
        animate();
    }

    createBurstEffect(position, color) {
        // Create particle burst
        const particleCount = 30;
        const geometry = new THREE.BufferGeometry();
        const positions = new Float32Array(particleCount * 3);
        const velocities = [];

        const x = (position.x - 0.5) * 10;
        const y = -(position.y - 0.5) * 10;

        for (let i = 0; i < particleCount; i++) {
            positions[i * 3] = x;
            positions[i * 3 + 1] = y;
            positions[i * 3 + 2] = 0;

            const angle = (i / particleCount) * Math.PI * 2;
            const speed = 0.05 + Math.random() * 0.05;
            velocities.push({
                x: Math.cos(angle) * speed,
                y: Math.sin(angle) * speed,
                z: (Math.random() - 0.5) * 0.05
            });
        }

        geometry.setAttribute('position', new THREE.BufferAttribute(positions, 3));

        const material = new THREE.PointsMaterial({
            color: color,
            size: 8,
            transparent: true,
            opacity: 1,
            blending: THREE.AdditiveBlending
        });

        const burst = new THREE.Points(geometry, material);
        this.scene.add(burst);

        // Animate burst
        const animate = () => {
            material.opacity -= 0.03;

            const pos = geometry.attributes.position.array;
            for (let i = 0; i < particleCount; i++) {
                pos[i * 3] += velocities[i].x;
                pos[i * 3 + 1] += velocities[i].y;
                pos[i * 3 + 2] += velocities[i].z;
            }
            geometry.attributes.position.needsUpdate = true;

            if (material.opacity > 0) {
                requestAnimationFrame(animate);
            } else {
                this.scene.remove(burst);
                geometry.dispose();
                material.dispose();
            }
        };
        animate();
    }

    update(delta) {
        // Update particle bursts lifecycle
        this.particleBursts = this.particleBursts.filter(burst => {
            burst.life -= delta;
            return burst.life > 0;
        });
    }
}
