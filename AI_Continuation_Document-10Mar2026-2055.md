# PROJECT CONTINUATION DOCUMENT

## Session 2 — March 10, 2026

### 1. PROJECT IDENTITY

- **Project Name:** Calendar 360
- **What This Project Is:** A reusable Salesforce Lightning Web Component calendar package (forked from `steinwinde/calendar`) supporting day, week, month, and year views with drag-and-drop, multi-select, and mobile layouts.
- **Primary Objective:** Modernize this LWC calendar to a credible 2026 standard across accessibility, i18n, API surface, code quality, and documentation — then add dynamic field-based color support.
- **Strategic Intent:** Make this a production-quality, OSS-ready calendar component that can be deployed into any Salesforce org with confidence — accessible, translatable, well-tested, and well-documented.
- **Hard Constraints:**
  - Salesforce LWC platform — no React/Vue/etc.
  - Must deploy via SFDX (`sf project deploy start`)
  - Only deploy files being directly worked on (per user's CLAUDE.md)
  - Never delete files — archive to `archived_files/` if removal needed (per user's CLAUDE.md)
  - Minimum 90% Apex code coverage (if Apex is added later)
  - The existing public API contract (`calendarData` setter on root component) must not break
  - Event bubbling chain (part → day → week → calendar) must NOT be refactored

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
  - **Phase 1 complete:** API 66.0, Custom Labels (10 labels), named constants, keyboard navigation (Enter/Space/ArrowLeft/ArrowRight/t), ARIA roles (grid/row/gridcell/columnheader/button), focus-visible styles, GitHub Actions CI, comprehensive README
  - Jest tests: date functions, overlap calculator, calendar period, basic component rendering, + 6 new keyboard tests (all passing)
  - ESLint flat config, Prettier, Husky, lint-staged all configured

- **What is partially built:** Nothing in progress.

- **What is broken or blocked:**
  - 5 pre-existing test suites fail (13 tests) due to test data setup issues in the original forked codebase — NOT caused by any changes. These tests have bad mock data (undefined `day.highlight`, missing Date objects in `highlightedDays`, className assertions that don't match actual class composition).

- **What has NOT been started yet:**
  - **Dynamic field-based color support** — the user's next requested feature (see Section 4)
  - Phase 2 and Phase 3 of the modernization checklist
  - Fixing the 5 pre-existing broken test suites

### 3. ARCHITECTURE & TECHNICAL MAP

- **Tech stack:**
  - Salesforce LWC (target API 66.0)
  - Jest via `@salesforce/sfdx-lwc-jest@^7.0.2`
  - ESLint 9 with `@salesforce/eslint-config-lwc`
  - Prettier 3, Husky 9, lint-staged 16
  - GitHub Actions CI (lint + prettier + jest + coverage)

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
  force-app/main/default/labels/
  └── CustomLabels.labels-meta.xml  # 10 UI string labels
  force-app/test/jest-mocks/labels/ # Jest mocks for Custom Labels
  .github/workflows/ci.yml         # CI pipeline
  ```

- **Core logic flow:**
  1. Parent component sets `calendarData` on `<c-calendar>` (contains `date`, `durations`, `configuration`, `highlightedDays`)
  2. `calendar.js` sorts durations, runs `CalendarOverlapCalculator.arrange()` to compute `left`/`width` percentages
  3. `calendar.js` calls `populate()` which creates `CalendarPeriod` → builds `weeks[]` array
  4. `weeks[]` is passed to `<c-calendar-week>` components via template iteration
  5. Each week renders `<c-calendar-day>` components for its 7 days
  6. Each day renders `<c-calendar-part>` components for its events
  7. Events bubble up: part → day → week → calendar → parent

- **How event colors work today:**
  - Each duration has a `type` property: `'one'` | `'two'` | `'three'` | `'four'` | `'five'`
  - In `calendarPart.js` `classDivMain` getter (line ~107): `const typeClass = this.type;` — the type value becomes a CSS class name
  - In `calendarPart.css`: `div.one { background-color: #CFEBFE; }`, `div.two { background-color: goldenrod; }`, etc.
  - In `calendarYearDay.js` `classA` getter: maps type combinations to `highlighted-0` through `highlighted-6` CSS classes
  - In `calendarYearDay.css`: hardcoded colors for each highlighted class
  - **Limitation:** Only 5 predefined types with hardcoded colors. No way to pass arbitrary colors or map field values to colors.

- **Naming conventions:**
  - Component names: `calendar` prefix (calendarWeek, calendarDay, etc.)
  - Utility files: camelCase, co-located with their component
  - Event types: `one`, `two`, `three`, `four`, `five` map to CSS color classes
  - CSS classes: lowercase with hyphens
  - IMPORTANT: `calendarDay.js` in the `calendar/` folder is a utility module, NOT the `calendarDay` component

- **External dependencies:** None beyond Salesforce platform (`@salesforce/i18n/*`, `@salesforce/client/formFactor`)

### 4. RECENT WORK — WHAT JUST HAPPENED (HIGH PRIORITY)

- **What was worked on in this session:**
  1. Executed the complete Phase 1 Baseline Modernization plan (11 tasks, 51 steps)
  2. All 6 chunks completed: API upgrade, Custom Labels, magic number cleanup, keyboard/ARIA, CI, README
  3. User then requested a new feature: **dynamic field-based color support for calendar entries**

- **What decisions were made and WHY:**
  - **Phase 1 executed as-planned:** No deviations from the written plan. All changes additive, no breaking changes.
  - **Pre-existing test failures accepted:** 5 test suites (13 tests) were already failing before any changes. Verified by stashing changes and running tests on clean codebase. These are test data setup issues, not code bugs.
  - **Git branch:** Working on `feature/phase1-baseline-modernization` branch off `main`. All Phase 1 changes are uncommitted.

- **What changed in the system (Phase 1):**
  - All 6 `.js-meta.xml` files: apiVersion → 66.0
  - `calendar.js`: 10 Custom Label imports replace hardcoded strings; `adjustScrollTop` magic numbers → named constants; `handleKeydown` method added
  - `calendar.html`: tabindex, onkeydown, role="grid", aria-label, role="columnheader" added
  - `calendarMobile.html`: tabindex, onkeydown, role="columnheader" added
  - `calendarPart.html`: onkeydown, role="button", tabindex="0" added
  - `calendarPart.js`: `handleKeydown` method added; magic number → `REM_PER_HOUR`
  - `calendarPart.css`: focus-visible style added
  - `calendarPartUtils.js`: magic number → `HOUR_SCALE_FACTOR`
  - `calendarDay.js`: constants renamed to `HEIGHT_PER_HOUR`, `HEIGHT_DAY_FULL`, `HEIGHT_DAY_MONTH`; `connectedCallback` added for ARIA
  - `calendarWeek.js`: `connectedCallback` added for `role="row"`
  - `calendarWeek.css`: comment added to magic number
  - `calendar.css` / `calendarMobile.css`: comments added to magic numbers
  - `calendarYear.html`: `role="grid"` and `role="row"` added
  - `calendarYearDay.html`: onkeydown, tabindex, role="button" added
  - `calendarYearDay.js`: `handleKeydown` method added
  - `jest.config.js`: moduleNameMapper for Custom Label mocks
  - New files: `CustomLabels.labels-meta.xml`, 10 Jest mock files, 2 keyboard test files, `ci.yml`, rewritten `README.md`

- **What was discussed but NOT yet implemented:**
  - **Dynamic field-based color support** — the user wants to set calendar entry colors based on a field value rather than being locked into 5 predefined types. This is the next feature to build.

- **Open threads or unresolved questions:**
  - Phase 1 changes are all uncommitted on `feature/phase1-baseline-modernization` branch
  - The user was asked if they want to commit; they then requested the new color feature and this handoff instead
  - The 5 pre-existing test failures should be addressed (Phase 2 scope)
  - `calendarPart` has a `period` @api property with "Do not remove" comment — browser caching issue, needs Phase 2 investigation

### 5. WHAT COULD GO WRONG

- **Known bugs or issues:**
  - 5 pre-existing test suites fail (test data issues, not code bugs)
  - `href="javascript:void();"` in `calendarYearDay.html` is an anti-pattern (functional, Phase 2 cleanup)

- **Edge cases to watch for with the new color feature:**
  - LWC CSS is scoped and shadow DOM isolated — inline styles via `style` attribute work, but CSS custom properties need `::part()` or host styles
  - The `type` field currently does double duty: it's both a CSS class name AND a semantic identifier used in `calendarYearDay.js` to determine highlight combinations
  - Year view colors use a completely different system (`highlighted-0` through `highlighted-6` based on type combinations) — a dynamic color approach needs to handle this view too
  - The `classDivMain` getter concatenates `this.type` directly as a CSS class — if type is a hex color or arbitrary string, it will break CSS class naming

- **Technical debt or shortcuts taken:**
  - `tabindex="0"` on `<article>` element is unconventional but necessary (no other focusable container in desktop template)
  - ARIA roles set via `connectedCallback` + `setAttribute` because LWC doesn't support `role` attribute on host elements in templates

- **Assumptions being made that could be wrong:**
  - The dynamic color feature might need a `color` or `backgroundColor` property on durations rather than extending the `type` system
  - The parent component (consumer) is responsible for mapping field values → colors, not the calendar itself

### 6. HOW TO THINK ABOUT THIS PROJECT

1. **Core architectural pattern:** Component hierarchy with event bubbling. The root `calendar` component is the orchestrator — it owns the data, builds the view model, and re-dispatches child events. Child components are pure renderers. This was chosen because LWC's one-way data binding makes it natural, and it keeps the component reusable.

2. **Most common mistake a new person would make:** Trying to add a `color` CSS custom property at the `:host` level or via `lwc:spread` — LWC's shadow DOM scoping makes this tricky. The cleanest approach is inline `style` attributes on the event div, which already has a `styleDiv` getter in `calendarPart.js` that sets height, position, left, and width.

3. **What looks like it should be refactored but should NOT be:**
   - The event bubbling chain — it's intentional (see DO NOT TOUCH list)
   - The `type` property system — it works for the CSS class approach. The new color feature should ADD a `backgroundColor` path alongside `type`, not replace it. Some consumers will still want the simple type-based approach.

### 7. DO NOT TOUCH LIST

- Do NOT refactor the event bubbling chain (part → day → week → calendar)
- Do NOT remove the `period` @api property from `calendarPart.js` — browser caching workaround
- Do NOT rename `calendarDay.js` in the `calendar/` folder without updating all imports
- Do NOT use `composed: true` on CustomEvents
- Do NOT change the `calendarData` setter API contract
- Do NOT delete files — move to `archived_files/` per user rules
- Do NOT deploy files other than the ones being directly modified
- Preserve the existing test patterns (createElement, afterEach cleanup, Promise.resolve().then())
- Ask before introducing new npm packages or Salesforce dependencies
- Do NOT remove or replace the `type`-based color system — the new dynamic color feature should be additive

### 8. CONFIDENCE & FRESHNESS

| Section              | Confidence | Notes                                        |
| -------------------- | ---------- | -------------------------------------------- |
| 1. Project Identity  | ✅ HIGH    | Verified across 2 sessions                   |
| 2. Current State     | ✅ HIGH    | All changes made and tested this session     |
| 3. Architecture      | ✅ HIGH    | Full codebase read + graph indexed           |
| 4. Recent Work       | ✅ HIGH    | Just happened                                |
| 5. Risk Areas        | ✅ HIGH    | Color system analyzed in detail this session |
| 6. Design Philosophy | ✅ HIGH    | Confirmed across implementation              |
| 7. Do Not Touch      | ✅ HIGH    | Validated during Phase 1 execution           |
