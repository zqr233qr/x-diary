// Hash-based router

const Router = {
    // Route definitions
    routes: {},

    // Current route parameters
    params: {},

    // View modules (lazy loaded)
    views: {},

    /**
     * Register a route
     * @param {string} path - Route path (e.g., 'timeline', 'calendar/:year/:month')
     * @param {Function} handler - Route handler function
     */
    register(path, handler) {
        this.routes[path] = handler;
    },

    /**
     * Initialize router
     */
    init() {
        // Handle initial hash
        this.handleRoute();

        // Listen for hash changes
        window.addEventListener('hashchange', () => {
            this.handleRoute();
        });

        // Save scroll position before navigation
        window.addEventListener('beforeunload', () => {
            this.saveScrollPosition();
        });
    },

    /**
     * Handle current hash route
     */
    handleRoute() {
        const hash = window.location.hash.slice(1) || 'timeline';
        const [path, queryString] = hash.split('?');

        // Parse query parameters
        if (queryString) {
            this.params = this.parseQuery(queryString);
        } else {
            this.params = {};
        }

        // Find matching route
        const handler = this.findRoute(path);

        if (handler) {
            handler(this.params);
        } else {
            console.warn(`No route found for: ${path}`);
            this.navigateTo('timeline');
        }

        // Update active nav link
        this.updateActiveNav(path);
    },

    /**
     * Find a route handler for a path
     * @param {string} path - Route path
     * @returns {Function|null} Route handler
     */
    findRoute(path) {
        // Exact match
        if (this.routes[path]) {
            return this.routes[path];
        }

        // Pattern match (e.g., 'calendar/:year/:month')
        for (const route in this.routes) {
            const routeParts = route.split('/');
            const pathParts = path.split('/');

            if (routeParts.length === pathParts.length) {
                const params = {};
                let match = true;

                for (let i = 0; i < routeParts.length; i++) {
                    if (routeParts[i].startsWith(':')) {
                        const paramName = routeParts[i].slice(1);
                        params[paramName] = pathParts[i];
                    } else if (routeParts[i] !== pathParts[i]) {
                        match = false;
                        break;
                    }
                }

                if (match) {
                    this.params = { ...this.params, ...params };
                    return this.routes[route];
                }
            }
        }

        return null;
    },

    /**
     * Parse query string
     * @param {string} queryString - Query string (without ?)
     * @returns {Object} Parsed parameters
     */
    parseQuery(queryString) {
        const params = {};
        const pairs = queryString.split('&');

        for (const pair of pairs) {
            const [key, value] = pair.split('=');
            params[decodeURIComponent(key)] = decodeURIComponent(value || '');
        }

        return params;
    },

    /**
     * Navigate to a route
     * @param {string} path - Route path
     * @param {Object} params - Query parameters
     */
    navigateTo(path, params = {}) {
        // Save current scroll position
        this.saveScrollPosition();

        // Build hash with query params
        let hash = path;
        if (Object.keys(params).length > 0) {
            const query = Object.entries(params)
                .map(([k, v]) => `${encodeURIComponent(k)}=${encodeURIComponent(v)}`)
                .join('&');
            hash = `${path}?${query}`;
        }

        window.location.hash = hash;
    },

    /**
     * Update active navigation link
     * @param {string} path - Current path
     */
    updateActiveNav(path) {
        // Remove active class from all links
        document.querySelectorAll('.header__link').forEach(link => {
            link.classList.remove('active');
        });

        // Add active class to current link
        const basePath = path.split('/')[0];
        const activeLink = document.querySelector(`.header__link[data-view="${basePath}"]`);
        if (activeLink) {
            activeLink.classList.add('active');
        }
    },

    /**
     * Save scroll position for current view
     */
    saveScrollPosition() {
        const scrollY = window.scrollY;
        const hash = window.location.hash.slice(1) || 'timeline';
        sessionStorage.setItem(`scroll:${hash}`, scrollY);
    },

    /**
     * Restore scroll position for current view
     */
    restoreScrollPosition() {
        const hash = window.location.hash.slice(1) || 'timeline';
        const scrollY = sessionStorage.getItem(`scroll:${hash}`);

        if (scrollY) {
            window.scrollTo(0, parseInt(scrollY, 10));
        } else {
            window.scrollTo(0, 0);
        }
    },

    /**
     * Switch to a view
     * @param {string} viewName - View element ID (without -view suffix)
     */
    switchView(viewName) {
        // Hide all views
        document.querySelectorAll('.view').forEach(view => {
            view.classList.remove('view--active');
        });

        // Show target view
        const targetView = document.getElementById(`${viewName}-view`);
        if (targetView) {
            targetView.classList.add('view--active');
            Store.state.currentView = viewName;

            // Restore scroll position after a short delay to allow view to render
            setTimeout(() => {
                this.restoreScrollPosition();
            }, 50);
        } else {
            console.error(`View not found: ${viewName}`);
        }
    },

    /**
     * Get current route path
     * @returns {string} Current path
     */
    getCurrentPath() {
        return window.location.hash.slice(1) || 'timeline';
    },

    /**
     * Get current route params
     * @returns {Object} Current parameters
     */
    getParams() {
        return { ...this.params };
    }
};

// Initialize router when DOM is ready
if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', () => Router.init());
} else {
    Router.init();
}
