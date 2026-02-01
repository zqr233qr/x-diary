## Context

X-Diary is a new personal diary application designed to be:
- **Minimalist**: Focused on core diary functionality without social features
- **Private-first**: All data stored locally on user's device
- **Zero-build**: Vanilla JavaScript, no bundlers or transpilation needed
- **Offline-capable**: PWA with Service Worker for offline access
- **Portable**: Data export/import for backup and migration

**Current State**: Greenfield project - no existing codebase.

**Constraints**:
- No external dependencies (vanilla JS only)
- No build step required
- Must work offline via PWA
- Modern browser support (Chrome/Firefox/Safari/Edge last 2 versions)
- IndexedDB for data persistence
- Static file hosting deployment

**Stakeholders**: End users who want a simple, private personal diary.

## Goals / Non-Goals

**Goals:**
- Create a complete, functional diary application with composer, timeline, calendar, and time capsule views
- Implement offline-first architecture with Service Worker
- Ensure data privacy through local-only storage
- Provide data portability via JSON export/import
- Deliver responsive mobile-first UI with dark mode
- Support image attachments with validation and compression
- Enable emotional wellness tracking with 6-emotion tagging system

**Non-Goals:**
- Multi-user support or authentication
- Cloud sync or server-side storage
- Social features (sharing, comments, likes)
- Rich text editing (plain text only)
- Advanced search (beyond basic filtering)
- Analytics or telemetry
- API integrations (weather, location, etc.)

## Decisions

### Architecture: Vanilla JavaScript SPA

**Decision**: Build as a single-page application using vanilla JavaScript with component-based organization.

**Rationale**:
- Zero build step - files work directly in browser
- Full control over performance and bundle size
- No framework lock-in or dependency updates
- Simpler PWA implementation
- Easier to understand and modify

**Alternatives Considered**:
- React/Vue - Rejected due to build step requirement
- Web Components - Rejected due to browser compatibility complexity
- Multi-page app - Rejected for poor UX in PWA context

### Data Storage: IndexedDB with Wrapper

**Decision**: Use IndexedDB with a lightweight promise-based wrapper for data persistence.

**Rationale**:
- Native browser API with large storage capacity (hundreds of MB)
- Asynchronous operations don't block UI
- Supports binary data (Blobs) for images
- Survives browser closure and data clearing
- Indexed queries for efficient date/time lookups

**Implementation**: Write a small `db.js` wrapper around IndexedDB API using promises to avoid callback hell.

**Alternatives Considered**:
- localStorage - Rejected due to 5-10MB limit and synchronous API
- WebSQL - Rejected (deprecated API)
- File System Access API - Rejected (poor browser support)

### State Management: Simple Pub/Sub Pattern

**Decision**: Implement a lightweight publish/subscribe pattern for state updates.

**Rationale**:
- Components can react to data changes without tight coupling
- Simpler than Redux/Vuex for this scale
- No external dependencies needed
- Easy to understand and debug

**Implementation**: Create a `store` object with `subscribe()` and `publish()` methods for events like `entry:created`, `entry:deleted`, `theme:changed`.

**Alternatives Considered**:
- Redux - Rejected (overkill for single-user local app)
- Context API - Not available without React
- Direct DOM manipulation - Rejected (harder to maintain)

### Routing: Hash-based Navigation

**Decision**: Use hash-based routing (e.g., `#/timeline`, `#/calendar`, `#/time-capsule`).

**Rationale**:
- Works without server configuration
- Simple to implement with `hashchange` event
- PWA-friendly (no server-side routing needed)
- Deep-linking support built-in

**Implementation**: Create a `router` module that maps hash patterns to view functions.

**Alternatives Considered**:
- History API - Rejected (requires server config for SPA fallback)
- No routing - Rejected (breaks back button and deep links)

### Image Handling: Canvas-based Compression

**Decision**: Use HTML Canvas API to compress images before storage.

**Rationale**:
- Reduces IndexedDB usage (images can be 50-80% smaller)
- No external libraries needed
- Maintains visual quality at reasonable file sizes
- Supports all major image formats

**Implementation**:
1. Draw image to canvas at max 1920x1080
2. Export with `toBlob()` at 0.85 quality
3. Store compressed Blob in IndexedDB

**Alternatives Considered**:
- Store original images - Rejected (would exceed storage quickly)
- Browser native compression - Not available as direct API

### CSS Architecture: Custom Properties with BEM-ish Naming

**Decision**: Use CSS custom properties for theming with utility classes for layout.

**Rationale**:
- Theme switching requires only variable updates
- BEM-inspired naming prevents specificity wars
- No preprocessor needed
- Easy dark mode implementation

**Implementation**:
- `:root` defines all color/spacing variables
- `.card`, `.btn`, `.input` for common components
- `.timeline__entry`, `.composer__textarea` for specific elements
- `.theme-dark` class overrides variables

**Alternatives Considered**:
- CSS-in-JS - Rejected (requires build or runtime overhead)
- SCSS/Less - Rejected (requires compilation)
- Tailwind - Rejected (requires build step)

### PWA Implementation: Service Worker with Cache-First Strategy

**Decision**: Cache-first strategy for static assets, network-first for dynamic data.

**Rationale**:
- Instant app loads from cache
- Offline viewing of cached content
- Fresh entries fetched when online
- Simple update workflow

**Implementation**:
- `sw.js` registered on app load
- Static assets (HTML, CSS, JS) cached on install
- Runtime caching for entry data
- Background sync for offline actions

**Alternatives Considered**:
- Network-first - Rejected (slower load times)
- Stale-while-revalidate - Good middle ground but more complex

### File Structure

```
x-diary/
├── index.html          # Entry point
├── manifest.json       # PWA manifest
├── sw.js              # Service Worker
├── css/
│   ├── variables.css  # CSS custom properties
│   ├── base.css       # Reset and typography
│   ├── components.css # UI components
│   └── themes.css     # Theme variants
├── js/
│   ├── app.js         # Application initialization
│   ├── router.js      # Hash-based routing
│   ├── store.js       # Pub/sub state management
│   ├── db.js          # IndexedDB wrapper
│   ├── utils.js       # Helper functions
│   └── views/
│       ├── timeline.js
│       ├── composer.js
│       ├── calendar.js
│       └── time-capsule.js
└── icons/             # PWA icons (various sizes)
```

## Risks / Trade-offs

### IndexedDB Quota Limits

**Risk**: Browsers may limit IndexedDB storage (though typically generous).

**Mitigation**:
- Compress images to reduce storage
- Show storage usage in settings
- Provide export functionality for backup
- Clear messaging when quota approached

### Browser Compatibility

**Risk**: Some older browsers lack Service Worker or IndexedDB support.

**Mitigation**:
- Feature detection with graceful degradation
- Clear message if browser unsupported
- Target modern browsers (last 2 versions)

### Image Compression Quality

**Risk**: Canvas compression may reduce image quality noticeably.

**Mitigation**:
- Use reasonable quality setting (0.85)
- Max resolution maintains detail (1920x1080)
- User can re-upload higher quality version if needed
- Trade-off acceptable for local-only storage

### No Build Step = Larger Files

**Risk**: No minification/bundling means larger file sizes.

**Mitigation**:
- Code splitting by view (lazy load)
- Simple, concise code (less to ship)
- Modern gzip compression on server
- Still under 200KB total (very small)

### Data Loss from Browser Cache Clear

**Risk**: Users clearing "site data" will lose diary entries.

**Mitigation**:
- Clear warning in settings
- Export feature for regular backups
- Emphasize export/import in onboarding

### Service Worker Update Complexity

**Risk**: Users may see old version until all tabs close.

**Mitigation**:
- "Update available" notification
- Skip-waiting pattern on user interaction
- Clear messaging about reload

## Migration Plan

Since this is a greenfield project:

1. **Phase 1: Core Infrastructure**
   - Set up HTML structure and CSS foundation
   - Implement IndexedDB wrapper and database schema
   - Create router and store for state management
   - Register Service Worker

2. **Phase 2: Basic Features**
   - Implement composer with text entry
   - Create timeline view with infinite scroll
   - Add emotion tagging system
   - Implement basic CRUD operations

3. **Phase 3: Advanced Features**
   - Add image upload with drag-drop
   - Implement calendar navigation
   - Create time capsule view
   - Add theme switching

4. **Phase 4: Polish**
   - Implement data export/import
   - Add PWA manifest and icons
   - Test offline functionality
   - Performance optimization

**Rollback Strategy**: Static files - simply revert previous deployment. No database migrations to worry about.

## Open Questions

1. **Should we implement auto-backup to file system?**
   - File System Access API has limited support
   - Manual export/import may be sufficient
   - Decision: Start with manual, add auto-backup if users request

2. **What's the max entry text limit?**
   - IndexedDB can handle large strings
   - Performance impact of very long entries?
   - Decision: No hard limit, monitor performance

3. **Should we support video uploads?**
   - Would significantly impact storage
   - Not in initial requirements
   - Decision: Skip for now, evaluate based on feedback

4. **How to handle time capsule for leap years?**
   - Feb 29 entries shown on Feb 28 or Mar 1?
   - Decision: Show on Feb 28 with note "Feb 29 (leap year)"

5. **Should we add password protection?**
   - Adds complexity but improves privacy
   - Not truly secure without encryption
   - Decision: Skip for v1, consider for v2 if requested
