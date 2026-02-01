## Why

Personal diaries should be simple, private, and always accessible. Existing solutions are either too complex (social features, subscriptions), locked behind services (privacy concerns), or require build tooling. We need a minimalist, self-hosted diary that works offline and respects user privacy.

## What Changes

- **New web application**: X-Diary - a complete personal diary system
- **Composer**: Auto-expanding textarea for diary entries
- **Image handling**: Drag-drop upload (max 5 images, 5MB each)
- **Emotion tagging**: 6 emotion tags (happy, sad, neutral, excited, calm, anxious)
- **Timeline view**: Infinite scroll through entries
- **Navigation**: Calendar view for date-based browsing
- **Time capsule**: "This Time Last Year" feature for nostalgia
- **Theming**: Dark mode toggle with system preference detection
- **Data portability**: Export/import diary data as JSON
- **Offline support**: PWA with Service Worker for offline access
- **Storage**: IndexedDB for local data persistence

## Capabilities

### New Capabilities
- `diary-composer`: Text entry with auto-expand, emotion tagging, and image attachment
- `image-upload`: Drag-drop image upload with validation (count, size, type)
- `emotion-tags`: 6-emotion system for categorizing entries
- `timeline-view`: Infinite scroll chronological feed of diary entries
- `calendar-navigation`: Date-based browsing and entry discovery
- `time-capsule`: "This Time Last Year" review feature showing past entries
- `theme-mode`: Dark/light mode with persistence and system preference detection
- `data-portability`: Export all data to JSON and import from backup
- `offline-pwa`: Progressive Web App with Service Worker for offline functionality
- `indexeddb-storage`: Local persistence layer for diary entries and images

### Modified Capabilities
- None (new application)

## Impact

- **New codebase**: Vanilla JavaScript application (no build step required)
- **No external dependencies**: Pure browser APIs (IndexedDB, Service Worker, Cache API)
- **Browser support**: Modern browsers with IndexedDB and Service Worker support
- **Deployment**: Static file hosting (any web server)
- **Data ownership**: All data stored locally on user's device
