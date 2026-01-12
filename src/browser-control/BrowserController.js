export class BrowserController {
    constructor() {
        this.iframe = document.getElementById('browser-iframe');
        this.container = document.getElementById('browser-container');

        // Browser state
        this.currentUrl = 'about:blank';
        this.history = [];
        this.historyIndex = -1;

        // Cursor state
        this.cursorX = 0;
        this.cursorY = 0;
        this.cursorElement = null;

        // Zoom state
        this.zoomLevel = 1;
        this.minZoom = 0.5;
        this.maxZoom = 2;

        // Scroll state
        this.scrollY = 0;

        // Initialize
        this.init();
    }

    init() {
        // Create virtual cursor
        this.createCursor();

        // Load default page
        this.navigateTo('https://en.wikipedia.org/wiki/Iron_Man');

        console.log('BrowserController initialized');
    }

    createCursor() {
        this.cursorElement = document.createElement('div');
        this.cursorElement.style.position = 'absolute';
        this.cursorElement.style.width = '20px';
        this.cursorElement.style.height = '20px';
        this.cursorElement.style.borderRadius = '50%';
        this.cursorElement.style.background = 'rgba(0, 255, 255, 0.5)';
        this.cursorElement.style.border = '2px solid #00ffff';
        this.cursorElement.style.boxShadow = '0 0 20px rgba(0, 255, 255, 0.8)';
        this.cursorElement.style.pointerEvents = 'none';
        this.cursorElement.style.zIndex = '1000';
        this.cursorElement.style.transform = 'translate(-50%, -50%)';
        this.cursorElement.style.display = 'none';
        document.body.appendChild(this.cursorElement);
    }

    executeGesture(gesture) {
        console.log('Executing gesture:', gesture.type);

        switch (gesture.type) {
            case 'POINT':
                this.handlePoint(gesture.data);
                break;

            case 'PINCH':
                this.handlePinch(gesture.data);
                break;

            case 'PINCH_ZOOM':
                this.handlePinchZoom(gesture.data);
                break;

            case 'GRAB':
                this.handleGrab(gesture.data);
                break;

            case 'SWIPE_LEFT':
                this.navigateBack();
                break;

            case 'SWIPE_RIGHT':
                this.navigateForward();
                break;

            case 'SWIPE_UP':
                this.scrollPage(-100);
                break;

            case 'SWIPE_DOWN':
                this.scrollPage(100);
                break;

            case 'OPEN_PALM':
                this.handleOpenPalm(gesture.data);
                break;

            case 'PEACE':
                this.resetView();
                break;

            case 'THUMBS_UP':
                this.handleThumbsUp();
                break;

            case 'THUMBS_DOWN':
                this.handleThumbsDown();
                break;

            default:
                // Hide cursor for unhandled gestures
                this.cursorElement.style.display = 'none';
        }
    }

    handlePoint(data) {
        // Map hand position to screen coordinates
        // Hand tracking returns normalized coords (0-1), mirror X for natural interaction
        const screenX = (1 - data.cursor.x) * window.innerWidth;
        const screenY = data.cursor.y * window.innerHeight;

        this.cursorX = screenX;
        this.cursorY = screenY;

        // Update cursor position
        this.cursorElement.style.left = screenX + 'px';
        this.cursorElement.style.top = screenY + 'px';
        this.cursorElement.style.display = 'block';
    }

    handlePinch(data) {
        // Pinch acts as a click at cursor position
        console.log('Click at:', this.cursorX, this.cursorY);

        // Visual feedback
        this.cursorElement.style.background = 'rgba(0, 255, 0, 0.8)';
        setTimeout(() => {
            this.cursorElement.style.background = 'rgba(0, 255, 255, 0.5)';
        }, 200);

        // Simulate click on iframe content (limited by same-origin policy)
        // In production, you'd need to inject scripts or use a proxy
        this.triggerClickFeedback();
    }

    handlePinchZoom(data) {
        // Two-hand pinch controls zoom
        const zoomFactor = data.distance * 2;
        this.zoomLevel = Math.max(this.minZoom, Math.min(this.maxZoom, zoomFactor));

        this.container.style.transform = `translate(-50%, -50%) scale(${this.zoomLevel})`;

        console.log('Zoom level:', this.zoomLevel.toFixed(2));
    }

    handleGrab(data) {
        // Grab gesture - could be used for dragging
        console.log('Grab detected');
        this.cursorElement.style.background = 'rgba(255, 255, 0, 0.8)';
    }

    handleOpenPalm(data) {
        // Open palm - release/stop
        this.cursorElement.style.background = 'rgba(0, 255, 255, 0.5)';
    }

    handleThumbsUp() {
        // Like/bookmark current page
        console.log('Thumbs up - Bookmark added');
        this.showNotification('Bookmarked!');
    }

    handleThumbsDown() {
        // Dislike/close tab
        console.log('Thumbs down - Closing tab');
        this.showNotification('Tab closed');
    }

    navigateTo(url) {
        try {
            this.iframe.src = url;
            this.currentUrl = url;

            // Add to history
            this.history = this.history.slice(0, this.historyIndex + 1);
            this.history.push(url);
            this.historyIndex = this.history.length - 1;

            console.log('Navigated to:', url);
        } catch (error) {
            console.error('Navigation error:', error);
        }
    }

    navigateBack() {
        if (this.historyIndex > 0) {
            this.historyIndex--;
            const url = this.history[this.historyIndex];
            this.iframe.src = url;
            this.currentUrl = url;
            console.log('Navigate back to:', url);
            this.showNotification('Back');
        }
    }

    navigateForward() {
        if (this.historyIndex < this.history.length - 1) {
            this.historyIndex++;
            const url = this.history[this.historyIndex];
            this.iframe.src = url;
            this.currentUrl = url;
            console.log('Navigate forward to:', url);
            this.showNotification('Forward');
        }
    }

    scrollPage(amount) {
        this.scrollY += amount;
        console.log('Scroll:', amount);

        // Try to scroll iframe content (limited by same-origin policy)
        try {
            this.iframe.contentWindow.scrollBy(0, amount);
        } catch (error) {
            // Cross-origin restriction
            console.log('Cannot scroll cross-origin iframe');
        }

        this.showNotification(amount > 0 ? 'Scroll Down' : 'Scroll Up');
    }

    resetView() {
        this.zoomLevel = 1;
        this.container.style.transform = 'translate(-50%, -50%) scale(1)';
        this.showNotification('View Reset');
    }

    triggerClickFeedback() {
        // Create ripple effect at cursor position
        const ripple = document.createElement('div');
        ripple.style.position = 'absolute';
        ripple.style.left = this.cursorX + 'px';
        ripple.style.top = this.cursorY + 'px';
        ripple.style.width = '10px';
        ripple.style.height = '10px';
        ripple.style.borderRadius = '50%';
        ripple.style.border = '2px solid #00ff00';
        ripple.style.transform = 'translate(-50%, -50%)';
        ripple.style.pointerEvents = 'none';
        ripple.style.zIndex = '999';
        document.body.appendChild(ripple);

        // Animate ripple
        ripple.animate([
            { width: '10px', height: '10px', opacity: 1 },
            { width: '50px', height: '50px', opacity: 0 }
        ], {
            duration: 500,
            easing: 'ease-out'
        }).onfinish = () => ripple.remove();
    }

    showNotification(message) {
        const notification = document.getElementById('gesture-indicator');
        if (notification) {
            notification.textContent = message;
        }
    }

    getCurrentUrl() {
        return this.currentUrl;
    }

    getZoomLevel() {
        return this.zoomLevel;
    }
}
