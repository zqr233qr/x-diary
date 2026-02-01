<!--
  SYNC IMPACT REPORT
  ==================
  Version: Initial (0.1.0)

  Changes:
  - Initial constitution creation for X-Diary project

  Principles Added:
  - X-Style Minimalist Design
  - Privacy-First Local Storage
  - Smooth Animations
  - Offline-First Capability
  - Simplicity Over Complexity

  Templates Status:
  - plan-template.md: ✅ Review needed for constitution check section
  - spec-template.md: ✅ Aligned with principles
  - tasks-template.md: ✅ Aligned with principles

  Ratification Date: 2026-02-01
  Last Amended: 2026-02-01
-->

# Project Constitution: X-Diary

**Version**: 0.1.0
**Ratification Date**: 2026-02-01
**Last Amended**: 2026-02-01
**Project**: X-Diary - A Minimalist Personal Journal Application

## Purpose

This constitution defines the non-negotiable principles that govern all development decisions for the X-Diary project. These principles serve as the foundation for architectural choices, feature prioritization, and implementation trade-offs.

## Core Principles

### Principle 1: X-Style Minimalist Design

**Rule**: All UI designs MUST follow X-style minimalist aesthetics with single-column layouts, clean black/white color schemes, and generous whitespace. Features MUST be discoverable without clutter.

**Rationale**: X-Diary is designed to be a focused, distraction-free journaling experience. Visual noise and complex layouts create cognitive load that interferes with reflective writing. A clean, minimalist design creates mental space for users to focus on their thoughts.

**Acceptance Criteria**:
- Single-column layout on all screen sizes
- Maximum of 2-3 accent colors beyond black/white/gray
- No more than one primary action per screen
- Generous whitespace (minimum 16px margins, 24px section spacing)
- Typography hierarchy limited to 3 font sizes maximum

### Principle 2: Privacy-First Local Storage

**Rule**: All user data MUST be stored locally using IndexedDB. No external servers, APIs, or third-party analytics are permitted. Data export/import functionality MUST be provided for user control.

**Rationale**: Personal journals contain private thoughts and sensitive information. Storing data locally eliminates privacy risks from data breaches, surveillance, or third-party data mining. Users have complete ownership and control of their data.

**Acceptance Criteria**:
- Zero external API calls for user data storage
- IndexedDB as the primary storage mechanism
- JSON export/import functionality available
- No tracking scripts or analytics
- No cloud synchronization features

### Principle 3: Smooth Animations

**Rule**: All UI transitions and animations MUST use 0.2s easing curves. Animations SHOULD enhance user experience without being distracting or jarring.

**Rationale**: Thoughtful micro-interactions create a polished, responsive feel that makes the application enjoyable to use. Consistent animation timing (0.2s) provides visual feedback without slowing down the user's workflow.

**Acceptance Criteria**:
- All transitions use 0.2s duration with ease-in-out timing
- No animations longer than 0.3s
- Animations disabled via `prefers-reduced-motion` media query
- Smooth state changes for all interactive elements

### Principle 4: Offline-First Capability

**Rule**: The application MUST be fully functional offline using a Service Worker. All core features MUST work without an internet connection after initial load.

**Rationale**: Journal writing is a personal, reflective activity that often happens in places with limited connectivity (airplanes, remote locations, during commutes). Offline-first ensures users can capture thoughts anytime, anywhere.

**Acceptance Criteria**:
- Service Worker registered and active
- All application assets cached for offline use
- Core features (create, view, edit, delete entries) work offline
- Application loads reliably on poor connections
- Clear indication when offline vs online

### Principle 5: Simplicity Over Complexity

**Rule**: Vanilla JavaScript and browser-native APIs MUST be preferred over frameworks, libraries, and abstractions. Dependencies MUST be minimized and justified.

**Rationale**: Frameworks introduce complexity, bundle size, and maintenance overhead. Modern JavaScript (ES2022+) and browser APIs provide sufficient capabilities for a single-page journal application. Simplicity leads to faster load times, easier debugging, and long-term maintainability.

**Acceptance Criteria**:
- Vanilla JavaScript for core application logic
- Browser-native APIs used where available (IndexedDB, Service Worker, Fetch)
- External libraries limited to well-justified cases (e.g., idb for IndexedDB convenience)
- No build step or bundler required
- Source code is readable without compilation

## Governance

### Amendment Procedure

1. Propose changes via pull request to this constitution file
2. Document rationale and impact analysis
3. Update version according to semantic versioning:
   - MAJOR: Remove or redefine principles (backward incompatible)
   - MINOR: Add new principle or section
   - PATCH: Clarifications, wording improvements (non-semantic)
4. Update `LAST_AMENDED_DATE` to the date of amendment
5. Sync changes across all dependent templates (plan-template.md, spec-template.md, tasks-template.md)

### Compliance Review

Every feature implementation MUST:
- Reference applicable constitution principles
- Document any deviations with justification in the plan's "Constitution Check" section
- Use the "Complexity Tracking" table in plan.md for principle violations

### Version History

| Version | Date | Changes |
|---------|------|---------|
| 0.1.0 | 2026-02-01 | Initial constitution with 5 core principles |

## Notes

- This constitution is a living document that should evolve with the project
- Principles are intentionally non-negotiable to maintain project vision
- When principles conflict, the conflict should be resolved by reconsidering the feature rather than compromising the principle
- All team members and AI agents working on X-Diary MUST adhere to these principles
