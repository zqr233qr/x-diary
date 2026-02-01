// Settings View

const SettingsView = {
    /**
     * Initialize settings view
     */
    init() {
        // Theme radio buttons
        const themeRadios = document.querySelectorAll('input[name="theme"]');
        themeRadios.forEach(radio => {
            radio.addEventListener('change', (e) => {
                if (e.target.checked) {
                    Store.setTheme(e.target.value);
                }
            });
        });

        // Density radio buttons
        const densityRadios = document.querySelectorAll('input[name="density"]');
        densityRadios.forEach(radio => {
            radio.addEventListener('change', async (e) => {
                if (e.target.checked) {
                    Store.setDensity(e.target.value);
                }
            });
        });

        // Export data button
        const exportBtn = document.getElementById('export-data');
        if (exportBtn) {
            exportBtn.addEventListener('click', () => {
                this.exportData();
            });
        }

        // Import data button
        const importBtn = document.getElementById('import-data');
        const importFile = document.getElementById('import-file');

        if (importBtn) {
            importBtn.addEventListener('click', () => {
                importFile.click();
            });
        }

        if (importFile) {
            importFile.addEventListener('change', (e) => {
                this.importData(e.target.files[0]);
            });
        }

        // Clear cache button
        const clearCacheBtn = document.getElementById('clear-cache');
        if (clearCacheBtn) {
            clearCacheBtn.addEventListener('click', () => {
                this.clearCache();
            });
        }

        // Reset database button
        const resetBtn = document.getElementById('reset-db');
        if (resetBtn) {
            resetBtn.addEventListener('click', () => {
                this.resetDatabase();
            });
        }
    },

    /**
     * Load settings view
     */
    async load() {
        // Load current settings
        const theme = Store.getTheme();
        const density = Store.getDensity();

        // Update theme radios
        const themeRadio = document.querySelector(`input[name="theme"][value="${theme}"]`);
        if (themeRadio) {
            themeRadio.checked = true;
        }

        // Update density radios
        const densityRadio = document.querySelector(`input[name="density"][value="${density}"]`);
        if (densityRadio) {
            densityRadio.checked = true;
        }

        // Load storage usage
        await this.updateStorageUsage();
    },

    /**
     * Update storage usage display
     */
    async updateStorageUsage() {
        const container = document.getElementById('storage-usage');
        if (!container) return;

        try {
            const usage = await DB.getStorageUsage();
            const entryCount = await Entries.count();
            const imageCount = await Images.count();

            let html = `<p><strong>Entries:</strong> ${entryCount}</p>`;
            html += `<p><strong>Images:</strong> ${imageCount}</p>`;

            if (usage.estimate) {
                html += `<p><strong>Estimated storage:</strong> ${Utils.formatFileSize(usage.usage)}</p>`;
                html += `<p class="text-secondary">Exact usage not available in this browser</p>`;
            } else {
                html += `<p><strong>Storage used:</strong> ${Utils.formatFileSize(usage.usage)} / ${Utils.formatFileSize(usage.quota)}</p>`;
                html += `<p><strong>Usage:</strong> ${usage.usagePercent}%</p>`;
            }

            container.innerHTML = html;
        } catch (error) {
            console.error('Failed to get storage usage:', error);
            container.innerHTML = '<p>Unable to determine storage usage</p>';
        }
    },

    /**
     * Export all data
     */
    async exportData() {
        try {
            Store.setLoading(true);

            // Get all entries with images
            const allEntries = await Entries.getAll();

            // Ask if selective export
            const selective = confirm('Export all entries or select a date range?\n\nOK = All entries\nCancel = Select date range');

            let entriesToExport = allEntries;

            if (!selective) {
                // Date range export
                const startDateStr = prompt('Enter start date (YYYY-MM-DD), or leave blank for beginning:');
                const endDateStr = prompt('Enter end date (YYYY-MM-DD), or leave blank for today:');

                if (startDateStr || endDateStr) {
                    const startDate = startDateStr ? new Date(startDateStr) : new Date(0);
                    const endDate = endDateStr ? Utils.endOfDay(new Date(endDateStr)) : new Date();

                    if (isNaN(startDate.getTime()) || isNaN(endDate.getTime())) {
                        Utils.toast('Invalid date format', 'error');
                        return;
                    }

                    entriesToExport = allEntries.filter(entry => {
                        const entryDate = new Date(entry.timestamp);
                        return entryDate >= startDate && entryDate <= endDate;
                    });

                    if (entriesToExport.length === 0) {
                        Utils.toast('No entries found in selected date range', 'info');
                        return;
                    }

                    const confirmed = confirm(`Export ${entriesToExport.length} entries from selected range?`);
                    if (!confirmed) return;
                }
            }

            // Export data
            const exportData = {
                version: '1.0.0',
                exportDate: new Date().toISOString(),
                appVersion: '1.0.0',
                entries: []
            };

            for (const entry of entriesToExport) {
                const entryData = { ...entry };

                // Convert images to base64
                if (entry.imageIds && entry.imageIds.length > 0) {
                    entryData.images = [];

                    for (const imageId of entry.imageIds) {
                        try {
                            const image = await Images.getById(imageId);
                            if (image) {
                                const base64 = await Utils.blobToBase64(image.data);
                                entryData.images.push({
                                    id: image.id,
                                    data: base64,
                                    mimeType: image.mimeType,
                                    size: image.size,
                                    width: image.width,
                                    height: image.height
                                });
                            }
                        } catch (error) {
                            console.error('Failed to export image:', error);
                        }
                    }
                }

                exportData.entries.push(entryData);
            }

            // Show confirmation
            const fileSize = new Blob([JSON.stringify(exportData)]).size;
            const confirmed = confirm(
                `Export ${exportData.entries.length} entries?\n\n` +
                `Estimated file size: ${Utils.formatFileSize(fileSize)}\n\n` +
                `This file contains all your personal data. Keep it safe!`
            );

            if (!confirmed) {
                return;
            }

            // Download file
            const filename = `x-diary-backup-${new Date().toISOString().split('T')[0]}.json`;
            Utils.downloadFile(JSON.stringify(exportData, null, 2), filename, 'application/json');

            Utils.toast('Data exported successfully', 'success');

        } catch (error) {
            console.error('Failed to export data:', error);
            Utils.toast('Failed to export data', 'error');
        } finally {
            Store.setLoading(false);
        }
    },

    /**
     * Import data
     * @param {File} file - Import file
     */
    async importData(file) {
        if (!file) return;

        try {
            Store.setLoading(true);

            // Read file
            const text = await file.text();
            const data = JSON.parse(text);

            // Validate format
            if (!data.version || !data.entries) {
                throw new Error('Invalid backup file format');
            }

            // Count entries
            const entryCount = data.entries.length;
            const imageCount = data.entries.reduce((sum, e) => sum + (e.images?.length || 0), 0);

            // Show confirmation
            const confirmed = confirm(
                `Import ${entryCount} entries with ${imageCount} images?\n\n` +
                `This will merge with your existing data.\n\n` +
                `Continue?`
            );

            if (!confirmed) {
                return;
            }

            // Import entries
            let addedCount = 0;
            let skippedCount = 0;

            for (const entryData of data.entries) {
                try {
                    // Check for duplicate
                    const existing = await Entries.getAll();
                    const duplicate = existing.find(e =>
                        e.text === entryData.text &&
                        Math.abs(new Date(e.timestamp) - new Date(entryData.timestamp)) < 1000
                    );

                    if (duplicate) {
                        skippedCount++;
                        continue;
                    }

                    // Import images
                    const imageIds = [];

                    if (entryData.images && entryData.images.length > 0) {
                        for (const imageData of entryData.images) {
                            try {
                                // Convert base64 to blob
                                const blob = Utils.base64ToBlob(imageData.data);

                                // Create image record
                                const image = await Images.create({
                                    entryId: entryData.id,
                                    data: blob,
                                    mimeType: imageData.mimeType,
                                    size: imageData.size,
                                    width: imageData.width,
                                    height: imageData.height
                                });

                                imageIds.push(image.id);
                            } catch (error) {
                                console.error('Failed to import image:', error);
                            }
                        }
                    }

                    // Create entry
                    await Entries.create({
                        id: entryData.id,
                        text: entryData.text,
                        timestamp: entryData.timestamp,
                        emotion: entryData.emotion,
                        imageIds
                    });

                    addedCount++;
                } catch (error) {
                    console.error('Failed to import entry:', error);
                }
            }

            Utils.toast(
                `Import complete: ${addedCount} added, ${skippedCount} skipped`,
                'success'
            );

            // Refresh views
            TimelineView.refresh();

        } catch (error) {
            console.error('Failed to import data:', error);
            Utils.toast('Failed to import data: ' + error.message, 'error');
        } finally {
            Store.setLoading(false);
        }
    },

    /**
     * Clear application cache
     */
    async clearCache() {
        if (!confirm('Clear the application cache? This will not delete your entries.')) {
            return;
        }

        try {
            if ('caches' in window) {
                const cacheNames = await caches.keys();

                for (const cacheName of cacheNames) {
                    await caches.delete(cacheName);
                }

                Utils.toast('Cache cleared', 'success');
            } else {
                Utils.toast('Cache not supported in this browser', 'info');
            }
        } catch (error) {
            console.error('Failed to clear cache:', error);
            Utils.toast('Failed to clear cache', 'error');
        }
    },

    /**
     * Reset entire database
     */
    async resetDatabase() {
        const confirmation = prompt(
            'Type "DELETE ALL DATA" to confirm you want to permanently delete all entries and images.'
        );

        if (confirmation !== 'DELETE ALL DATA') {
            return;
        }

        try {
            await DB.init();

            // Clear all stores
            await DB.clear('entries');
            await DB.clear('images');
            await DB.clear('settings');

            Utils.toast('All data has been deleted', 'success');

            // Refresh
            setTimeout(() => {
                window.location.reload();
            }, 1000);

        } catch (error) {
            console.error('Failed to reset database:', error);
            Utils.toast('Failed to reset database', 'error');
        }
    }
};
