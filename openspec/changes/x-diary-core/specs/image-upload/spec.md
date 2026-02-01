## ADDED Requirements

### Requirement: Drag-drop image upload
The system SHALL allow users to upload images by dragging and dropping them onto the composer.

#### Scenario: Drag images over composer
- **WHEN** user drags image files over the composer area
- **THEN** composer highlights to indicate drop zone
- **AND** visual feedback shows drop area is active

#### Scenario: Drop images for upload
- **WHEN** user drops image files onto the composer
- **THEN** images are queued for upload
- **AND** preview thumbnails appear in composer
- **AND** images are validated before acceptance

### Requirement: Click-to-upload images
The system SHALL provide a button to trigger file picker for image selection.

#### Scenario: Click upload button
- **WHEN** user clicks the "Add Image" button
- **THEN** system file picker dialog opens
- **AND** user can select multiple image files

#### Scenario: Select images from file picker
- **WHEN** user selects one or more image files
- **THEN** selected images are queued for upload
- **AND** preview thumbnails appear in composer

### Requirement: Image validation
The system SHALL validate uploaded images before accepting them.

#### Scenario: Validate file type
- **WHEN** user uploads a non-image file
- **THEN** system rejects the file
- **AND** error message indicates only images are supported
- **AND** supported formats: JPEG, PNG, GIF, WebP

#### Scenario: Validate file size
- **WHEN** user uploads an image larger than 5MB
- **THEN** system rejects the file
- **AND** error message shows file size and 5MB limit

#### Scenario: Validate image count
- **WHEN** user attempts to upload more than 5 images total
- **THEN** system prevents additional uploads
- **AND** error message indicates 5 image maximum
- **AND** user must remove existing images to add more

### Requirement: Image preview
The system SHALL show preview thumbnails of uploaded images before saving.

#### Scenario: Display image thumbnails
- **WHEN** images are uploaded to composer
- **THEN** thumbnails appear in preview area
- **AND** thumbnails show image content
- **AND** thumbnails indicate file size

#### Scenario: Remove image before save
- **WHEN** user clicks "X" on an image thumbnail
- **THEN** image is removed from upload queue
- **AND** image slot becomes available for new upload

### Requirement: Image storage
The system SHALL store images as binary data in IndexedDB.

#### Scenario: Store images with entry
- **WHEN** entry is saved with images
- **THEN** images are stored as Blob/Binary data
- **AND** each image is linked to its parent entry
- **AND** images are retrieved with entry for display

### Requirement: Image compression
The system SHOULD compress large images to optimize storage.

#### Scenario: Compress images on upload
- **WHEN** user uploads images larger than 2MP (megapixels)
- **THEN** system resizes images to max 1920x1080
- **AND** system recompresses with quality setting of 0.85
- **AND** original aspect ratio is maintained
