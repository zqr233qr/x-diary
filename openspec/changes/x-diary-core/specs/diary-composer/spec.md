## ADDED Requirements

### Requirement: Auto-expanding textarea
The composer SHALL provide a textarea that automatically expands its height as the user types content.

#### Scenario: Textarea expands on input
- **WHEN** user types text that exceeds the visible area
- **THEN** textarea height increases automatically to show all content
- **AND** no scrollbar appears within the textarea

#### Scenario: Textarea has minimum height
- **WHEN** composer is displayed or is empty
- **THEN** textarea maintains a minimum readable height (at least 120px)

### Requirement: Create diary entry
The system SHALL allow users to create a new diary entry with text content, emotion tags, and images.

#### Scenario: Create entry with text only
- **WHEN** user enters text and clicks "Save" or presses Ctrl/Cmd + Enter
- **THEN** system creates a new diary entry with timestamp
- **AND** entry is saved to IndexedDB
- **AND** composer is cleared for new entry

#### Scenario: Create entry with emotion tag
- **WHEN** user selects an emotion tag before saving
- **THEN** entry includes the selected emotion tag
- **AND** emotion is displayed on the entry in timeline

#### Scenario: Create entry with images
- **WHEN** user attaches images before saving
- **THEN** entry includes image references
- **AND** images are stored in IndexedDB
- **AND** images display in timeline view

### Requirement: Keyboard shortcut for save
The system SHALL support keyboard shortcuts for saving entries.

#### Scenario: Ctrl+Enter saves entry
- **WHEN** user presses Ctrl+Enter (Windows/Linux) or Cmd+Enter (Mac)
- **THEN** entry is saved
- **AND** composer is cleared

#### Scenario: Escape cancels entry
- **WHEN** user presses Escape key with unsaved content
- **THEN** system shows confirmation dialog
- **AND** if confirmed, composer is cleared without saving

### Requirement: Character counter
The system SHALL display a character counter when content approaches reasonable limits.

#### Scenario: Show counter at threshold
- **WHEN** user types more than 1000 characters
- **THEN** character counter appears showing current count
- **AND** no hard limit is enforced (diary entries can be any length)

### Requirement: Draft auto-save
The system SHALL automatically save draft content to prevent data loss.

#### Scenario: Save draft on typing
- **WHEN** user types content in composer
- **THEN** draft is saved to localStorage every 5 seconds
- **AND** draft is restored when user returns to composer

#### Scenario: Clear draft after successful save
- **WHEN** user successfully saves an entry
- **THEN** draft is cleared from localStorage
