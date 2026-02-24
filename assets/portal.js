/**
 * Legacy Clinics Captive Portal - Client-side Logic
 * Handles timer countdown, checkbox validation, and session persistence
 */

(function () {
    'use strict';

    // Configuration
    const CONFIG = {
        SESSION_DURATION: 1800, // 30 minutes in seconds
        STORAGE_KEY_START: 'lc_session_start',
        STORAGE_KEY_DURATION: 'lc_session_duration',
        TIMER_UPDATE_INTERVAL: 1000 // Update every second
    };

    /**
     * Toggle Terms & Conditions visibility
     */
    function initTermsToggle() {
        const toggleBtn = document.getElementById('terms-toggle');
        const termsBox = document.getElementById('terms-box');
        const toggleIcon = toggleBtn ? toggleBtn.querySelector('.terms-toggle-icon') : null;

        if (!toggleBtn || !termsBox) return;

        toggleBtn.addEventListener('click', function () {
            const isCollapsed = termsBox.classList.contains('collapsed');

            if (isCollapsed) {
                // Expand
                termsBox.classList.remove('collapsed');
                if (toggleIcon) toggleIcon.classList.remove('collapsed');
                const span = toggleBtn.querySelector('span:first-child');
                if (span) span.textContent = 'Click to hide Terms & Conditions';
            } else {
                // Collapse
                termsBox.classList.add('collapsed');
                if (toggleIcon) toggleIcon.classList.add('collapsed');
                const span = toggleBtn.querySelector('span:first-child');
                if (span) span.textContent = 'Click to read Terms & Conditions';
            }
        });
    }

    /**
     * Checkbox validation for connect button
     */
    function initCheckboxValidation() {
        const checkbox = document.getElementById('agree-checkbox');
        const connectBtn = document.getElementById('connect-btn');

        if (!checkbox || !connectBtn) return;

        // Disable button initially
        connectBtn.disabled = !checkbox.checked;

        // Listen for checkbox changes
        checkbox.addEventListener('change', function () {
            connectBtn.disabled = !this.checked;
        });

        // Form validation before submit
        const form = document.getElementById('portal-form');
        if (form) {
            form.addEventListener('submit', function (e) {
                if (!checkbox.checked) {
                    e.preventDefault();
                    alert('Please agree to the Terms & Conditions to continue.');
                    return false;
                }

                // Store session start time on successful form submission
                storeSessionStart();
            });
        }
    }

    /**
     * Store session start time in localStorage
     */
    function storeSessionStart() {
        try {
            localStorage.setItem(CONFIG.STORAGE_KEY_START, Date.now().toString());
            localStorage.setItem(CONFIG.STORAGE_KEY_DURATION, CONFIG.SESSION_DURATION.toString());
        } catch (e) {
            console.warn('Could not store session data:', e);
        }
    }

    /**
     * Get remaining session time in seconds
     * Returns null if no session found
     */
    function getRemainingTime() {
        try {
            const startTime = localStorage.getItem(CONFIG.STORAGE_KEY_START);
            const duration = localStorage.getItem(CONFIG.STORAGE_KEY_DURATION) || CONFIG.SESSION_DURATION;

            if (!startTime) return null;

            const elapsed = Math.floor((Date.now() - parseInt(startTime, 10)) / 1000);
            const remaining = parseInt(duration, 10) - elapsed;

            return remaining;
        } catch (e) {
            console.warn('Could not retrieve session data:', e);
            return null;
        }
    }

    /**
     * Format seconds to MM:SS display
     */
    function formatTime(seconds) {
        if (seconds < 0) seconds = 0;

        const minutes = Math.floor(seconds / 60);
        const secs = seconds % 60;

        return `${String(minutes).padStart(2, '0')}:${String(secs).padStart(2, '0')}`;
    }

    /**
     * Update timer display
     */
    function updateTimer(remaining) {
        const timerDisplay = document.getElementById('timer-display');
        const timerMessage = document.getElementById('timer-message');
        const statusContainer = document.querySelector('.status-container');

        if (!timerDisplay) return;

        if (remaining > 0) {
            // Active session
            timerDisplay.textContent = formatTime(remaining);

            if (timerMessage) {
                if (remaining <= 60) {
                    timerMessage.textContent = 'Your session will end soon. Please save your work.';
                    timerMessage.style.fontWeight = '600';
                } else {
                    timerMessage.textContent = 'You will be disconnected automatically when time reaches 0:00';
                }
            }
        } else {
            // Session expired
            timerDisplay.textContent = '00:00';

            if (statusContainer) {
                showExpiredState(statusContainer);
            }
        }
    }

    /**
     * Show expired session state
     */
    function showExpiredState(container) {
        // Update status icon
        const statusIcon = container.querySelector('.status-icon');
        if (statusIcon) {
            statusIcon.className = 'status-icon expired';
            statusIcon.textContent = '⏱';
        }

        // Update title
        const statusTitle = container.querySelector('.status-title');
        if (statusTitle) {
            statusTitle.textContent = 'Session Expired';
        }

        // Update subtitle
        const statusSubtitle = container.querySelector('.status-subtitle');
        if (statusSubtitle) {
            statusSubtitle.textContent = 'Your 30-minute session has ended.';
        }

        // Update timer message
        const timerMessage = document.getElementById('timer-message');
        if (timerMessage) {
            timerMessage.textContent = 'Your session has ended. Please return to the login page to request a new session.';
            timerMessage.style.fontWeight = '600';
        }

        // Hide disconnect button since user cannot reconnect
        const disconnectBtn = document.getElementById('disconnect-btn');
        if (disconnectBtn) {
            disconnectBtn.style.display = 'none';
        }

        // Clear session storage
        clearSession();

        // Optional: Auto-redirect after a delay
        // setTimeout(function() {
        //   window.location.href = 'index.html';
        // }, 10000); // Redirect after 10 seconds
    }

    /**
     * Clear session data from localStorage
     */
    function clearSession() {
        try {
            localStorage.removeItem(CONFIG.STORAGE_KEY_START);
            localStorage.removeItem(CONFIG.STORAGE_KEY_DURATION);
        } catch (e) {
            console.warn('Could not clear session data:', e);
        }
    }

    /**
     * Initialize countdown timer
     */
    function initTimer() {
        const timerDisplay = document.getElementById('timer-display');
        if (!timerDisplay) return;

        // Get initial remaining time
        let remaining = getRemainingTime();

        // If no session found, start fresh (shouldn't happen on status page)
        if (remaining === null) {
            remaining = CONFIG.SESSION_DURATION;
            storeSessionStart();
        }

        // Update immediately
        updateTimer(remaining);

        // Update every second
        setInterval(function () {
            remaining = getRemainingTime();
            if (remaining !== null) {
                updateTimer(remaining);
            }
        }, CONFIG.TIMER_UPDATE_INTERVAL);
    }

    /**
     * Handle disconnect button
     */
    function initDisconnectButton() {
        const disconnectBtn = document.getElementById('disconnect-btn');
        if (!disconnectBtn) return;

        disconnectBtn.addEventListener('click', function () {
            clearSession();
            // The actual logout is handled by the href pointing to OPNsense logout URL
            // But we clear localStorage before navigating
        });
    }

    /**
     * Smooth scroll for Terms & Conditions
     */
    function initSmoothScroll() {
        const termsBox = document.querySelector('.terms-box');
        if (!termsBox) return;

        // Add smooth scrolling behavior
        termsBox.style.scrollBehavior = 'smooth';
    }

    /**
     * Initialize all functionality based on current page
     */
    function init() {
        // Check which page we're on and initialize appropriate features
        const isIndexPage = document.getElementById('portal-form') !== null;
        const isStatusPage = document.getElementById('timer-display') !== null;

        if (isIndexPage) {
            initTermsToggle();
            initCheckboxValidation();
            initSmoothScroll();
        }

        if (isStatusPage) {
            initTimer();
            initDisconnectButton();
        }

        // Add a small fade-in animation to the card
        const card = document.querySelector('.portal-card');
        if (card) {
            setTimeout(function () {
                card.style.opacity = '1';
            }, 100);
        }
    }

    // Run when DOM is ready
    if (document.readyState === 'loading') {
        document.addEventListener('DOMContentLoaded', init);
    } else {
        init();
    }

})();
