## ADDED Requirements

### Requirement: Calendar view display
The system SHALL provide a calendar interface for browsing entries by date.

#### Scenario: Show calendar widget
- **WHEN** user opens calendar navigation
- **THEN** current month is displayed
- **AND** calendar grid shows days of month
- **AND** today's date is highlighted
- **AND** dates with entries are marked with indicator

#### Scenario: Month navigation
- **WHEN** user clicks previous/next month buttons
- **THEN** calendar displays the requested month
- **AND** entry indicators update for that month

### Requirement: Date selection
The system SHALL allow users to select a date to view entries from that day.

#### Scenario: Click date with entries
- **WHEN** user clicks a date that has entries
- **THEN** timeline scrolls to entries from that date
- **AND** entries from that date are highlighted
- **AND** calendar view closes

#### Scenario: Click date without entries
- **WHEN** user clicks a date with no entries
- **THEN** message indicates no entries for that date
- **AND** option is shown to create entry for that date

#### Scenario: Click today
- **WHEN** user clicks "Today" button
- **THEN** timeline scrolls to most recent entries
- **AND** calendar closes

### Requirement: Entry indicators
The system SHALL visually indicate which dates have diary entries.

#### Scenario: Show entry dots
- **WHEN** calendar is displayed for a month
- **THEN** each date with one or more entries shows a dot indicator
- **AND** dot color reflects emotion (if consistent) or neutral if mixed

#### Scenario: Entry count indicator
- **WHEN** user hovers over a date with entries
- **THEN** tooltip shows number of entries for that date

### Requirement: Jump to date
The system SHALL allow users to jump directly to a specific date.

#### Scenario: Date picker jump
- **WHEN** user clicks "Jump to Date" button
- **THEN** date picker dialog appears
- **AND** selecting a date jumps timeline to that date
- **AND** calendar closes

### Requirement: Date range view
The system SHALL support viewing entries within a date range.

#### Scenario: Select date range
- **WHEN** user selects a start date and end date
- **THEN** timeline shows only entries within that range
- **AND** "Clear range" button appears to reset filter

### Requirement: Integration with timeline
The system SHALL synchronize calendar selection with timeline view.

#### Scenario: Update calendar on scroll
- **WHEN** user scrolls timeline and new dates become visible
- **THEN** calendar highlights the currently visible date range
- **AND** calendar month updates if needed
