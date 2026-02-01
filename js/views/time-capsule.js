// Time Capsule View

const TimeCapsuleView = {
    // State
    entriesByYear: {},
    currentYear: null,

    /**
     * Initialize time capsule view
     */
    init() {
        // Random memory button
        const randomBtn = document.getElementById('random-memory');
        if (randomBtn) {
            randomBtn.addEventListener('click', () => {
                this.showRandomMemory();
            });
        }

        // Listen for entry changes
        Store.subscribe('entry:created', () => this.load());
        Store.subscribe('entry:deleted', () => this.load());
    },

    /**
     * Load time capsule
     */
    async load() {
        const container = document.getElementById('time-capsule-entries');
        const emptyState = document.getElementById('time-capsule-empty');

        if (!container) return;

        container.innerHTML = '';
        this.entriesByYear = {};

        try {
            // Get entries from this time in previous years
            const result = await Entries.getThisTimeInPastYears();
            this.entriesByYear = result;

            // Check if there are any entries
            const hasEntries = Object.keys(result).length > 0;

            if (hasEntries) {
                emptyState.style.display = 'none';
                this.render();
            } else {
                emptyState.style.display = 'block';
            }
        } catch (error) {
            console.error('Failed to load time capsule:', error);
            Utils.toast('Failed to load memories', 'error');
        }
    },

    /**
     * Render time capsule entries
     */
    render() {
        const container = document.getElementById('time-capsule-entries');
        if (!container) return;

        container.innerHTML = '';

        // Sort years (most recent first)
        const years = Object.keys(this.entriesByYear).sort((a, b) => {
            const numA = parseInt(a);
            const numB = parseInt(b);
            return numA - numB;
        });

        for (const yearKey of years) {
            const yearSection = this.createYearSection(yearKey, this.entriesByYear[yearKey]);
            container.appendChild(yearSection);
        }
    },

    /**
     * Create year section element
     * @param {string} yearKey - Year label (e.g., "1 year ago")
     * @param {Array} entries - Entries for this year
     * @returns {HTMLElement} Year section element
     */
    createYearSection(yearKey, entries) {
        const section = document.createElement('section');
        section.className = 'time-capsule__year';

        const title = document.createElement('h3');
        title.className = 'time-capsule__year-title';
        title.textContent = yearKey;

        // Check for anniversary
        const yearsAgo = parseInt(yearKey);
        if ([1, 2, 5, 10].includes(yearsAgo)) {
            const badge = document.createElement('span');
            badge.className = 'time-capsule__badge';
            badge.textContent = '🎉 Anniversary!';
            title.appendChild(badge);
        }

        section.appendChild(title);

        // Render entries
        for (const entry of entries) {
            const entryCard = this.createMemoryCard(entry);
            section.appendChild(entryCard);
        }

        return section;
    },

    /**
     * Create memory card
     * @param {Object} entry - Entry data
     * @returns {HTMLElement} Memory card element
     */
    createMemoryCard(entry) {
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
        timestamp.textContent = Utils.formatDate(entry.timestamp, 'full');

        meta.appendChild(timestamp);

        if (entry.emotion) {
            const emotion = document.createElement('span');
            emotion.className = 'entry-card__emotion';
            emotion.dataset.emotion = entry.emotion;
            emotion.textContent = TimelineView.getEmotionLabel(entry.emotion);
            meta.appendChild(emotion);
        }

        header.appendChild(meta);
        card.appendChild(header);

        // Text content
        const text = document.createElement('div');
        text.className = 'entry-card__text';
        text.textContent = entry.text;
        card.appendChild(text);

        // Add "How long ago" badge
        const timeAgo = document.createElement('div');
        timeAgo.className = 'time-capsule__time-ago';
        timeAgo.textContent = Utils.formatRelativeTime(entry.timestamp);
        card.appendChild(timeAgo);

        return card;
    },

    /**
     * Show random memory
     */
    async showRandomMemory() {
        try {
            const entry = await Entries.getRandom();

            if (!entry) {
                Utils.toast('No memories yet. Write your first entry!', 'info');
                return;
            }

            // Show modal with random entry
            const modal = document.createElement('div');
            modal.className = 'modal';
            modal.style.zIndex = '600';

            modal.innerHTML = `
                <div class="modal__overlay"></div>
                <div class="modal__content">
                    <h2>Random Memory</h2>
                    <p class="time-capsule__random-date">${Utils.formatDate(entry.timestamp, 'full')}</p>
                    <p class="time-capsule__random-ago">${Utils.formatRelativeTime(entry.timestamp)}</p>
                    ${entry.emotion ? `<p class="entry-card__emotion entry-card__emotion--${entry.emotion}">${TimelineView.getEmotionLabel(entry.emotion)}</p>` : ''}
                    <div class="entry-card__text">${Utils.escapeHTML(entry.text)}</div>
                    <div style="margin-top: 1rem; display: flex; gap: 0.5rem;">
                        <button class="btn btn--secondary" id="close-random">Close</button>
                        <button class="btn btn--primary" id="show-another">Show Another</button>
                    </div>
                </div>
            `;

            document.body.appendChild(modal);

            // Event listeners
            const closeBtn = modal.querySelector('#close-random');
            const anotherBtn = modal.querySelector('#show-another');
            const overlay = modal.querySelector('.modal__overlay');

            const closeModal = () => {
                modal.remove();
            };

            closeBtn.addEventListener('click', closeModal);
            overlay.addEventListener('click', closeModal);
            anotherBtn.addEventListener('click', () => {
                closeModal();
                this.showRandomMemory();
            });

        } catch (error) {
            console.error('Failed to show random memory:', error);
            Utils.toast('Failed to load memory', 'error');
        }
    },

    /**
     * Compare then vs now
     * @param {Object} pastEntry - Entry from past
     */
    async compareWithToday(pastEntry) {
        // Get most recent entry
        const allEntries = await Entries.getAll();

        if (allEntries.length === 0) {
            Utils.toast('No recent entry to compare with', 'info');
            return;
        }

        const recentEntry = allEntries[0]; // Most recent

        // Show comparison modal
        const modal = document.createElement('div');
        modal.className = 'modal';
        modal.style.zIndex = '600';

        modal.innerHTML = `
            <div class="modal__overlay"></div>
            <div class="modal__content modal__content--wide">
                <h2>Then vs Now</h2>
                <div style="display: grid; grid-template-columns: 1fr 1fr; gap: 1rem;">
                    <div>
                        <h3>Then (${Utils.formatDate(pastEntry.timestamp, 'short')})</h3>
                        ${pastEntry.emotion ? `<p>${TimelineView.getEmotionLabel(pastEntry.emotion)}</p>` : ''}
                        <p class="entry-card__text">${Utils.escapeHTML(pastEntry.text)}</p>
                        <p class="time-capsule__word-count">${pastEntry.text.split(/\s+/).length} words</p>
                    </div>
                    <div>
                        <h3>Now (${Utils.formatDate(recentEntry.timestamp, 'short')})</h3>
                        ${recentEntry.emotion ? `<p>${TimelineView.getEmotionLabel(recentEntry.emotion)}</p>` : ''}
                        <p class="entry-card__text">${Utils.escapeHTML(recentEntry.text)}</p>
                        <p class="time-capsule__word-count">${recentEntry.text.split(/\s+/).length} words</p>
                    </div>
                </div>
                <button class="btn btn--secondary" id="close-compare" style="margin-top: 1rem;">Close</button>
            </div>
        `;

        document.body.appendChild(modal);

        // Event listeners
        const closeBtn = modal.querySelector('#close-compare');
        const overlay = modal.querySelector('.modal__overlay');

        const closeModal = () => {
            modal.remove();
        };

        closeBtn.addEventListener('click', closeModal);
        overlay.addEventListener('click', closeModal);
    },

    /**
     * Filter by year
     * @param {number} yearsAgo - Number of years ago
     */
    filterByYear(yearsAgo) {
        const yearKey = `${yearsAgo} year${yearsAgo > 1 ? 's' : ''} ago`;

        if (this.entriesByYear[yearKey]) {
            // Show only entries from this year
            const container = document.getElementById('time-capsule-entries');
            container.innerHTML = '';

            const yearSection = this.createYearSection(yearKey, this.entriesByYear[yearKey]);
            container.appendChild(yearSection);
        } else {
            Utils.toast(`No entries from ${yearKey}`, 'info');
        }
    },

    /**
     * Clear filter and show all
     */
    clearFilter() {
        this.render();
    },

    /**
     * Refresh time capsule
     */
    refresh() {
        this.load();
    }
};
