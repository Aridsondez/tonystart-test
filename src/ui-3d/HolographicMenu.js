import * as THREE from 'three';

export class HolographicMenu {
    constructor(scene) {
        this.scene = scene;
        this.menuGroup = new THREE.Group();
        this.menuItems = [];
        this.isVisible = false;

        // Menu configuration
        this.radius = 3;
        this.itemCount = 6;
        this.selectedIndex = -1;

        this.init();
    }

    init() {
        // Create circular menu items
        const itemNames = ['Home', 'Search', 'Bookmarks', 'History', 'Settings', 'Close'];

        for (let i = 0; i < this.itemCount; i++) {
            const angle = (i / this.itemCount) * Math.PI * 2;
            const x = Math.cos(angle) * this.radius;
            const y = Math.sin(angle) * this.radius;

            // Create menu item
            const item = this.createMenuItem(itemNames[i], x, y);
            this.menuItems.push(item);
            this.menuGroup.add(item.mesh);
        }

        // Position menu in front of camera
        this.menuGroup.position.z = -8;
        this.menuGroup.visible = false;

        this.scene.add(this.menuGroup);
    }

    createMenuItem(label, x, y) {
        // Create holographic panel
        const geometry = new THREE.PlaneGeometry(1.5, 0.8);
        const material = new THREE.MeshBasicMaterial({
            color: 0x00ffff,
            transparent: true,
            opacity: 0.3,
            side: THREE.DoubleSide
        });

        const mesh = new THREE.Mesh(geometry, material);
        mesh.position.set(x, y, 0);

        // Add border
        const borderGeometry = new THREE.EdgesGeometry(geometry);
        const borderMaterial = new THREE.LineBasicMaterial({
            color: 0x00ffff,
            linewidth: 2
        });
        const border = new THREE.LineSegments(borderGeometry, borderMaterial);
        mesh.add(border);

        // Add glow
        const glowGeometry = new THREE.PlaneGeometry(1.6, 0.9);
        const glowMaterial = new THREE.MeshBasicMaterial({
            color: 0x00ffff,
            transparent: true,
            opacity: 0.1,
            side: THREE.DoubleSide,
            blending: THREE.AdditiveBlending
        });
        const glow = new THREE.Mesh(glowGeometry, glowMaterial);
        glow.position.z = -0.01;
        mesh.add(glow);

        return {
            mesh,
            label,
            material,
            glowMaterial
        };
    }

    show() {
        this.menuGroup.visible = true;
        this.isVisible = true;

        // Animate in
        this.menuGroup.scale.set(0, 0, 0);
        const targetScale = 1;

        const animate = () => {
            const current = this.menuGroup.scale.x;
            if (current < targetScale) {
                this.menuGroup.scale.addScalar(0.05);
                requestAnimationFrame(animate);
            } else {
                this.menuGroup.scale.set(1, 1, 1);
            }
        };
        animate();
    }

    hide() {
        this.menuGroup.visible = false;
        this.isVisible = false;
    }

    toggle() {
        if (this.isVisible) {
            this.hide();
        } else {
            this.show();
        }
    }

    update(handPosition) {
        if (!this.isVisible) return;

        // Rotate menu slowly
        this.menuGroup.rotation.z += 0.002;

        // Highlight item based on hand position
        const closest = this.findClosestItem(handPosition);
        this.setSelected(closest);
    }

    findClosestItem(handPosition) {
        // Convert hand position to 3D space
        const handX = (handPosition.x - 0.5) * 10;
        const handY = -(handPosition.y - 0.5) * 10;

        let closestIndex = -1;
        let closestDistance = Infinity;

        this.menuItems.forEach((item, index) => {
            const worldPos = new THREE.Vector3();
            item.mesh.getWorldPosition(worldPos);

            const dx = worldPos.x - handX;
            const dy = worldPos.y - handY;
            const distance = Math.sqrt(dx * dx + dy * dy);

            if (distance < closestDistance && distance < 2) {
                closestDistance = distance;
                closestIndex = index;
            }
        });

        return closestIndex;
    }

    setSelected(index) {
        if (this.selectedIndex === index) return;

        // Deselect previous
        if (this.selectedIndex >= 0) {
            const prev = this.menuItems[this.selectedIndex];
            prev.material.opacity = 0.3;
            prev.glowMaterial.opacity = 0.1;
        }

        // Select new
        this.selectedIndex = index;
        if (index >= 0) {
            const current = this.menuItems[index];
            current.material.opacity = 0.6;
            current.glowMaterial.opacity = 0.3;
        }
    }

    getSelectedLabel() {
        if (this.selectedIndex >= 0) {
            return this.menuItems[this.selectedIndex].label;
        }
        return null;
    }
}
