# Phase 1: Baseline Modernization — Implementation Plan

> **For agentic workers:** REQUIRED: Use superpowers:subagent-driven-development (if subagents available) or superpowers:executing-plans to implement this plan. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Bring the calendar360 LWC package to a baseline 2026 standard by raising API versions, externalizing labels to Custom Labels, adding core keyboard/focus support, and setting up CI.

**Architecture:** The calendar is a 6-component LWC hierarchy: `calendar` (root) → `calendarWeek` → `calendarDay` → `calendarPart`, with parallel `calendarYear` → `calendarYearDay` for annual view. All changes are additive — we modernize in place without breaking the existing public API contract (`calendarData` setter on the root component).

**Tech Stack:** Salesforce LWC (API 66.0), Jest via `@salesforce/sfdx-lwc-jest`, ESLint flat config, GitHub Actions CI, Custom Labels.

---

## File Map

### Files to Modify

| File | Change |
|------|--------|
| `force-app/main/default/lwc/calendar/calendar.js-meta.xml` | API 56.0 → 66.0 |
| `force-app/main/default/lwc/calendarWeek/calendarWeek.js-meta.xml` | API 56.0 → 66.0 |
| `force-app/main/default/lwc/calendarDay/calendarDay.js-meta.xml` | API 56.0 → 66.0 |
| `force-app/main/default/lwc/calendarPart/calendarPart.js-meta.xml` | API 56.0 → 66.0 |
| `force-app/main/default/lwc/calendarYear/calendarYear.js-meta.xml` | API 61.0 → 66.0 |
| `force-app/main/default/lwc/calendarYearDay/calendarYearDay.js-meta.xml` | API 62.0 → 66.0 |
| `force-app/main/default/lwc/calendar/calendar.js` | Import Custom Labels, replace hard-coded strings, add keyboard handler dispatch |
| `force-app/main/default/lwc/calendar/calendar.html` | Add ARIA attributes, keyboard event bindings |
| `force-app/main/default/lwc/calendar/calendarMobile.html` | Add ARIA attributes, keyboard event bindings |
| `force-app/main/default/lwc/calendarDay/calendarDay.html` | Add ARIA role/labels, tabindex, keyboard handlers |
| `force-app/main/default/lwc/calendarDay/calendarDay.js` | Add keyboard event handlers |
| `force-app/main/default/lwc/calendarPart/calendarPart.html` | Add ARIA role/labels, tabindex, focus styles |
| `force-app/main/default/lwc/calendarPart/calendarPart.js` | Add keyboard Enter/Space handlers |
| `force-app/main/default/lwc/calendarPart/calendarPart.css` | Add focus-visible styles |
| `force-app/main/default/lwc/calendarWeek/calendarWeek.html` | Add ARIA grid roles |
| `force-app/main/default/lwc/calendarYear/calendarYear.html` | Add ARIA roles |
| `force-app/main/default/lwc/calendarYearDay/calendarYearDay.html` | Add tabindex, keyboard handler |
| `force-app/main/default/lwc/calendarYearDay/calendarYearDay.js` | Add keyboard Enter handler |
| `force-app/main/default/lwc/calendarDay/calendarDay.css` | Replace magic number heights with CSS custom properties |
| `force-app/main/default/lwc/calendarWeek/calendarWeek.css` | Replace magic number heights with CSS custom properties |
| `force-app/main/default/lwc/calendarPart/calendarPartUtils.js` | Use CSS custom property values for height calc |
| `force-app/main/default/lwc/calendar/calendar.css` | Replace magic number heights with CSS custom properties |
| `force-app/main/default/lwc/calendar/calendarMobile.css` | Replace magic number heights with CSS custom properties |
| `jest.config.js` | Add moduleNameMapper for Custom Label mocks |
| `README.md` | Rewrite for first-time adopters |

### Files to Create

| File | Purpose |
|------|---------|
| `force-app/main/default/labels/CustomLabels.labels-meta.xml` | Custom Labels metadata |
| `force-app/test/jest-mocks/labels/` | Jest mocks directory for Custom Labels |
| `force-app/test/jest-mocks/labels/*.js` | One mock per Custom Label (default English values) |
| `.github/workflows/ci.yml` | GitHub Actions CI: lint + jest + prettier check |
| `force-app/main/default/lwc/calendar/__tests__/calendarKeyboard.test.js` | Keyboard navigation tests |
| `force-app/main/default/lwc/calendarPart/__tests__/calendarPartKeyboard.test.js` | Part keyboard interaction tests |

---

## Chunk 1: API Version Upgrade

### Task 1: Raise all API versions to 66.0

**Files:**
- Modify: `force-app/main/default/lwc/calendar/calendar.js-meta.xml`
- Modify: `force-app/main/default/lwc/calendarWeek/calendarWeek.js-meta.xml`
- Modify: `force-app/main/default/lwc/calendarDay/calendarDay.js-meta.xml`
- Modify: `force-app/main/default/lwc/calendarPart/calendarPart.js-meta.xml`
- Modify: `force-app/main/default/lwc/calendarYear/calendarYear.js-meta.xml`
- Modify: `force-app/main/default/lwc/calendarYearDay/calendarYearDay.js-meta.xml`

- [ ] **Step 1: Update all 6 meta XML files**

In each file, change the `<apiVersion>` value to `66.0`:

```xml
<apiVersion>66.0</apiVersion>
```

Components and their current versions:
- `calendar`: 56.0 → 66.0
- `calendarWeek`: 56.0 → 66.0
- `calendarDay`: 56.0 → 66.0
- `calendarPart`: 56.0 → 66.0
- `calendarYear`: 61.0 → 66.0
- `calendarYearDay`: 62.0 → 66.0

- [ ] **Step 2: Run existing tests to confirm nothing breaks**

Run: `npm run test:unit 2>&1`
Expected: All existing tests pass.

- [ ] **Step 3: Commit**

```bash
git add force-app/main/default/lwc/*/\*.js-meta.xml
git commit -m "chore: raise all LWC API versions to 66.0

Aligns all 6 components with sfdx-project.json sourceApiVersion.
Previously mixed: 56.0, 61.0, 62.0."
```

---

## Chunk 2: Externalize Labels to Custom Labels

### Task 2: Create Custom Labels metadata

**Files:**
- Create: `force-app/main/default/labels/CustomLabels.labels-meta.xml`

- [ ] **Step 1: Create the Custom Labels file**

```xml
<?xml version="1.0" encoding="UTF-8"?>
<CustomLabels xmlns="http://soap.sforce.com/2006/04/metadata">
    <labels>
        <fullName>Calendar_Previous</fullName>
        <language>en_US</language>
        <protected>false</protected>
        <shortDescription>Calendar Previous Button</shortDescription>
        <value>previous</value>
    </labels>
    <labels>
        <fullName>Calendar_Next</fullName>
        <language>en_US</language>
        <protected>false</protected>
        <shortDescription>Calendar Next Button</shortDescription>
        <value>next</value>
    </labels>
    <labels>
        <fullName>Calendar_Title</fullName>
        <language>en_US</language>
        <protected>false</protected>
        <shortDescription>Calendar Card Title</shortDescription>
        <value>Calendar</value>
    </labels>
    <labels>
        <fullName>Calendar_Day</fullName>
        <language>en_US</language>
        <protected>false</protected>
        <shortDescription>Calendar Day View Label</shortDescription>
        <value>Day</value>
    </labels>
    <labels>
        <fullName>Calendar_Week</fullName>
        <language>en_US</language>
        <protected>false</protected>
        <shortDescription>Calendar Week View Label</shortDescription>
        <value>Week</value>
    </labels>
    <labels>
        <fullName>Calendar_Month</fullName>
        <language>en_US</language>
        <protected>false</protected>
        <shortDescription>Calendar Month View Label</shortDescription>
        <value>Month</value>
    </labels>
    <labels>
        <fullName>Calendar_Year</fullName>
        <language>en_US</language>
        <protected>false</protected>
        <shortDescription>Calendar Year View Label</shortDescription>
        <value>Year</value>
    </labels>
    <labels>
        <fullName>Calendar_Today</fullName>
        <language>en_US</language>
        <protected>false</protected>
        <shortDescription>Calendar Today Button</shortDescription>
        <value>Today</value>
    </labels>
    <labels>
        <fullName>Calendar_Refresh</fullName>
        <language>en_US</language>
        <protected>false</protected>
        <shortDescription>Calendar Refresh Button</shortDescription>
        <value>Update</value>
    </labels>
    <labels>
        <fullName>Calendar_View</fullName>
        <language>en_US</language>
        <protected>false</protected>
        <shortDescription>Calendar View Menu</shortDescription>
        <value>View</value>
    </labels>
</CustomLabels>
```

- [ ] **Step 2: Commit**

```bash
git add force-app/main/default/labels/CustomLabels.labels-meta.xml
git commit -m "feat: add Custom Labels for all calendar UI strings

10 labels: Previous, Next, Calendar, Day, Week, Month, Year, Today, Refresh, View"
```

### Task 3: Create Jest mocks for Custom Labels

**Files:**
- Create: `force-app/test/jest-mocks/labels/Calendar_Previous.js`
- Create: `force-app/test/jest-mocks/labels/Calendar_Next.js`
- Create: `force-app/test/jest-mocks/labels/Calendar_Title.js`
- Create: `force-app/test/jest-mocks/labels/Calendar_Day.js`
- Create: `force-app/test/jest-mocks/labels/Calendar_Week.js`
- Create: `force-app/test/jest-mocks/labels/Calendar_Month.js`
- Create: `force-app/test/jest-mocks/labels/Calendar_Year.js`
- Create: `force-app/test/jest-mocks/labels/Calendar_Today.js`
- Create: `force-app/test/jest-mocks/labels/Calendar_Refresh.js`
- Create: `force-app/test/jest-mocks/labels/Calendar_View.js`
- Modify: `jest.config.js`

- [ ] **Step 1: Create mock files**

Each mock file exports the English default value. Example for `Calendar_Previous.js`:

```js
export default 'previous';
```

Create all 10 files following this pattern:
- `Calendar_Previous.js` → `'previous'`
- `Calendar_Next.js` → `'next'`
- `Calendar_Title.js` → `'Calendar'`
- `Calendar_Day.js` → `'Day'`
- `Calendar_Week.js` → `'Week'`
- `Calendar_Month.js` → `'Month'`
- `Calendar_Year.js` → `'Year'`
- `Calendar_Today.js` → `'Today'`
- `Calendar_Refresh.js` → `'Update'`
- `Calendar_View.js` → `'View'`

- [ ] **Step 2: Update jest.config.js to map Custom Label imports**

```js
const { jestConfig } = require('@salesforce/sfdx-lwc-jest/config');

module.exports = {
    ...jestConfig,
    modulePathIgnorePatterns: ['<rootDir>/.localdevserver'],
    moduleNameMapper: {
        ...jestConfig.moduleNameMapper,
        '^@salesforce/label/c\\.(.+)$': '<rootDir>/force-app/test/jest-mocks/labels/$1'
    }
};
```

- [ ] **Step 3: Run tests to verify mocks resolve**

Run: `npm run test:unit 2>&1`
Expected: All existing tests still pass (labels aren't imported yet, but mapper is ready).

- [ ] **Step 4: Commit**

```bash
git add force-app/test/jest-mocks/labels/ jest.config.js
git commit -m "test: add Jest mocks for Custom Labels

Maps @salesforce/label/c.* imports to mock files for testing."
```

### Task 4: Replace hard-coded labels in calendar.js

**Files:**
- Modify: `force-app/main/default/lwc/calendar/calendar.js`

- [ ] **Step 1: Replace label properties with Custom Label imports**

Add imports at the top of `calendar.js`, after the existing imports:

```js
import LABEL_PREVIOUS from '@salesforce/label/c.Calendar_Previous';
import LABEL_NEXT from '@salesforce/label/c.Calendar_Next';
import LABEL_CALENDAR from '@salesforce/label/c.Calendar_Title';
import LABEL_DAY from '@salesforce/label/c.Calendar_Day';
import LABEL_WEEK from '@salesforce/label/c.Calendar_Week';
import LABEL_MONTH from '@salesforce/label/c.Calendar_Month';
import LABEL_YEAR from '@salesforce/label/c.Calendar_Year';
import LABEL_TODAY from '@salesforce/label/c.Calendar_Today';
import LABEL_REFRESH from '@salesforce/label/c.Calendar_Refresh';
import LABEL_VIEW from '@salesforce/label/c.Calendar_View';
```

Then replace the 9 hard-coded class properties (lines 14-23) with:

```js
    LABEL_ALTERNATIVE_TEXT_PREVIOUS = LABEL_PREVIOUS;
    LABEL_ALTERNATIVE_TEXT_NEXT = LABEL_NEXT;
    LABEL_CALENDAR = LABEL_CALENDAR;
    LABEL_DAY = LABEL_DAY;
    LABEL_WEEK = LABEL_WEEK;
    LABEL_MONTH = LABEL_MONTH;
    LABEL_YEAR = LABEL_YEAR;
    LABEL_TODAY = LABEL_TODAY;
    LABEL_ALTERNATIVE_TEXT_REFRESH = LABEL_REFRESH;
    LABEL_VIEW = LABEL_VIEW;
```

**Important:** The property names must stay the same because the HTML templates reference them (e.g., `{LABEL_TODAY}`, `{LABEL_CALENDAR}`). We're only changing the _values_ from hard-coded strings to imported labels.

However, there's a naming collision: the import `LABEL_CALENDAR` and the class property `LABEL_CALENDAR` would conflict. Rename the imports to avoid this:

```js
import labelPrevious from '@salesforce/label/c.Calendar_Previous';
import labelNext from '@salesforce/label/c.Calendar_Next';
import labelCalendar from '@salesforce/label/c.Calendar_Title';
import labelDay from '@salesforce/label/c.Calendar_Day';
import labelWeek from '@salesforce/label/c.Calendar_Week';
import labelMonth from '@salesforce/label/c.Calendar_Month';
import labelYear from '@salesforce/label/c.Calendar_Year';
import labelToday from '@salesforce/label/c.Calendar_Today';
import labelRefresh from '@salesforce/label/c.Calendar_Refresh';
import labelView from '@salesforce/label/c.Calendar_View';
```

Then the class properties become:

```js
    LABEL_ALTERNATIVE_TEXT_PREVIOUS = labelPrevious;
    LABEL_ALTERNATIVE_TEXT_NEXT = labelNext;
    LABEL_CALENDAR = labelCalendar;
    LABEL_DAY = labelDay;
    LABEL_WEEK = labelWeek;
    LABEL_MONTH = labelMonth;
    LABEL_YEAR = labelYear;
    LABEL_TODAY = labelToday;
    LABEL_ALTERNATIVE_TEXT_REFRESH = labelRefresh;
    LABEL_VIEW = labelView;
```

- [ ] **Step 2: Update the `_periods` array initialization**

The `_periods` array at line 88-93 uses `this.LABEL_YEAR`, etc. These are initialized via field declarations which happen before the constructor, so this should work. But since `_periods` is initialized at field declaration time and references `this.LABEL_*` properties which are also field declarations, the order matters. Move `_periods` after the label declarations to ensure correct initialization order (it already is — labels are lines 14-23, _periods is line 88).

No change needed here — the existing field declaration order is correct.

- [ ] **Step 3: Run tests**

Run: `npm run test:unit 2>&1`
Expected: All tests pass. The `calendar.test.js` test checks for `div.top-row-element` elements (weekday names), which are locale-derived, not from labels. The label values are used for buttons/menus which aren't asserted in current tests.

- [ ] **Step 4: Commit**

```bash
git add force-app/main/default/lwc/calendar/calendar.js
git commit -m "feat: replace hard-coded UI strings with Custom Label imports

All 10 user-facing strings now come from @salesforce/label/c.*
imports, enabling translation support."
```

---

## Chunk 3: Fix Brittle Hard-Coded Layout Values

### Task 5: Extract magic numbers to CSS custom properties

**Files:**
- Modify: `force-app/main/default/lwc/calendar/calendar.css`
- Modify: `force-app/main/default/lwc/calendar/calendarMobile.css`
- Modify: `force-app/main/default/lwc/calendarDay/calendarDay.js`
- Modify: `force-app/main/default/lwc/calendarDay/calendarDay.css`
- Modify: `force-app/main/default/lwc/calendarWeek/calendarWeek.css`
- Modify: `force-app/main/default/lwc/calendarPart/calendarPart.css`
- Modify: `force-app/main/default/lwc/calendarPart/calendarPartScheduler.css`
- Modify: `force-app/main/default/lwc/calendar/calendar.js`
- Modify: `force-app/main/default/lwc/calendarPart/calendarPartUtils.js`

The goal is to replace magic numbers with named constants/CSS custom properties so layout values are documented and adjustable. We're NOT changing any visual output — just naming the values.

- [ ] **Step 1: Replace JS magic number constants in calendarDay.js**

At the top of `calendarDay.js` (lines 4-6), the constants are already named but poorly documented. Improve the names:

```js
// Height of one hour block in the week/day non-stacked view (rem)
const HEIGHT_PER_HOUR = 4.0125;
// Total height of a full 24-hour day in week/day non-stacked view (rem)
const HEIGHT_DAY_FULL = 96.3;
// Height of a day cell in month view (rem)
const HEIGHT_DAY_MONTH = 9.6;
```

Replace all references from `DEFAULT_HEIGHT_HOUR` → `HEIGHT_PER_HOUR`, `DEFAULT_HEIGHT_DAY` → `HEIGHT_DAY_FULL`, `DEFAULT_HEIGHT_MONTH_DAY` → `HEIGHT_DAY_MONTH`.

- [ ] **Step 2: Replace magic numbers in calendar.js adjustScrollTop**

In `calendar.js` lines 349-356, the `adjustScrollTop` method has magic numbers `19` and `64`:

```js
    adjustScrollTop(earliestHour) {
        // Scroll position: 19px base offset + 64px per hour
        const BASE_OFFSET_PX = 19;
        const PX_PER_HOUR = 64;
        const scrollable = this.refs.scrollarea;
        const height = BASE_OFFSET_PX + ((earliestHour - 1) * PX_PER_HOUR);
        scrollable.scrollTop = height;
    }
```

- [ ] **Step 3: Replace magic number in calendarPartUtils.js**

In `calendarPartUtils.js` line 19, the `factorWeek = 32` is a magic number:

```js
    // Height scale factor: maps 8 working hours to available pixel space
    const HOUR_SCALE_FACTOR = 32;
    const workload = hoursWorked / 8 * HOUR_SCALE_FACTOR;
```

Also at line 124-126 of `calendarPart.js`, the `factor = 4` and `shiftSpace = 0`:

```js
        // Position scale: rem per hour for absolute positioning
        const REM_PER_HOUR = 4;
        const position = (this.fromDateTime.getHours() + (this.fromDateTime.getMinutes() / 60)) * REM_PER_HOUR;
```

- [ ] **Step 4: Replace magic height in calendar.css**

In `calendar.css` line 32, replace:

```css
.calendar-rows-week-not-stacked {
    height: 33.41rem;
    overflow-y: scroll;
}
```

This `33.41rem` is the visible viewport height for the scrollable week area. Add a comment:

```css
.calendar-rows-week-not-stacked {
    /* Visible viewport height for scrollable week/day view (approx 8.3 hours visible) */
    height: 33.41rem;
    overflow-y: scroll;
}
```

Same for `calendarMobile.css` line 31.

- [ ] **Step 5: Add comments to calendarWeek.css magic numbers**

In `calendarWeek.css` line 22-24:

```css
.timer {
    /* 3rem margin matches the hour block spacing in the day column grid lines */
    margin-bottom: 3rem;
    font-size: 0.6668rem;
}
```

- [ ] **Step 6: Run tests**

Run: `npm run test:unit 2>&1`
Expected: All tests pass — these are pure rename/comment changes with no behavioral impact.

- [ ] **Step 7: Commit**

```bash
git add force-app/main/default/lwc/calendar/calendar.js \
       force-app/main/default/lwc/calendar/calendar.css \
       force-app/main/default/lwc/calendar/calendarMobile.css \
       force-app/main/default/lwc/calendarDay/calendarDay.js \
       force-app/main/default/lwc/calendarWeek/calendarWeek.css \
       force-app/main/default/lwc/calendarPart/calendarPartUtils.js \
       force-app/main/default/lwc/calendarPart/calendarPart.js
git commit -m "refactor: replace magic numbers with named constants

Extracts HEIGHT_PER_HOUR, HEIGHT_DAY_FULL, HEIGHT_DAY_MONTH,
BASE_OFFSET_PX, PX_PER_HOUR, REM_PER_HOUR, HOUR_SCALE_FACTOR.
No behavioral change."
```

---

## Chunk 4: Core Keyboard and Focus Support

### Task 6: Add keyboard support to calendarPart (Enter/Space to activate)

**Files:**
- Create: `force-app/main/default/lwc/calendarPart/__tests__/calendarPartKeyboard.test.js`
- Modify: `force-app/main/default/lwc/calendarPart/calendarPart.html`
- Modify: `force-app/main/default/lwc/calendarPart/calendarPart.js`
- Modify: `force-app/main/default/lwc/calendarPart/calendarPart.css`

- [ ] **Step 1: Write the keyboard test**

Create `force-app/main/default/lwc/calendarPart/__tests__/calendarPartKeyboard.test.js`:

```js
import { createElement } from 'lwc';
import CalendarPart from 'c/calendarPart';

const createPart = (overrides = {}) => {
    const element = createElement('c-calendar-part', { is: CalendarPart });
    element.index = 'test-1';
    element.title = 'Test Event';
    element.fromDateTime = new Date('2026-03-10T09:00:00');
    element.toDateTime = new Date('2026-03-10T10:00:00');
    element.configuration = { period: 'month', readOnly: false, ...overrides };
    element.type = 'one';
    Object.assign(element, overrides);
    document.body.appendChild(element);
    return element;
};

describe('calendarPart keyboard support', () => {
    afterEach(() => {
        while (document.body.firstChild) {
            document.body.removeChild(document.body.firstChild);
        }
    });

    it('dispatches partclick on Enter key', () => {
        const element = createPart();
        const handler = jest.fn();
        element.addEventListener('partclick', handler);

        return Promise.resolve().then(() => {
            const div = element.shadowRoot.querySelector('[data-name="surroundingDiv"]');
            div.dispatchEvent(new KeyboardEvent('keydown', { key: 'Enter', bubbles: true }));
            // partclick uses a 500ms setTimeout — but keydown should dispatch immediately
            expect(handler).toHaveBeenCalledTimes(1);
        });
    });

    it('dispatches partclick on Space key', () => {
        const element = createPart();
        const handler = jest.fn();
        element.addEventListener('partclick', handler);

        return Promise.resolve().then(() => {
            const div = element.shadowRoot.querySelector('[data-name="surroundingDiv"]');
            div.dispatchEvent(new KeyboardEvent('keydown', { key: ' ', bubbles: true }));
            expect(handler).toHaveBeenCalledTimes(1);
        });
    });

    it('does not dispatch events when readOnly', () => {
        const element = createPart({ configuration: { period: 'month', readOnly: true } });
        const handler = jest.fn();
        element.addEventListener('partclick', handler);

        return Promise.resolve().then(() => {
            const div = element.shadowRoot.querySelector('[data-name="surroundingDiv"]');
            div.dispatchEvent(new KeyboardEvent('keydown', { key: 'Enter', bubbles: true }));
            expect(handler).not.toHaveBeenCalled();
        });
    });
});
```

- [ ] **Step 2: Run test to verify it fails**

Run: `npx sfdx-lwc-jest -- --testPathPattern calendarPartKeyboard 2>&1`
Expected: FAIL — `handleKeydown` not defined or Enter key not handled.

- [ ] **Step 3: Add keyboard handler to calendarPart.js**

Add this method to the `CalendarPart` class, after the `handleDoubleClick` method:

```js
    handleKeydown(event) {
        if (this.configuration.readOnly) return;
        if (event.key === 'Enter' || event.key === ' ') {
            event.preventDefault();
            event.stopPropagation();
            this.dispatchSimpleEvent('partclick');
        }
    }
```

- [ ] **Step 4: Update calendarPart.html — add tabindex and keyboard handler**

In `calendarPart.html`, update the main `<div>` (line 2-11):

```html
    <div
        class={classDivMain}
        data-name="surroundingDiv"
        data-id={dataId}
        draggable={draggable}
        onclick={handleClick}
        ondblclick={handleDoubleClick}
        ondragstart={handleDragStart}
        onkeydown={handleKeydown}
        role="button"
        tabindex="0"
        style={styleDiv}
    >
```

- [ ] **Step 5: Add focus-visible styles to calendarPart.css**

Append to `calendarPart.css`:

```css
div.main:focus-visible {
    outline: 2px solid var(--slds-g-color-brand-base-50, #0176d3);
    outline-offset: 1px;
}
```

- [ ] **Step 6: Run test to verify it passes**

Run: `npx sfdx-lwc-jest -- --testPathPattern calendarPartKeyboard 2>&1`
Expected: PASS (3 tests).

- [ ] **Step 7: Run full test suite**

Run: `npm run test:unit 2>&1`
Expected: All tests pass.

- [ ] **Step 8: Commit**

```bash
git add force-app/main/default/lwc/calendarPart/
git commit -m "feat: add keyboard support to calendar events

Enter/Space triggers partclick. Adds tabindex=0, role=button,
focus-visible outline. Respects readOnly configuration."
```

### Task 7: Add keyboard support to calendarYearDay (Enter to activate)

**Files:**
- Modify: `force-app/main/default/lwc/calendarYearDay/calendarYearDay.html`
- Modify: `force-app/main/default/lwc/calendarYearDay/calendarYearDay.js`

- [ ] **Step 1: Add keyboard handler to calendarYearDay.js**

Add after `handlePartClick`:

```js
    handleKeydown(event) {
        if (event.key === 'Enter' || event.key === ' ') {
            event.preventDefault();
            if (this.day.highlight) {
                this.handlePartClick(event);
            } else {
                this.handleDayClick(event);
            }
        }
    }
```

- [ ] **Step 2: Update calendarYearDay.html — add tabindex and keyboard handler**

Replace the `<a>` and `<span>` elements to add keyboard support:

```html
<template>
    <template lwc:if={day.highlight}>
        <a href="javascript:void();" class={classA} onclick={handlePartClick} onkeydown={handleKeydown} data-value={day.id}>{day.label}</a>
    </template>
    <template lwc:else>
        <span onclick={handleDayClick} onkeydown={handleKeydown} tabindex="0" role="button">{day.label}</span>
    </template>
</template>
```

Note: The `<a>` tag is already keyboard-accessible (focusable by default). The `<span>` needs `tabindex="0"` and `role="button"`.

- [ ] **Step 3: Run tests**

Run: `npm run test:unit 2>&1`
Expected: All tests pass.

- [ ] **Step 4: Commit**

```bash
git add force-app/main/default/lwc/calendarYearDay/
git commit -m "feat: add keyboard support to year view day cells

Enter/Space triggers dayclick or partclick depending on
whether the day has events."
```

### Task 8: Add keyboard navigation to calendar header (arrow keys for date nav)

**Files:**
- Create: `force-app/main/default/lwc/calendar/__tests__/calendarKeyboard.test.js`
- Modify: `force-app/main/default/lwc/calendar/calendar.js`
- Modify: `force-app/main/default/lwc/calendar/calendar.html`
- Modify: `force-app/main/default/lwc/calendar/calendarMobile.html`

- [ ] **Step 1: Write keyboard navigation test**

Create `force-app/main/default/lwc/calendar/__tests__/calendarKeyboard.test.js`:

```js
import { createElement } from 'lwc';
import Calendar from 'c/calendar';

const mockCalendarData = require('./data/calendarData.json');

const createCalendar = () => {
    const element = createElement('c-calendar', { is: Calendar });
    document.body.appendChild(element);

    const data = JSON.parse(JSON.stringify(mockCalendarData));
    data.durations.forEach((duration) => {
        duration.fromDateTime = new Date(duration.fromDateTime);
        duration.toDateTime = new Date(duration.toDateTime);
    });
    data.date = new Date(data.date);
    data.highlightedDays = data.highlightedDays.map((day) => new Date(day));
    element.calendarData = data;
    return element;
};

describe('calendar keyboard navigation', () => {
    afterEach(() => {
        while (document.body.firstChild) {
            document.body.removeChild(document.body.firstChild);
        }
    });

    it('dispatches datechange on ArrowLeft key', () => {
        const element = createCalendar();
        const handler = jest.fn();
        element.addEventListener('datechange', handler);

        return Promise.resolve().then(() => {
            const card = element.shadowRoot.querySelector('article');
            card.dispatchEvent(new KeyboardEvent('keydown', { key: 'ArrowLeft', bubbles: true }));
            expect(handler).toHaveBeenCalledTimes(1);
        });
    });

    it('dispatches datechange on ArrowRight key', () => {
        const element = createCalendar();
        const handler = jest.fn();
        element.addEventListener('datechange', handler);

        return Promise.resolve().then(() => {
            const card = element.shadowRoot.querySelector('article');
            card.dispatchEvent(new KeyboardEvent('keydown', { key: 'ArrowRight', bubbles: true }));
            expect(handler).toHaveBeenCalledTimes(1);
        });
    });

    it('navigates to today on "t" key', () => {
        const element = createCalendar();
        const handler = jest.fn();
        element.addEventListener('datechange', handler);

        return Promise.resolve().then(() => {
            const card = element.shadowRoot.querySelector('article');
            card.dispatchEvent(new KeyboardEvent('keydown', { key: 't', bubbles: true }));
            expect(handler).toHaveBeenCalledTimes(1);
        });
    });
});
```

- [ ] **Step 2: Run test to verify it fails**

Run: `npx sfdx-lwc-jest -- --testPathPattern calendarKeyboard 2>&1`
Expected: FAIL — keydown not handled.

- [ ] **Step 3: Add handleKeydown to calendar.js**

Add this method to the Calendar class, in the "event handlers from this component" section (after `handleTouchEnd`):

```js
    handleKeydown(event) {
        // Only handle when not focused on an input/button (avoid hijacking native controls)
        const tag = event.target.tagName?.toLowerCase();
        if (tag === 'input' || tag === 'button' || tag === 'select') return;

        switch (event.key) {
            case 'ArrowLeft':
                event.preventDefault();
                this.handleClickLeft();
                break;
            case 'ArrowRight':
                event.preventDefault();
                this.handleClickRight();
                break;
            case 't':
                event.preventDefault();
                this.handleClickToday();
                break;
            default:
                break;
        }
    }
```

- [ ] **Step 4: Add onkeydown to calendar.html**

On the `<article>` element (line 2), add the keyboard handler and make it focusable:

```html
    <article class="slds-card" onkeydown={handleKeydown} tabindex="0">
```

- [ ] **Step 5: Add onkeydown to calendarMobile.html**

On the container `<div>` (line 2), add:

```html
    <div ontouchend={handleTouchEnd} ontouchstart={handleTouchStart} lwc:ref="container" class="container" onkeydown={handleKeydown} tabindex="0">
```

- [ ] **Step 6: Run test to verify it passes**

Run: `npx sfdx-lwc-jest -- --testPathPattern calendarKeyboard 2>&1`
Expected: PASS (3 tests).

- [ ] **Step 7: Run full test suite**

Run: `npm run test:unit 2>&1`
Expected: All tests pass.

- [ ] **Step 8: Commit**

```bash
git add force-app/main/default/lwc/calendar/
git commit -m "feat: add keyboard navigation to calendar

ArrowLeft/ArrowRight for prev/next period, 't' for today.
Works on both desktop and mobile templates."
```

### Task 9: Add ARIA roles to calendar grid structure

**Files:**
- Modify: `force-app/main/default/lwc/calendar/calendar.html`
- Modify: `force-app/main/default/lwc/calendar/calendarMobile.html`
- Modify: `force-app/main/default/lwc/calendarWeek/calendarWeek.html`
- Modify: `force-app/main/default/lwc/calendarDay/calendarDay.html`
- Modify: `force-app/main/default/lwc/calendarYear/calendarYear.html`

- [ ] **Step 1: Add ARIA to calendar.html weekday header**

In `calendar.html`, the weekday row (line 93-102) acts as a column header:

Change the weekday div from:
```html
<div key={weekday.index} class="top-row-element">
```
to:
```html
<div key={weekday.index} class="top-row-element" role="columnheader">
```

Add `role="grid"` and an `aria-label` to the calendar body container. On the `<div class="slds-card__body">` (line 69):

```html
<div class="slds-card__body slds-card__body_inner" role="grid" aria-label={LABEL_CALENDAR}>
```

- [ ] **Step 2: Add ARIA to calendarMobile.html**

Same pattern — add `role="columnheader"` to weekday divs and `role="grid"` to the content area.

- [ ] **Step 3: Add ARIA to calendarWeek.html**

The week component renders as a grid row. Add `role="row"` to the containing structure. The day columns act as `role="gridcell"`.

In calendarWeek.html, the template that iterates days (line 24-38) — each `<c-calendar-day>` acts as a gridcell. We can't add `role` directly to a custom element in LWC, but we can wrap or use the host element. The simplest approach: add an aria-label to the hidden data div.

Actually, since the host element of `calendarWeek` is rendered as a grid row via CSS (`display: grid`), we should set the role on the host. Add to `calendarWeek.js`:

```js
    connectedCallback() {
        this.template.host.setAttribute('role', 'row');
    }
```

- [ ] **Step 4: Add ARIA to calendarDay.html**

In `calendarDay.html`, the day container acts as a grid cell. Add to `calendarDay.js`:

```js
    connectedCallback() {
        this.template.host.setAttribute('role', 'gridcell');
        if (this.day?.day) {
            this.template.host.setAttribute('aria-label', this.day.day.toLocaleDateString());
        }
    }
```

- [ ] **Step 5: Add ARIA to calendarYear.html**

In `calendarYear.html`, add `role="grid"` to the year list:

```html
<ul class="year" role="grid">
```

And `role="row"` to week lists:

```html
<ul class="week" role="row">
```

- [ ] **Step 6: Run full test suite**

Run: `npm run test:unit 2>&1`
Expected: All tests pass.

- [ ] **Step 7: Commit**

```bash
git add force-app/main/default/lwc/calendar/ \
       force-app/main/default/lwc/calendarWeek/ \
       force-app/main/default/lwc/calendarDay/ \
       force-app/main/default/lwc/calendarYear/
git commit -m "feat: add ARIA roles to calendar grid structure

Adds role=grid, role=row, role=gridcell, role=columnheader,
role=button, and aria-labels for screen reader support."
```

---

## Chunk 5: CI Setup

### Task 10: Create GitHub Actions CI workflow

**Files:**
- Create: `.github/workflows/ci.yml`

- [ ] **Step 1: Create the CI workflow file**

```yaml
name: CI

on:
  push:
    branches: [main, master]
  pull_request:
    branches: [main, master]

jobs:
  lint-and-test:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v4

      - uses: actions/setup-node@v4
        with:
          node-version: '20'
          cache: 'npm'

      - run: npm ci

      - name: Lint
        run: npm run lint

      - name: Prettier check
        run: npm run prettier:verify

      - name: Unit tests
        run: npm run test:unit:coverage

      - name: Upload coverage
        if: always()
        uses: actions/upload-artifact@v4
        with:
          name: coverage-report
          path: coverage/
          retention-days: 7
```

- [ ] **Step 2: Commit**

```bash
git add .github/workflows/ci.yml
git commit -m "ci: add GitHub Actions workflow for lint, prettier, and tests

Runs on push/PR to main. Includes coverage report upload."
```

---

## Chunk 6: README Refresh

### Task 11: Rewrite README for first-time adopters

**Files:**
- Modify: `README.md`

- [ ] **Step 1: Replace the README content**

```markdown
# Calendar 360

A reusable Lightning Web Component calendar for Salesforce, supporting day, week, month, and year views.

## Features

- **Four views:** Day, Week, Month, Year
- **Drag and drop:** Move events between days (month/week views)
- **Click interactions:** Single click, double click, shift+click for selection
- **Mobile support:** Responsive layout with touch swipe navigation
- **Locale-aware:** Weekday names and date formatting follow org locale
- **Keyboard navigation:** Arrow keys for period navigation, Enter/Space for event activation
- **Configurable:** Read-only mode, stacked layouts, fixed heights, left column time markers

## Installation

1. Clone the repository
2. Deploy to your Salesforce org:

```bash
sf project deploy start --source-dir force-app
```

## Usage

The calendar component accepts a single `calendarData` property:

```html
<c-calendar
    calendar-data={calendarData}
    ondatechange={handleDateChange}
    onperiodchange={handlePeriodChange}
    onpartclick={handlePartClick}
    onpartdoubleclick={handlePartDoubleClick}
    ondayclick={handleDayClick}
></c-calendar>
```

### Data Format

```javascript
this.calendarData = {
    date: new Date(),               // The date to display
    highlightedDays: [],            // Array of {date: Date} for highlighted days
    configuration: {
        period: 'month',            // 'day' | 'week' | 'month' | 'year'
        readOnly: false,            // Disable interactions
        leftColumnMonth: false,     // Show week numbers in month view
        leftColumnWeek: false,      // Show hour markers in week view
        stackedWeek: false,         // Stack events instead of overlapping
        partHeightFixedMonth: false, // Fixed height for events in month view
        heightFixedMonth: false,    // Fixed height for day cells in month view
    },
    durations: [                    // Events to display
        {
            id: 'unique-id',
            fromDateTime: new Date('2026-03-10T09:00:00'),
            toDateTime: new Date('2026-03-10T10:00:00'),
            title: '<b>Meeting</b>',   // Supports rich text
            title2: '9:00 - 10:00',
            type: 'one',               // CSS class: one|two|three|four|five
        }
    ]
};
```

### Events

| Event | Detail | Description |
|-------|--------|-------------|
| `datechange` | `Date` | User navigated to a new date |
| `periodchange` | `string` | User switched view (day/week/month/year) |
| `partclick` | `{id}` | Single click on an event |
| `partdoubleclick` | `{ids}` | Double click on an event (includes selected) |
| `partshiftclick` | `{id}` | Shift+click on an event (toggle selection) |
| `dayclick` | `Date` | Click on an empty day cell |
| `drop` | `{ids, day}` | Drag and drop event(s) to a new day |

### Configuration Options

| Option | Type | Default | Description |
|--------|------|---------|-------------|
| `period` | string | `'month'` | Initial view |
| `periods` | string[] | all | Restrict available views |
| `readOnly` | boolean | `false` | Disable all interactions |
| `leftColumnMonth` | boolean | `false` | Show week numbers |
| `leftColumnWeek` | boolean | `false` | Show hour time markers |
| `stackedWeek` | boolean | `false` | Stack events vertically |
| `stackedDay` | boolean | `false` | Stack events vertically in day view |
| `partHeightFixedMonth` | boolean | `false` | Fixed event height in month |
| `partHeightFixedWeek` | boolean | `false` | Fixed event height in week |
| `heightFixedMonth` | boolean | `false` | Fixed day cell height in month |
| `heightFixedWeek` | boolean | `false` | Fixed day cell height in week |
| `scheduler` | boolean | `false` | Use scheduler button template |
| `preventSelectionOfPartsOfDifferentDays` | boolean | `false` | Limit multi-select to same day |

## Event Types and Colors

Events use a `type` property that maps to CSS classes:

| Type | Default Color |
|------|--------------|
| `one` | Light blue (#CFEBFE) |
| `two` | Goldenrod |
| `three` | Green-yellow |
| `four` | Pink |
| `five` | Teal (#53bed6) |

Override colors by targeting the CSS classes in a parent component.

## Development

```bash
# Install dependencies
npm install

# Run tests
npm run test:unit

# Run tests with coverage
npm run test:unit:coverage

# Lint
npm run lint

# Format
npm run prettier
```

## Compatibility

- **Salesforce API:** 66.0+
- **Runtime:** Lightning Web Security (LWS)
- **Browsers:** Chrome, Firefox, Safari, Edge (latest)

## License

See [LICENSE](LICENSE) for details.
```

- [ ] **Step 2: Commit**

```bash
git add README.md
git commit -m "docs: rewrite README with usage guide, API docs, and configuration reference

Replaces default SFDX boilerplate with comprehensive documentation
for first-time adopters."
```

---

## Execution Summary

| Task | Description | Estimated Steps |
|------|-------------|-----------------|
| 1 | Raise API versions to 66.0 | 3 |
| 2 | Create Custom Labels metadata | 2 |
| 3 | Create Jest mocks for Custom Labels | 4 |
| 4 | Replace hard-coded labels in calendar.js | 4 |
| 5 | Extract magic numbers to named constants | 7 |
| 6 | Keyboard support for calendarPart | 8 |
| 7 | Keyboard support for calendarYearDay | 4 |
| 8 | Keyboard navigation for calendar header | 8 |
| 9 | ARIA roles for grid structure | 7 |
| 10 | GitHub Actions CI | 2 |
| 11 | README refresh | 2 |
| **Total** | | **51 steps** |

## Phase 1 Definition of Done

- [ ] All 6 components at API 66.0
- [ ] All UI strings from Custom Labels (10 labels)
- [ ] Magic numbers replaced with named constants
- [ ] Keyboard: Enter/Space activates events, Arrow keys navigate periods, "t" for today
- [ ] ARIA: grid/row/gridcell/columnheader roles, aria-labels, role=button on interactive elements
- [ ] Focus: visible focus indicators on interactive elements
- [ ] CI: GitHub Actions runs lint + prettier + jest on every push/PR
- [ ] README: comprehensive usage documentation
- [ ] All existing tests still pass
- [ ] New keyboard tests pass

## What's Next (Phase 2 Preview)

Phase 2 covers product-quality uplift:
- Refactor public API (simplify configuration)
- Improve mobile UX
- Add robust tests for all views/interactions
- Standardize locale/timezone behavior
- Improve a11y semantics and screen reader announcements
