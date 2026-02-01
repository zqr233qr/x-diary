// Calendar View

const CalendarView = {
    // State
    currentDate: new Date(),
    selectedDate: null,
    entriesByDate: {},

    /**
     * Initialize calendar view
     */
    init() {
        // Previous month button
        const prevBtn = document.getElementById('calendar-prev');
        if (prevBtn) {
            prevBtn.addEventListener('click', () => {
                this.navigateMonth(-1);
            });
        }

        // Next month button
        const nextBtn = document.getElementById('calendar-next');
        if (nextBtn) {
            nextBtn.addEventListener('click', () => {
                this.navigateMonth(1);
            });
        }

        // Today button
        const todayBtn = document.getElementById('calendar-today');
        if (todayBtn) {
            todayBtn.addEventListener('click', () => {
                this.currentDate = new Date();
                this.load();
                Router.navigateTo('timeline');
            });
        }

        // Jump to date button
        const jumpBtn = document.getElementById('calendar-jump');
        if (jumpBtn) {
            jumpBtn.addEventListener('click', () => {
                this.jumpToDate();
            });
        }

        // Listen for entry changes
        Store.subscribe('entry:created', () => this.loadEntries());
        Store.subscribe('entry:deleted', () => this.loadEntries());
    },

    /**
     * Load calendar for specific year/month
     * @param {number} year - Year
     * @param {number} month - Month (0-11)
     */
    async load(year, month) {
        if (year !== undefined && month !== undefined) {
            this.currentDate = new Date(year, month, 1);
        }

        await this.loadEntries();
        this.render();
    },

    /**
     * Load entries for current month
     */
    async loadEntries() {
        try {
            const year = this.currentDate.getFullYear();
            const month = this.currentDate.getMonth();

            const startDate = new Date(year, month, 1);
            const endDate = new Date(year, month + 1, 0, 23, 59, 59);

            const entries = await Entries.getByDateRange(startDate, endDate);

            // Group entries by date
            this.entriesByDate = {};
            for (const entry of entries) {
                const date = new Date(entry.timestamp);
                const dateKey = this.getDateKey(date);
                if (!this.entriesByDate[dateKey]) {
                    this.entriesByDate[dateKey] = [];
                }
                this.entriesByDate[dateKey].push(entry);
            }
        } catch (error) {
            console.error('Failed to load calendar entries:', error);
        }
    },

    /**
     * Render calendar
     */
    render() {
        const year = this.currentDate.getFullYear();
        const month = this.currentDate.getMonth();

        // Update month label
        const monthLabel = document.getElementById('calendar-month');
        if (monthLabel) {
            monthLabel.textContent = new Date(year, month).toLocaleDateString(undefined, {
                month: 'long',
                year: 'numeric'
            });
        }

        // Render calendar grid
        this.renderGrid(year, month);
    },

    /**
     * Render calendar grid
     * @param {number} year - Year
     * @param {number} month - Month (0-11)
     */
    renderGrid(year, month) {
        const grid = document.getElementById('calendar-grid');
        if (!grid) return;

        grid.innerHTML = '';

        // Day labels
        const dayLabels = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
        for (const label of dayLabels) {
            const dayLabel = document.createElement('div');
            dayLabel.className = 'calendar__day-label';
            dayLabel.textContent = label;
            grid.appendChild(dayLabel);
        }

        // Get first day of month and total days
        const firstDay = new Date(year, month, 1).getDay();
        const daysInMonth = new Date(year, month + 1, 0).getDate();

        // Today's date for highlighting
        const today = new Date();
        const isCurrentMonth = today.getFullYear() === year && today.getMonth() === month;

        // Empty cells for days before month starts
        for (let i = 0; i < firstDay; i++) {
            const emptyCell = document.createElement('div');
            grid.appendChild(emptyCell);
        }

        // Days of the month
        for (let day = 1; day <= daysInMonth; day++) {
            const dayCell = document.createElement('div');
            dayCell.className = 'calendar__day';
            dayCell.textContent = day;

            const date = new Date(year, month, day);
            const dateKey = this.getDateKey(date);

            // Highlight today
            if (isCurrentMonth && day === today.getDate()) {
                dayCell.classList.add('today');
            }

            // Mark days with entries
            if (this.entriesByDate[dateKey] && this.entriesByDate[dateKey].length > 0) {
                dayCell.classList.add('has-entries');
                dayCell.title = `${this.entriesByDate[dateKey].length} ${this.entriesByDate[dateKey].length === 1 ? 'entry' : 'entries'}`;
            }

            // Click handler
            dayCell.addEventListener('click', () => {
                this.selectDate(date);
            });

            grid.appendChild(dayCell);
        }
    },

    /**
     * Navigate to previous/next month
     * @param {number} direction - -1 for previous, 1 for next
     */
    navigateMonth(direction) {
        const newMonth = this.currentDate.getMonth() + direction;
        this.currentDate = new Date(this.currentDate.getFullYear(), newMonth, 1);

        // Update URL hash
        Router.navigateTo('calendar', {
            year: this.currentDate.getFullYear(),
            month: this.currentDate.getMonth()
        });

        this.load();
    },

    /**
     * Select a date and jump to timeline
     * @param {Date} date - Selected date
     */
    async selectDate(date) {
        const dateKey = this.getDateKey(date);
        const entries = this.entriesByDate[dateKey];

        if (entries && entries.length > 0) {
            // Navigate to timeline and scroll to first entry of that date
            Router.navigateTo('timeline', { date: dateKey });
            Utils.toast(`Showing ${entries.length} ${entries.length === 1 ? 'entry' : 'entries'} from ${Utils.formatDate(date, 'short')}`, 'info');
        } else {
            // No entries on this date
            if (confirm(`No entries found for ${Utils.formatDate(date, 'short')}. Would you like to write one?`)) {
                Composer.open(null, date);
            }
        }
    },

    /**
     * Jump to specific date
     */
    jumpToDate() {
        const dateStr = prompt('Enter a date (YYYY-MM-DD):');
        if (!dateStr) return;

        const date = new Date(dateStr);
        if (isNaN(date.getTime())) {
            Utils.toast('Invalid date format', 'error');
            return;
        }

        this.currentDate = date;
        this.load();
        this.selectDate(date);
    },

    /**
     * Get date key for lookup
     * @param {Date} date - Date object
     * @returns {string} Date key (YYYY-MM-DD)
     */
    getDateKey(date) {
        const year = date.getFullYear();
        const month = String(date.getMonth() + 1).padStart(2, '0');
        const day = String(date.getDate()).padStart(2, '0');
        return `${year}-${month}-${day}`;
    },

    /**
     * Refresh calendar
     */
    refresh() {
        this.load();
    }
};
