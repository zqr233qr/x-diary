// IndexedDB wrapper with Promise-based API

const DB = {
    dbName: 'x-diary',
    version: 1,
    db: null,

    /**
     * Initialize the database
     * @returns {Promise<IDBDatabase>} Database instance
     */
    async init() {
        if (this.db) {
            return this.db;
        }

        return new Promise((resolve, reject) => {
            const request = indexedDB.open(this.dbName, this.version);

            request.onerror = () => {
                reject(new Error(`Failed to open database: ${request.error}`));
            };

            request.onsuccess = () => {
                this.db = request.result;
                resolve(this.db);
            };

            request.onupgradeneeded = (event) => {
                const db = event.target.result;

                // Create entries store
                if (!db.objectStoreNames.contains('entries')) {
                    const entriesStore = db.createObjectStore('entries', { keyPath: 'id' });
                    entriesStore.createIndex('timestamp', 'timestamp', { unique: false });
                    entriesStore.createIndex('emotion', 'emotion', { unique: false });
                    entriesStore.createIndex('createdAt', 'createdAt', { unique: false });
                }

                // Create images store
                if (!db.objectStoreNames.contains('images')) {
                    const imagesStore = db.createObjectStore('images', { keyPath: 'id' });
                    imagesStore.createIndex('entryId', 'entryId', { unique: false });
                }

                // Create settings store
                if (!db.objectStoreNames.contains('settings')) {
                    db.createObjectStore('settings', { keyPath: 'key' });
                }
            };
        });
    },

    /**
     * Open a transaction for one or more stores
     * @param {string|string[]} storeNames - Store name(s)
     * @param {string} mode - Transaction mode: 'readonly' or 'readwrite'
     * @returns {IDBTransaction} Transaction
     */
    transaction(storeNames, mode = 'readonly') {
        if (!this.db) {
            throw new Error('Database not initialized. Call init() first.');
        }
        return this.db.transaction(storeNames, mode);
    },

    /**
     * Get a record from a store
     * @param {string} storeName - Store name
     * @param {*} key - Record key
     * @returns {Promise<*>} Record data
     */
    async get(storeName, key) {
        return new Promise((resolve, reject) => {
            const tx = this.transaction(storeName, 'readonly');
            const store = tx.objectStore(storeName);
            const request = store.get(key);

            request.onsuccess = () => resolve(request.result);
            request.onerror = () => reject(request.error);
        });
    },

    /**
     * Get all records from a store
     * @param {string} storeName - Store name
     * @returns {Promise<Array>} Array of records
     */
    async getAll(storeName) {
        return new Promise((resolve, reject) => {
            const tx = this.transaction(storeName, 'readonly');
            const store = tx.objectStore(storeName);
            const request = store.getAll();

            request.onsuccess = () => resolve(request.result || []);
            request.onerror = () => reject(request.error);
        });
    },

    /**
     * Add a record to a store
     * @param {string} storeName - Store name
     * @param {*} data - Record data
     * @returns {Promise<*>} Added record key
     */
    async add(storeName, data) {
        return new Promise((resolve, reject) => {
            const tx = this.transaction(storeName, 'readwrite');
            const store = tx.objectStore(storeName);
            const request = store.add(data);

            request.onsuccess = () => resolve(request.result);
            request.onerror = () => reject(request.error);
        });
    },

    /**
     * Put (update or insert) a record in a store
     * @param {string} storeName - Store name
     * @param {*} data - Record data
     * @returns {Promise<*>} Record key
     */
    async put(storeName, data) {
        return new Promise((resolve, reject) => {
            const tx = this.transaction(storeName, 'readwrite');
            const store = tx.objectStore(storeName);
            const request = store.put(data);

            request.onsuccess = () => resolve(request.result);
            request.onerror = () => reject(request.error);
        });
    },

    /**
     * Delete a record from a store
     * @param {string} storeName - Store name
     * @param {*} key - Record key
     * @returns {Promise<undefined>}
     */
    async delete(storeName, key) {
        return new Promise((resolve, reject) => {
            const tx = this.transaction(storeName, 'readwrite');
            const store = tx.objectStore(storeName);
            const request = store.delete(key);

            request.onsuccess = () => resolve();
            request.onerror = () => reject(request.error);
        });
    },

    /**
     * Clear all records from a store
     * @param {string} storeName - Store name
     * @returns {Promise<undefined>}
     */
    async clear(storeName) {
        return new Promise((resolve, reject) => {
            const tx = this.transaction(storeName, 'readwrite');
            const store = tx.objectStore(storeName);
            const request = store.clear();

            request.onsuccess = () => resolve();
            request.onerror = () => reject(request.error);
        });
    },

    /**
     * Count records in a store
     * @param {string} storeName - Store name
     * @returns {Promise<number>} Record count
     */
    async count(storeName) {
        return new Promise((resolve, reject) => {
            const tx = this.transaction(storeName, 'readonly');
            const store = tx.objectStore(storeName);
            const request = store.count();

            request.onsuccess = () => resolve(request.result);
            request.onerror = () => reject(request.error);
        });
    },

    /**
     * Query records using an index
     * @param {string} storeName - Store name
     * @param {string} indexName - Index name
     * @param {*} value - Index value to query
     * @returns {Promise<Array>} Array of matching records
     */
    async queryByIndex(storeName, indexName, value) {
        return new Promise((resolve, reject) => {
            const tx = this.transaction(storeName, 'readonly');
            const store = tx.objectStore(storeName);
            const index = store.index(indexName);
            const request = index.getAll(value);

            request.onsuccess = () => resolve(request.result || []);
            request.onerror = () => reject(request.error);
        });
    },

    /**
     * Query records using a range on an index
     * @param {string} storeName - Store name
     * @param {string} indexName - Index name
     * @param {IDBKeyRange} range - Key range
     * @param {number} limit - Maximum number of results
     * @param {boolean} reverse - Reverse order
     * @returns {Promise<Array>} Array of matching records
     */
    async queryRange(storeName, indexName, range, limit = null, reverse = false) {
        return new Promise((resolve, reject) => {
            const tx = this.transaction(storeName, 'readonly');
            const store = tx.objectStore(storeName);
            const index = store.index(indexName);

            let request;
            if (limit) {
                request = index.openCursor(range, reverse ? 'prev' : 'next');
                const results = [];
                let count = 0;

                request.onsuccess = (event) => {
                    const cursor = event.target.result;
                    if (cursor && count < limit) {
                        results.push(cursor.value);
                        count++;
                        cursor.continue();
                    } else {
                        resolve(results);
                    }
                };

                request.onerror = () => reject(request.error);
            } else {
                request = index.getAll(range);
                request.onsuccess = () => {
                    const results = request.result || [];
                    if (reverse) results.reverse();
                    resolve(results);
                };
                request.onerror = () => reject(request.error);
            }
        });
    },

    /**
     * Get storage usage estimate
     * @returns {Promise<Object>} Storage usage info
     */
    async getStorageUsage() {
        if (navigator.storage && navigator.storage.estimate) {
            try {
                const estimate = await navigator.storage.estimate();
                return {
                    usage: estimate.usage || 0,
                    quota: estimate.quota || 0,
                    usagePercent: estimate.quota ? ((estimate.usage / estimate.quota) * 100).toFixed(2) : 0
                };
            } catch (e) {
                console.warn('Could not get storage estimate:', e);
            }
        }

        // Fallback: count entries and estimate
        try {
            const entryCount = await this.count('entries');
            const imageCount = await this.count('images');
            // Rough estimate: 1KB per entry, 100KB per image
            const estimatedUsage = (entryCount * 1024) + (imageCount * 102400);
            return {
                usage: estimatedUsage,
                quota: null,
                usagePercent: null,
                estimate: true
            };
        } catch (e) {
            return { usage: 0, quota: 0, usagePercent: 0 };
        }
    },

    /**
     * Close the database connection
     */
    close() {
        if (this.db) {
            this.db.close();
            this.db = null;
        }
    }
};
