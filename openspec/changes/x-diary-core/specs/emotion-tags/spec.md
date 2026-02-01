## ADDED Requirements

### Requirement: Six emotion options
The system SHALL provide exactly six emotion tags for categorizing diary entries.

#### Scenario: Display all emotions
- **WHEN** composer is displayed
- **THEN** all six emotions are available: happy, sad, neutral, excited, calm, anxious
- **AND** each emotion has a visual icon and label

#### Scenario: Only one emotion per entry
- **WHEN** user selects an emotion
- **THEN** only one emotion can be active per entry
- **AND** selecting a new emotion deselects the previous one

### Requirement: Emotion selection
The system SHALL allow users to tag diary entries with one emotion from the six options.

#### Scenario: Select happy emotion
- **WHEN** user clicks "happy" emotion button
- **THEN** happy button is highlighted as selected
- **AND** other emotions are not selected

#### Scenario: Select no emotion
- **WHEN** user saves entry without selecting emotion
- **THEN** entry is saved without emotion tag
- **AND** system allows entries without emotions

### Requirement: Emotion display in timeline
The system SHALL display the emotion tag on each entry in the timeline.

#### Scenario: Show emotion on entry
- **WHEN** entry has an emotion tag
- **THEN** emotion icon and label appear on entry in timeline
- **AND** emotion uses color coding for visual distinction

#### Scenario: No emotion indicator
- **WHEN** entry has no emotion tag
- **THEN** no emotion indicator is shown on entry
- **AND** entry displays normally without emotion badge

### Requirement: Color coding
The system SHALL use distinct colors for each emotion to enhance visual recognition.

#### Scenario: Emotion color mapping
- **WHEN** emotions are displayed
- **THEN** each emotion has a unique color:
  - happy: yellow/gold (#FFD700)
  - sad: blue (#4A90E2)
  - neutral: gray (#9B9B9B)
  - excited: orange (#FF8C00)
  - calm: green (#50C878)
  - anxious: purple (#9B59B6)

### Requirement: Emotion filtering
The system SHALL allow users to filter timeline entries by emotion.

#### Scenario: Filter by emotion
- **WHEN** user clicks an emotion in the filter UI
- **THEN** timeline shows only entries with that emotion
- **AND** entries without emotions are hidden

#### Scenario: Show all entries
- **WHEN** user clears emotion filter or selects "All"
- **THEN** timeline shows all entries regardless of emotion
