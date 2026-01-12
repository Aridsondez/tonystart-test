# HandTracker - MediaPipe Hand Tracking Module

Real-time hand tracking system using MediaPipe Hands with holographic visualization for the TonyStart gesture-controlled browser interface.

## Features

### Core Functionality
- **Real-time Hand Detection**: Tracks up to 2 hands simultaneously
- **21 Landmarks per Hand**: Full hand skeleton with all finger joints
- **High Accuracy**: Uses MediaPipe's full model complexity for precise tracking
- **Webcam Integration**: Automatic camera access and video stream processing
- **Event-driven Architecture**: Clean event emission system for results

### Visual Features
- **Holographic Rendering**: Futuristic cyan-colored hand visualization
- **Glow Effects**: Enhanced visual effects with configurable glow intensity
- **Hand Skeleton**: Connected landmarks showing bone structure
- **Fingertip Highlighting**: Extra bright markers on fingertips
- **Handedness Labels**: Shows Left/Right classification with confidence scores
- **Mirrored Display**: Video feed mirrored for natural interaction

### Performance
- **Optimized Processing**: Efficient frame-by-frame processing
- **Configurable Confidence**: Adjustable detection and tracking thresholds
- **Resource Management**: Proper initialization and cleanup

## Installation

The required dependencies are already in package.json:

```json
{
  "@mediapipe/hands": "^0.4.1675469240",
  "@mediapipe/camera_utils": "^0.3.1675465747"
}
```

## Usage

### Basic Setup

```javascript
import { HandTracker } from './hand-tracking/HandTracker.js';

// Create instance
const handTracker = new HandTracker();

// Initialize
await handTracker.init();

// Listen for results
handTracker.on('results', (results) => {
    console.log('Hands detected:', results.multiHandLandmarks.length);

    if (results.multiHandLandmarks) {
        results.multiHandLandmarks.forEach((landmarks, index) => {
            const handedness = results.multiHandedness[index];
            console.log(`${handedness.label} hand:`, landmarks);
        });
    }
});
```

### Results Object Structure

```javascript
{
    multiHandLandmarks: [
        [
            { x: 0.5, y: 0.5, z: 0.0 },  // Landmark 0 (WRIST)
            { x: 0.52, y: 0.48, z: -0.01 }, // Landmark 1 (THUMB_CMC)
            // ... 21 landmarks total per hand
        ]
    ],
    multiHandedness: [
        {
            label: 'Left',  // or 'Right'
            score: 0.98     // Confidence (0-1)
        }
    ],
    multiHandWorldLandmarks: [
        // 3D world coordinates in meters (relative to hand)
    ],
    image: HTMLVideoElement // Source video frame
}
```

### Landmark Indices

Use the static `LANDMARKS` property to access landmark indices:

```javascript
const { LANDMARKS } = HandTracker;

// Example: Get thumb tip position
const thumbTip = landmarks[LANDMARKS.THUMB_TIP];

// Example: Get index finger tip
const indexTip = landmarks[LANDMARKS.INDEX_FINGER_TIP];

// All available landmarks:
LANDMARKS.WRIST              // 0
LANDMARKS.THUMB_CMC          // 1
LANDMARKS.THUMB_MCP          // 2
LANDMARKS.THUMB_IP           // 3
LANDMARKS.THUMB_TIP          // 4
LANDMARKS.INDEX_FINGER_MCP   // 5
LANDMARKS.INDEX_FINGER_PIP   // 6
LANDMARKS.INDEX_FINGER_DIP   // 7
LANDMARKS.INDEX_FINGER_TIP   // 8
LANDMARKS.MIDDLE_FINGER_MCP  // 9
LANDMARKS.MIDDLE_FINGER_PIP  // 10
LANDMARKS.MIDDLE_FINGER_DIP  // 11
LANDMARKS.MIDDLE_FINGER_TIP  // 12
LANDMARKS.RING_FINGER_MCP    // 13
LANDMARKS.RING_FINGER_PIP    // 14
LANDMARKS.RING_FINGER_DIP    // 15
LANDMARKS.RING_FINGER_TIP    // 16
LANDMARKS.PINKY_MCP          // 17
LANDMARKS.PINKY_PIP          // 18
LANDMARKS.PINKY_DIP          // 19
LANDMARKS.PINKY_TIP          // 20
```

### Configuration

#### Update Tracking Configuration

```javascript
handTracker.updateConfig({
    maxNumHands: 2,                 // 1 or 2 hands
    minDetectionConfidence: 0.7,    // 0.0 - 1.0
    minTrackingConfidence: 0.6,     // 0.0 - 1.0
    modelComplexity: 1              // 0 = lite, 1 = full
});
```

#### Update Visual Configuration

```javascript
handTracker.updateVisualConfig({
    primaryColor: '#00ffff',        // Main color
    glowColor: 'rgba(0, 255, 255, 0.6)', // Glow color
    landmarkRadius: 5,              // Point size
    connectionWidth: 2,             // Line width
    glowBlur: 15                    // Glow intensity
});
```

### Advanced Usage

#### Event Management

```javascript
// Add listener
const handler = (results) => {
    console.log('Results:', results);
};
handTracker.on('results', handler);

// Remove listener
handTracker.off('results', handler);
```

#### Get Last Results

```javascript
const lastResults = handTracker.getLastResults();
if (lastResults && lastResults.multiHandLandmarks) {
    // Process last detection
}
```

#### Resource Management

```javascript
// Stop tracking and release resources
await handTracker.stop();

// Restart tracking
await handTracker.restart();
```

## Integration with Gesture Recognition

Example of using HandTracker with a gesture recognizer:

```javascript
import { HandTracker } from './hand-tracking/HandTracker.js';
import { GestureRecognizer } from './gestures/GestureRecognizer.js';

const handTracker = new HandTracker();
const gestureRecognizer = new GestureRecognizer();

await handTracker.init();

handTracker.on('results', (results) => {
    if (results.multiHandLandmarks) {
        const gesture = gestureRecognizer.recognize(results);

        if (gesture) {
            console.log('Gesture detected:', gesture.type);
        }
    }
});
```

## Coordinate System

### Normalized Coordinates (multiHandLandmarks)
- **x**: Horizontal position (0.0 = left edge, 1.0 = right edge)
- **y**: Vertical position (0.0 = top edge, 1.0 = bottom edge)
- **z**: Depth (negative = toward camera, relative to wrist)

### World Coordinates (multiHandWorldLandmarks)
- Real-world 3D coordinates in meters
- Origin at hand's approximate geometric center
- Useful for measuring actual distances

## Hand Landmark Structure

```
        8   12  16  20    (Fingertips)
        |   |   |   |
        7   11  15  19
        |   |   |   |
        6   10  14  18
        |   |   |   |
    4   5   9   13  17
    |   |   |   |   |
    3   |   |   |   |
    |   |   |   |   |
    2   |   |   |   |
    |   |   |   |   |
    1   +---+---+---+
         \    0    /   (Wrist)
          \  |   /
           +-+-+
```

## Performance Tips

1. **Lower Detection Confidence**: Reduce `minDetectionConfidence` for faster initial detection
2. **Single Hand Mode**: Set `maxNumHands: 1` if only tracking one hand
3. **Lite Model**: Use `modelComplexity: 0` for faster processing (less accurate)
4. **Frame Skipping**: Process every Nth frame for lower-end devices

## Troubleshooting

### Camera Not Starting
- Check browser permissions for camera access
- Verify webcam is not in use by another application
- Check console for specific error messages

### Poor Detection
- Increase `minDetectionConfidence` and `minTrackingConfidence`
- Ensure good lighting conditions
- Keep hands within camera frame
- Use `modelComplexity: 1` for better accuracy

### Low FPS
- Reduce `maxNumHands` to 1
- Use `modelComplexity: 0` (lite model)
- Lower camera resolution (320x240 is optimal)
- Ensure browser supports hardware acceleration

## Browser Compatibility

- Chrome/Edge: Full support (recommended)
- Firefox: Full support
- Safari: Supported (may need HTTPS)
- Mobile: Supported on modern browsers

## Technical Details

- **Detection Method**: MediaPipe Hands (ML-based palm detection + landmark regression)
- **Processing**: Real-time on-device inference
- **Models**: Lite (0) or Full (1) complexity
- **Frame Rate**: Target 30+ fps with 320x240 resolution
- **Latency**: < 50ms per frame (optimized)

## API Reference

### Constructor
```javascript
new HandTracker()
```

### Methods

- `async init()`: Initialize tracker and camera
- `on(event, callback)`: Register event listener
- `off(event, callback)`: Remove event listener
- `emit(event, data)`: Emit event (internal use)
- `updateConfig(config)`: Update tracking configuration
- `updateVisualConfig(config)`: Update visual settings
- `getLastResults()`: Get last detection results
- `getConfig()`: Get current configuration
- `async stop()`: Stop tracking and release resources
- `async restart()`: Restart tracking

### Static Properties

- `HandTracker.LANDMARKS`: Object with landmark index constants

### Events

- `results`: Emitted on each frame with detection results

## License

Part of the TonyStart project.
