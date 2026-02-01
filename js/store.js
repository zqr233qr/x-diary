// Simple pub/sub state management store

const Store = {
    // State data
    state: {
        entries: [],
        currentView: 'timeline',
        theme: 'system',
        density: 'comfortable',
        isLoading: false,
        error: null
    },

    // Event subscribers
    subscribers: {},

    /**
     * Subscribe to an event
     * @param {string} event - Event name
     * @param {Function} callback - Callback function
     * @returns {Function} Unsubscribe function
     */
    subscribe(event, callback) {
        if (!this.subscribers[event]) {
            this.subscribers[event] = [];
        }

        this.subscribers[event].push(callback);

        // Return unsubscribe function
        return () => {
            this.subscribers[event] = this.subscribers[event].filter(cb => cb !== callback);
        };
    },

    /**
     * Publish an event
     * @param {string} event - Event name
     * @param {*} data - Event data
     */
    publish(event, data) {
        if (this.subscribers[event]) {
            this.subscribers[event].forEach(callback => {
                try {
                    callback(data);
                } catch (error) {
                    console.error(`Error in subscriber for ${event}:`, error);
                }
            });
        }
    },

    /**
     * Get state value
     * @param {string} key - State key (supports dot notation)
     * @returns {*} State value
     */
    get(key) {
        return key.split('.').reduce((obj, k) => obj && obj[k], this.state);
    },

    /**
     * Set state value and publish change event
     * @param {string} key - State key
     * @param {*} value - New value
     */
    set(key, value) {
        const keys = key.split('.');
        const lastKey = keys.pop();
        const target = keys.reduce((obj, k) => obj[k], this.state);

        const oldValue = target[lastKey];
        target[lastKey] = value;

        // Publish change event
        this.publish(`${key}:changed`, { oldValue, newValue: value });
        this.publish('state:changed', { key, oldValue, newValue: value });
    },

    /**
     * Get all entries
     * @returns {Array} Entry array
     */
    getEntries() {
        return this.state.entries;
    },

    /**
     * Set entries array
     * @param {Array} entries - New entries array
     */
    setEntries(entries) {
        this.state.entries = entries;
        this.publish('entries:changed', entries);
    },

    /**
     * Add a single entry
     * @param {Object} entry - Entry object
     */
    addEntry(entry) {
        this.state.entries.unshift(entry);
        this.publish('entry:created', entry);
        this.publish('entries:changed', this.state.entries);
    },

    /**
     * Update an existing entry
     * @param {Object} entry - Updated entry object
     */
    updateEntry(entry) {
        const index = this.state.entries.findIndex(e => e.id === entry.id);
        if (index !== -1) {
            this.state.entries[index] = entry;
            this.publish('entry:updated', entry);
            this.publish('entries:changed', this.state.entries);
        }
    },

    /**
     * Delete an entry
     * @param {string} entryId - Entry ID
     */
    deleteEntry(entryId) {
        const entry = this.state.entries.find(e => e.id === entryId);
        this.state.entries = this.state.entries.filter(e => e.id !== entryId);
        this.publish('entry:deleted', entry);
        this.publish('entries:changed', this.state.entries);
    },

    /**
     * Get current theme
     * @returns {string} Theme name
     */
    getTheme() {
        return this.state.theme;
    },

    /**
     * Set theme
     * @param {string} theme - Theme name ('light', 'dark', 'system')
     */
    setTheme(theme) {
        this.set('theme', theme);
        this.publish('theme:changed', theme);
        this.saveSetting('theme', theme);
    },

    /**
     * Get timeline density
     * @returns {string} Density setting
     */
    getDensity() {
        return this.state.density;
    },

    /**
     * Set timeline density
     * @param {string} density - Density setting ('comfortable', 'compact')
     */
    setDensity(density) {
        this.set('density', density);
        this.publish('density:changed', density);
        this.saveSetting('density', density);
    },

    /**
     * Set loading state
     * @param {boolean} loading - Loading state
     */
    setLoading(loading) {
        this.set('isLoading', loading);
    },

    /**
     * Set error state
     * @param {Error|string|null} error - Error object or message
     */
    setError(error) {
        this.set('error', error);
        if (error) {
            this.publish('error', error);
        }
    },

    /**
     * Get a setting from IndexedDB
     * @param {string} key - Setting key
     * @returns {Promise<*>} Setting value
     */
    async getSetting(key) {
        try {
            await DB.init();
            const record = await DB.get('settings', key);
            return record ? record.value : null;
        } catch (error) {
            console.error(`Failed to get setting ${key}:`, error);
            return null;
        }
    },

    /**
     * Save a setting to IndexedDB
     * @param {string} key - Setting key
     * @param {*} value - Setting value
     */
    async saveSetting(key, value) {
        try {
            await DB.init();
            await DB.put('settings', { key, value });
        } catch (error) {
            console.error(`Failed to save setting ${key}:`, error);
        }
    },

    /**
     * Load all settings from IndexedDB
     */
    async loadSettings() {
        try {
            await DB.init();
            const settings = await DB.getAll('settings');

            for (const setting of settings) {
                switch (setting.key) {
                    case 'theme':
                        this.state.theme = setting.value;
                        break;
                    case 'density':
                        this.state.density = setting.value;
                        break;
                }
            }

            this.publish('settings:loaded', settings);
        } catch (error) {
            console.error('Failed to load settings:', error);
        }
    },

    /**
     * Clear all state (useful for logout/reset)
     */
    clear() {
        const oldState = { ...this.state };
        this.state = {
            entries: [],
            currentView: 'timeline',
            theme: 'system',
            density: 'comfortable',
            isLoading: false,
            error: null
        };
        this.publish('state:cleared', oldState);
    }
};
