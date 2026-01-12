# Getting Started with TonyStart

## Quick Start

1. **Install dependencies:**
   ```bash
   npm install
   ```

2. **Run development server:**
   ```bash
   npm run dev
   ```

3. **Open your browser:**
   - The app will automatically open at `http://localhost:3000`
   - Allow webcam access when prompted

4. **Start using hand gestures:**
   - Show your hand to the camera (top-right corner)
   - Try different gestures to control the browser

## Gesture Controls

### Basic Gestures

| Gesture | Action | How To |
|---------|--------|--------|
| **Point** | Move cursor | Extend index finger, other fingers closed |
| **Pinch** | Click | Touch thumb and index finger together |
| **Open Palm** | Release/Stop | All fingers extended |
| **Fist** | Grab | Close all fingers |
| **Peace Sign** | Toggle menu | Extend index and middle fingers |

### Navigation

| Gesture | Action |
|---------|--------|
| **Swipe Left** | Navigate back |
| **Swipe Right** | Navigate forward |
| **Swipe Up** | Scroll up |
| **Swipe Down** | Scroll down |

### Advanced

| Gesture | Action |
|---------|--------|
| **Two-Hand Pinch** | Zoom in/out |
| **Thumbs Up** | Bookmark page |
| **Thumbs Down** | Close tab |

## Tips for Best Results

1. **Lighting:** Use good lighting for better hand tracking
2. **Camera Position:** Position camera at eye level
3. **Distance:** Keep hands 1-2 feet from camera
4. **Background:** Plain background works best
5. **Speed:** Move hands slowly for better recognition

## Troubleshooting

### Webcam not working
- Check browser permissions
- Ensure no other app is using the camera
- Try refreshing the page

### Gestures not recognized
- Make sure hands are clearly visible
- Try moving hands closer to camera
- Check the hand tracking overlay (top-right) shows your hand landmarks

### Low FPS
- Close other browser tabs
- Reduce browser window size
- Check CPU usage

## Architecture

```
TonyStart
├── Hand Tracking (MediaPipe)
│   └── Detects 21 landmarks per hand
├── Gesture Recognition
│   └── Analyzes landmarks to identify gestures
├── Browser Controller
│   └── Maps gestures to browser actions
├── 3D Scene (Three.js)
│   └── Renders holographic UI and effects
└── Effects Manager
    └── Creates particle trails and visual feedback
```

## Next Steps

- Customize gestures in `src/gestures/GestureRecognizer.js`
- Add new 3D UI components in `src/ui-3d/`
- Create custom visual effects in `src/effects/`
- Modify browser actions in `src/browser-control/BrowserController.js`

## Browser Compatibility

- Chrome/Edge: Full support
- Firefox: Full support
- Safari: Partial support (MediaPipe may have issues)

## Performance Notes

- Target: 60 FPS
- Hand tracking: ~30ms per frame
- Recommended: Modern GPU for smooth 3D rendering

## Development

### Build for production:
```bash
npm run build
```

### Preview production build:
```bash
npm run preview
```

## Features to Implement Next

1. Voice commands integration
2. Multi-tab 3D visualization
3. Bookmark grid UI
4. History timeline
5. Settings panel
6. Custom gesture recording
7. Gesture macros
8. AR/VR mode

---

**Enjoy your Tony Stark experience!**
