// Composer View (modal for creating/editing entries)

const Composer = {
    // State
    currentEntry: null,
    selectedEmotion: null,
    selectedImages: [],
    draftKey: 'composer-draft',

    /**
     * Initialize composer
     */
    init() {
        const modal = document.getElementById('composer-modal');
        const textarea = document.getElementById('entry-text');
        const cancelBtn = document.getElementById('cancel-entry');
        const saveBtn = document.getElementById('save-entry');
        const addImageBtn = document.getElementById('add-image');
        const imageInput = document.getElementById('image-input');

        // Emotion buttons
        const emotionButtons = document.querySelectorAll('.emotion-btn');
        emotionButtons.forEach(btn => {
            btn.addEventListener('click', () => {
                this.selectEmotion(btn.dataset.emotion);
            });
        });

        // Auto-expand textarea
        if (textarea) {
            textarea.addEventListener('input', () => {
                this.autoExpand(textarea);
                this.saveDraft();
                this.updateCharCount();
            });

            // Keyboard shortcuts
            textarea.addEventListener('keydown', (e) => {
                // Ctrl/Cmd + Enter to save
                if ((e.ctrlKey || e.metaKey) && e.key === 'Enter') {
                    e.preventDefault();
                    this.save();
                }

                // Escape to cancel
                if (e.key === 'Escape') {
                    e.preventDefault();
                    this.cancel();
                }
            });
        }

        // Cancel button
        if (cancelBtn) {
            cancelBtn.addEventListener('click', () => {
                this.cancel();
            });
        }

        // Save button
        if (saveBtn) {
            saveBtn.addEventListener('click', () => {
                this.save();
            });
        }

        // Add image button
        if (addImageBtn) {
            addImageBtn.addEventListener('click', () => {
                imageInput.click();
            });
        }

        // Image input change
        if (imageInput) {
            imageInput.addEventListener('change', (e) => {
                this.handleImageSelect(e.target.files);
            });
        }

        // Drag and drop
        if (modal) {
            modal.addEventListener('dragover', (e) => {
                e.preventDefault();
                modal.classList.add('drag-over');
            });

            modal.addEventListener('dragleave', () => {
                modal.classList.remove('drag-over');
            });

            modal.addEventListener('drop', (e) => {
                e.preventDefault();
                modal.classList.remove('drag-over');

                if (e.dataTransfer.files && e.dataTransfer.files.length > 0) {
                    this.handleImageSelect(e.dataTransfer.files);
                }
            });
        }

        // Restore draft on page load
        this.restoreDraft();
    },

    /**
     * Open composer
     * @param {Object|null} entry - Entry to edit (null for new)
     * @param {Date} date - Pre-fill date for new entry (optional)
     */
    open(entry = null, date = null) {
        const modal = document.getElementById('composer-modal');
        const title = document.querySelector('.composer__title');
        const textarea = document.getElementById('entry-text');

        if (!modal) return;

        this.currentEntry = entry;
        this.selectedEmotion = null;
        this.selectedImages = [];

        // Reset emotion buttons
        document.querySelectorAll('.emotion-btn').forEach(btn => {
            btn.classList.remove('selected');
        });

        // Clear image previews
        this.renderImagePreviews();

        if (entry) {
            // Edit mode
            title.textContent = 'Edit Entry';
            textarea.value = entry.text;

            if (entry.emotion) {
                this.selectEmotion(entry.emotion);
            }

            // Load existing images
            if (entry.imageIds && entry.imageIds.length > 0) {
                this.loadExistingImages(entry.imageIds);
            }

            this.autoExpand(textarea);
        } else {
            // New entry mode
            title.textContent = 'New Entry';

            if (date) {
                // Could pre-fill with date or template
                textarea.value = '';
            } else {
                // Check for draft
                const draft = this.getDraft();
                textarea.value = draft || '';
            }

            this.autoExpand(textarea);
        }

        this.updateCharCount();

        // Show modal
        modal.style.display = 'flex';
        textarea.focus();
    },

    /**
     * Close composer
     */
    close() {
        const modal = document.getElementById('composer-modal');
        if (modal) {
            modal.style.display = 'none';
        }

        // Clear state
        this.currentEntry = null;
        this.selectedEmotion = null;
        this.selectedImages = [];

        // Clear form
        const textarea = document.getElementById('entry-text');
        if (textarea) {
            textarea.value = '';
        }

        document.querySelectorAll('.emotion-btn').forEach(btn => {
            btn.classList.remove('selected');
        });

        this.renderImagePreviews();
    },

    /**
     * Select emotion
     * @param {string} emotion - Emotion key
     */
    selectEmotion(emotion) {
        this.selectedEmotion = emotion;

        // Update UI
        document.querySelectorAll('.emotion-btn').forEach(btn => {
            btn.classList.toggle('selected', btn.dataset.emotion === emotion);
        });
    },

    /**
     * Handle image selection
     * @param {FileList} files - Selected files
     */
    async handleImageSelect(files) {
        const maxImages = 5;
        const maxFileSize = 5 * 1024 * 1024; // 5MB
        const allowedTypes = ['image/jpeg', 'image/png', 'image/gif', 'image/webp'];

        // Check total count
        if (this.selectedImages.length + files.length > maxImages) {
            Utils.toast(`Maximum ${maxImages} images allowed`, 'warning');
            return;
        }

        for (const file of files) {
            // Validate file type
            if (!allowedTypes.includes(file.type)) {
                Utils.toast(`Invalid file type: ${file.name}`, 'error');
                continue;
            }

            // Validate file size
            if (file.size > maxFileSize) {
                Utils.toast(`File too large: ${file.name} (max 5MB)`, 'error');
                continue;
            }

            // Create preview
            const preview = {
                file: file,
                url: URL.createObjectURL(file),
                name: file.name
            };

            this.selectedImages.push(preview);
        }

        this.renderImagePreviews();
    },

    /**
     * Render image previews
     */
    renderImagePreviews() {
        const container = document.getElementById('image-previews');
        if (!container) return;

        container.innerHTML = '';

        for (let i = 0; i < this.selectedImages.length; i++) {
            const preview = this.selectedImages[i];

            const wrapper = document.createElement('div');
            wrapper.className = 'image-preview';

            const img = document.createElement('img');
            img.src = preview.url;
            img.alt = preview.name;

            const removeBtn = document.createElement('button');
            removeBtn.className = 'image-preview__remove';
            removeBtn.textContent = '×';
            removeBtn.addEventListener('click', () => {
                URL.revokeObjectURL(preview.url);
                this.selectedImages.splice(i, 1);
                this.renderImagePreviews();
            });

            wrapper.appendChild(img);
            wrapper.appendChild(removeBtn);
            container.appendChild(wrapper);
        }
    },

    /**
     * Load existing images for editing
     * @param {Array<string>} imageIds - Image IDs
     */
    async loadExistingImages(imageIds) {
        for (const imageId of imageIds) {
            try {
                const image = await Images.getById(imageId);
                if (image) {
                    const preview = {
                        existing: true,
                        id: image.id,
                        url: URL.createObjectURL(image.data),
                        data: image.data
                    };
                    this.selectedImages.push(preview);
                }
            } catch (error) {
                console.error('Failed to load image:', error);
            }
        }

        this.renderImagePreviews();
    },

    /**
     * Auto-expand textarea
     * @param {HTMLTextAreaElement} textarea - Textarea element
     */
    autoExpand(textarea) {
        textarea.style.height = 'auto';
        textarea.style.height = Math.max(120, textarea.scrollHeight) + 'px';
    },

    /**
     * Update character count
     */
    updateCharCount() {
        const textarea = document.getElementById('entry-text');
        const counter = document.getElementById('char-count');

        if (!textarea || !counter) return;

        const count = textarea.value.length;

        if (count > 1000) {
            counter.style.display = 'block';
            counter.textContent = `${count} characters`;
        } else {
            counter.style.display = 'none';
        }
    },

    /**
     * Save entry
     */
    async save() {
        const textarea = document.getElementById('entry-text');
        const text = textarea.value.trim();

        if (!text) {
            Utils.toast('Please enter some text', 'warning');
            textarea.focus();
            return;
        }

        Store.setLoading(true);

        try {
            // Process images
            const imageIds = [];

            // Keep existing images (in edit mode)
            if (this.currentEntry && this.currentEntry.imageIds) {
                // Remove images that were deleted
                const keptIds = this.selectedImages
                    .filter(img => img.existing)
                    .map(img => img.id);

                // Delete removed images
                for (const oldId of this.currentEntry.imageIds) {
                    if (!keptIds.includes(oldId)) {
                        await Images.delete(oldId);
                    }
                }

                imageIds.push(...keptIds);
            }

            // Add new images
            const newImages = this.selectedImages.filter(img => !img.existing);
            if (newImages.length > 0) {
                const processedImages = await Images.createForEntry(
                    this.currentEntry?.id || Utils.generateUUID(),
                    newImages.map(img => img.file)
                );

                imageIds.push(...processedImages.map(img => img.id));
            }

            // Save or update entry
            if (this.currentEntry) {
                // Update existing entry
                await Entries.update(this.currentEntry.id, {
                    text,
                    emotion: this.selectedEmotion,
                    imageIds
                });

                Utils.toast('Entry updated', 'success');
            } else {
                // Create new entry
                await Entries.create({
                    text,
                    emotion: this.selectedEmotion,
                    imageIds
                });

                Utils.toast('Entry saved', 'success');
            }

            // Clear draft
            this.clearDraft();

            // Close composer
            this.close();

        } catch (error) {
            console.error('Failed to save entry:', error);
            Utils.toast('Failed to save entry', 'error');
        } finally {
            Store.setLoading(false);
        }
    },

    /**
     * Cancel (with confirmation if there's content)
     */
    cancel() {
        const textarea = document.getElementById('entry-text');
        const hasContent = textarea.value.trim().length > 0;
        const hasImages = this.selectedImages.length > 0;

        if (hasContent || hasImages) {
            if (!confirm('Are you sure you want to cancel? Your changes will be lost.')) {
                return;
            }
        }

        this.close();
    },

    /**
     * Save draft to localStorage
     */
    saveDraft() {
        const textarea = document.getElementById('entry-text');
        if (!textarea) return;

        const draft = {
            text: textarea.value,
            emotion: this.selectedEmotion,
            timestamp: new Date().toISOString()
        };

        localStorage.setItem(this.draftKey, JSON.stringify(draft));
    },

    /**
     * Get draft from localStorage
     * @returns {string|null} Draft text or null
     */
    getDraft() {
        const draftJson = localStorage.getItem(this.draftKey);
        if (!draftJson) return null;

        try {
            const draft = JSON.parse(draftJson);

            // Only restore if recent (within 24 hours)
            const draftAge = Date.now() - new Date(draft.timestamp).getTime();
            if (draftAge < 24 * 60 * 60 * 1000) {
                return draft.text;
            }
        } catch (e) {
            console.error('Failed to parse draft:', e);
        }

        return null;
    },

    /**
     * Restore draft
     */
    restoreDraft() {
        const draft = this.getDraft();
        if (draft) {
            // Could show notification about draft
            console.log('Draft available');
        }
    },

    /**
     * Clear draft
     */
    clearDraft() {
        localStorage.removeItem(this.draftKey);
    }
};
