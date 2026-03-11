# PROJECT CONTINUATION DOCUMENT
## Session 1 — March 10, 2026

### 1. PROJECT IDENTITY

- **Project Name:** Calendar 360
- **What This Project Is:** A reusable Salesforce Lightning Web Component calendar package (forked from `steinwinde/calendar`) supporting day, week, month, and year views with drag-and-drop, multi-select, and mobile layouts.
- **Primary Objective:** Modernize this LWC calendar to a credible 2026 standard across accessibility, i18n, API surface, code quality, and documentation.
- **Strategic Intent:** Make this a production-quality, OSS-ready calendar component that can be deployed into any Salesforce org with confidence — accessible, translatable, well-tested, and well-documented.
- **Hard Constraints:**
  - Salesforce LWC platform — no React/Vue/etc.
  - Must deploy via SFDX (`sf project deploy start`)
  - Only deploy files being directly worked on (per user's CLAUDE.md)
  - Never delete files — archive to `archived_files/` if removal needed (per user's CLAUDE.md)
  - Minimum 90% Apex code coverage (if Apex is added later)
  - The existing public API contract (`calendarData` setter on root component) must not break

### 2. WHAT EXISTS RIGHT NOW

- **What is built and working:**
  - 6 LWC components: `calendar` (root), `calendarWeek`, `calendarDay`, `calendarPart`, `calendarYear`, `calendarYearDay`
  - 4 views: day, week, month, year — all rendering correctly
  - Drag-and-drop between days (month/week views)
  - Click interactions: single, double, shift+click multi-select
  - Mobile template with touch swipe navigation
  - Overlap calculator for overlapping events in day/week views
  - Locale-aware weekday names via `@salesforce/i18n/locale`
  - First-day-of-week support via `@salesforce/i18n/firstDayOfWeek`
  - Jest tests for: date functions, overlap calculator, calendar period, and basic component rendering
  - ESLint flat config, Prettier, Husky, lint-staged all configured
  - `sfdx-project.json` at API 66.0

- **What is partially built:** Nothing — no modernization work has started yet.

- **What is broken or blocked:** Nothing is broken. The codebase works as-is; it's just outdated.

- **What has NOT been started yet:**
  - All 3 phases of the modernization checklist
  - Phase 1 plan has been written but zero implementation has occurred

### 3. ARCHITECTURE & TECHNICAL MAP

- **Tech stack:**
  - Salesforce LWC (target API 66.0)
  - Jest via `@salesforce/sfdx-lwc-jest@^7.0.2`
  - ESLint 9 with `@salesforce/eslint-config-lwc`
  - Prettier 3, Husky 9, lint-staged 16
  - No GitHub Actions CI yet (to be added in Phase 1)

- **Key files and structure:**
  ```
  force-app/main/default/lwc/
  ├── calendar/              # Root component
  │   ├── calendar.js        # Main logic, imports, event dispatching
  │   ├── calendar.html      # Desktop template
  │   ├── calendarMobile.html # Mobile template (selected via render())
  │   ├── calendar.css / calendarMobile.css
  │   ├── calendarDateFunctions.js  # Pure date math utilities
  │   ├── calendarDay.js     # Day data builder (NOT the component)
  │   ├── calendarModifier.js # getDateTime helper
  │   ├── calendarOverlapCalculator.js # Column-based overlap layout
  │   ├── calendarPeriod.js   # Week/month/year period builder
  │   └── __tests__/
  ├── calendarWeek/           # Renders one week row
  │   ├── calendarWeekUtils.js # Time marker generation
  │   └── __tests__/
  ├── calendarDay/            # Renders one day cell
  │   └── __tests__/
  ├── calendarPart/           # Renders one event block
  │   ├── calendarPartScheduler.html # Alternate scheduler template
  │   ├── calendarPartUtils.js # Height calculation
  │   └── __tests__/
  ├── calendarYear/           # Year view (12 months in 3 rows of 4)
  │   ├── calendarYearUtils.js
  │   └── __tests__/
  └── calendarYearDay/        # Single day cell in year view
      └── __tests__/
  ```

- **Core logic flow:**
  1. Parent component sets `calendarData` on `<c-calendar>` (contains `date`, `durations`, `configuration`, `highlightedDays`)
  2. `calendar.js` sorts durations, runs `CalendarOverlapCalculator.arrange()` to compute `left`/`width` percentages
  3. `calendar.js` calls `populate()` which creates `CalendarPeriod` → builds `weeks[]` array
  4. `weeks[]` is passed to `<c-calendar-week>` components via template iteration
  5. Each week renders `<c-calendar-day>` components for its 7 days
  6. Each day renders `<c-calendar-part>` components for its events
  7. Events bubble up: part → day → week → calendar → parent (partclick, partdoubleclick, dayclick, drop, etc.)

- **Naming conventions:**
  - Component names: `calendar` prefix (calendarWeek, calendarDay, etc.)
  - Utility files: camelCase, co-located with their component (calendarDateFunctions.js, calendarPartUtils.js)
  - Event types: `one`, `two`, `three`, `four`, `five` map to CSS color classes
  - CSS classes: lowercase with hyphens
  - IMPORTANT: `calendarDay.js` in the `calendar/` folder is a utility module (data builder), NOT the `calendarDay` component. The component lives in `calendarDay/calendarDay.js`.

- **External dependencies:** None beyond Salesforce platform (`@salesforce/i18n/*`, `@salesforce/client/formFactor`)

### 4. RECENT WORK — WHAT JUST HAPPENED (HIGH PRIORITY)

- **What was worked on in this session:**
  1. Full codebase exploration and indexing via codebase-memory-mcp (966 nodes, 1118 edges)
  2. Read every source file in the project to understand current state
  3. Analyzed the `calendar_2026_modernization_checklist.md` (the user's modernization roadmap)
  4. Wrote a comprehensive Phase 1 implementation plan

- **What decisions were made and WHY:**
  - **3-phase approach:** The checklist has 80+ items across 9 sections. Breaking into 3 phases (baseline → product-quality → best-in-class) prevents scope explosion and delivers incremental value. Phase 1 was chosen first because it's the foundation.
  - **API version 66.0:** Matches `sfdx-project.json` sourceApiVersion. All 6 components were on mixed versions (56.0, 61.0, 62.0) — standardizing to one version.
  - **Custom Labels (not i18n module):** Hard-coded English strings need to become `@salesforce/label/c.*` imports for translation support. The `@salesforce/i18n/locale` is already used for date formatting but UI labels like "Day", "Week", "Today" are hard-coded class properties.
  - **Named constants over CSS custom properties:** For the magic number cleanup, we chose to extract JS magic numbers into named constants with comments rather than CSS custom properties, because LWC's CSS scoping makes cross-component custom properties awkward, and the values are primarily used in JS calculations.
  - **Keyboard approach:** Enter/Space for event activation (standard button pattern), ArrowLeft/ArrowRight for period navigation at the calendar level, "t" shortcut for today. This follows WAI-ARIA grid pattern recommendations without over-engineering cell-by-cell arrow navigation (that's Phase 2).
  - **ARIA strategy:** `role="grid"` on calendar body, `role="row"` on week, `role="gridcell"` on day, `role="button"` on interactive parts. This is the standard grid pattern for calendar widgets.

- **What changed in the system:** Nothing. Zero code changes. Only the plan document was created.

- **What was discussed but NOT yet implemented:**
  - Phase 2 (public API refactor, mobile UX, robust tests, locale/timezone, advanced a11y)
  - Phase 3 (packaging strategy, releases/changelog, demos, extension model, performance)

- **Open threads or unresolved questions:**
  - The `calendarPart` has a `period` @api property with a comment saying "Do not remove" due to browser caching issues — needs investigation in Phase 2 but must not be touched in Phase 1
  - The `calendarDay.js` utility in `calendar/` folder vs the `calendarDay` component in `calendarDay/` folder is confusing — potential rename candidate in Phase 2
  - `href="javascript:void();"` in `calendarYearDay.html` is an anti-pattern but functional — Phase 2 cleanup
  - The overlap calculator has a static method named `arrange` that shadows the instance method `arrange` — works but confusing

### 5. WHAT COULD GO WRONG

- **Known bugs or issues:** None identified — existing tests pass.

- **Edge cases to watch for:**
  - Custom Label import naming: `LABEL_CALENDAR` as both an import name and class property would cause a collision. The plan uses lowercase `labelCalendar` imports to avoid this.
  - The `_periods` array initialization references `this.LABEL_YEAR`, etc. at field declaration time. The label imports must be assigned to class fields BEFORE `_periods` is declared. Current field order (labels on lines 14-23, _periods on line 88) is correct.
  - Jest mock paths must exactly match the import paths (`@salesforce/label/c.Calendar_Previous` → `force-app/test/jest-mocks/labels/Calendar_Previous.js`)

- **Technical debt or shortcuts taken:**
  - The plan adds `tabindex="0"` to the `<article>` element in `calendar.html` for keyboard navigation — this is slightly unconventional but necessary since there's no other focusable container.
  - ARIA roles are added via `connectedCallback` + `setAttribute` on `calendarWeek` and `calendarDay` because LWC doesn't support `role` attribute on host elements in templates.

- **Assumptions being made that could be wrong:**
  - Assuming API 66.0 is compatible with all existing component behavior (should be, but needs testing)
  - Assuming `@salesforce/label/c.*` import syntax works with the current Jest moduleNameMapper approach
  - Assuming the `calendarPartScheduler.html` template should also get keyboard support (it wasn't explicitly called out but the plan adds it implicitly via the shared JS handler)

### 6. HOW TO THINK ABOUT THIS PROJECT

1. **Core architectural pattern:** Component hierarchy with event bubbling. The root `calendar` component is the orchestrator — it owns the data, builds the view model (`weeks[]`), and re-dispatches child events to the parent. Child components are pure renderers with no data fetching. This was chosen because LWC's one-way data binding makes it natural, and it keeps the component reusable (parent provides data, calendar provides UI).

2. **Most common mistake a new person would make:** Confusing `calendar/calendarDay.js` (a utility module that builds day data objects) with `calendarDay/calendarDay.js` (the LWC component that renders a day cell). They have the same filename in different directories and serve completely different purposes.

3. **What looks like it should be refactored but should NOT be:** The event bubbling chain (part → day → week → calendar) where each level just creates a new CustomEvent and dispatches it upward. It looks like boilerplate that could be eliminated with `composed: true, bubbles: true`. But DO NOT change this — the intermediate components sometimes transform the event detail (e.g., `calendar.handlePartDoubleClick` aggregates selected IDs), and the explicit bubbling gives each layer a hook point for future logic.

### 7. DO NOT TOUCH LIST

- Do NOT refactor the event bubbling chain (part → day → week → calendar) — it's intentional
- Do NOT remove the `period` @api property from `calendarPart.js` — see the "Do not remove" comment about browser caching
- Do NOT rename `calendarDay.js` in the `calendar/` folder without updating all imports across the project
- Do NOT use `composed: true` on CustomEvents — the explicit re-dispatch pattern is deliberate
- Do NOT change the `calendarData` setter API — it's the public contract
- Do NOT delete files — move to `archived_files/` per user rules
- Do NOT deploy files other than the ones being directly modified
- Preserve the existing test patterns (createElement, afterEach cleanup, Promise.resolve().then())
- Ask before introducing new npm packages or Salesforce dependencies

### 8. CONFIDENCE & FRESHNESS

| Section | Confidence | Notes |
|---------|-----------|-------|
| 1. Project Identity | ✅ HIGH | Verified from checklist and codebase |
| 2. Current State | ✅ HIGH | Every file read this session |
| 3. Architecture | ✅ HIGH | Full codebase read + graph indexed |
| 4. Recent Work | ✅ HIGH | Just happened |
| 5. Risk Areas | ⚠️ MEDIUM | Edge cases identified from code reading but not tested |
| 6. Design Philosophy | ✅ HIGH | Derived from full code analysis |
| 7. Do Not Touch | ✅ HIGH | Based on code comments and structural analysis |
