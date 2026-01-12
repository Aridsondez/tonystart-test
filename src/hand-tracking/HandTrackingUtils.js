/**
 * HandTrackingUtils - Utility functions for hand tracking and gesture detection
 * Provides geometric calculations and helper functions for landmark processing
 */

import { HandTracker } from './HandTracker.js';

const { LANDMARKS } = HandTracker;

/**
 * Calculate Euclidean distance between two landmarks
 * @param {Object} landmark1 - First landmark with x, y, z coordinates
 * @param {Object} landmark2 - Second landmark with x, y, z coordinates
 * @param {boolean} use3D - Include z-coordinate in calculation (default: false)
 * @returns {number} Distance between landmarks
 */
export function calculateDistance(landmark1, landmark2, use3D = false) {
    const dx = landmark1.x - landmark2.x;
    const dy = landmark1.y - landmark2.y;

    if (use3D) {
        const dz = landmark1.z - landmark2.z;
        return Math.sqrt(dx * dx + dy * dy + dz * dz);
    }

    return Math.sqrt(dx * dx + dy * dy);
}

/**
 * Check if a finger is extended (straightened)
 * @param {Array} landmarks - Array of 21 hand landmarks
 * @param {string} fingerName - Finger name: 'thumb', 'index', 'middle', 'ring', 'pinky'
 * @returns {boolean} True if finger is extended
 */
export function isFingerExtended(landmarks, fingerName) {
    if (!landmarks || landmarks.length !== 21) return false;

    const fingerTips = {
        thumb: LANDMARKS.THUMB_TIP,
        index: LANDMARKS.INDEX_FINGER_TIP,
        middle: LANDMARKS.MIDDLE_FINGER_TIP,
        ring: LANDMARKS.RING_FINGER_TIP,
        pinky: LANDMARKS.PINKY_TIP
    };

    const fingerPIPs = {
        thumb: LANDMARKS.THUMB_IP,
        index: LANDMARKS.INDEX_FINGER_PIP,
        middle: LANDMARKS.MIDDLE_FINGER_PIP,
        ring: LANDMARKS.RING_FINGER_PIP,
        pinky: LANDMARKS.PINKY_PIP
    };

    const fingerMCPs = {
        thumb: LANDMARKS.THUMB_MCP,
        index: LANDMARKS.INDEX_FINGER_MCP,
        middle: LANDMARKS.MIDDLE_FINGER_MCP,
        ring: LANDMARKS.RING_FINGER_MCP,
        pinky: LANDMARKS.PINKY_MCP
    };

    const tipIndex = fingerTips[fingerName];
    const pipIndex = fingerPIPs[fingerName];
    const mcpIndex = fingerMCPs[fingerName];
    const wrist = landmarks[LANDMARKS.WRIST];

    if (tipIndex === undefined) return false;

    // Special case for thumb (different orientation)
    if (fingerName === 'thumb') {
        const tip = landmarks[tipIndex];
        const mcp = landmarks[mcpIndex];
        const indexMCP = landmarks[LANDMARKS.INDEX_FINGER_MCP];

        // Thumb is extended if tip is farther from index MCP than thumb MCP
        const tipToIndexDist = calculateDistance(tip, indexMCP);
        const mcpToIndexDist = calculateDistance(mcp, indexMCP);

        return tipToIndexDist > mcpToIndexDist * 1.2;
    }

    // For other fingers: tip should be farther from wrist than PIP
    const tip = landmarks[tipIndex];
    const pip = landmarks[pipIndex];

    const tipToWristDist = calculateDistance(tip, wrist);
    const pipToWristDist = calculateDistance(pip, wrist);

    return tipToWristDist > pipToWristDist;
}

/**
 * Get angle between three landmarks (in degrees)
 * @param {Object} point1 - First landmark
 * @param {Object} point2 - Middle landmark (vertex)
 * @param {Object} point3 - Third landmark
 * @returns {number} Angle in degrees (0-180)
 */
export function getAngle(point1, point2, point3) {
    const radians = Math.atan2(point3.y - point2.y, point3.x - point2.x) -
                    Math.atan2(point1.y - point2.y, point1.x - point2.x);

    let angle = Math.abs(radians * 180 / Math.PI);

    if (angle > 180) {
        angle = 360 - angle;
    }

    return angle;
}

/**
 * Check if finger is curled (bent)
 * @param {Array} landmarks - Array of 21 hand landmarks
 * @param {string} fingerName - Finger name
 * @returns {boolean} True if finger is curled
 */
export function isFingerCurled(landmarks, fingerName) {
    return !isFingerExtended(landmarks, fingerName);
}

/**
 * Count number of extended fingers
 * @param {Array} landmarks - Array of 21 hand landmarks
 * @returns {Object} Object with count and array of extended finger names
 */
export function countExtendedFingers(landmarks) {
    const fingers = ['thumb', 'index', 'middle', 'ring', 'pinky'];
    const extended = fingers.filter(finger => isFingerExtended(landmarks, finger));

    return {
        count: extended.length,
        fingers: extended
    };
}

/**
 * Check if hand is making a fist
 * @param {Array} landmarks - Array of 21 hand landmarks
 * @returns {boolean} True if hand is in fist position
 */
export function isFist(landmarks) {
    const { count } = countExtendedFingers(landmarks);
    return count === 0;
}

/**
 * Check if hand is open (all fingers extended)
 * @param {Array} landmarks - Array of 21 hand landmarks
 * @returns {boolean} True if hand is open
 */
export function isOpenPalm(landmarks) {
    const { count } = countExtendedFingers(landmarks);
    return count === 5;
}

/**
 * Detect pinch gesture (thumb and index finger touching)
 * @param {Array} landmarks - Array of 21 hand landmarks
 * @param {number} threshold - Distance threshold (default: 0.05)
 * @returns {Object} Object with isPinching boolean and distance
 */
export function detectPinch(landmarks, threshold = 0.05) {
    const thumbTip = landmarks[LANDMARKS.THUMB_TIP];
    const indexTip = landmarks[LANDMARKS.INDEX_FINGER_TIP];

    const distance = calculateDistance(thumbTip, indexTip);

    return {
        isPinching: distance < threshold,
        distance: distance
    };
}

/**
 * Get hand center point (palm center)
 * @param {Array} landmarks - Array of 21 hand landmarks
 * @returns {Object} Center point with x, y, z coordinates
 */
export function getHandCenter(landmarks) {
    const wrist = landmarks[LANDMARKS.WRIST];
    const indexMCP = landmarks[LANDMARKS.INDEX_FINGER_MCP];
    const pinkyMCP = landmarks[LANDMARKS.PINKY_MCP];

    return {
        x: (wrist.x + indexMCP.x + pinkyMCP.x) / 3,
        y: (wrist.y + indexMCP.y + pinkyMCP.y) / 3,
        z: (wrist.z + indexMCP.z + pinkyMCP.z) / 3
    };
}

/**
 * Calculate hand velocity (requires previous landmarks)
 * @param {Array} currentLandmarks - Current frame landmarks
 * @param {Array} previousLandmarks - Previous frame landmarks
 * @param {number} deltaTime - Time between frames in milliseconds
 * @returns {Object} Velocity vector with vx, vy, speed
 */
export function calculateHandVelocity(currentLandmarks, previousLandmarks, deltaTime) {
    if (!currentLandmarks || !previousLandmarks || deltaTime === 0) {
        return { vx: 0, vy: 0, speed: 0 };
    }

    const currentCenter = getHandCenter(currentLandmarks);
    const previousCenter = getHandCenter(previousLandmarks);

    const vx = (currentCenter.x - previousCenter.x) / deltaTime * 1000; // pixels/second
    const vy = (currentCenter.y - previousCenter.y) / deltaTime * 1000;

    const speed = Math.sqrt(vx * vx + vy * vy);

    return { vx, vy, speed };
}

/**
 * Detect pointing gesture (only index finger extended)
 * @param {Array} landmarks - Array of 21 hand landmarks
 * @returns {boolean} True if pointing
 */
export function isPointing(landmarks) {
    const extended = countExtendedFingers(landmarks);
    return extended.count === 1 && extended.fingers.includes('index');
}

/**
 * Detect peace sign gesture (index and middle fingers extended)
 * @param {Array} landmarks - Array of 21 hand landmarks
 * @returns {boolean} True if making peace sign
 */
export function isPeaceSign(landmarks) {
    const extended = countExtendedFingers(landmarks);
    return extended.count === 2 &&
           extended.fingers.includes('index') &&
           extended.fingers.includes('middle');
}

/**
 * Detect thumbs up gesture
 * @param {Array} landmarks - Array of 21 hand landmarks
 * @returns {boolean} True if thumbs up
 */
export function isThumbsUp(landmarks) {
    const extended = countExtendedFingers(landmarks);

    if (extended.count !== 1 || !extended.fingers.includes('thumb')) {
        return false;
    }

    // Check thumb is pointing upward (low y-value for tip)
    const thumbTip = landmarks[LANDMARKS.THUMB_TIP];
    const wrist = landmarks[LANDMARKS.WRIST];

    return thumbTip.y < wrist.y - 0.1; // Thumb tip above wrist
}

/**
 * Detect thumbs down gesture
 * @param {Array} landmarks - Array of 21 hand landmarks
 * @returns {boolean} True if thumbs down
 */
export function isThumbsDown(landmarks) {
    const extended = countExtendedFingers(landmarks);

    if (extended.count !== 1 || !extended.fingers.includes('thumb')) {
        return false;
    }

    // Check thumb is pointing downward (high y-value for tip)
    const thumbTip = landmarks[LANDMARKS.THUMB_TIP];
    const wrist = landmarks[LANDMARKS.WRIST];

    return thumbTip.y > wrist.y + 0.1; // Thumb tip below wrist
}

/**
 * Get pointing direction (unit vector)
 * @param {Array} landmarks - Array of 21 hand landmarks
 * @returns {Object} Direction vector with x, y components
 */
export function getPointingDirection(landmarks) {
    const indexTip = landmarks[LANDMARKS.INDEX_FINGER_TIP];
    const indexMCP = landmarks[LANDMARKS.INDEX_FINGER_MCP];

    const dx = indexTip.x - indexMCP.x;
    const dy = indexTip.y - indexMCP.y;

    const magnitude = Math.sqrt(dx * dx + dy * dy);

    return {
        x: dx / magnitude,
        y: dy / magnitude
    };
}

/**
 * Normalize landmarks to bounding box (scale-invariant)
 * @param {Array} landmarks - Array of 21 hand landmarks
 * @returns {Array} Normalized landmarks
 */
export function normalizeLandmarks(landmarks) {
    if (!landmarks || landmarks.length !== 21) return landmarks;

    // Find bounding box
    let minX = Infinity, minY = Infinity, maxX = -Infinity, maxY = -Infinity;

    landmarks.forEach(lm => {
        minX = Math.min(minX, lm.x);
        minY = Math.min(minY, lm.y);
        maxX = Math.max(maxX, lm.x);
        maxY = Math.max(maxY, lm.y);
    });

    const width = maxX - minX;
    const height = maxY - minY;
    const scale = Math.max(width, height);

    if (scale === 0) return landmarks;

    // Normalize to [0, 1] range
    return landmarks.map(lm => ({
        x: (lm.x - minX) / scale,
        y: (lm.y - minY) / scale,
        z: lm.z
    }));
}

/**
 * Smooth landmarks using exponential moving average
 * @param {Array} currentLandmarks - Current frame landmarks
 * @param {Array} previousLandmarks - Previous smoothed landmarks
 * @param {number} alpha - Smoothing factor (0-1, higher = less smoothing)
 * @returns {Array} Smoothed landmarks
 */
export function smoothLandmarks(currentLandmarks, previousLandmarks, alpha = 0.5) {
    if (!previousLandmarks) return currentLandmarks;

    return currentLandmarks.map((current, i) => {
        const previous = previousLandmarks[i];
        return {
            x: alpha * current.x + (1 - alpha) * previous.x,
            y: alpha * current.y + (1 - alpha) * previous.y,
            z: alpha * current.z + (1 - alpha) * previous.z
        };
    });
}

/**
 * Check if two hands are close together
 * @param {Array} landmarks1 - First hand landmarks
 * @param {Array} landmarks2 - Second hand landmarks
 * @param {number} threshold - Distance threshold (default: 0.2)
 * @returns {boolean} True if hands are close
 */
export function areHandsClose(landmarks1, landmarks2, threshold = 0.2) {
    const center1 = getHandCenter(landmarks1);
    const center2 = getHandCenter(landmarks2);

    const distance = calculateDistance(center1, center2);

    return distance < threshold;
}

/**
 * Convert normalized coordinates to pixel coordinates
 * @param {Object} landmark - Landmark with x, y in [0, 1] range
 * @param {number} width - Image/canvas width
 * @param {number} height - Image/canvas height
 * @returns {Object} Pixel coordinates
 */
export function toPixelCoordinates(landmark, width, height) {
    return {
        x: landmark.x * width,
        y: landmark.y * height,
        z: landmark.z
    };
}

/**
 * Get hand orientation (rotation angle)
 * @param {Array} landmarks - Array of 21 hand landmarks
 * @returns {number} Rotation angle in degrees
 */
export function getHandOrientation(landmarks) {
    const wrist = landmarks[LANDMARKS.WRIST];
    const middleMCP = landmarks[LANDMARKS.MIDDLE_FINGER_MCP];

    const dx = middleMCP.x - wrist.x;
    const dy = middleMCP.y - wrist.y;

    const angle = Math.atan2(dy, dx) * 180 / Math.PI;

    return angle;
}

// Export landmark constants for convenience
export { LANDMARKS };
