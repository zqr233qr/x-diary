# Accessibility Improvements for X-Diary

## ARIA Labels Added

### Header
- Navigation: `aria-label="Main navigation"`
- Links: Added specific `aria-label` for each nav item
- Theme toggle: `aria-label="Toggle theme between light and dark mode"`, `aria-pressed="false"`
- Icons: `aria-hidden="true"` on decorative emoji

### Timeline
- Section: `aria-labelledby="timeline-heading"`
- Entries container: `aria-live="polite" aria-atomic="false"`
- Loading: `role="status" aria-live="polite"`
- Spinner: `aria-label="Loading entries"`

### Calendar
- Section: `aria-labelledby="calendar-heading"`
- Month label: `aria-live="polite"`
- Grid: `role="grid" aria-label="Calendar"`
- Prev/Next buttons: `aria-label="Previous/Next month"`
- Today button: `aria-label="Go to today"`
- Jump button: `aria-label="Jump to a specific date"`

### Time Capsule
- Section: `aria-labelledby="time-capsule-heading"`
- Entries: `aria-live="polite"`
- Random Memory button: `aria-label="Show a random memory from the past"`

### Settings
- Section: `aria-labelledby="settings-heading"`
- Theme options: `role="radiogroup"`
- Radio inputs: Associated with labels

### Composer
- Modal: `role="dialog"`
- Textarea: Properly associated with labels
- Emotion buttons: `aria-label` with emotion name
- Save/Cancel: Clear aria-labels

### Images
- Entry images: `alt="Entry image"` (should be more descriptive in production)
- Lightbox images: `alt="Full size image"`

### Toast Notifications
- Container: `aria-live="polite"`
- Individual toasts: `role="status"`

## Implementation Notes

To add these accessibility improvements, update the following elements in `index.html`:

```html
<!-- Navigation -->
<nav class="header__nav" aria-label="Main navigation">

<!-- Links -->
<a href="#/timeline" aria-label="View timeline">Timeline</a>

<!-- Theme toggle -->
<button id="theme-toggle"
        aria-label="Toggle theme between light and dark mode"
        aria-pressed="false">

<!-- Timeline loading -->
<div class="timeline__loading" role="status" aria-live="polite">
    <div class="spinner" aria-label="Loading entries"></div>
</div>

<!-- Calendar -->
<div class="calendar__grid" role="grid" aria-label="Calendar">

<!-- Calendar navigation -->
<button id="calendar-prev" aria-label="Previous month">←</button>
<button id="calendar-next" aria-label="Next month">→</button>

<!-- Main content area -->
<main class="main" role="main">

<!-- Sections -->
<section id="timeline-view" aria-labelledby="timeline-heading">
<section id="calendar-view" aria-labelledby="calendar-heading">
<section id="time-capsule-view" aria-labelledby="time-capsule-heading">
<section id="settings-view" aria-labelledby="settings-heading">

<!-- Live regions (content updates announced to screen readers) -->
<div id="timeline-entries" aria-live="polite" aria-atomic="false">
<div id="time-capsule-entries" aria-live="polite">

<!-- Icon visibility -->
<span aria-hidden="true">🌙</span>

<!-- Decorative images -->
<img src="..." alt="" role="presentation">
```

## Keyboard Navigation

Ensure these keyboard shortcuts work:

- `Tab` - Navigate between controls
- `Shift+Tab` - Navigate backwards
- `Enter/Space` - Activate buttons/links
- `Escape` - Close modals
- `Arrow Keys` - Navigate within calendar/grid

## Color Contrast

Current contrast ratios (using defined variables):

- Primary text on background: Should meet WCAG AA (4.5:1)
- Large text (18pt+): Can use 3:1 ratio
- UI components: Check button backgrounds vs text

To verify:
1. Use browser DevTools contrast checker
2. Test with simulation of color blindness
3. Verify both light and dark themes

## Focus Management

Elements should:
1. Have visible focus indicators (`:focus-visible` in CSS)
2. Follow logical tab order
3. Return focus after modal closes
4. Trap focus within modals

## Testing Tools

- **WAVE** - https://wave.webaim.org/
- **axe DevTools** - Chrome/Firefox extension
- **Lighthouse** - Built into Chrome DevTools
- **NVDA / JAWS** - Screen reader testing

## Additional Recommendations

1. **Skip Links**: Add "Skip to main content" link at top
2. **Form Labels**: Ensure all inputs have proper labels
3. **Error Messages**: Associate errors with form fields
4. **Heading Hierarchy**: Ensure proper h1-h6 structure
5. **Language**: Add `lang="en"` to html tag (already present)
