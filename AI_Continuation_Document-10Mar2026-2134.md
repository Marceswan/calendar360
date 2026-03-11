# PROJECT CONTINUATION DOCUMENT

## Session 3 — March 10, 2026

### 1. PROJECT IDENTITY

- **Project Name:** Calendar 360
- **What This Project Is:** A reusable Salesforce Lightning Web Component calendar package (forked from `steinwinde/calendar`) supporting day, week, month, and year views with drag-and-drop, multi-select, and mobile layouts.
- **Primary Objective:** Add dynamic field-based color support — allow calendar entry colors to be driven by a configurable picklist field value looked up against a Custom Metadata Type, replacing the hardcoded 5-type CSS color system.
- **Strategic Intent:** Make this a production-quality, OSS-ready calendar component that can be deployed into any Salesforce org with confidence — accessible, translatable, well-tested, and well-documented. Dynamic colors are the next major feature after the Phase 1 baseline modernization.
- **Hard Constraints:**
  - Salesforce LWC platform — no React/Vue/etc.
  - Must deploy via SFDX (`sf project deploy start`)
  - Only deploy files being directly worked on (per user's CLAUDE.md)
  - Never delete files — archive to `archived_files/` if removal needed
  - Minimum 90% Apex code coverage
  - The existing public API contract (`calendarData` setter on root component) must not break
  - Event bubbling chain (part → day → week → calendar) must NOT be refactored
  - Deploy CMT + Apex BEFORE updated LWC components (deployment order constraint)

### 2. WHAT EXISTS RIGHT NOW

- **What is built and working:**
  - 6 LWC components: `calendar` (root), `calendarWeek`, `calendarDay`, `calendarPart`, `calendarYear`, `calendarYearDay`
  - 4 views: day, week, month, year — all rendering correctly
  - Drag-and-drop, click interactions, mobile touch swipe, overlap calculator
  - **Phase 1 complete (uncommitted):** API 66.0, 10 Custom Labels, named constants, keyboard navigation (Enter/Space/ArrowLeft/ArrowRight/t), ARIA roles, focus-visible styles, GitHub Actions CI, comprehensive README
  - ESLint flat config, Prettier, Husky, lint-staged all configured
  - Jest tests: date functions, overlap calculator, calendar period, basic component rendering, 6 keyboard tests (all passing)

- **What is partially built:** Nothing in progress — design and planning are complete, implementation has not started.

- **What is broken or blocked:**
  - 5 pre-existing test suites fail (13 tests) due to test data setup issues in the original forked codebase — NOT caused by any changes

- **What has NOT been started yet:**
  - **Dynamic field-based color support** — fully designed and planned, ready to execute (see Section 4)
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
  ├── calendarDay/            # Renders one day cell
  ├── calendarPart/           # Renders one event block
  │   ├── calendarPartScheduler.html # Alternate scheduler template
  │   ├── calendarPartUtils.js # Height calculation
  │   └── __tests__/
  ├── calendarYear/           # Year view (12 months in 3 rows of 4)
  │   ├── calendarYearUtils.js
  │   └── __tests__/
  └── calendarYearDay/        # Single day cell in year view
  force-app/main/default/labels/CustomLabels.labels-meta.xml
  force-app/test/jest-mocks/labels/  # Jest mocks for Custom Labels
  .github/workflows/ci.yml
  docs/superpowers/specs/2026-03-10-dynamic-color-support-design.md  # Approved design spec
  docs/superpowers/plans/2026-03-10-dynamic-color-support.md         # Implementation plan (reviewed)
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
  - In `calendarPart.js` `classDivMain` getter: `const typeClass = this.type;` — type becomes a CSS class name
  - In `calendarPart.css`: `div.one { background-color: #CFEBFE; }`, `div.two { background-color: goldenrod; }`, etc.
  - Year view uses completely different system: `classA` getter maps type combinations to `highlighted-0` through `highlighted-6` CSS gradient classes
  - **This is what the dynamic color feature replaces.**

- **Naming conventions:**
  - Component names: `calendar` prefix (calendarWeek, calendarDay, etc.)
  - Utility files: camelCase, co-located with their component
  - IMPORTANT: `calendarDay.js` in the `calendar/` folder is a utility module, NOT the `calendarDay` component

- **External dependencies:** None beyond Salesforce platform (`@salesforce/i18n/*`, `@salesforce/client/formFactor`)

### 4. RECENT WORK — WHAT JUST HAPPENED (HIGH PRIORITY)

- **What was worked on in this session:**
  1. Read the Session 2 continuation document to establish context
  2. Ran the full brainstorming skill to design the dynamic field-based color feature
  3. Had 7 clarifying Q&A exchanges with the user to nail down requirements
  4. Wrote and committed the approved design spec
  5. Wrote the full implementation plan (11 tasks, 5 chunks)
  6. Ran two code reviews — one on the spec, one on the plan — and fixed all issues found
  7. Committed both documents

- **What decisions were made and WHY:**
  - **Custom Metadata Type (`Calendar_Color__mdt`)** — admin-configurable without code changes. Has `Value__c` (lookup key, decoupled from DeveloperName for flexibility), `Background_Color__c`, and optional `Text_Color__c`
  - **Consumer specifies `colorField` in configuration** — the calendar doesn't assume which field to read. Maximum reusability.
  - **Text color auto-calculated via WCAG luminance when blank** — reduces admin burden, ensures accessibility
  - **Apex controller (`CalendarColorController`)** — standard Salesforce pattern for reading CMT. `@AuraEnabled(cacheable=true)` for wire cache. Adds Apex to a previously Apex-free project.
  - **Existing type colors (`one`–`five`) migrate into CMT as seed records** — unified system instead of two parallel color mechanisms
  - **Year view: color dots instead of gradients** — modern, clean, handles N colors without combinatorial explosion
  - **Computed getter for year day colors (not @api)** — simpler than the spec's proposed `@api colors` + explicit binding. Colors are embedded in `day.highlight.colors` by `markRelevantDays()`. Spec deviation documented in plan.
  - **CSS `div.one`–`div.five` classes removed** — replaced by inline styles from wire data. Brief unstyled flash on first render (<1s) is acceptable.
  - **Fallback chain:** colorField lookup → type-based CMT lookup → no color (transparent)

- **What changed in the system (this session):**
  - New file: `docs/superpowers/specs/2026-03-10-dynamic-color-support-design.md` (committed)
  - New file: `docs/superpowers/plans/2026-03-10-dynamic-color-support.md` (committed)
  - All Phase 1 changes from Session 2 remain uncommitted on the branch

- **What was discussed but NOT yet implemented:**
  - The entire dynamic color feature — design and plan are done, zero code written
  - Phase 1 changes are still uncommitted

- **Open threads or unresolved questions:**
  - Phase 1 changes should be committed before starting the color feature (clean baseline)
  - The Jest wire mock pattern (`emit()` vs `mockResolvedValue()`) depends on the `sfdx-lwc-jest` version — plan documents both approaches, implementer should verify which works
  - The `populateWithSavedDuration` utility passes duration objects by reference — documented as a fragility in the plan. If it ever copies/spreads, colors in day view will silently break.

### 5. WHAT COULD GO WRONG

- **Known bugs or issues:**
  - 5 pre-existing test suites fail (test data issues, not code bugs)
  - `href="javascript:void();"` in `calendarYearDay.html` is an anti-pattern (functional, Phase 2 cleanup)

- **Edge cases to watch for with the color feature:**
  - Wire adapter may resolve after `calendarData` setter runs — the `wiredColorMap` handler calls `this.populate()` to re-render when data arrives late
  - `calendarMobile.html` renders `c-calendar-year` separately from `calendar.html` — both need `color-map` attribute (addressed in plan Task 8 Step 5)
  - `calendarPartScheduler.html` uses same `styleDiv`/`classDivMain` getters — inherits color changes automatically, but was verified explicitly (plan Task 5)
  - Seed record `Value__c` values must exactly match consumer's `duration.type` values — mismatches result in unstyled events

- **Technical debt or shortcuts taken:**
  - `tabindex="0"` on `<article>` element is unconventional but necessary
  - ARIA roles set via `connectedCallback` + `setAttribute` because LWC doesn't support `role` on host elements
  - The `period` attribute is not explicitly bound from `calendarDay.html` to `c-calendar-part` — pre-existing gap, browser caching workaround

- **Assumptions being made that could be wrong:**
  - The `@wire` mock with simple `jest.fn()` export + `moduleNameMapper` will work with the current `sfdx-lwc-jest` version (plan documents fallback approach)
  - The brief unstyled flash before wire resolves is acceptable UX
  - Consumers currently use `'one'`–`'five'` as their type values (seed records match these)

### 6. HOW TO THINK ABOUT THIS PROJECT

1. **Core architectural pattern:** Component hierarchy with event bubbling. The root `calendar` component is the orchestrator — owns data, builds view model, re-dispatches child events. Child components are pure renderers. The new color feature adds a wire-based data source (`colorMap`) to the root, and threads resolved colors down through the existing chain via inline styles.

2. **Most common mistake a new person would make:** Forgetting that `calendar/calendarDay.js` is a UTILITY (data builder), not the `calendarDay` component. They live in different directories. The utility passes duration objects by reference into `day.dateTimes` — this is what makes colors flow without modifying the utility itself.

3. **What looks like it should be refactored but should NOT be:**
   - The event bubbling chain — intentional, matches LWC's one-way data binding
   - The `type` property system — it still works for scheduler button variants (`schedulerButtonVariant`/`schedulerButtonDisabled`) which are unrelated to colors. Don't remove `type`.
   - The `period` @api property on `calendarPart` with "Do not remove" comment — browser caching workaround

### 7. DO NOT TOUCH LIST

- Do NOT refactor the event bubbling chain (part → day → week → calendar)
- Do NOT remove the `period` @api property from `calendarPart.js` — browser caching workaround
- Do NOT rename `calendarDay.js` in the `calendar/` folder without updating all imports
- Do NOT use `composed: true` on CustomEvents
- Do NOT change the `calendarData` setter API contract (additive changes only)
- Do NOT delete files — move to `archived_files/` per user rules
- Do NOT deploy files other than the ones being directly modified
- Do NOT remove the `type` @api property — still used for scheduler button logic
- Preserve existing test patterns (createElement, afterEach cleanup, Promise.resolve().then())
- Ask before introducing new npm packages or Salesforce dependencies
- Follow the implementation plan at `docs/superpowers/plans/2026-03-10-dynamic-color-support.md` — it has been reviewed and all issues fixed

### 8. CONFIDENCE & FRESHNESS

| Section              | Confidence | Notes                                               |
| -------------------- | ---------- | --------------------------------------------------- |
| 1. Project Identity  | ✅ HIGH    | Verified across 3 sessions                          |
| 2. Current State     | ✅ HIGH    | All confirmed this session                          |
| 3. Architecture      | ✅ HIGH    | Full codebase read + graph indexed (1095 nodes)     |
| 4. Recent Work       | ✅ HIGH    | Just happened — design + plan created and committed |
| 5. Risk Areas        | ✅ HIGH    | Two code reviews identified and resolved 8 issues   |
| 6. Design Philosophy | ✅ HIGH    | Confirmed across 3 sessions                         |
| 7. Do Not Touch      | ✅ HIGH    | Validated during Phase 1 + color feature design     |
