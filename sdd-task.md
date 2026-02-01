# X-Diary SDD Task

You are in `/root/.openclaw/workspace/x-diary` directory with Spec Kit initialized.

## Task
Create all Spec-Driven Development documents for X-Diary diary app.

## Output Required
Create these 3 files in `.specify/specs/001-x-diary-core/`:

### 1. spec.md
Create feature specification with user stories:
- US1: Simple text composer (auto-expand textarea, char counter)
- US2: Image upload (drag-drop, max 5 images, 5MB each)
- US3: 6 emotion tags (happy, sad, neutral, excited, calm, anxious)
- US4: Infinite scroll timeline (reverse chronological)
- US5: Calendar navigation (mini calendar, date highlighting)
- US6: "This Time Last Year" review
- US7: Dark mode toggle
- US8: Data export/import JSON

Prioritize: US1-4 = P0, US5-6 = P1, US7-8 = P2

### 2. plan.md
Technical implementation plan:
- Frontend: Vanilla JavaScript (ES2022)
- Storage: IndexedDB with idb library
- Styling: CSS Custom Properties
- Build: None (ES modules)
- PWA: Service Worker
- Project structure with directories

### 3. tasks.md
Task breakdown organized by:
- Project Setup
- Data Layer (IndexedDB store)
- Core Components (Composer, Timeline, Entry, Calendar)
- Features (Year-ago, Dark mode, Lightbox)
- PWA & Offline
- Testing & Polish

For each task include: Description, File path, Priority, Dependencies, Verification criteria.

## Important
Just create the markdown files directly. Do NOT use /speckit.* slash commands. Write the files to disk yourself.
