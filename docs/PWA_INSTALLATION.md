# PWA Installation Guide

X-Diary is a Progressive Web App (PWA) that can be installed on your device for a native app-like experience.

## Desktop Installation

### Chrome/Edge (Windows, Mac, Linux)

1. Open X-Diary in Chrome or Edge
2. Look for the install icon (📥 or ⊕) in the address bar (right side)
3. Click the install icon
4. Click "Install" in the confirmation dialog
5. X-Diary will launch as a standalone window

**Alternative:**
- Click the three dots menu (⋮) in the top-right
- Select "Install X-Diary" or "Apps" → "Install this site as an app"

### Firefox

1. Open X-Diary in Firefox
2. Click the site information icon (🔒) in the address bar
3. Look for "Install" or "Add to Home Screen" option
4. Click to install

**Note:** Firefox PWA support is more limited. Chrome/Edge recommended.

### Safari (macOS)

1. Open X-Diary in Safari
2. Click "Share" button (□ with arrow) in the toolbar
3. Select "Add to Dock" from the dropdown
4. Click "Add"

## Mobile Installation

### iOS (iPhone, iPad)

1. Open X-Diary in Safari
2. Tap the "Share" button (square with arrow) at the bottom
3. Scroll down and tap "Add to Home Screen"
4. Tap "Add" in the top-right

**Result:** X-Diary appears on your home screen like a native app.

### Android (Chrome)

1. Open X-Diary in Chrome
2. Tap the three dots menu (⋮) in the top-right
3. Tap "Add to Home Screen" or "Install App"
4. Tap "Add" or "Install"

**Result:** X-Diary appears on your home screen with app icon.

## After Installation

Once installed, X-Diary will:

- **Launch independently** from browser
- **Work offline** - no internet needed
- **Have its own icon** on home screen/dock
- **Run in fullscreen** on mobile
- **Receive updates** automatically

## Updating X-Diary

Updates happen automatically when:
- You open the app while connected to internet
- A new version is available

You may see a notification: "A new version is available. Click to update."

## Uninstalling

### Desktop
- **Windows/Mac/Linux**: Uninstall like any other application
- **Chrome Apps**: chrome://apps → Right-click → Remove

### Mobile
- **iOS**: Long-press icon → Remove App → Remove
- **Android**: Long-press icon → Uninstall → OK

**Note:** Uninstalling will not delete your data, but clearing browser data will!

## Troubleshooting

### Install prompt not appearing

1. **Check HTTPS**: PWA requires HTTPS (or localhost)
2. **Check browser support**: Use Chrome, Edge, or Safari (latest versions)
3. **Check service worker**: Open DevTools → Application → Service Workers
4. **Try reloading**: Refresh the page and check again

### App won't launch offline

1. Check service worker is registered:
   - DevTools → Application → Service Workers
   - Should show "sw.js" as "Activated"
2. Clear cache and reinstall:
   - Clear site data (not all data, just cache)
   - Refresh and reinstall

### "Site not installed" error

1. Check if browser supports PWA installation
2. Try a different browser (Chrome/Edge recommended)
3. Ensure you're on HTTPS (not HTTP)

## PWA Features

### What Works Offline

- ✅ Create new entries
- ✅ View all entries
- ✅ Browse calendar
- ✅ View time capsule
- ✅ Change settings
- ✅ Dark/light theme

### What Requires Internet (First Time)

- ✅ Initial page load
- ✅ PWA installation
- ✅ Service worker registration

After first load, everything works offline!

## Browser Compatibility

| Browser | Install | Offline | Notes |
|---------|---------|---------|-------|
| Chrome | ✅ | ✅ | Best experience |
| Edge | ✅ | ✅ | Best experience |
| Safari | ✅ | ✅ | iOS requires "Add to Home Screen" |
| Firefox | ⚠️ | ✅ | Limited PWA support |
| Opera | ✅ | ✅ | Similar to Chrome |

## Data Safety

⚠️ **IMPORTANT:** Your diary data is stored in your browser's IndexedDB.

- **Uninstalling the app does NOT delete your data**
- **Clearing browser data DOES delete your data**
- **Always export before clearing browser data**

Best practice: Export weekly to `x-diary-backup-YYYY-MM-DD.json`

## Advantages of Installing

1. **Faster launching** - Opens directly, no browser tab needed
2. **Offline-first** - Works without internet
3. **App-like feel** - Fullscreen on mobile, dedicated window on desktop
4. **Push notifications** - Ready for future features
5. **Home screen icon** - Easy access like native apps
