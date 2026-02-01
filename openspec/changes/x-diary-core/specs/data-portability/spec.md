## ADDED Requirements

### Requirement: Export all data
The system SHALL allow users to export all diary data as a JSON file.

#### Scenario: Export complete data
- **WHEN** user clicks "Export Data" button
- **THEN** system generates JSON file containing:
  - All diary entries with text, timestamps, emotions
  - All images as base64-encoded data URLs
  - Export date and version
- **AND** browser downloads file with name "x-diary-backup-YYYY-MM-DD.json"
- **AND** export includes all entries regardless of date

#### Scenario: Export in progress
- **WHEN** export is being generated
- **THEN** loading indicator shows progress
- **AND** UI remains responsive

### Requirement: Import data
The system SHALL allow users to import diary data from a previously exported JSON file.

#### Scenario: Import valid backup
- **WHEN** user selects a valid X-Diary JSON backup file
- **THEN** system validates file format and structure
- **AND** system imports all entries from backup
- **AND** images are restored from base64 data
- **AND** import progress is shown with entry count

#### Scenario: Import with existing data
- **WHEN** user imports backup into application with existing entries
- **THEN** system merges entries by unique ID
- **AND** duplicate entries (same timestamp + content) are skipped
- **AND** merge summary shows how many entries were added

#### Scenario: Import invalid file
- **WHEN** user attempts to import an invalid or corrupt JSON file
- **THEN** system shows clear error message
- **AND** no data is modified
- **AND** user can retry with correct file

### Requirement: Data validation on import
The system SHALL validate imported data before applying it to the database.

#### Scenario: Validate entry structure
- **WHEN** import file contains entries with missing required fields
- **THEN** system logs validation warnings
- **AND** invalid entries are skipped
- **AND** valid entries are still imported

#### Scenario: Validate image data
- **WHEN** import file contains corrupt or invalid base64 image data
- **THEN** system skips image but imports entry text
- **AND** warning indicates which images failed to import

### Requirement: Export format versioning
The system SHALL include a version number in export files for future compatibility.

#### Scenario: Version in export
- **WHEN** export file is generated
- **THEN** file includes "version" field with current format version
- **AND** file includes "exportDate" with ISO timestamp
- **AND** file includes "appVersion" with X-Diary version

#### Scenario: Handle older export versions
- **WHEN** user imports an older format version
- **THEN** system migrates data to current format
- **AND** migration preserves all data
- **AND** migration warning is shown if any fields are deprecated

### Requirement: Selective export
The system MAY allow users to export data within a date range.

#### Scenario: Export date range
- **WHEN** user specifies start and end dates for export
- **THEN** exported file includes only entries within that range
- **AND** filename includes date range

### Requirement: Export confirmation
The system SHALL show confirmation before export to prevent accidental data exposure.

#### Scenario: Confirm before export
- **WHEN** user clicks export button
- **THEN** confirmation dialog shows:
  - Number of entries being exported
  - Total file size estimate
  - Reminder that file contains all personal data
- **AND** user must confirm to proceed

### Requirement: Import confirmation
The system SHALL require explicit confirmation before importing data.

#### Scenario: Confirm before import
- **WHEN** user selects import file
- **THEN** confirmation dialog shows:
  - Number of entries in import file
  - Number of entries that will be added
  - Warning that this action cannot be undone
- **AND** user must confirm to proceed
