// Image CRUD operations

const Images = {
    /**
     * Create a new image record
     * @param {Object} data - Image data
     * @param {string} data.entryId - Parent entry ID
     * @param {Blob} data.data - Image blob data
     * @param {string} data.mimeType - MIME type (e.g., 'image/jpeg')
     * @param {number} data.size - File size in bytes
     * @param {number} data.width - Image width in pixels
     * @param {number} data.height - Image height in pixels
     * @returns {Promise<Object>} Created image record
     */
    async create(data) {
        await DB.init();

        const image = {
            id: Utils.generateUUID(),
            entryId: data.entryId,
            data: data.data,
            mimeType: data.mimeType,
            size: data.size,
            width: data.width,
            height: data.height,
            createdAt: new Date().toISOString()
        };

        await DB.add('images', image);
        return image;
    },

    /**
     * Get an image by ID
     * @param {string} id - Image ID
     * @returns {Promise<Object|null>} Image object or null
     */
    async getById(id) {
        await DB.init();
        return await DB.get('images', id);
    },

    /**
     * Get all images for an entry
     * @param {string} entryId - Entry ID
     * @returns {Promise<Array>} Array of images
     */
    async getByEntryId(entryId) {
        await DB.init();
        return await DB.queryByIndex('images', 'entryId', entryId);
    },

    /**
     * Update an image
     * @param {string} id - Image ID
     * @param {Object} updates - Fields to update
     * @returns {Promise<Object>} Updated image
     */
    async update(id, updates) {
        await DB.init();

        const existing = await DB.get('images', id);
        if (!existing) {
            throw new Error(`Image not found: ${id}`);
        }

        const updated = {
            ...existing,
            ...updates,
            id // Ensure ID doesn't change
        };

        await DB.put('images', updated);
        return updated;
    },

    /**
     * Delete an image
     * @param {string} id - Image ID
     * @returns {Promise<void>}
     */
    async delete(id) {
        await DB.init();
        await DB.delete('images', id);
    },

    /**
     * Delete all images for an entry
     * @param {string} entryId - Entry ID
     * @returns {Promise<void>}
     */
    async deleteByEntryId(entryId) {
        await DB.init();

        const images = await this.getByEntryId(entryId);
        for (const image of images) {
            await DB.delete('images', image.id);
        }
    },

    /**
     * Get all images
     * @returns {Promise<Array>} Array of all images
     */
    async getAll() {
        await DB.init();
        return await DB.getAll('images');
    },

    /**
     * Get image count for an entry
     * @param {string} entryId - Entry ID
     * @returns {Promise<number>} Number of images
     */
    async countByEntryId(entryId) {
        const images = await this.getByEntryId(entryId);
        return images.length;
    },

    /**
     * Get image as data URL (for export/display)
     * @param {string} id - Image ID
     * @returns {Promise<string>} Data URL
     */
    async getDataUrl(id) {
        const image = await this.getById(id);
        if (!image) {
            throw new Error(`Image not found: ${id}`);
        }

        return await Utils.blobToBase64(image.data);
    },

    /**
     * Get total storage used by images
     * @returns {Promise<number>} Total bytes
     */
    async getTotalSize() {
        const images = await this.getAll();
        return images.reduce((total, img) => total + img.size, 0);
    },

    /**
     * Validate and process uploaded image
     * @param {File} file - Uploaded file
     * @param {Object} options - Validation options
     * @returns {Promise<Object>} Processed image info
     */
    async validateAndProcess(file, options = {}) {
        const {
            maxSize = 5 * 1024 * 1024, // 5MB
            maxWidth = 1920,
            maxHeight = 1080,
            quality = 0.85,
            allowedTypes = ['image/jpeg', 'image/png', 'image/gif', 'image/webp']
        } = options;

        // Validate file type
        if (!allowedTypes.includes(file.type)) {
            throw new Error(`Invalid file type: ${file.type}. Allowed: ${allowedTypes.join(', ')}`);
        }

        // Validate file size
        if (file.size > maxSize) {
            throw new Error(`File too large: ${Utils.formatFileSize(file.size)}. Max: ${Utils.formatFileSize(maxSize)}`);
        }

        // Get image dimensions
        const dimensions = await this.getImageDimensions(file);

        // Compress if needed
        let compressedBlob = file;
        if (dimensions.width > maxWidth || dimensions.height > maxHeight || file.size > 1024 * 1024) {
            compressedBlob = await Utils.compressImage(file, { maxWidth, maxHeight, quality });
        }

        return {
            data: compressedBlob,
            mimeType: compressedBlob.type,
            size: compressedBlob.size,
            width: dimensions.width,
            height: dimensions.height,
            originalSize: file.size
        };
    },

    /**
     * Get image dimensions from file
     * @param {File} file - Image file
     * @returns {Promise<Object>} Dimensions {width, height}
     */
    getImageDimensions(file) {
        return new Promise((resolve, reject) => {
            const img = new Image();
            const url = URL.createObjectURL(file);

            img.onload = () => {
                URL.revokeObjectURL(url);
                resolve({ width: img.width, height: img.height });
            };

            img.onerror = () => {
                URL.revokeObjectURL(url);
                reject(new Error('Failed to load image'));
            };

            img.src = url;
        });
    },

    /**
     * Create multiple images for an entry
     * @param {string} entryId - Entry ID
     * @param {Array<File>} files - Array of image files
     * @param {number} maxImages - Maximum number of images (default: 5)
     * @returns {Promise<Array>} Array of created image records
     */
    async createForEntry(entryId, files, maxImages = 5) {
        if (files.length > maxImages) {
            throw new Error(`Maximum ${maxImages} images allowed`);
        }

        const images = [];

        for (const file of files) {
            const processed = await this.validateAndProcess(file);
            const image = await this.create({
                entryId,
                ...processed
            });
            images.push(image);
        }

        return images;
    }
};
