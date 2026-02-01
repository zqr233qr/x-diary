## ADDED Requirements

### Requirement: Chronological entry display
The system SHALL display diary entries in reverse chronological order (newest first).

#### Scenario: Display entries newest to oldest
- **WHEN** timeline is loaded
- **THEN** most recent entry appears at top
- **AND** older entries appear below in reverse chronological order

#### Scenario: Show entry timestamp
- **WHEN** entry is displayed in timeline
- **THEN** entry shows date and time of creation
- **AND** timestamp uses user's local timezone
- **AND** timestamp format is readable (e.g., "Jan 15, 2026 at 3:45 PM")

### Requirement: Infinite scroll pagination
The system SHALL load more entries automatically as user scrolls down.

#### Scenario: Load more on scroll
- **WHEN** user scrolls near bottom of timeline (within 200px)
- **THEN** system loads next batch of entries (20 entries per batch)
- **AND** new entries are appended to existing timeline
- **AND** scroll position is maintained

#### Scenario: Show loading indicator
- **WHEN** system is loading more entries
- **THEN** loading spinner appears at bottom of timeline
- **AND** spinner disappears when entries are loaded

#### Scenario: No more entries to load
- **WHEN** all entries have been loaded
- **THEN** loading indicator is hidden
- **AND** "You've reached the beginning" message appears at bottom

### Requirement: Entry card layout
The system SHALL display each entry as a card with text, images, and metadata.

#### Scenario: Entry card components
- **WHEN** entry is displayed
- **THEN** card shows in order:
  - Timestamp (top right)
  - Emotion tag (if set, top left)
  - Entry text content (main body)
  - Images (if any, grid layout below text)
  - Entry actions (delete, edit buttons at bottom)

#### Scenario: Multiple images in entry
- **WHEN** entry has multiple images
- **THEN** images display in responsive grid (1-2 images: single column, 3+ images: 2 columns)
- **AND** clicking image opens full-size view

### Requirement: Empty timeline state
The system SHALL display a helpful message when no entries exist.

#### Scenario: No entries yet
- **WHEN** user has no diary entries
- **THEN** system shows welcoming message
- **AND** message encourages creating first entry
- **AND** "Write your first entry" button is shown

### Requirement: Entry density preference
The system SHALL allow users to choose between compact and comfortable display modes.

#### Scenario: Comfortable mode (default)
- **WHEN** timeline is in comfortable mode
- **THEN** entries have generous spacing and padding
- **AND** text is larger and more readable

#### Scenario: Compact mode
- **WHEN** user selects compact mode
- **THEN** entries have reduced spacing
- **AND** more entries fit on screen
- **AND** preference is saved to localStorage

### Requirement: Scroll position restoration
The system SHALL restore scroll position when returning to timeline.

#### Scenario: Restore scroll position
- **WHEN** user navigates away and returns to timeline
- **THEN** scroll position is restored to previous location
- **AND** already-loaded entries remain visible
