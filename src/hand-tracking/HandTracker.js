import { Hands } from '@mediapipe/hands';
import { Camera } from '@mediapipe/camera_utils';

/**
 * HandTracker - Real-time hand tracking using MediaPipe Hands
 * Provides webcam access, hand landmark detection, and holographic visualization
 */
export class HandTracker {
    constructor() {
        // MediaPipe instances
        this.hands = null;
        this.camera = null;

        // DOM elements
        this.videoElement = null;
        this.canvasElement = null;
        this.canvasCtx = null;

        // Event listeners
        this.eventListeners = {
            results: []
        };

        // Configuration
        this.config = {
            maxNumHands: 2,
            minDetectionConfidence: 0.7,
            minTrackingConfidence: 0.6,
            modelComplexity: 1 // 0 = lite, 1 = full (more accurate)
        };

        // Visualization settings
        this.visualConfig = {
            primaryColor: '#00ffff',
            glowColor: 'rgba(0, 255, 255, 0.6)',
            landmarkRadius: 5,
            connectionWidth: 2,
            glowBlur: 15
        };

        // Performance tracking
        this.isRunning = false;
        this.lastResults = null;

        // Bind methods
        this.onResults = this.onResults.bind(this);
    }

    /**
     * Initialize MediaPipe Hands and webcam
     */
    async init() {
        console.log('Initializing HandTracker...');

        try {
            // Get DOM elements
            this.videoElement = document.getElementById('webcam');
            this.canvasElement = document.getElementById('hand-canvas');

            if (!this.videoElement || !this.canvasElement) {
                throw new Error('Required DOM elements not found (webcam or hand-canvas)');
            }

            // Set canvas dimensions
            this.canvasElement.width = 320;
            this.canvasElement.height = 240;
            this.canvasCtx = this.canvasElement.getContext('2d');

            // Initialize MediaPipe Hands
            this.hands = new Hands({
                locateFile: (file) => {
                    return `https://cdn.jsdelivr.net/npm/@mediapipe/hands/${file}`;
                }
            });

            // Configure MediaPipe Hands
            this.hands.setOptions({
                maxNumHands: this.config.maxNumHands,
                modelComplexity: this.config.modelComplexity,
                minDetectionConfidence: this.config.minDetectionConfidence,
                minTrackingConfidence: this.config.minTrackingConfidence
            });

            // Set up results callback
            this.hands.onResults(this.onResults);

            // Initialize camera
            await this.initCamera();

            this.isRunning = true;
            console.log('HandTracker initialized successfully');

        } catch (error) {
            console.error('Failed to initialize HandTracker:', error);
            throw error;
        }
    }

    /**
     * Initialize webcam and start video stream
     */
    async initCamera() {
        return new Promise((resolve, reject) => {
            try {
                this.camera = new Camera(this.videoElement, {
                    onFrame: async () => {
                        if (this.hands && this.isRunning) {
                            await this.hands.send({ image: this.videoElement });
                        }
                    },
                    width: 320,
                    height: 240
                });

                this.camera.start()
                    .then(() => {
                        console.log('Camera started successfully');
                        resolve();
                    })
                    .catch((error) => {
                        console.error('Camera start failed:', error);
                        reject(error);
                    });

            } catch (error) {
                reject(error);
            }
        });
    }

    /**
     * Callback for MediaPipe Hands results
     * @param {Object} results - MediaPipe Hands detection results
     */
    onResults(results) {
        if (!this.canvasCtx) return;

        // Store results
        this.lastResults = results;

        // Clear canvas
        this.canvasCtx.save();
        this.canvasCtx.clearRect(0, 0, this.canvasElement.width, this.canvasElement.height);

        // Mirror the canvas to match video
        this.canvasCtx.translate(this.canvasElement.width, 0);
        this.canvasCtx.scale(-1, 1);

        // Draw hands if detected
        if (results.multiHandLandmarks && results.multiHandLandmarks.length > 0) {
            for (let i = 0; i < results.multiHandLandmarks.length; i++) {
                const landmarks = results.multiHandLandmarks[i];
                const handedness = results.multiHandedness[i];

                // Draw hand skeleton and landmarks
                this.drawHand(landmarks, handedness);
            }
        }

        this.canvasCtx.restore();

        // Emit results event
        this.emit('results', {
            multiHandLandmarks: results.multiHandLandmarks,
            multiHandedness: results.multiHandedness,
            multiHandWorldLandmarks: results.multiHandWorldLandmarks,
            image: results.image
        });
    }

    /**
     * Draw hand landmarks and connections with holographic effect
     * @param {Array} landmarks - Array of 21 hand landmarks
     * @param {Object} handedness - Hand classification (left/right)
     */
    drawHand(landmarks, handedness) {
        if (!landmarks || landmarks.length !== 21) return;

        const ctx = this.canvasCtx;
        const width = this.canvasElement.width;
        const height = this.canvasElement.height;

        // Define hand connections (bone structure)
        const connections = [
            // Thumb
            [0, 1], [1, 2], [2, 3], [3, 4],
            // Index finger
            [0, 5], [5, 6], [6, 7], [7, 8],
            // Middle finger
            [0, 9], [9, 10], [10, 11], [11, 12],
            // Ring finger
            [0, 13], [13, 14], [14, 15], [15, 16],
            // Pinky
            [0, 17], [17, 18], [18, 19], [19, 20],
            // Palm
            [5, 9], [9, 13], [13, 17]
        ];

        // Draw connections (hand skeleton) with glow effect
        ctx.strokeStyle = this.visualConfig.primaryColor;
        ctx.lineWidth = this.visualConfig.connectionWidth;
        ctx.shadowBlur = this.visualConfig.glowBlur;
        ctx.shadowColor = this.visualConfig.glowColor;

        connections.forEach(([startIdx, endIdx]) => {
            const start = landmarks[startIdx];
            const end = landmarks[endIdx];

            ctx.beginPath();
            ctx.moveTo(start.x * width, start.y * height);
            ctx.lineTo(end.x * width, end.y * height);
            ctx.stroke();
        });

        // Draw landmarks (joint points) with enhanced glow
        ctx.shadowBlur = this.visualConfig.glowBlur + 5;

        landmarks.forEach((landmark, index) => {
            const x = landmark.x * width;
            const y = landmark.y * height;

            // Outer glow
            ctx.fillStyle = this.visualConfig.glowColor;
            ctx.beginPath();
            ctx.arc(x, y, this.visualConfig.landmarkRadius + 3, 0, 2 * Math.PI);
            ctx.fill();

            // Inner bright point
            ctx.shadowBlur = this.visualConfig.glowBlur + 10;
            ctx.fillStyle = this.visualConfig.primaryColor;
            ctx.beginPath();
            ctx.arc(x, y, this.visualConfig.landmarkRadius, 0, 2 * Math.PI);
            ctx.fill();

            // Key landmarks (fingertips) - extra bright
            if ([4, 8, 12, 16, 20].includes(index)) {
                ctx.fillStyle = '#ffffff';
                ctx.shadowBlur = this.visualConfig.glowBlur + 15;
                ctx.beginPath();
                ctx.arc(x, y, this.visualConfig.landmarkRadius - 2, 0, 2 * Math.PI);
                ctx.fill();
            }
        });

        // Reset shadow
        ctx.shadowBlur = 0;

        // Draw handedness label with holographic style
        this.drawHandLabel(landmarks[0], handedness, width, height);
    }

    /**
     * Draw hand label (Left/Right) near wrist
     * @param {Object} wristLandmark - Wrist landmark position
     * @param {Object} handedness - Hand classification
     * @param {number} width - Canvas width
     * @param {number} height - Canvas height
     */
    drawHandLabel(wristLandmark, handedness, width, height) {
        const ctx = this.canvasCtx;
        const x = wristLandmark.x * width;
        const y = wristLandmark.y * height;

        const label = handedness.label; // 'Left' or 'Right'
        const score = (handedness.score * 100).toFixed(0);
        const text = `${label} (${score}%)`;

        // Text styling
        ctx.font = 'bold 12px Arial';
        ctx.textAlign = 'center';
        ctx.textBaseline = 'bottom';

        // Text glow effect
        ctx.shadowBlur = 10;
        ctx.shadowColor = this.visualConfig.glowColor;
        ctx.fillStyle = this.visualConfig.primaryColor;

        // Draw text above wrist
        ctx.fillText(text, x, y - 10);

        // Reset shadow
        ctx.shadowBlur = 0;
    }

    /**
     * Event emitter - register event listener
     * @param {string} event - Event name ('results')
     * @param {Function} callback - Callback function
     */
    on(event, callback) {
        if (!this.eventListeners[event]) {
            this.eventListeners[event] = [];
        }
        this.eventListeners[event].push(callback);
    }

    /**
     * Event emitter - emit event to all listeners
     * @param {string} event - Event name
     * @param {*} data - Event data
     */
    emit(event, data) {
        if (this.eventListeners[event]) {
            this.eventListeners[event].forEach(callback => {
                try {
                    callback(data);
                } catch (error) {
                    console.error(`Error in ${event} event listener:`, error);
                }
            });
        }
    }

    /**
     * Remove event listener
     * @param {string} event - Event name
     * @param {Function} callback - Callback function to remove
     */
    off(event, callback) {
        if (this.eventListeners[event]) {
            this.eventListeners[event] = this.eventListeners[event].filter(
                cb => cb !== callback
            );
        }
    }

    /**
     * Get the last detection results
     * @returns {Object|null} Last results or null
     */
    getLastResults() {
        return this.lastResults;
    }

    /**
     * Update configuration
     * @param {Object} newConfig - New configuration options
     */
    updateConfig(newConfig) {
        this.config = { ...this.config, ...newConfig };

        if (this.hands) {
            this.hands.setOptions({
                maxNumHands: this.config.maxNumHands,
                modelComplexity: this.config.modelComplexity,
                minDetectionConfidence: this.config.minDetectionConfidence,
                minTrackingConfidence: this.config.minTrackingConfidence
            });
        }
    }

    /**
     * Update visualization configuration
     * @param {Object} newVisualConfig - New visual configuration
     */
    updateVisualConfig(newVisualConfig) {
        this.visualConfig = { ...this.visualConfig, ...newVisualConfig };
    }

    /**
     * Stop hand tracking and release resources
     */
    async stop() {
        console.log('Stopping HandTracker...');

        this.isRunning = false;

        if (this.camera) {
            this.camera.stop();
            this.camera = null;
        }

        if (this.hands) {
            await this.hands.close();
            this.hands = null;
        }

        // Clear canvas
        if (this.canvasCtx) {
            this.canvasCtx.clearRect(0, 0, this.canvasElement.width, this.canvasElement.height);
        }

        console.log('HandTracker stopped');
    }

    /**
     * Restart hand tracking
     */
    async restart() {
        await this.stop();
        await this.init();
    }

    /**
     * Get current configuration
     * @returns {Object} Current configuration
     */
    getConfig() {
        return { ...this.config };
    }

    /**
     * Get landmark indices reference
     * Useful for gesture detection
     */
    static get LANDMARKS() {
        return {
            WRIST: 0,
            THUMB_CMC: 1,
            THUMB_MCP: 2,
            THUMB_IP: 3,
            THUMB_TIP: 4,
            INDEX_FINGER_MCP: 5,
            INDEX_FINGER_PIP: 6,
            INDEX_FINGER_DIP: 7,
            INDEX_FINGER_TIP: 8,
            MIDDLE_FINGER_MCP: 9,
            MIDDLE_FINGER_PIP: 10,
            MIDDLE_FINGER_DIP: 11,
            MIDDLE_FINGER_TIP: 12,
            RING_FINGER_MCP: 13,
            RING_FINGER_PIP: 14,
            RING_FINGER_DIP: 15,
            RING_FINGER_TIP: 16,
            PINKY_MCP: 17,
            PINKY_PIP: 18,
            PINKY_DIP: 19,
            PINKY_TIP: 20
        };
    }
}
