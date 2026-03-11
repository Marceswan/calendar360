# Dynamic Field-Based Color Support — Design Spec

**Date:** 2026-03-10
**Status:** Approved
**Branch:** feature/phase1-baseline-modernization (will create new branch for this feature)

## Overview

Replace the hardcoded 5-type color system with a dynamic, admin-configurable color system driven by Custom Metadata Type records. Calendar entries are colored based on a configurable picklist field value, looked up against `Calendar_Color__mdt` records. Fully backward compatible.

## Requirements

1. Custom Metadata Type (`Calendar_Color__mdt`) stores color mappings
2. Consumer specifies which field to use for color lookup via `colorField` configuration
3. Calendar reads the field value from each entry and resolves it against the CMT
4. No match → falls back to `type`-based lookup (seed records `one`–`five`)
5. Existing type colors migrate into the CMT (unified system)
6. Year view shows color dots per unique color instead of gradient backgrounds
7. Text color is optional — auto-calculated via WCAG luminance when blank

## Section 1: Custom Metadata Type

**Object:** `Calendar_Color__mdt`

| Field            | API Name              | Type      | Required | Description                                                 |
| ---------------- | --------------------- | --------- | -------- | ----------------------------------------------------------- |
| Label            | (standard)            | Text      | Yes      | Display name (e.g., "Meeting")                              |
| DeveloperName    | (standard)            | Text      | Yes      | Record identifier                                           |
| Value            | `Value__c`            | Text(255) | Yes      | Picklist value to match against                             |
| Background Color | `Background_Color__c` | Text(7)   | Yes      | CSS hex color (e.g., `#FF5733`)                             |
| Text Color       | `Text_Color__c`       | Text(7)   | No       | CSS hex color. If blank, auto-calculated via WCAG luminance |

**Seed records:**

| DeveloperName | Value\_\_c | Background_Color\_\_c | Text_Color\_\_c |
| ------------- | ---------- | --------------------- | --------------- |
| `one`         | `one`      | `#CFEBFE`             | (blank)         |
| `two`         | `two`      | `#DAA520`             | (blank)         |
| `three`       | `three`    | `#ADFF2F`             | (blank)         |
| `four`        | `four`     | `#FFC0CB`             | (blank)         |
| `five`        | `five`     | `#53BED6`             | (blank)         |

**Important:** Seed record `Value__c` values must exactly match the `duration.type` values consumers are currently using. If a consumer uses different type identifiers, they must create corresponding CMT records or their events will render with no color.

## Section 2: Apex Controller

**Class:** `CalendarColorController`

```apex
public with sharing class CalendarColorController {
  @AuraEnabled(cacheable=true)
  public static Map<String, Map<String, String>> getColorMap() {
    // Queries all Calendar_Color__mdt records
    // Returns map keyed on Value__c
    // Each value: { 'backgroundColor': Background_Color__c, 'textColor': Text_Color__c }
    // textColor is null if Text_Color__c is blank
  }
}
```

- `cacheable=true` → wire cache, no repeated server calls
- Auto-calc of text color stays client-side (JS luminance utility)

**Test class:** `CalendarColorControllerTest` — verifies query returns seed records, validates map structure. 90%+ coverage.

## Section 3: Calendar Component Integration

**Configuration change:** Add `colorField` to the `configuration` object:

```js
configuration: {
  colorField: 'Status',  // which field on each duration to read
  // ... existing config
}
```

**Data flow:**

1. Calendar root: `@wire(getColorMap) colorMapResult` — class-level wire decorator (not called from `connectedCallback`). Wire handler stores result as `this.colorMap` and triggers re-render when data arrives.
2. In `populate()` (or a new helper called from it), for each duration:
   - If `configuration.colorField` is set: read `duration[configuration.colorField]` → e.g., `'Meeting'`
   - Look up `this.colorMap['Meeting']` → `{ backgroundColor, textColor }`
   - No match → fall back to `this.colorMap[duration.type]` (seed records)
   - Still no match → no color (transparent)
   - Attach `backgroundColor` and `textColor` properties to the duration object
3. Colors flow through the full component chain:

**Full component chain (all files requiring changes):**

| File                                                | Change Required                                                                                                                                  |
| --------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------ |
| `calendar/calendar.js`                              | Wire adapter, color resolution logic in `populate()`                                                                                             |
| `calendar/calendarDay.js` (utility)                 | `getElement()` must forward `backgroundColor` and `textColor` onto part objects                                                                  |
| `calendarDay/calendarDay.html` (component template) | Bind `background-color={part.backgroundColor}` and `text-color={part.textColor}` on `c-calendar-part`                                            |
| `calendarPart/calendarPart.js`                      | New `@api backgroundColor` and `@api textColor` props; `styleDiv` appends inline styles; `classDivMain` stops appending `this.type` as CSS class |
| `calendarPart/calendarPart.css`                     | Remove `div.one` through `div.five` classes                                                                                                      |
| `calendarPart/calendarPartScheduler.html`           | Verify/update to apply `styleDiv` with color styles (if not already bound)                                                                       |

**Luminance utility:** `getContrastColor(hexColor)` — co-located in `calendarPart/calendarPartUtils.js`. Parses hex, computes WCAG relative luminance, returns `#000000` or `#FFFFFF`. Used in `calendarPart.js` when `textColor` is null/undefined.

## Section 4: Year View Redesign

**New behavior:** Color dots instead of gradient backgrounds.

**Full component chain (all files requiring changes):**

| File                                   | Change Required                                                                                               |
| -------------------------------------- | ------------------------------------------------------------------------------------------------------------- |
| `calendar/calendar.js`                 | Pass `colorMap` to `calendarYear` (or share via config)                                                       |
| `calendarYear/calendarYear.js`         | Receive `colorMap`, pass to `markRelevantDays()`                                                              |
| `calendarYear/calendarYearUtils.js`    | `getTypes()` / `markRelevantDays()` resolve colors from `colorMap` and attach color arrays to `day.highlight` |
| `calendarYear/calendarYear.html`       | Pass `colors` attribute to `c-calendar-year-day`                                                              |
| `calendarYearDay/calendarYearDay.js`   | New `@api colors` prop; remove `classA` getter                                                                |
| `calendarYearDay/calendarYearDay.html` | Replace `class={classA}` with dot rendering via `for:each={colors}`                                           |
| `calendarYearDay/calendarYearDay.css`  | Remove `highlighted-0` through `highlighted-6`; add dot styles (~6px circles, inline-flex, small gap)         |

**Rendering:**

- Day number stays as-is
- Below/beside the number, render small circular dots (one per unique color, max ~4 visible, overflow indicator if more)
- Each dot: `<span>` with inline `background-color`

## Section 5: Backward Compatibility

**Default behavior (no `colorField` set):**

- No field lookup occurs
- Falls back to `duration.type` → looks up seed records in CMT
- Identical to current behavior, just metadata-driven

**Deployment order matters:** The CMT seed records and Apex controller MUST be deployed before the updated LWC components. If LWC deploys first, the CSS classes are removed but the color map isn't available yet — events would temporarily lose their colors.

**Migration path:**

1. Deploy CMT + seed records + Apex
2. Deploy updated LWC components
3. Existing consumers work immediately — `duration.type` values match seed record `Value__c` values
4. To adopt dynamic colors: add `colorField` to config, create CMT records for picklist values

**Removed:**

- `calendarPart.css`: `div.one` through `div.five`
- `calendarYearDay.css`: `highlighted-0` through `highlighted-6`
- `calendarYearDay.js`: `classA` getter

**Preserved:**

- `type` @api property on `calendarPart` — still used as fallback lookup key
- `schedulerButtonVariant` / `schedulerButtonDisabled` — reference `type` for scheduler logic, unrelated to colors

## Architecture Constraints (DO NOT TOUCH)

- Event bubbling chain (part → day → week → calendar) — unchanged
- `calendarPart.period` @api property — unchanged
- `calendarData` setter API — additive only (`colorField` in config)
- No `composed: true` on CustomEvents
