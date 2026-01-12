import { HandTracker } from './hand-tracking/HandTracker.js';
import { GestureRecognizer } from './gestures/GestureRecognizer.js';
import { BrowserController } from './browser-control/BrowserController.js';
import { Scene3D } from './ui-3d/Scene3D.js';
import { EffectsManager } from './effects/EffectsManager.js';

class TonyStart {
    constructor() {
        this.handTracker = null;
        this.gestureRecognizer = null;
        this.browserController = null;
        this.scene3D = null;
        this.effectsManager = null;

        this.isInitialized = false;
        this.lastFrameTime = 0;
        this.fps = 0;
    }

    async init() {
        console.log('Initializing TonyStart...');

        try {
            // Initialize hand tracking
            this.updateStatus('Initializing hand tracking...');
            this.handTracker = new HandTracker();
            await this.handTracker.init();

            // Initialize gesture recognition
            this.updateStatus('Initializing gesture recognition...');
            this.gestureRecognizer = new GestureRecognizer();

            // Initialize browser controller
            this.updateStatus('Initializing browser controller...');
            this.browserController = new BrowserController();

            // Initialize 3D scene
            this.updateStatus('Initializing 3D scene...');
            this.scene3D = new Scene3D();
            await this.scene3D.init();

            // Initialize effects manager
            this.updateStatus('Initializing effects...');
            this.effectsManager = new EffectsManager(this.scene3D);

            // Set up event listeners
            this.setupEventListeners();

            // Hide loading screen
            document.getElementById('loading').classList.add('hidden');

            this.isInitialized = true;
            this.updateStatus('Ready');

            // Start main loop
            this.animate();

            console.log('TonyStart initialized successfully');
        } catch (error) {
            console.error('Initialization error:', error);
            this.updateStatus('Error: ' + error.message);
        }
    }

    setupEventListeners() {
        // Listen for hand tracking results
        this.handTracker.on('results', (results) => {
            this.handleHandResults(results);
        });

        // Listen for recognized gestures
        this.gestureRecognizer.on('gesture', (gesture) => {
            this.handleGesture(gesture);
        });
    }

    handleHandResults(results) {
        // Update HUD
        const handsCount = results.multiHandLandmarks ? results.multiHandLandmarks.length : 0;
        document.getElementById('hands-count').textContent = handsCount;

        // Pass to gesture recognizer
        if (results.multiHandLandmarks) {
            const gestures = this.gestureRecognizer.recognize(results);

            // Update visual effects
            this.effectsManager.updateHandPositions(results.multiHandLandmarks);
        }
    }

    handleGesture(gesture) {
        console.log('Gesture detected:', gesture.type);

        // Update gesture indicator
        document.getElementById('gesture-indicator').textContent = gesture.type;

        // Execute browser control action
        this.browserController.executeGesture(gesture);

        // Trigger visual effect
        this.effectsManager.triggerGestureEffect(gesture);
    }

    animate() {
        if (!this.isInitialized) return;

        requestAnimationFrame(() => this.animate());

        // Calculate FPS
        const now = performance.now();
        const delta = now - this.lastFrameTime;
        this.fps = Math.round(1000 / delta);
        this.lastFrameTime = now;
        document.getElementById('fps').textContent = this.fps;

        // Update 3D scene
        this.scene3D.render();

        // Update effects
        this.effectsManager.update(delta);
    }

    updateStatus(message) {
        document.getElementById('status').textContent = message;
        console.log('Status:', message);
    }
}

// Initialize app when DOM is ready
if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', () => {
        const app = new TonyStart();
        app.init();
    });
} else {
    const app = new TonyStart();
    app.init();
}
