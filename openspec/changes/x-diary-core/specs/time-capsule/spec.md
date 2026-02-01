## ADDED Requirements

### Requirement: "This Time Last Year" feature
The system SHALL provide a feature that shows entries from the same date in previous years.

#### Scenario: Show time capsule entries
- **WHEN** user opens the time capsule view
- **THEN** system displays entries from today's date in previous years
- **AND** entries are grouped by year (e.g., "1 year ago", "2 years ago")

#### Scenario: No entries from previous years
- **WHEN** user opens time capsule but has no entries from past years
- **THEN** system shows encouraging message
- **AND** message suggests writing today's entry for future nostalgia

### Requirement: Random past entry
The system SHALL offer a feature to view a random entry from the past.

#### Scenario: Show random past entry
- **WHEN** user clicks "Random Memory" button
- **THEN** system displays a randomly selected past entry
- **AND** entry shows original date and how long ago it was written
- **AND** user can click "Show another random memory"

#### Scenario: Only one entry exists
- **WHEN** user has only one diary entry and clicks random memory
- **THEN** that entry is displayed
- **AND** option to view more is disabled

### Requirement: Anniversary notifications
The system SHOULD highlight significant anniversaries in the time capsule view.

#### Scenario: First anniversary
- **WHEN** it's been exactly one year since an entry was written
- **THEN** time capsule shows special "1 year anniversary" badge
- **AND** entry is prominently featured

#### Scenario: Multiple year anniversaries
- **WHEN** entry is from 2, 5, or 10 years ago
- **THEN** milestone badge appears on entry
- **AND** badge shows number of years

### Requirement: Compare then vs now
The system SHALL allow users to compare past entries with recent ones.

#### Scenario: Side-by-side comparison
- **WHEN** user clicks "Compare with today" on a past entry
- **THEN** past entry is shown alongside most recent entry
- **AND** emotion tags are compared visually
- **AND** word count comparison is shown

### Requirement: Time capsule navigation
The system SHALL allow browsing through memories by time period.

#### Scenario: Browse by year
- **WHEN** user selects a year from time capsule filter
- **THEN** all entries from that year are displayed
- **AND** entries are grouped by month

#### Scenario: Browse by emotion
- **WHEN** user selects an emotion from time capsule filter
- **THEN** past entries with that emotion are shown
- **AND** entries are displayed chronologically

### Requirement: Memory timeline
The system SHALL show a visual timeline of writing activity over time.

#### Scenario: Activity heatmap
- **WHEN** user views time capsule
- **THEN** heatmap shows days with entries across all years
- **AND** color intensity indicates number of entries per day
- **AND** hovering shows entry count and date
