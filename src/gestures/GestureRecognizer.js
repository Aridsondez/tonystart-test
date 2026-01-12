import {
    isFist,
    isOpenPalm,
    isPointing,
    isPeaceSign,
    isThumbsUp,
    isThumbsDown,
    detectPinch,
    countExtendedFingers,
    getHandCenter,
    calculateDistance,
    isFingerExtended
} from '../hand-tracking/HandTrackingUtils.js';

export class GestureRecognizer {
    constructor() {
        this.callbacks = new Map();
        this.lastGesture = null;
        this.lastGestureTime = 0;
        this.gestureDebounce = 300; // ms

        // State tracking
        this.previousHandPositions = [];
        this.velocityThreshold = 0.05;

        // Pinch state
        this.isPinching = false;
        this.pinchStartDistance = 0;
    }

    recognize(results) {
        if (!results.multiHandLandmarks || results.multiHandLandmarks.length === 0) {
            return null;
        }

        const now = Date.now();
        const landmarks = results.multiHandLandmarks[0];
        const handedness = results.multiHandedness?.[0]?.label || 'Unknown';

        // Detect gesture
        let gesture = this.detectGesture(landmarks, results);

        // Add metadata
        if (gesture) {
            gesture.handedness = handedness;
            gesture.timestamp = now;
            gesture.landmarks = landmarks;

            // Debounce - only emit if different from last or enough time passed
            if (
                this.lastGesture?.type !== gesture.type ||
                now - this.lastGestureTime > this.gestureDebounce
            ) {
                this.emit('gesture', gesture);
                this.lastGesture = gesture;
                this.lastGestureTime = now;
            }
        }

        // Track position history for velocity calculations
        this.updatePositionHistory(landmarks);

        return gesture;
    }

    detectGesture(landmarks, results) {
        // Priority order for gesture detection

        // 1. Pinch gesture (high priority - used for clicking)
        const pinchData = detectPinch(landmarks);
        if (pinchData.isPinching) {
            const pinchStrength = 1 - Math.min(pinchData.distance / 0.1, 1);

            // Detect pinch zoom (two hands)
            if (results.multiHandLandmarks.length === 2) {
                const hand1Center = getHandCenter(results.multiHandLandmarks[0]);
                const hand2Center = getHandCenter(results.multiHandLandmarks[1]);
                const handsDistance = calculateDistance(hand1Center, hand2Center);

                return {
                    type: 'PINCH_ZOOM',
                    data: {
                        distance: handsDistance,
                        strength: pinchStrength
                    }
                };
            }

            return {
                type: 'PINCH',
                data: {
                    distance: pinchData.distance,
                    strength: pinchStrength,
                    position: getHandCenter(landmarks)
                }
            };
        }

        // 2. Fist (grab gesture)
        if (isFist(landmarks)) {
            return {
                type: 'GRAB',
                data: {
                    position: getHandCenter(landmarks)
                }
            };
        }

        // 3. Open palm (release/stop gesture)
        if (isOpenPalm(landmarks)) {
            // Detect swipe direction
            const velocity = this.calculateVelocity(landmarks);

            if (Math.abs(velocity.x) > this.velocityThreshold) {
                return {
                    type: velocity.x > 0 ? 'SWIPE_RIGHT' : 'SWIPE_LEFT',
                    data: {
                        velocity: velocity.x,
                        position: getHandCenter(landmarks)
                    }
                };
            }

            if (Math.abs(velocity.y) > this.velocityThreshold) {
                return {
                    type: velocity.y > 0 ? 'SWIPE_DOWN' : 'SWIPE_UP',
                    data: {
                        velocity: velocity.y,
                        position: getHandCenter(landmarks)
                    }
                };
            }

            return {
                type: 'OPEN_PALM',
                data: {
                    position: getHandCenter(landmarks)
                }
            };
        }

        // 4. Pointing (cursor control)
        if (isPointing(landmarks)) {
            const indexTip = landmarks[8]; // Index finger tip
            return {
                type: 'POINT',
                data: {
                    position: indexTip,
                    cursor: { x: indexTip.x, y: indexTip.y }
                }
            };
        }

        // 5. Peace sign
        if (isPeaceSign(landmarks)) {
            return {
                type: 'PEACE',
                data: {
                    position: getHandCenter(landmarks)
                }
            };
        }

        // 6. Thumbs up/down
        if (isThumbsUp(landmarks)) {
            return {
                type: 'THUMBS_UP',
                data: {
                    position: getHandCenter(landmarks)
                }
            };
        }

        if (isThumbsDown(landmarks)) {
            return {
                type: 'THUMBS_DOWN',
                data: {
                    position: getHandCenter(landmarks)
                }
            };
        }

        // 7. Finger counting
        const extendedCount = countExtendedFingers(landmarks);
        if (extendedCount > 0) {
            return {
                type: 'FINGERS',
                data: {
                    count: extendedCount,
                    position: getHandCenter(landmarks)
                }
            };
        }

        // Default: no gesture
        return {
            type: 'NONE',
            data: {
                position: getHandCenter(landmarks)
            }
        };
    }

    calculateVelocity(landmarks) {
        if (this.previousHandPositions.length < 2) {
            return { x: 0, y: 0 };
        }

        const current = getHandCenter(landmarks);
        const previous = this.previousHandPositions[this.previousHandPositions.length - 1];

        return {
            x: current.x - previous.x,
            y: current.y - previous.y
        };
    }

    updatePositionHistory(landmarks) {
        const center = getHandCenter(landmarks);
        this.previousHandPositions.push(center);

        // Keep only last 10 positions
        if (this.previousHandPositions.length > 10) {
            this.previousHandPositions.shift();
        }
    }

    // Event emitter
    on(event, callback) {
        if (!this.callbacks.has(event)) {
            this.callbacks.set(event, []);
        }
        this.callbacks.get(event).push(callback);
    }

    emit(event, data) {
        if (this.callbacks.has(event)) {
            this.callbacks.get(event).forEach(callback => callback(data));
        }
    }

    off(event, callback) {
        if (this.callbacks.has(event)) {
            const callbacks = this.callbacks.get(event);
            const index = callbacks.indexOf(callback);
            if (index > -1) {
                callbacks.splice(index, 1);
            }
        }
    }
}
