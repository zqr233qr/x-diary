## ADDED Requirements

### Requirement: Database initialization
The system SHALL initialize an IndexedDB database on first load.

#### Scenario: Create database on first visit
- **WHEN** user visits application for the first time
- **THEN** IndexedDB database named "x-diary" is created
- **AND** object stores are created: entries, images, settings
- **AND** indexes are created for efficient queries

#### Scenario: Open existing database
- **WHEN** returning user visits application
- **THEN** existing database is opened
- **AND** no re-initialization occurs
- **AND** existing data is available immediately

### Requirement: Entry storage schema
The system SHALL store diary entries with a defined schema.

#### Scenario: Entry object structure
- **WHEN** entry is saved to database
- **THEN** entry object contains:
  - id: unique UUID string
  - text: string content (required)
  - timestamp: ISO 8601 datetime string
  - emotion: string (one of: happy, sad, neutral, excited, calm, anxious, null)
  - imageIds: array of image UUID strings
  - createdAt: creation timestamp
  - updatedAt: last modification timestamp

#### Scenario: Generate unique entry ID
- **WHEN** new entry is created
- **THEN** unique UUID is generated using crypto.randomUUID()
- **AND** UUID is used as primary key in object store

### Requirement: Image storage schema
The system SHALL store images with references to parent entries.

#### Scenario: Image object structure
- **WHEN** image is saved to database
- **THEN** image object contains:
  - id: unique UUID string
  - entryId: UUID of parent entry
  - data: Blob/binary data
  - mimeType: string (e.g., "image/jpeg", "image/png")
  - size: number (bytes)
  - width: number (pixels)
  - height: number (pixels)
  - createdAt: timestamp

#### Scenario: Image compression metadata
- **WHEN** image is compressed before storage
- **THEN** compressed flag is stored
- **AND** original size is preserved for reference

### Requirement: Query operations
The system SHALL support efficient querying of entries.

#### Scenario: Query entries by date range
- **WHEN** user requests entries for a specific date range
- **THEN** database returns entries within range
- **AND** results are sorted by timestamp descending
- **AND** query uses timestamp index for performance

#### Scenario: Query entries by emotion
- **WHEN** user filters entries by emotion tag
- **THEN** database returns entries matching that emotion
- **AND** results are sorted by timestamp descending

#### Scenario: Query entries for time capsule
- **WHEN** system requests entries from "this time last year"
- **THEN** database queries entries where month and day match current date
- **AND** results from multiple years are returned

### Requirement: Pagination
The system SHALL support paginated retrieval of entries.

#### Scenario: Load entries in batches
- **WHEN** timeline requests entries
- **THEN** system returns 20 entries per batch
- **AND** batch starts from offset
- **AND** results include total count for infinite scroll

### Requirement: CRUD operations
The system SHALL support Create, Read, Update, and Delete operations.

#### Scenario: Create entry
- **WHEN** user saves new entry
- **THEN** entry is added to entries object store
- **AND** operation returns entry ID

#### Scenario: Read entry
- **WHEN** system requests entry by ID
- **THEN** entry object is returned from database
- **AND** associated images are loaded

#### Scenario: Update entry
- **WHEN** user edits existing entry
- **THEN** entry in database is updated
- **AND** updatedAt timestamp is refreshed
- **AND** old value is preserved (no soft delete)

#### Scenario: Delete entry
- **WHEN** user deletes entry
- **THEN** entry is removed from entries object store
- **AND** associated images are removed from images object store
- **AND** operation is confirmed

### Requirement: Transaction support
The system SHALL use transactions for multi-step operations.

#### Scenario: Entry creation with images
- **WHEN** entry with images is saved
- **THEN** operation uses transaction spanning entries and images stores
- **AND** if image save fails, entry is not saved
- **AND** all-or-nothing consistency is maintained

#### Scenario: Delete entry cascade
- **WHEN** entry is deleted
- **THEN** transaction deletes entry and all associated images
- **AND** if image delete fails, entry is not deleted

### Requirement: Settings persistence
The system SHALL store user preferences in IndexedDB.

#### Scenario: Save theme preference
- **WHEN** user changes theme preference
- **THEN** preference is saved to settings object store
- **AND** preference is loaded on next visit

#### Scenario: Save composer draft
- **WHEN** user types in composer
- **THEN** draft content is saved to settings
- **AND** draft is restored if user navigates away and returns

### Requirement: Database migration
The system SHALL handle database schema versioning and migrations.

#### Scenario: Database upgrade
- **WHEN** user opens app with older database version
- **THEN** database upgrades to current version
- **AND** existing data is migrated to new schema
- **AND** no data is lost during migration

#### Scenario: Version number
- **WHEN** database is created or upgraded
- **THEN** version number is stored
- **AND** future migrations check version number

### Requirement: Storage quota management
The system SHALL monitor and manage IndexedDB storage usage.

#### Scenario: Check storage usage
- **WHEN** application loads
- **THEN** storage usage is checked
- **AND** usage is displayed in settings if significant

#### Scenario: Handle quota exceeded
- **WHEN** storage quota is exceeded
- **THEN** clear error message is shown to user
- **AND** message suggests exporting old data or deleting entries
- **AND** no data corruption occurs

### Requirement: Data integrity
The system SHALL ensure data integrity through validation.

#### Scenario: Validate entry data
- **WHEN** entry is saved
- **THEN** required fields are validated (text must not be empty)
- **AND** timestamp is auto-generated if missing
- **AND** invalid entries are rejected with error

#### Scenario: Validate image data
- **WHEN** image is saved
- **THEN** Blob data is validated
- **AND** mimeType is checked against allowed types
- **AND** size is checked against maximum (5MB after compression)
