# X-Diary Export/Import Format

## Version 1.0.0

X-Diary uses JSON format for data export and import. This document describes the schema.

## JSON Schema

```json
{
  "version": "string",           // Format version (e.g., "1.0.0")
  "exportDate": "ISO 8601",     // When export was created
  "appVersion": "string",        // X-Diary version
  "entries": [                   // Array of diary entries
    {
      "id": "UUID v4",          // Unique entry identifier
      "text": "string",         // Entry text content (plain text)
      "timestamp": "ISO 8601",  // When entry was created
      "emotion": "string|null", // One of: happy, sad, neutral, excited, calm, anxious, null
      "imageIds": ["UUID"],     // Array of image IDs (legacy field for reference)
      "images": [               // Array of image objects (embedded data)
        {
          "id": "UUID v4",      // Image identifier
          "data": "data URL",   // Base64-encoded image data (data:image/...;base64,...)
          "mimeType": "string", // Image MIME type (image/jpeg, image/png, etc.)
          "size": 12345,        // File size in bytes
          "width": 1920,        // Image width in pixels
          "height": 1080        // Image height in pixels
        }
      ],
      "createdAt": "ISO 8601",  // Entry creation timestamp
      "updatedAt": "ISO 8601"   // Last modification timestamp
    }
  ]
}
```

## Example

```json
{
  "version": "1.0.0",
  "exportDate": "2026-01-15T14:30:00.000Z",
  "appVersion": "1.0.0",
  "entries": [
    {
      "id": "550e8400-e29b-41d4-a716-446655440000",
      "text": "Today was a good day. I finished my project and went for a nice walk.",
      "timestamp": "2026-01-15T10:00:00.000Z",
      "emotion": "happy",
      "imageIds": ["660e8400-e29b-41d4-a716-446655440001"],
      "images": [
        {
          "id": "660e8400-e29b-41d4-a716-446655440001",
          "data": "data:image/jpeg;base64,/9j/4AAQSkZJRgABAQAAAQABAAD/2wCE...",
          "mimeType": "image/jpeg",
          "size": 245678,
          "width": 1920,
          "height": 1080
        }
      ],
      "createdAt": "2026-01-15T10:00:00.000Z",
      "updatedAt": "2026-01-15T10:00:00.000Z"
    },
    {
      "id": "770e8400-e29b-41d4-a716-446655440002",
      "text": "Feeling anxious about the presentation tomorrow.",
      "timestamp": "2026-01-14T22:30:00.000Z",
      "emotion": "anxious",
      "imageIds": [],
      "images": [],
      "createdAt": "2026-01-14T22:30:00.000Z",
      "updatedAt": "2026-01-14T22:30:00.000Z"
    }
  ]
}
```

## Field Descriptions

### Root Level

| Field | Type | Required | Description |
|-------|------|----------|-------------|
| `version` | string | Yes | Format version for migration compatibility |
| `exportDate` | ISO 8601 string | Yes | When the export file was created |
| `appVersion` | string | Yes | X-Diary app version that created the export |
| `entries` | array | Yes | Array of diary entry objects |

### Entry Object

| Field | Type | Required | Description |
|-------|------|----------|-------------|
| `id` | UUID v4 | Yes | Unique identifier for the entry |
| `text` | string | Yes | Entry text content (plain text, not HTML) |
| `timestamp` | ISO 8601 string | Yes | When the entry was created |
| `emotion` | string or null | Yes | Emotion tag: `happy`, `sad`, `neutral`, `excited`, `calm`, `anxious`, or `null` |
| `imageIds` | array of UUID | Yes | Array of image IDs (kept for backward compatibility) |
| `images` | array | Yes | Array of embedded image objects (may be empty) |
| `createdAt` | ISO 8601 string | Yes | Entry creation timestamp |
| `updatedAt` | ISO 8601 string | Yes | Last modification timestamp |

### Image Object

| Field | Type | Required | Description |
|-------|------|----------|-------------|
| `id` | UUID v4 | Yes | Unique identifier for the image |
| `data` | data URL | Yes | Base64-encoded image data |
| `mimeType` | string | Yes | MIME type: `image/jpeg`, `image/png`, `image/gif`, or `image/webp` |
| `size` | number | Yes | File size in bytes |
| `width` | number | Yes | Image width in pixels |
| `height` | number | Yes | Image height in pixels |

## Emotion Values

Valid emotion tags:
- `happy` - Feeling happy/joyful
- `sad` - Feeling sad/down
- `neutral` - Neutral mood
- `excited` - Feeling excited
- `calm` - Feeling calm/peaceful
- `anxious` - Feeling anxious/worried
- `null` - No emotion selected

## Import Behavior

When importing a backup file:

1. **Validation**: File must be valid JSON with required fields
2. **Deduplication**: Entries are checked for duplicates by matching:
   - Similar text content
   - Similar timestamp (within 1 second)
3. **Merge**: New entries are added to existing database
4. **Images**: Images are decoded from base64 and stored as Blobs

## Versioning

The `version` field allows for future format changes. Importers should:
- Check the version before processing
- Handle migration between versions
- Reject unknown versions with a clear error message

Current version: `1.0.0`

## File Naming

Exported files use the naming convention:
```
x-diary-backup-YYYY-MM-DD.json
```

Example: `x-diary-backup-2026-01-15.json`

## Size Considerations

- Text-only entries: ~1 KB each
- Entries with images: 50-500 KB each depending on image compression
- Typical backup (100 entries, 50 images): ~5-25 MB

## Privacy Note

Export files contain:
- All diary text
- All images (as base64)
- Timestamps
- Emotion tags

**Keep export files secure!** They contain personal data.

## Migration Guide

If future versions change the format:

1. Bump the `version` field
2. Document changes in this file
3. Importers should handle migration from older versions
4. Exporters should maintain compatibility when possible
