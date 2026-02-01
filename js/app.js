// Main application initialization

const App = {
    /**
     * Initialize the application
     */
    async init() {
        try {
            // Initialize database
            await DB.init();
            console.log('Database initialized');

            // Load settings from IndexedDB
            await Store.loadSettings();
            console.log('Settings loaded');

            // Apply theme
            this.applyTheme();

            // Initialize router
            this.initRouter();

            // Initialize views
            this.initViews();

            // Initialize event listeners
            this.initEventListeners();

            // Check browser support
            this.checkBrowserSupport();

            // Initialize service worker
            this.initServiceWorker();

            // Listen for online/offline events
            this.initNetworkListeners();

            console.log('X-Diary initialized successfully');
        } catch (error) {
            console.error('Failed to initialize app:', error);
            this.showError('Failed to initialize app. Please refresh the page.');
        }
    },

    /**
     * Apply theme based on settings and system preference
     */
    applyTheme() {
        const theme = Store.getTheme();
        const body = document.body;

        // Remove existing theme classes
        body.classList.remove('theme-dark', 'theme-light');

        if (theme === 'dark') {
            body.classList.add('theme-dark');
            document.documentElement.style.colorScheme = 'dark';
        } else if (theme === 'light') {
            body.classList.add('theme-light');
            document.documentElement.style.colorScheme = 'light';
        } else {
            // System preference
            const prefersDark = window.matchMedia('(prefers-color-scheme: dark)').matches;
            if (prefersDark) {
                body.classList.add('theme-dark');
                document.documentElement.style.colorScheme = 'dark';
            } else {
                body.classList.add('theme-light');
                document.documentElement.style.colorScheme = 'light';
            }
        }

        // Update theme toggle icons
        this.updateThemeToggle();

        // Listen for system preference changes
        window.matchMedia('(prefers-color-scheme: dark)').addEventListener('change', () => {
            if (Store.getTheme() === 'system') {
                this.applyTheme();
            }
        });
    },

    /**
     * Update theme toggle button visibility
     */
    updateThemeToggle() {
        const theme = Store.getTheme();
        const lightIcon = document.querySelector('.theme-icon--light');
        const darkIcon = document.querySelector('.theme-icon--dark');

        if (theme === 'dark') {
            lightIcon.style.display = 'none';
            darkIcon.style.display = 'inline';
        } else {
            lightIcon.style.display = 'inline';
            darkIcon.style.display = 'none';
        }
    },

    /**
     * Initialize router with routes
     */
    initRouter() {
        // Register routes
        Router.register('timeline', () => {
            Router.switchView('timeline');
            TimelineView.load();
        });

        Router.register('calendar', () => {
            Router.switchView('calendar');
            CalendarView.load();
        });

        Router.register('calendar/:year/:month', (params) => {
            Router.switchView('calendar');
            CalendarView.load(parseInt(params.year), parseInt(params.month));
        });

        Router.register('time-capsule', () => {
            Router.switchView('time-capsule');
            TimeCapsuleView.load();
        });

        Router.register('settings', () => {
            Router.switchView('settings');
            SettingsView.load();
        });

        // Initialize router
        Router.init();
    },

    /**
     * Initialize views
     */
    initViews() {
        // Initialize TimelineView
        if (typeof TimelineView !== 'undefined' && TimelineView.init) {
            TimelineView.init();
        }

        // Initialize CalendarView
        if (typeof CalendarView !== 'undefined' && CalendarView.init) {
            CalendarView.init();
        }

        // Initialize TimeCapsuleView
        if (typeof TimeCapsuleView !== 'undefined' && TimeCapsuleView.init) {
            TimeCapsuleView.init();
        }

        // Initialize SettingsView
        if (typeof SettingsView !== 'undefined' && SettingsView.init) {
            SettingsView.init();
        }

        // Initialize Composer
        if (typeof Composer !== 'undefined' && Composer.init) {
            Composer.init();
        }
    },

    /**
     * Initialize global event listeners
     */
    initEventListeners() {
        // Theme toggle
        const themeToggle = document.getElementById('theme-toggle');
        if (themeToggle) {
            themeToggle.addEventListener('click', () => {
                const currentTheme = Store.getTheme();
                const newTheme = currentTheme === 'light' ? 'dark' : 'light';
                Store.setTheme(newTheme);
                this.applyTheme();
            });
        }

        // FAB - Open composer
        const fab = document.getElementById('fab-compose');
        if (fab) {
            fab.addEventListener('click', () => {
                Composer.open();
            });
        }

        // Modal close on overlay click
        const modalOverlay = document.getElementById('modal-overlay');
        if (modalOverlay) {
            modalOverlay.addEventListener('click', () => {
                Composer.close();
            });
        }

        // Lightbox close
        const lightboxOverlay = document.getElementById('lightbox-overlay');
        const lightboxClose = document.getElementById('lightbox-close');
        const lightbox = document.getElementById('lightbox');

        const closeLightbox = () => {
            if (lightbox) {
                lightbox.style.display = 'none';
            }
        };

        if (lightboxOverlay) {
            lightboxOverlay.addEventListener('click', closeLightbox);
        }
        if (lightboxClose) {
            lightboxClose.addEventListener('click', closeLightbox);
        }

        // Close lightbox on escape
        document.addEventListener('keydown', (e) => {
            if (e.key === 'Escape') {
                closeLightbox();
                Composer.close();
            }
        });
    },

    /**
     * Check browser support for required features
     */
    checkBrowserSupport() {
        const unsupported = [];

        if (!window.indexedDB) {
            unsupported.push('IndexedDB');
        }

        if (!window.Promise) {
            unsupported.push('Promises');
        }

        if (!window.matchMedia) {
            unsupported.push('matchMedia');
        }

        if (unsupported.length > 0) {
            const message = `Your browser doesn't support: ${unsupported.join(', ')}. ` +
                           'Please use a modern browser like Chrome, Firefox, Safari, or Edge.';
            this.showError(message);
        }
    },

    /**
     * Initialize service worker
     */
    async initServiceWorker() {
        if ('serviceWorker' in navigator) {
            try {
                const registration = await navigator.serviceWorker.register('sw.js');
                console.log('Service Worker registered:', registration.scope);

                // Listen for updates
                registration.addEventListener('updatefound', () => {
                    const newWorker = registration.installing;
                    newWorker.addEventListener('statechange', () => {
                        if (newWorker.state === 'installed' && navigator.serviceWorker.controller) {
                            // New version available
                            this.showUpdateNotification();
                        }
                    });
                });
            } catch (error) {
                console.warn('Service Worker registration failed:', error);
            }
        }
    },

    /**
     * Show update notification
     */
    showUpdateNotification() {
        const toast = document.createElement('div');
        toast.className = 'toast toast--info';
        toast.innerHTML = `
            <span>A new version is available!</span>
            <button class="btn btn--primary btn--sm" id="update-btn">Update</button>
        `;

        const container = document.getElementById('toast-container');
        if (container) {
            container.appendChild(toast);

            document.getElementById('update-btn').addEventListener('click', async () => {
                if (navigator.serviceWorker.controller) {
                    navigator.serviceWorker.controller.postMessage({ type: 'SKIP_WAITING' });
                }
                window.location.reload();
            });
        }
    },

    /**
     * Initialize online/offline listeners
     */
    initNetworkListeners() {
        const updateOnlineStatus = () => {
            const isOnline = navigator.onLine;
            const status = isOnline ? 'Online' : 'Offline';
            Utils.toast(`You're ${status}`, isOnline ? 'success' : 'warning', 2000);

            // Update header or UI if needed
            document.body.classList.toggle('offline', !isOnline);
        };

        window.addEventListener('online', updateOnlineStatus);
        window.addEventListener('offline', updateOnlineStatus);
    },

    /**
     * Show error message
     * @param {string} message - Error message
     */
    showError(message) {
        Utils.toast(message, 'error', 5000);
    }
};

// Initialize app when DOM is ready
if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', () => App.init());
} else {
    App.init();
}
