// Entry CRUD operations

const Entries = {
    /**
     * Create a new entry
     * @param {Object} data - Entry data
     * @param {string} data.text - Entry text content
     * @param {string|null} data.emotion - Emotion tag (optional)
     * @param {Array<string>} data.imageIds - Array of image IDs (optional)
     * @returns {Promise<Object>} Created entry
     */
    async create(data) {
        await DB.init();

        const now = new Date().toISOString();
        const entry = {
            id: Utils.generateUUID(),
            text: data.text,
            timestamp: now,
            emotion: data.emotion || null,
            imageIds: data.imageIds || [],
            createdAt: now,
            updatedAt: now
        };

        await DB.add('entries', entry);
        Store.addEntry(entry);

        return entry;
    },

    /**
     * Get an entry by ID
     * @param {string} id - Entry ID
     * @returns {Promise<Object|null>} Entry object or null
     */
    async getById(id) {
        await DB.init();
        return await DB.get('entries', id);
    },

    /**
     * Get all entries
     * @returns {Promise<Array>} Array of entries
     */
    async getAll() {
        await DB.init();
        return await DB.getAll('entries');
    },

    /**
     * Update an existing entry
     * @param {string} id - Entry ID
     * @param {Object} updates - Fields to update
     * @returns {Promise<Object>} Updated entry
     */
    async update(id, updates) {
        await DB.init();

        const existing = await DB.get('entries', id);
        if (!existing) {
            throw new Error(`Entry not found: ${id}`);
        }

        const updated = {
            ...existing,
            ...updates,
            id, // Ensure ID doesn't change
            updatedAt: new Date().toISOString()
        };

        await DB.put('entries', updated);
        Store.updateEntry(updated);

        return updated;
    },

    /**
     * Delete an entry and its associated images
     * @param {string} id - Entry ID
     * @returns {Promise<void>}
     */
    async delete(id) {
        await DB.init();

        // Get the entry to find associated images
        const entry = await DB.get('entries', id);
        if (!entry) {
            throw new Error(`Entry not found: ${id}`);
        }

        // Delete associated images
        if (entry.imageIds && entry.imageIds.length > 0) {
            for (const imageId of entry.imageIds) {
                await DB.delete('images', imageId);
            }
        }

        // Delete the entry
        await DB.delete('entries', id);
        Store.deleteEntry(id);
    },

    /**
     * Get entries by date range
     * @param {Date} startDate - Start date
     * @param {Date} endDate - End date
     * @param {number} limit - Maximum number of entries
     * @param {boolean} reverse - Reverse order (newest first)
     * @returns {Promise<Array>} Array of entries
     */
    async getByDateRange(startDate, endDate, limit = null, reverse = true) {
        await DB.init();

        const range = IDBKeyRange.bound(
            new Date(startDate).toISOString(),
            new Date(endDate).toISOString()
        );

        return await DB.queryRange('entries', 'timestamp', range, limit, reverse);
    },

    /**
     * Get entries by emotion tag
     * @param {string} emotion - Emotion tag
     * @returns {Promise<Array>} Array of entries
     */
    async getByEmotion(emotion) {
        await DB.init();
        return await DB.queryByIndex('entries', 'emotion', emotion);
    },

    /**
     * Get entries for pagination (timeline)
     * @param {number} offset - Number of entries to skip
     * @param {number} limit - Number of entries to return
     * @returns {Promise<Array>} Array of entries
     */
    async getPaginated(offset = 0, limit = 20) {
        await DB.init();

        return new Promise((resolve, reject) => {
            const tx = DB.transaction('entries', 'readonly');
            const store = tx.objectStore('entries');
            const index = store.index('timestamp');

            const results = [];
            let skipped = 0;

            const request = index.openCursor(null, 'prev');

            request.onsuccess = (event) => {
                const cursor = event.target.result;

                if (!cursor || results.length >= limit) {
                    resolve(results);
                    return;
                }

                if (skipped < offset) {
                    skipped++;
                    cursor.continue();
                    return;
                }

                results.push(cursor.value);

                if (results.length < limit) {
                    cursor.continue();
                } else {
                    resolve(results);
                }
            };

            request.onerror = () => reject(request.error);
        });
    },

    /**
     * Search entries by text content
     * @param {string} query - Search query
     * @returns {Promise<Array>} Array of matching entries
     */
    async search(query) {
        const allEntries = await this.getAll();
        const lowerQuery = query.toLowerCase();

        return allEntries.filter(entry =>
            entry.text.toLowerCase().includes(lowerQuery)
        );
    },

    /**
     * Get entries count
     * @returns {Promise<number>} Number of entries
     */
    async count() {
        await DB.init();
        return await DB.count('entries');
    },

    /**
     * Get entries from "this time last year" or previous years
     * @param {Date} date - Reference date (default: today)
     * @returns {Promise<Object>} Entries grouped by year
     */
    async getThisTimeInPastYears(date = new Date()) {
        await DB.init();

        const refDate = date instanceof Date ? date : new Date(date);
        const month = refDate.getMonth();
        const day = refDate.getDate();

        const allEntries = await this.getAll();
        const result = {};

        for (const entry of allEntries) {
            const entryDate = new Date(entry.timestamp);
            const entryMonth = entryDate.getMonth();
            const entryDay = entryDate.getDate();
            const entryYear = entryDate.getFullYear();

            // Check if entry is from same month and day but different year
            if (entryMonth === month && entryDay === day && entryYear !== refDate.getFullYear()) {
                const yearsAgo = refDate.getFullYear() - entryYear;
                const key = `${yearsAgo} year${yearsAgo > 1 ? 's' : ''} ago`;

                if (!result[key]) {
                    result[key] = [];
                }

                result[key].push(entry);
            }
        }

        return result;
    },

    /**
     * Get entries for a specific date
     * @param {Date} date - Target date
     * @returns {Promise<Array>} Array of entries from that date
     */
    async getByDate(date) {
        const startDate = Utils.startOfDay(date);
        const endDate = Utils.endOfDay(date);

        return await this.getByDateRange(startDate, endDate, null, true);
    },

    /**
     * Get a random entry
     * @returns {Promise<Object|null>} Random entry or null if no entries exist
     */
    async getRandom() {
        const allEntries = await this.getAll();

        if (allEntries.length === 0) {
            return null;
        }

        const randomIndex = Math.floor(Math.random() * allEntries.length);
        return allEntries[randomIndex];
    }
};
