/**
 * HandTracker Usage Examples
 * Demonstrates various ways to use the HandTracker class
 */

import { HandTracker } from './HandTracker.js';
import {
    calculateDistance,
    isFingerExtended,
    countExtendedFingers,
    isFist,
    isOpenPalm,
    detectPinch,
    isPointing,
    isPeaceSign,
    isThumbsUp,
    getHandCenter,
    getPointingDirection,
    LANDMARKS
} from './HandTrackingUtils.js';

// ============================================================================
// Example 1: Basic Setup and Hand Detection
// ============================================================================

export async function basicHandTracking() {
    const handTracker = new HandTracker();

    await handTracker.init();

    handTracker.on('results', (results) => {
        if (results.multiHandLandmarks) {
            console.log(`Detected ${results.multiHandLandmarks.length} hand(s)`);

            results.multiHandLandmarks.forEach((landmarks, index) => {
                const handedness = results.multiHandedness[index];
                console.log(`${handedness.label} hand detected with ${handedness.score.toFixed(2)} confidence`);
            });
        }
    });
}

// ============================================================================
// Example 2: Finger Counting
// ============================================================================

export async function fingerCounting() {
    const handTracker = new HandTracker();

    await handTracker.init();

    handTracker.on('results', (results) => {
        if (results.multiHandLandmarks && results.multiHandLandmarks.length > 0) {
            const landmarks = results.multiHandLandmarks[0];
            const { count, fingers } = countExtendedFingers(landmarks);

            console.log(`Fingers extended: ${count}`);
            console.log(`Which fingers: ${fingers.join(', ')}`);
        }
    });
}

// ============================================================================
// Example 3: Gesture Detection
// ============================================================================

export async function gestureDetection() {
    const handTracker = new HandTracker();

    await handTracker.init();

    handTracker.on('results', (results) => {
        if (results.multiHandLandmarks && results.multiHandLandmarks.length > 0) {
            const landmarks = results.multiHandLandmarks[0];

            // Check various gestures
            if (isFist(landmarks)) {
                console.log('Gesture: FIST');
            } else if (isOpenPalm(landmarks)) {
                console.log('Gesture: OPEN PALM');
            } else if (isPointing(landmarks)) {
                console.log('Gesture: POINTING');
                const direction = getPointingDirection(landmarks);
                console.log(`Pointing direction: (${direction.x.toFixed(2)}, ${direction.y.toFixed(2)})`);
            } else if (isPeaceSign(landmarks)) {
                console.log('Gesture: PEACE SIGN');
            } else if (isThumbsUp(landmarks)) {
                console.log('Gesture: THUMBS UP');
            } else {
                const { count } = countExtendedFingers(landmarks);
                console.log(`Gesture: ${count} fingers extended`);
            }
        }
    });
}

// ============================================================================
// Example 4: Pinch Detection for UI Interaction
// ============================================================================

export async function pinchInteraction() {
    const handTracker = new HandTracker();

    await handTracker.init();

    let wasPinching = false;

    handTracker.on('results', (results) => {
        if (results.multiHandLandmarks && results.multiHandLandmarks.length > 0) {
            const landmarks = results.multiHandLandmarks[0];
            const pinch = detectPinch(landmarks, 0.05);

            if (pinch.isPinching && !wasPinching) {
                console.log('Pinch started!');
                wasPinching = true;
            } else if (!pinch.isPinching && wasPinching) {
                console.log('Pinch released!');
                wasPinching = false;
            }

            if (pinch.isPinching) {
                console.log(`Pinch distance: ${pinch.distance.toFixed(3)}`);
            }
        }
    });
}

// ============================================================================
// Example 5: Two-Hand Detection
// ============================================================================

export async function twoHandTracking() {
    const handTracker = new HandTracker();

    // Configure for 2 hands
    await handTracker.init();

    handTracker.on('results', (results) => {
        if (results.multiHandLandmarks) {
            const numHands = results.multiHandLandmarks.length;

            if (numHands === 2) {
                const leftHand = results.multiHandedness.findIndex(h => h.label === 'Left');
                const rightHand = results.multiHandedness.findIndex(h => h.label === 'Right');

                if (leftHand !== -1 && rightHand !== -1) {
                    console.log('Both hands detected!');

                    const leftLandmarks = results.multiHandLandmarks[leftHand];
                    const rightLandmarks = results.multiHandLandmarks[rightHand];

                    // Calculate distance between hands
                    const leftCenter = getHandCenter(leftLandmarks);
                    const rightCenter = getHandCenter(rightLandmarks);
                    const distance = calculateDistance(leftCenter, rightCenter);

                    console.log(`Distance between hands: ${distance.toFixed(3)}`);
                }
            }
        }
    });
}

// ============================================================================
// Example 6: Custom Visualization Configuration
// ============================================================================

export async function customVisualization() {
    const handTracker = new HandTracker();

    await handTracker.init();

    // Change to red/orange color scheme
    handTracker.updateVisualConfig({
        primaryColor: '#ff4500',
        glowColor: 'rgba(255, 69, 0, 0.6)',
        landmarkRadius: 6,
        connectionWidth: 3,
        glowBlur: 20
    });
}

// ============================================================================
// Example 7: Performance Optimization
// ============================================================================

export async function optimizedTracking() {
    const handTracker = new HandTracker();

    // Configure for better performance
    handTracker.updateConfig({
        maxNumHands: 1,              // Track only one hand
        minDetectionConfidence: 0.5,  // Lower threshold for faster detection
        minTrackingConfidence: 0.5,
        modelComplexity: 0            // Use lite model
    });

    await handTracker.init();

    let frameCount = 0;
    let lastTime = Date.now();

    handTracker.on('results', (results) => {
        frameCount++;

        const now = Date.now();
        if (now - lastTime >= 1000) {
            console.log(`FPS: ${frameCount}`);
            frameCount = 0;
            lastTime = now;
        }
    });
}

// ============================================================================
// Example 8: Landmark Distance Calculation
// ============================================================================

export async function landmarkDistances() {
    const handTracker = new HandTracker();

    await handTracker.init();

    handTracker.on('results', (results) => {
        if (results.multiHandLandmarks && results.multiHandLandmarks.length > 0) {
            const landmarks = results.multiHandLandmarks[0];

            // Calculate various distances
            const thumbToIndex = calculateDistance(
                landmarks[LANDMARKS.THUMB_TIP],
                landmarks[LANDMARKS.INDEX_FINGER_TIP]
            );

            const thumbToMiddle = calculateDistance(
                landmarks[LANDMARKS.THUMB_TIP],
                landmarks[LANDMARKS.MIDDLE_FINGER_TIP]
            );

            const indexToMiddle = calculateDistance(
                landmarks[LANDMARKS.INDEX_FINGER_TIP],
                landmarks[LANDMARKS.MIDDLE_FINGER_TIP]
            );

            console.log('Fingertip distances:');
            console.log(`  Thumb to Index: ${thumbToIndex.toFixed(3)}`);
            console.log(`  Thumb to Middle: ${thumbToMiddle.toFixed(3)}`);
            console.log(`  Index to Middle: ${indexToMiddle.toFixed(3)}`);
        }
    });
}

// ============================================================================
// Example 9: Individual Finger Status
// ============================================================================

export async function fingerStatus() {
    const handTracker = new HandTracker();

    await handTracker.init();

    handTracker.on('results', (results) => {
        if (results.multiHandLandmarks && results.multiHandLandmarks.length > 0) {
            const landmarks = results.multiHandLandmarks[0];

            const fingers = ['thumb', 'index', 'middle', 'ring', 'pinky'];
            const status = {};

            fingers.forEach(finger => {
                status[finger] = isFingerExtended(landmarks, finger) ? 'Extended' : 'Curled';
            });

            console.log('Finger Status:', status);
        }
    });
}

// ============================================================================
// Example 10: Event Management
// ============================================================================

export async function eventManagement() {
    const handTracker = new HandTracker();

    await handTracker.init();

    // Create multiple handlers
    const handler1 = (results) => {
        console.log('Handler 1: Processing results');
    };

    const handler2 = (results) => {
        console.log('Handler 2: Processing results');
    };

    // Add handlers
    handTracker.on('results', handler1);
    handTracker.on('results', handler2);

    // Later, remove specific handler
    setTimeout(() => {
        handTracker.off('results', handler1);
        console.log('Handler 1 removed');
    }, 5000);
}

// ============================================================================
// Example 11: Hand Center Tracking (Cursor Control)
// ============================================================================

export async function cursorControl() {
    const handTracker = new HandTracker();

    await handTracker.init();

    handTracker.on('results', (results) => {
        if (results.multiHandLandmarks && results.multiHandLandmarks.length > 0) {
            const landmarks = results.multiHandLandmarks[0];
            const center = getHandCenter(landmarks);

            // Convert normalized coordinates to screen coordinates
            const screenX = center.x * window.innerWidth;
            const screenY = center.y * window.innerHeight;

            console.log(`Hand center at screen position: (${screenX.toFixed(0)}, ${screenY.toFixed(0)})`);

            // Could use this to control a virtual cursor
        }
    });
}

// ============================================================================
// Example 12: Complete Gesture-Based Application
// ============================================================================

export async function gestureApplication() {
    const handTracker = new HandTracker();

    await handTracker.init();

    let currentGesture = null;
    let gestureStableFrames = 0;
    const requiredStableFrames = 10; // Gesture must be stable for 10 frames

    handTracker.on('results', (results) => {
        if (results.multiHandLandmarks && results.multiHandLandmarks.length > 0) {
            const landmarks = results.multiHandLandmarks[0];
            let detectedGesture = null;

            // Detect gesture
            if (isFist(landmarks)) {
                detectedGesture = 'FIST';
            } else if (isOpenPalm(landmarks)) {
                detectedGesture = 'OPEN_PALM';
            } else if (isPointing(landmarks)) {
                detectedGesture = 'POINTING';
            } else if (isPeaceSign(landmarks)) {
                detectedGesture = 'PEACE';
            } else if (isThumbsUp(landmarks)) {
                detectedGesture = 'THUMBS_UP';
            } else {
                const pinch = detectPinch(landmarks);
                if (pinch.isPinching) {
                    detectedGesture = 'PINCH';
                }
            }

            // Debouncing logic
            if (detectedGesture === currentGesture) {
                gestureStableFrames++;

                if (gestureStableFrames === requiredStableFrames) {
                    console.log(`Stable gesture detected: ${currentGesture}`);
                    executeGestureAction(currentGesture);
                }
            } else {
                currentGesture = detectedGesture;
                gestureStableFrames = 0;
            }
        } else {
            currentGesture = null;
            gestureStableFrames = 0;
        }
    });
}

function executeGestureAction(gesture) {
    const actions = {
        'FIST': () => console.log('Action: Grab/Select'),
        'OPEN_PALM': () => console.log('Action: Release/Stop'),
        'POINTING': () => console.log('Action: Navigate/Point'),
        'PEACE': () => console.log('Action: Scroll'),
        'THUMBS_UP': () => console.log('Action: Like/Confirm'),
        'PINCH': () => console.log('Action: Zoom/Adjust')
    };

    if (actions[gesture]) {
        actions[gesture]();
    }
}

// ============================================================================
// Run a specific example
// ============================================================================

// Uncomment to run:
// basicHandTracking();
// fingerCounting();
// gestureDetection();
// pinchInteraction();
// twoHandTracking();
// customVisualization();
// optimizedTracking();
// landmarkDistances();
// fingerStatus();
// eventManagement();
// cursorControl();
// gestureApplication();
