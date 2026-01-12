# HandTracker Quick Reference

## Import

```javascript
import { HandTracker } from './hand-tracking/HandTracker.js';
import {
    calculateDistance,
    isFingerExtended,
    countExtendedFingers,
    isFist,
    isOpenPalm,
    isPointing,
    isPeaceSign,
    isThumbsUp,
    detectPinch,
    getHandCenter,
    LANDMARKS
} from './hand-tracking/HandTrackingUtils.js';
```

## Basic Setup (3 lines)

```javascript
const tracker = new HandTracker();
await tracker.init();
tracker.on('results', (results) => { /* your code */ });
```

## Common Patterns

### Detect Single Gesture
```javascript
tracker.on('results', (results) => {
    if (results.multiHandLandmarks?.[0]) {
        const lm = results.multiHandLandmarks[0];

        if (isFist(lm)) console.log('FIST');
        else if (isOpenPalm(lm)) console.log('OPEN');
        else if (isPointing(lm)) console.log('POINT');
    }
});
```

### Count Fingers
```javascript
const { count, fingers } = countExtendedFingers(landmarks);
console.log(`${count} fingers: ${fingers.join(', ')}`);
```

### Detect Pinch
```javascript
const { isPinching, distance } = detectPinch(landmarks);
if (isPinching) console.log('Pinching!');
```

### Get Hand Position
```javascript
const center = getHandCenter(landmarks);
const x = center.x * window.innerWidth;
const y = center.y * window.innerHeight;
```

### Access Specific Landmark
```javascript
const thumbTip = landmarks[LANDMARKS.THUMB_TIP];
const indexTip = landmarks[LANDMARKS.INDEX_FINGER_TIP];
const distance = calculateDistance(thumbTip, indexTip);
```

## Landmark Indices Cheat Sheet

```
WRIST: 0
THUMB_TIP: 4
INDEX_FINGER_TIP: 8
MIDDLE_FINGER_TIP: 12
RING_FINGER_TIP: 16
PINKY_TIP: 20
```

## Configuration

```javascript
// Performance mode
tracker.updateConfig({
    maxNumHands: 1,
    modelComplexity: 0,
    minDetectionConfidence: 0.5,
    minTrackingConfidence: 0.5
});

// Accuracy mode
tracker.updateConfig({
    maxNumHands: 2,
    modelComplexity: 1,
    minDetectionConfidence: 0.7,
    minTrackingConfidence: 0.7
});

// Custom colors
tracker.updateVisualConfig({
    primaryColor: '#ff0000',
    glowColor: 'rgba(255, 0, 0, 0.6)'
});
```

## Gesture Detection Functions

| Function | Returns | Example |
|----------|---------|---------|
| `isFist(lm)` | boolean | All fingers curled |
| `isOpenPalm(lm)` | boolean | All fingers extended |
| `isPointing(lm)` | boolean | Only index extended |
| `isPeaceSign(lm)` | boolean | Index + middle extended |
| `isThumbsUp(lm)` | boolean | Only thumb extended up |
| `isThumbsDown(lm)` | boolean | Only thumb extended down |
| `detectPinch(lm)` | {isPinching, distance} | Thumb + index close |
| `countExtendedFingers(lm)` | {count, fingers} | Number and names |
| `isFingerExtended(lm, name)` | boolean | Specific finger check |

## Coordinate System

- **x**: 0 (left) to 1 (right)
- **y**: 0 (top) to 1 (bottom)
- **z**: negative (toward camera), relative to wrist

## Results Object

```javascript
{
    multiHandLandmarks: [
        [ { x, y, z }, ... ]  // 21 landmarks per hand
    ],
    multiHandedness: [
        { label: 'Left'|'Right', score: 0-1 }
    ]
}
```

## HTML Setup Required

```html
<video id="webcam" autoplay playsinline></video>
<canvas id="hand-canvas"></canvas>
```

## File Locations

- **Main Class:** `/src/hand-tracking/HandTracker.js`
- **Utilities:** `/src/hand-tracking/HandTrackingUtils.js`
- **Examples:** `/src/hand-tracking/examples.js`
- **Docs:** `/src/hand-tracking/README.md`
- **Test:** `/src/hand-tracking/test-integration.html`

## Common Issues & Fixes

| Issue | Solution |
|-------|----------|
| Camera won't start | Check permissions, use HTTPS |
| Poor accuracy | Increase confidence, use modelComplexity: 1 |
| Low FPS | Decrease complexity, use maxNumHands: 1 |
| Jittery tracking | Use smoothLandmarks() utility |

## Performance Tips

1. **320x240 camera resolution** (optimal)
2. **30+ FPS target** (adjust complexity if needed)
3. **Single hand mode** when possible
4. **Debounce gestures** (require N stable frames)
5. **Process every Nth frame** on slow devices

## Example: Complete Gesture App

```javascript
import { HandTracker } from './hand-tracking/HandTracker.js';
import { isFist, isOpenPalm, detectPinch } from './hand-tracking/HandTrackingUtils.js';

const tracker = new HandTracker();
await tracker.init();

let currentGesture = null;
let stableFrames = 0;

tracker.on('results', (results) => {
    if (results.multiHandLandmarks?.[0]) {
        const lm = results.multiHandLandmarks[0];
        let gesture = null;

        if (isFist(lm)) gesture = 'GRAB';
        else if (isOpenPalm(lm)) gesture = 'RELEASE';
        else if (detectPinch(lm).isPinching) gesture = 'PINCH';

        if (gesture === currentGesture) {
            stableFrames++;
            if (stableFrames === 10) {
                executeAction(gesture);
            }
        } else {
            currentGesture = gesture;
            stableFrames = 0;
        }
    }
});

function executeAction(gesture) {
    console.log('Execute:', gesture);
}
```

## Resources

- Full Docs: `/src/hand-tracking/README.md`
- 12 Examples: `/src/hand-tracking/examples.js`
- Test Page: `/src/hand-tracking/test-integration.html`
- MediaPipe Docs: https://google.github.io/mediapipe/solutions/hands.html
