// Timeline View

const TimelineView = {
    // State
    entries: [],
    page: 0,
    pageSize: 20,
    hasMore: true,
    isLoading: false,
    currentFilter: null, // emotion filter
    density: 'comfortable',

    /**
     * Initialize timeline view
     */
    init() {
        // Subscribe to store events
        Store.subscribe('entry:created', () => this.refresh());
        Store.subscribe('entry:updated', () => this.refresh());
        Store.subscribe('entry:deleted', () => this.refresh());
        Store.subscribe('density:changed', (density) => {
            this.density = density;
            this.applyDensity();
        });

        // Write first entry button
        const writeBtn = document.getElementById('write-first-entry');
        if (writeBtn) {
            writeBtn.addEventListener('click', () => {
                Composer.open();
            });
        }

        // Infinite scroll handler
        const throttledScroll = Utils.throttle(() => {
            this.handleScroll();
        }, 200);

        window.addEventListener('scroll', throttledScroll, { passive: true });
    },

    /**
     * Load timeline
     * @param {boolean} refresh - Whether to refresh (reload from beginning)
     */
    async load(refresh = true) {
        if (refresh) {
            this.page = 0;
            this.entries = [];
            this.hasMore = true;
        }

        await this.loadEntries();
        this.render();
    },

    /**
     * Reload timeline from beginning
     */
    async refresh() {
        await this.load(true);
    },

    /**
     * Load entries
     */
    async loadEntries() {
        if (this.isLoading || !this.hasMore) {
            return;
        }

        this.isLoading = true;
        this.showLoading(true);

        try {
            const offset = this.page * this.pageSize;
            let newEntries;

            if (this.currentFilter) {
                // Filter by emotion
                newEntries = await Entries.getByEmotion(this.currentFilter);
                // Pagination for filtered results
                newEntries = newEntries.slice(offset, offset + this.pageSize);
            } else {
                // Paginated query
                newEntries = await Entries.getPaginated(offset, this.pageSize);
            }

            if (newEntries.length === 0) {
                this.hasMore = false;
            } else {
                // Load images for each entry
                for (const entry of newEntries) {
                    if (entry.imageIds && entry.imageIds.length > 0) {
                        entry.images = await Images.getByEntryId(entry.id);
                    }
                }

                this.entries = [...this.entries, ...newEntries];
                this.page++;
            }

            Store.setEntries(this.entries);
        } catch (error) {
            console.error('Failed to load entries:', error);
            Utils.toast('Failed to load entries', 'error');
        } finally {
            this.isLoading = false;
            this.showLoading(false);
        }
    },

    /**
     * Render timeline
     */
    render() {
        const container = document.getElementById('timeline-entries');
        const emptyState = document.getElementById('timeline-empty');
        const endMessage = document.getElementById('timeline-end');

        if (!container) return;

        // Clear container on refresh
        if (this.page === 1) {
            container.innerHTML = '';
        }

        // Show/hide empty state
        if (this.entries.length === 0) {
            emptyState.style.display = 'block';
            endMessage.style.display = 'none';
            return;
        } else {
            emptyState.style.display = 'none';
        }

        // Show/hide end message
        if (!this.hasMore) {
            endMessage.style.display = 'block';
        } else {
            endMessage.style.display = 'none';
        }

        // Render only new entries (after first page)
        if (this.page > 1) {
            const startIndex = (this.page - 1) * this.pageSize;
            const newEntries = this.entries.slice(startIndex);

            for (const entry of newEntries) {
                const card = this.createEntryCard(entry);
                container.appendChild(card);
            }
        } else {
            // First page - render all
            container.innerHTML = '';
            for (const entry of this.entries) {
                const card = this.createEntryCard(entry);
                container.appendChild(card);
            }
        }

        this.applyDensity();
    },

    /**
     * Create entry card element
     * @param {Object} entry - Entry data
     * @returns {HTMLElement} Entry card element
     */
    createEntryCard(entry) {
        const card = document.createElement('article');
        card.className = 'entry-card';
        card.dataset.entryId = entry.id;

        // Header with timestamp and emotion
        const header = document.createElement('div');
        header.className = 'entry-card__header';

        const meta = document.createElement('div');
        meta.className = 'entry-card__meta';

        const timestamp = document.createElement('div');
        timestamp.className = 'entry-card__timestamp';
        timestamp.textContent = Utils.formatDate(entry.timestamp, 'datetime');

        meta.appendChild(timestamp);

        if (entry.emotion) {
            const emotion = document.createElement('span');
            emotion.className = 'entry-card__emotion';
            emotion.dataset.emotion = entry.emotion;
            emotion.textContent = this.getEmotionLabel(entry.emotion);
            meta.appendChild(emotion);
        }

        header.appendChild(meta);

        // Actions (edit, delete)
        const actions = document.createElement('div');
        actions.className = 'entry-card__actions';

        const editBtn = document.createElement('button');
        editBtn.className = 'entry-card__action';
        editBtn.textContent = '✏️';
        editBtn.title = 'Edit entry';
        editBtn.setAttribute('aria-label', 'Edit entry');
        editBtn.addEventListener('click', () => Composer.open(entry));

        const deleteBtn = document.createElement('button');
        deleteBtn.className = 'entry-card__action';
        deleteBtn.textContent = '🗑️';
        deleteBtn.title = 'Delete entry';
        deleteBtn.setAttribute('aria-label', 'Delete entry');
        deleteBtn.addEventListener('click', () => this.deleteEntry(entry.id));

        actions.appendChild(editBtn);
        actions.appendChild(deleteBtn);
        header.appendChild(actions);

        card.appendChild(header);

        // Text content
        const text = document.createElement('div');
        text.className = 'entry-card__text';
        text.textContent = entry.text;
        card.appendChild(text);

        // Images
        if (entry.images && entry.images.length > 0) {
            const imagesContainer = document.createElement('div');
            imagesContainer.className = 'entry-card__images';

            for (const image of entry.images) {
                const img = document.createElement('img');
                img.className = 'entry-card__image';
                img.alt = 'Entry image';

                // Create object URL from blob
                const url = URL.createObjectURL(image.data);
                img.src = url;

                // Click to view full size
                img.addEventListener('click', () => {
                    this.showLightbox(url);
                });

                // Clean up object URL when image is removed
                img.addEventListener('load', () => {
                    // Keep URL active while image is displayed
                });

                imagesContainer.appendChild(img);
            }

            card.appendChild(imagesContainer);
        }

        return card;
    },

    /**
     * Get emotion label/emoji
     * @param {string} emotion - Emotion key
     * @returns {string} Label
     */
    getEmotionLabel(emotion) {
        const labels = {
            happy: '😊 Happy',
            sad: '😢 Sad',
            neutral: '😐 Neutral',
            excited: '🤩 Excited',
            calm: '😌 Calm',
            anxious: '😰 Anxious'
        };
        return labels[emotion] || emotion;
    },

    /**
     * Show lightbox
     * @param {string} url - Image URL
     */
    showLightbox(url) {
        const lightbox = document.getElementById('lightbox');
        const lightboxImage = document.getElementById('lightbox-image');

        if (lightbox && lightboxImage) {
            lightboxImage.src = url;
            lightbox.style.display = 'flex';
        }
    },

    /**
     * Delete entry
     * @param {string} entryId - Entry ID
     */
    async deleteEntry(entryId) {
        if (!confirm('Are you sure you want to delete this entry? This cannot be undone.')) {
            return;
        }

        try {
            await Entries.delete(entryId);
            Utils.toast('Entry deleted', 'success');

            // Remove from DOM
            const card = document.querySelector(`[data-entry-id="${entryId}"]`);
            if (card) {
                card.remove();
            }
        } catch (error) {
            console.error('Failed to delete entry:', error);
            Utils.toast('Failed to delete entry', 'error');
        }
    },

    /**
     * Handle scroll for infinite loading
     */
    handleScroll() {
        if (this.isLoading || !this.hasMore) {
            return;
        }

        const scrollTop = window.scrollY;
        const windowHeight = window.innerHeight;
        const documentHeight = document.documentElement.scrollHeight;

        // Load more when 200px from bottom
        if (scrollTop + windowHeight >= documentHeight - 200) {
            this.loadEntries().then(() => this.render());
        }
    },

    /**
     * Show/hide loading indicator
     * @param {boolean} show - Show loading
     */
    showLoading(show) {
        const loading = document.getElementById('timeline-loading');
        if (loading) {
            loading.style.display = show ? 'block' : 'none';
        }
    },

    /**
     * Apply density setting
     */
    applyDensity() {
        const container = document.getElementById('timeline-entries');
        if (!container) return;

        container.classList.remove('timeline--compact', 'timeline--comfortable');
        container.classList.add(`timeline--${this.density}`);
    },

    /**
     * Filter by emotion
     * @param {string|null} emotion - Emotion to filter by, or null for all
     */
    filterByEmotion(emotion) {
        this.currentFilter = emotion;
        this.refresh();
    },

    /**
     * Clear all filters
     */
    clearFilter() {
        this.currentFilter = null;
        this.refresh();
    }
};
