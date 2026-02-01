# X-Diary

A minimalist, privacy-focused personal diary Progressive Web App (PWA).

## Features

- **Simple Diary Writing**: Clean composer with auto-expanding text area
- **Emotion Tracking**: Tag entries with 6 emotions (happy, sad, neutral, excited, calm, anxious)
- **Image Attachments**: Add up to 5 images per entry (drag-drop supported)
- **Timeline View**: Infinite scroll through all your entries
- **Calendar Navigation**: Browse entries by date
- **Time Capsule**: See what you wrote this time in previous years
- **Dark Mode**: Toggle between light and dark themes
- **Offline Support**: Works without internet connection (PWA)
- **Data Export**: Download all your data as JSON
- **Privacy First**: All data stored locally on your device

## Installation

### Option 1: Direct Download

1. Download the latest release from [Releases](../../releases)
2. Extract the archive
3. Open `index.html` in your browser

### Option 2: Host on Web Server

Deploy to any static hosting service:

**GitHub Pages**
```bash
git clone https://github.com/yourusername/x-diary.git
cd x-diary
# Push to your repository
# Enable GitHub Pages in repository settings
```

**Netlify**
```bash
# Drag and drop the folder to netlify.com
# Or use Netlify CLI
netlify deploy --prod --dir=.
```

**Vercel, Cloudflare Pages, etc.**
- Import the repository
- Deploy as a static site

### Option 3: PWA Installation

1. Open X-Diary in a supported browser (Chrome, Edge, Safari)
2. Look for the install icon in the address bar
3. Click "Install" to add to your home screen
4. Launch from home screen like a native app

## Usage

### Creating an Entry

1. Click the **+** button (bottom right) or "Write your first entry"
2. Optionally select an emotion tag
3. Write your thoughts
4. Optionally add images (drag-drop or click "Add Image")
5. Click "Save" or press `Ctrl+Enter` / `Cmd+Enter`

### Navigating Entries

- **Timeline**: Scroll through entries (newest first)
- **Calendar**: Click dates to see entries from that day
- **Time Capsule**: View entries from this time in previous years

### Managing Data

**Export Data**
1. Go to Settings
2. Click "Export Data"
3. Save the JSON file

**Import Data**
1. Go to Settings
2. Click "Import Data"
3. Select your backup JSON file

**Reset All Data**
1. Go to Settings
2. Click "Reset All Data"
3. Type "DELETE ALL DATA" to confirm

⚠️ **Warning**: Reset cannot be undone! Export your data first.

## Data Privacy

- **100% Local**: All entries and images are stored on your device using IndexedDB
- **No Tracking**: No analytics, no telemetry
- **No Account Required**: Works completely offline
- **You Own Your Data**: Export anytime as JSON

⚠️ **Important**: Clearing browser data will delete your diary. Export regularly!

## Browser Support

- Chrome/Edge 90+
- Firefox 88+
- Safari 14+
- Opera 76+

## Keyboard Shortcuts

| Shortcut | Action |
|----------|--------|
| `Ctrl/Cmd + Enter` | Save entry |
| `Escape` | Cancel/close modal |
| `Arrow Keys` | Navigate (when supported) |

## File Structure

```
x-diary/
├── index.html          # Main HTML
├── manifest.json       # PWA manifest
├── sw.js              # Service Worker
├── css/               # Stylesheets
│   ├── variables.css  # Theme variables
│   ├── base.css       # Reset & typography
│   ├── components.css # UI components
│   └── themes.css     # Theme switching
├── js/                # JavaScript modules
│   ├── utils.js       # Helper functions
│   ├── db.js          # IndexedDB wrapper
│   ├── store.js       # State management
│   ├── router.js      # Navigation
│   ├── entries.js     # Entry CRUD
│   ├── images.js      # Image handling
│   ├── app.js         # App initialization
│   └── views/         # View modules
│       ├── timeline.js
│       ├── calendar.js
│       ├── time-capsule.js
│       ├── composer.js
│       └── settings.js
└── icons/             # PWA icons
```

## Export Format

The exported JSON file contains:

```json
{
  "version": "1.0.0",
  "exportDate": "2026-01-15T10:30:00Z",
  "appVersion": "1.0.0",
  "entries": [
    {
      "id": "uuid",
      "text": "Entry content",
      "timestamp": "2026-01-15T10:00:00Z",
      "emotion": "happy",
      "createdAt": "2026-01-15T10:00:00Z",
      "updatedAt": "2026-01-15T10:00:00Z",
      "images": [
        {
          "id": "uuid",
          "data": "data:image/jpeg;base64,...",
          "mimeType": "image/jpeg",
          "size": 12345,
          "width": 1920,
          "height": 1080
        }
      ]
    }
  ]
}
```

## Troubleshooting

### Entries not saving
- Check browser console for errors
- Ensure IndexedDB is enabled
- Try clearing cache (not site data)

### Images not uploading
- Check file size (max 5MB per image)
- Check file type (JPEG, PNG, GIF, WebP only)
- Ensure you have storage space available

### PWA not installing
- Use HTTPS or localhost
- Check browser PWA support
- Try in a different browser
- See [docs/PWA_INSTALLATION.md](docs/PWA_INSTALLATION.md) for detailed guide

### Data lost after browser update
- This shouldn't happen, but to be safe:
- **Always export your data regularly**
- Keep backups in a safe location

## Documentation

- **[PWA Installation Guide](docs/PWA_INSTALLATION.md)** - How to install X-Diary on your device
- **[Export Format](docs/EXPORT_FORMAT.md)** - JSON schema for backups
- **[Privacy Policy](docs/PRIVACY.md)** - How your data is handled
- **[Accessibility](docs/ACCESSIBILITY.md)** - ARIA labels and screen reader support

## Development

```bash
# Clone repository
git clone https://github.com/yourusername/x-diary.git

# Open in browser
open index.html

# No build step required!
# Just edit and reload
```

## Contributing

Contributions welcome! Feel free to:

1. Fork the repository
2. Create a feature branch
3. Make your changes
4. Submit a pull request

## License

MIT License - feel free to use for personal or commercial projects.

## Acknowledgments

- Built with vanilla JavaScript (no frameworks)
- Icons: Emoji (native browser support)
- Designed for privacy and simplicity

## Support

For issues, questions, or suggestions:
- Open an issue on GitHub
- Check existing discussions
- Export your data before reporting bugs!

---

**Made with ❤️ for personal journaling**
