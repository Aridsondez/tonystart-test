# Project TonyStart

A hand-gesture controlled browser interface with holographic 3D visualizations, inspired by Tony Stark's futuristic computer interactions.

## Project Overview

Instead of just creating particle effects that follow your hands, this project builds a **practical gesture-based web browser controller** with stunning Three.js visualizations. Control browser tabs, navigate content, and manipulate UI elements using natural hand gestures - all rendered as holographic-style 3D interfaces.

## What We're Building

A web application that uses computer vision to track your hands and translate gestures into browser controls, with a futuristic 3D overlay showing:

- **Holographic UI panels** that respond to hand movements
- **Gesture-controlled browser** running in an embedded iframe
- **Visual feedback systems** with particle effects and glowing trails
- **3D spatial navigation** for tab management and bookmarks

## Core Features

### Phase 1: Hand Tracking & Basic Gestures
- Real-time hand tracking using MediaPipe Hands
- Detect basic gestures: pinch, grab, point, swipe
- Visual hand skeleton with glowing points and connections
- Cursor control with index finger pointing

### Phase 2: Browser Control
- **Pinch Gesture**: Click/select elements
- **Two-Hand Spread**: Zoom in/out
- **Swipe Left/Right**: Navigate back/forward
- **Swipe Up/Down**: Scroll page
- **Grab Gesture**: Drag elements or panels
- **Palm Push**: Close tabs/panels

### Phase 3: 3D Holographic UI
- Floating circular menu that follows your hand
- Tab carousel rendered as 3D cards in arc formation
- Bookmark grid displayed as holographic tiles
- History timeline as a 3D spiral path
- Settings panel as translucent 3D plane

### Phase 4: Advanced Interactions
- Voice commands combined with gestures
- Two-hand gestures for advanced controls
- Gesture shortcuts/macros
- Visual feedback: ripple effects, particle bursts, trail effects

## Tech Stack

- **Three.js**: 3D rendering and animations
- **MediaPipe Hands**: Real-time hand tracking
- **Vanilla JavaScript**: Core logic (or React if preferred)
- **WebGL Shaders**: Custom particle effects and glows
- **CSS3**: UI overlays and HUD elements

## Project Scope

### In Scope
- Hand gesture detection and tracking
- Control of an embedded browser iframe
- 3D holographic UI elements
- Visual effects (particles, trails, glows)
- Basic browser actions (click, scroll, zoom, navigate)
- Tab and bookmark management UI
- Responsive design for different screen sizes

### Out of Scope (for now)
- Full browser implementation (we'll control an iframe)
- Complex gesture customization UI
- Mobile support (requires desktop camera)
- Multi-user support
- Persistence/cloud sync

## How It Works

1. **Camera Input**: Webcam captures your hands
2. **Hand Tracking**: MediaPipe detects 21 hand landmarks per hand
3. **Gesture Recognition**: Custom logic interprets hand poses as gestures
4. **Action Mapping**: Gestures trigger browser controls or UI actions
5. **Visual Feedback**: Three.js renders 3D effects and holographic UI
6. **Browser Control**: JavaScript controls the embedded iframe content

## Visual Style

- Dark, space-like background with subtle stars
- Cyan/blue accent colors (classic hologram aesthetic)
- Glowing edges and bloom effects
- Translucent panels with glass morphism
- Particle systems for hand trails
- Smooth animations and transitions

## Getting Started

```bash
# Install dependencies
npm install

# Run development server
npm run dev

# Build for production
npm run build
```

## File Structure

```
tonystart-test/
├── src/
│   ├── hand-tracking/     # MediaPipe integration
│   ├── gestures/          # Gesture recognition logic
│   ├── browser-control/   # Browser manipulation
│   ├── ui-3d/            # Three.js 3D UI components
│   ├── effects/          # Particle systems and shaders
│   └── main.js           # Entry point
├── public/
│   └── index.html
└── README.md
```

## Success Criteria

- Smooth 60fps hand tracking
- Gesture recognition with <100ms latency
- Intuitive and natural gesture controls
- Visually stunning 3D interface
- Actually useful for browsing (not just a gimmick)

## Future Enhancements

- AR/VR support
- AI-powered gesture learning
- Multi-monitor gesture controls
- Gesture-based coding IDE
- 3D data visualization manipulation

---

**Let's build the future of human-computer interaction.**
