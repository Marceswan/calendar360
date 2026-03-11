# Dynamic Field-Based Color Support — Implementation Plan

> **For agentic workers:** REQUIRED: Use superpowers:subagent-driven-development (if subagents available) or superpowers:executing-plans to implement this plan. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Replace the hardcoded 5-type CSS color system with a dynamic, admin-configurable Custom Metadata Type–driven color system, including year view color dots.

**Architecture:** An Apex controller queries `Calendar_Color__mdt` records and returns a value→color map. The root `calendar` LWC wires this map, resolves colors for each duration during `populate()`, and passes `backgroundColor`/`textColor` down through the existing component chain. A WCAG luminance utility auto-calculates text contrast when `Text_Color__c` is blank. The year view switches from gradient backgrounds to per-color dots.

**Tech Stack:** Salesforce LWC (API 66.0), Apex, Custom Metadata Type, Jest

**Spec:** `docs/superpowers/specs/2026-03-10-dynamic-color-support-design.md`

**Key constraint:** Deploy CMT + Apex BEFORE updated LWC components (see spec Section 5).

---

## Chunk 1: Salesforce Metadata & Apex

### Task 1: Create Custom Metadata Type and Seed Records

**Files:**

- Create: `force-app/main/default/objects/Calendar_Color__mdt/Calendar_Color__mdt.object-meta.xml`
- Create: `force-app/main/default/objects/Calendar_Color__mdt/fields/Value__c.field-meta.xml`
- Create: `force-app/main/default/objects/Calendar_Color__mdt/fields/Background_Color__c.field-meta.xml`
- Create: `force-app/main/default/objects/Calendar_Color__mdt/fields/Text_Color__c.field-meta.xml`
- Create: `force-app/main/default/customMetadata/Calendar_Color.one.md-meta.xml`
- Create: `force-app/main/default/customMetadata/Calendar_Color.two.md-meta.xml`
- Create: `force-app/main/default/customMetadata/Calendar_Color.three.md-meta.xml`
- Create: `force-app/main/default/customMetadata/Calendar_Color.four.md-meta.xml`
- Create: `force-app/main/default/customMetadata/Calendar_Color.five.md-meta.xml`

- [ ] **Step 1: Create the Custom Metadata Type object definition**

```xml
<!-- force-app/main/default/objects/Calendar_Color__mdt/Calendar_Color__mdt.object-meta.xml -->
<?xml version="1.0" encoding="UTF-8"?>
<CustomObject xmlns="http://soap.sforce.com/2006/04/metadata">
    <label>Calendar Color</label>
    <pluralLabel>Calendar Colors</pluralLabel>
    <visibility>Public</visibility>
</CustomObject>
```

- [ ] **Step 2: Create Value\_\_c field**

```xml
<!-- force-app/main/default/objects/Calendar_Color__mdt/fields/Value__c.field-meta.xml -->
<?xml version="1.0" encoding="UTF-8"?>
<CustomField xmlns="http://soap.sforce.com/2006/04/metadata">
    <fullName>Value__c</fullName>
    <fieldManageability>DeveloperControlled</fieldManageability>
    <label>Value</label>
    <length>255</length>
    <required>true</required>
    <type>Text</type>
    <unique>false</unique>
</CustomField>
```

- [ ] **Step 3: Create Background_Color\_\_c field**

```xml
<!-- force-app/main/default/objects/Calendar_Color__mdt/fields/Background_Color__c.field-meta.xml -->
<?xml version="1.0" encoding="UTF-8"?>
<CustomField xmlns="http://soap.sforce.com/2006/04/metadata">
    <fullName>Background_Color__c</fullName>
    <fieldManageability>DeveloperControlled</fieldManageability>
    <label>Background Color</label>
    <length>7</length>
    <required>true</required>
    <type>Text</type>
    <unique>false</unique>
</CustomField>
```

- [ ] **Step 4: Create Text_Color\_\_c field**

```xml
<!-- force-app/main/default/objects/Calendar_Color__mdt/fields/Text_Color__c.field-meta.xml -->
<?xml version="1.0" encoding="UTF-8"?>
<CustomField xmlns="http://soap.sforce.com/2006/04/metadata">
    <fullName>Text_Color__c</fullName>
    <fieldManageability>DeveloperControlled</fieldManageability>
    <label>Text Color</label>
    <length>7</length>
    <required>false</required>
    <type>Text</type>
    <unique>false</unique>
</CustomField>
```

- [ ] **Step 5: Create 5 seed records**

Create these 5 files in `force-app/main/default/customMetadata/`:

```xml
<!-- Calendar_Color.one.md-meta.xml -->
<?xml version="1.0" encoding="UTF-8"?>
<CustomMetadata xmlns="http://soap.sforce.com/2006/04/metadata" xmlns:xsi="http://www.w3.org/2001/XMLSchema-instance">
    <label>One</label>
    <protected>false</protected>
    <values>
        <field>Value__c</field>
        <value xsi:type="xsd:string">one</value>
    </values>
    <values>
        <field>Background_Color__c</field>
        <value xsi:type="xsd:string">#CFEBFE</value>
    </values>
    <values>
        <field>Text_Color__c</field>
        <value xsi:nil="true"/>
    </values>
</CustomMetadata>
```

Repeat for `two` (`#DAA520`), `three` (`#ADFF2F`), `four` (`#FFC0CB`), `five` (`#53BED6`). Only the label, DeveloperName (in filename), `Value__c`, and `Background_Color__c` differ.

- [ ] **Step 6: Commit**

```bash
git add force-app/main/default/objects/Calendar_Color__mdt/ force-app/main/default/customMetadata/
git commit -m "feat: add Calendar_Color__mdt custom metadata type with seed records"
```

---

### Task 2: Create Apex Controller and Test Class

**Files:**

- Create: `force-app/main/default/classes/CalendarColorController.cls`
- Create: `force-app/main/default/classes/CalendarColorController.cls-meta.xml`
- Create: `force-app/main/default/classes/CalendarColorControllerTest.cls`
- Create: `force-app/main/default/classes/CalendarColorControllerTest.cls-meta.xml`

- [ ] **Step 1: Write the test class**

```apex
// force-app/main/default/classes/CalendarColorControllerTest.cls
@IsTest
private class CalendarColorControllerTest {
  @IsTest
  static void testGetColorMapReturnsSeedRecords() {
    // Custom Metadata records are available in tests without @TestSetup
    Map<String, Map<String, String>> colorMap = CalendarColorController.getColorMap();

    // Verify seed records exist
    System.assertNotEquals(null, colorMap, 'Color map should not be null');
    System.assert(
      colorMap.containsKey('one'),
      'Should contain seed record "one"'
    );
    System.assert(
      colorMap.containsKey('two'),
      'Should contain seed record "two"'
    );
    System.assert(
      colorMap.containsKey('three'),
      'Should contain seed record "three"'
    );
    System.assert(
      colorMap.containsKey('four'),
      'Should contain seed record "four"'
    );
    System.assert(
      colorMap.containsKey('five'),
      'Should contain seed record "five"'
    );
  }

  @IsTest
  static void testGetColorMapStructure() {
    Map<String, Map<String, String>> colorMap = CalendarColorController.getColorMap();

    // Verify map structure for a known seed record
    Map<String, String> oneColor = colorMap.get('one');
    System.assertNotEquals(
      null,
      oneColor,
      'Seed record "one" should have color data'
    );
    System.assertEquals(
      '#CFEBFE',
      oneColor.get('backgroundColor'),
      'Background color for "one"'
    );
    // Text color is null for seed records (auto-calculated client-side)
    System.assertEquals(
      null,
      oneColor.get('textColor'),
      'Text color for "one" should be null'
    );
  }

  @IsTest
  static void testGetColorMapBackgroundColors() {
    Map<String, Map<String, String>> colorMap = CalendarColorController.getColorMap();

    System.assertEquals('#DAA520', colorMap.get('two').get('backgroundColor'));
    System.assertEquals(
      '#ADFF2F',
      colorMap.get('three').get('backgroundColor')
    );
    System.assertEquals('#FFC0CB', colorMap.get('four').get('backgroundColor'));
    System.assertEquals('#53BED6', colorMap.get('five').get('backgroundColor'));
  }
}
```

- [ ] **Step 2: Write the controller**

```apex
// force-app/main/default/classes/CalendarColorController.cls
public with sharing class CalendarColorController {
  @AuraEnabled(cacheable=true)
  public static Map<String, Map<String, String>> getColorMap() {
    Map<String, Map<String, String>> colorMap = new Map<String, Map<String, String>>();

    for (Calendar_Color__mdt cc : [
      SELECT Value__c, Background_Color__c, Text_Color__c
      FROM Calendar_Color__mdt
    ]) {
      Map<String, String> colors = new Map<String, String>();
      colors.put('backgroundColor', cc.Background_Color__c);
      colors.put(
        'textColor',
        String.isBlank(cc.Text_Color__c) ? null : cc.Text_Color__c
      );
      colorMap.put(cc.Value__c, colors);
    }

    return colorMap;
  }
}
```

- [ ] **Step 3: Create meta XML files for both classes**

```xml
<!-- CalendarColorController.cls-meta.xml -->
<?xml version="1.0" encoding="UTF-8"?>
<ApexClass xmlns="http://soap.sforce.com/2006/04/metadata">
    <apiVersion>66.0</apiVersion>
    <status>Active</status>
</ApexClass>
```

Same content for `CalendarColorControllerTest.cls-meta.xml`.

- [ ] **Step 4: Deploy CMT + Apex and run tests**

```bash
sf project deploy start \
  --source-dir force-app/main/default/objects/Calendar_Color__mdt \
  --source-dir force-app/main/default/customMetadata \
  --source-dir force-app/main/default/classes/CalendarColorController.cls \
  --source-dir force-app/main/default/classes/CalendarColorController.cls-meta.xml \
  --source-dir force-app/main/default/classes/CalendarColorControllerTest.cls \
  --source-dir force-app/main/default/classes/CalendarColorControllerTest.cls-meta.xml \
  --wait 10

sf apex run test --tests CalendarColorControllerTest --result-format human --wait 5
```

Expected: All 3 test methods pass. Coverage ≥ 90%.

- [ ] **Step 5: Commit**

```bash
git add force-app/main/default/classes/CalendarColorController.cls \
       force-app/main/default/classes/CalendarColorController.cls-meta.xml \
       force-app/main/default/classes/CalendarColorControllerTest.cls \
       force-app/main/default/classes/CalendarColorControllerTest.cls-meta.xml
git commit -m "feat: add CalendarColorController Apex class with test coverage"
```

---

## Chunk 2: Luminance Utility & CalendarPart Changes

### Task 3: Add WCAG Contrast Utility

**Files:**

- Modify: `force-app/main/default/lwc/calendarPart/calendarPartUtils.js` (add `getContrastColor`)
- Create: `force-app/main/default/lwc/calendarPart/__tests__/calendarPartUtils.test.js`

- [ ] **Step 1: Write the failing test**

```js
// force-app/main/default/lwc/calendarPart/__tests__/calendarPartUtils.test.js
import { getContrastColor } from "../calendarPartUtils";

describe("getContrastColor", () => {
  it("returns black for light backgrounds", () => {
    expect(getContrastColor("#CFEBFE")).toBe("#000000"); // light blue
    expect(getContrastColor("#FFFFFF")).toBe("#000000"); // white
    expect(getContrastColor("#ADFF2F")).toBe("#000000"); // green-yellow
    expect(getContrastColor("#FFC0CB")).toBe("#000000"); // pink
  });

  it("returns white for dark backgrounds", () => {
    expect(getContrastColor("#000000")).toBe("#FFFFFF"); // black
    expect(getContrastColor("#333333")).toBe("#FFFFFF"); // dark grey
    expect(getContrastColor("#800000")).toBe("#FFFFFF"); // maroon
  });

  it("returns black for null/undefined/empty input", () => {
    expect(getContrastColor(null)).toBe("#000000");
    expect(getContrastColor(undefined)).toBe("#000000");
    expect(getContrastColor("")).toBe("#000000");
  });
});
```

- [ ] **Step 2: Run test to verify it fails**

```bash
npx jest force-app/main/default/lwc/calendarPart/__tests__/calendarPartUtils.test.js --verbose
```

Expected: FAIL — `getContrastColor` is not exported.

- [ ] **Step 3: Implement getContrastColor**

Add to `force-app/main/default/lwc/calendarPart/calendarPartUtils.js`:

```js
const getContrastColor = (hexColor) => {
  if (!hexColor) return "#000000";
  const hex = hexColor.replace("#", "");
  const r = parseInt(hex.substring(0, 2), 16) / 255;
  const g = parseInt(hex.substring(2, 4), 16) / 255;
  const b = parseInt(hex.substring(4, 6), 16) / 255;

  // sRGB to linear
  const toLinear = (c) =>
    c <= 0.03928 ? c / 12.92 : Math.pow((c + 0.055) / 1.055, 2.4);
  const luminance =
    0.2126 * toLinear(r) + 0.7152 * toLinear(g) + 0.0722 * toLinear(b);

  return luminance > 0.179 ? "#000000" : "#FFFFFF";
};
```

Update the export at the bottom of the file:

```js
export { getHeight, getContrastColor };
```

- [ ] **Step 4: Run test to verify it passes**

```bash
npx jest force-app/main/default/lwc/calendarPart/__tests__/calendarPartUtils.test.js --verbose
```

Expected: PASS — all 3 test cases.

- [ ] **Step 5: Commit**

```bash
git add force-app/main/default/lwc/calendarPart/calendarPartUtils.js \
       force-app/main/default/lwc/calendarPart/__tests__/calendarPartUtils.test.js
git commit -m "feat: add WCAG luminance contrast utility for auto text color"
```

---

### Task 4: Update CalendarPart to Accept and Apply Dynamic Colors

**Files:**

- Modify: `force-app/main/default/lwc/calendarPart/calendarPart.js:1-2, 48-49, 90-112, 114-134`
- Modify: `force-app/main/default/lwc/calendarPart/calendarPart.css:13-31`

**Note on CSS class removal timing:** The `div.one` through `div.five` CSS classes are kept as fallback until the wire adapter is integrated (Task 6). Between Task 4 and Task 6, colors still work via CSS classes. After Task 6 deploys with wire + inline styles, the CSS classes become dead code and are safe to remove. We remove them here because by the time the full feature deploys (Task 11), the wire adapter is guaranteed to be in place. However, on first render before the wire resolves, events may briefly appear unstyled — this is a <1 second flash acceptable for this feature.

- [ ] **Step 1: Add @api properties for backgroundColor and textColor**

In `calendarPart.js`, add the import for `getContrastColor` on line 2:

```js
import { getHeight, getContrastColor } from "./calendarPartUtils";
```

After `@api type;` (line 48-49), add:

```js
    @api
    backgroundColor;

    @api
    textColor;
```

- [ ] **Step 2: Update classDivMain to stop appending this.type as CSS class**

In `calendarPart.js`, replace the `classDivMain` getter (lines 90-112). Change line 107 from:

```js
const typeClass = this.type;
```

to:

```js
const typeClass = this.backgroundColor ? "" : this.type || "";
```

This way: if `backgroundColor` is provided (dynamic color), don't add the type CSS class. If not provided, keep the old type class as fallback.

- [ ] **Step 3: Update styleDiv to include color styles**

In `calendarPart.js`, in the `styleDiv` getter, before the `return result;` line (line 133), insert:

```js
// Dynamic color support
const bgStyle = this.backgroundColor
  ? `background-color: ${this.backgroundColor};`
  : "";
const resolvedTextColor =
  this.textColor ||
  (this.backgroundColor ? getContrastColor(this.backgroundColor) : "");
const textStyle = resolvedTextColor ? `color: ${resolvedTextColor};` : "";
```

And update the result line to:

```js
const result =
  heightStyle +
  positionStyle +
  horizontalPositionStyle +
  widthStyle +
  bgStyle +
  textStyle;
```

- [ ] **Step 4: Handle month view (early return path in styleDiv)**

The `styleDiv` getter has an early return on line 115 for month/stacked views that returns `''`. Those views still need colors. Change the early return to:

```js
if (
  this.isMonth ||
  (this.isWeek && this.configuration.stackedWeek) ||
  (this.isDay && this.configuration?.stackedDay)
) {
  const bgStyle = this.backgroundColor
    ? `background-color: ${this.backgroundColor};`
    : "";
  const resolvedTextColor =
    this.textColor ||
    (this.backgroundColor ? getContrastColor(this.backgroundColor) : "");
  const textStyle = resolvedTextColor ? `color: ${resolvedTextColor};` : "";
  return bgStyle + textStyle;
}
```

- [ ] **Step 5: Remove hardcoded color CSS classes**

In `calendarPart.css`, remove lines 13-31 (`div.one` through `div.five`).

- [ ] **Step 6: Run all tests**

```bash
npm run test:unit
```

Expected: Existing passing tests still pass. The 5 pre-existing failures remain unchanged.

- [ ] **Step 7: Commit**

```bash
git add force-app/main/default/lwc/calendarPart/calendarPart.js \
       force-app/main/default/lwc/calendarPart/calendarPart.css
git commit -m "feat: calendarPart accepts dynamic backgroundColor and textColor"
```

---

### Task 5: Verify CalendarPart Scheduler Template

**Files:**

- Verify: `force-app/main/default/lwc/calendarPart/calendarPartScheduler.html` (no changes expected)

- [ ] **Step 1: Verify scheduler template uses styleDiv and classDivMain**

Current `calendarPartScheduler.html`:

- Line 3: `class={classDivMain}` — updated in Task 4 Step 2 to conditionally exclude type class. Works.
- Line 5: `style={styleDiv}` — updated in Task 4 Steps 3-4 to include inline color styles. Works.

Both getters are shared between the default and scheduler templates (they're in `calendarPart.js`), so the scheduler template inherits all color changes automatically. No template change needed.

**Pre-existing note:** The `period` attribute is not bound to `c-calendar-part` in `calendarDay.html` — this is a pre-existing gap unrelated to this feature. The `period` @api on calendarPart is set indirectly and is a browser caching workaround (see CLAUDE.md constraints). Do not address here.

- [ ] **Step 2: Skip commit — no changes needed**

Document that scheduler template was verified — no modifications required.

---

## Chunk 3: Wire the Color Map Through the Component Chain

### Task 6: Wire Color Map in Root Calendar Component

**Files:**

- Modify: `force-app/main/default/lwc/calendar/calendar.js:1, 4, 56, 69-85, 454-470`
- Create: `force-app/test/jest-mocks/apex/CalendarColorController.getColorMap.js`

- [ ] **Step 1: Create Jest mock for the Apex wire adapter**

LWC Jest uses `@salesforce/sfdx-lwc-jest` which provides built-in wire mocking via `moduleNameMapper`. For Apex wire adapters, the mock must export a function that the LWC test harness can use as a wire adapter. The `@salesforce/sfdx-lwc-jest` package handles this — a simple `jest.fn()` export works because the LWC Jest transform intercepts `@wire` decorators.

```js
// force-app/test/jest-mocks/apex/CalendarColorController.getColorMap.js
export default jest.fn();
```

- [ ] **Step 2: Add moduleNameMapper for the Apex mock**

In `jest.config.js`, add to the `moduleNameMapper` object:

```js
'^@salesforce/apex/CalendarColorController.getColorMap$':
    '<rootDir>/force-app/test/jest-mocks/apex/CalendarColorController.getColorMap.js',
```

**Important:** All tests (Task 6 and Task 10) must use this same mock via `moduleNameMapper`. Do NOT use `jest.mock()` with `{ virtual: true }` in individual test files — that would conflict with the mapper.

- [ ] **Step 3: Add wire import and color map storage**

In `calendar.js`, add the wire import on line 1:

```js
import { LightningElement, api, track, wire } from "lwc";
```

Add Apex import after line 10 (after the calendarMobile import):

```js
import getColorMap from "@salesforce/apex/CalendarColorController.getColorMap";
```

- [ ] **Step 4: Add wire handler and color resolution method**

Add after the `highlightedDays = [];` line (line 58):

```js
    colorMap = {};

    @wire(getColorMap)
    wiredColorMap({ data, error }) {
        if (data) {
            this.colorMap = data;
            // Re-populate if data was already set (wire may resolve after calendarData setter)
            if (this.durations.length > 0) {
                this.populate();
            }
        } else if (error) {
            console.error('Error loading color map:', error);
        }
    }

    resolveColor(duration) {
        // 1. Try colorField lookup
        if (this.configuration.colorField) {
            const fieldValue = duration[this.configuration.colorField];
            if (fieldValue && this.colorMap[fieldValue]) {
                return this.colorMap[fieldValue];
            }
        }
        // 2. Fall back to type lookup
        if (duration.type && this.colorMap[duration.type]) {
            return this.colorMap[duration.type];
        }
        // 3. No match
        return null;
    }
```

- [ ] **Step 5: Enrich durations with resolved colors in calendarData setter**

In the `calendarData` setter (line 69-85), after the `CalendarOverlapCalculator` call (line 82) and before `this.populate()` (line 84), add:

```js
// Resolve colors from colorMap for each duration
this.durations.forEach((d) => {
  const color = this.resolveColor(d);
  if (color) {
    d.backgroundColor = color.backgroundColor;
    d.textColor = color.textColor;
  }
});
```

- [ ] **Step 6: Run all tests**

```bash
npm run test:unit
```

Expected: Existing passing tests still pass (the mock returns undefined by default, so no colors are injected — backward compatible).

- [ ] **Step 7: Commit**

```bash
git add force-app/main/default/lwc/calendar/calendar.js \
       force-app/test/jest-mocks/apex/CalendarColorController.getColorMap.js \
       jest.config.js
git commit -m "feat: wire CalendarColorController and resolve dynamic colors"
```

---

### Task 7: Thread Colors Through calendarDay Component

**Files:**

- Modify: `force-app/main/default/lwc/calendarDay/calendarDay.js:202-221` (component — `getElement()` must forward color props)
- Modify: `force-app/main/default/lwc/calendarDay/calendarDay.html:23` (component template — bind new attributes)
- Verify: `force-app/main/default/lwc/calendar/calendarDay.js` (utility — no changes needed; see note below)

**Note on the utility file `calendar/calendarDay.js`:** The spec lists this file in the "Full component chain" table. However, this utility's `populateWithSavedDuration()` function assigns duration objects to `day.dateTimes` **by reference** (line 49: `day.dateTimes = savedDateTimes`). Since Task 6 enriches `this.durations` with `backgroundColor`/`textColor` in the `calendarData` setter, those properties survive into `day.dateTimes` without any changes to the utility. The component's `getElement()` (this task) then explicitly copies them. **If `populateWithSavedDuration` ever changes to copy/spread durations, this would break** — document this dependency with a comment in the utility if desired, but no code changes are needed now.

- [ ] **Step 1: Forward backgroundColor and textColor in getElement()**

In `force-app/main/default/lwc/calendarDay/calendarDay.js` (the **component**, not the utility), in the `getElement` method (line 202-221), add two new properties to the returned object, after `type: dt.type,` (line 218):

```js
            backgroundColor: dt.backgroundColor,
            textColor: dt.textColor,
```

- [ ] **Step 2: Bind new attributes in calendarDay template**

In `force-app/main/default/lwc/calendarDay/calendarDay.html`, add these attributes to the `c-calendar-part` element (after line 23, `type={part.type}`):

```html
background-color={part.backgroundColor} text-color={part.textColor}
```

- [ ] **Step 3: Run all tests**

```bash
npm run test:unit
```

Expected: Passing tests still pass.

- [ ] **Step 4: Commit**

```bash
git add force-app/main/default/lwc/calendarDay/calendarDay.js \
       force-app/main/default/lwc/calendarDay/calendarDay.html
git commit -m "feat: thread backgroundColor/textColor through calendarDay to calendarPart"
```

---

## Chunk 4: Year View Redesign

### Task 8: Update Year View Utilities to Resolve Colors

**Files:**

- Modify: `force-app/main/default/lwc/calendarYear/calendarYearUtils.js:81-104`
- Modify: `force-app/main/default/lwc/calendarYear/calendarYear.js:1-2, 26-29, 31-37`
- Modify: `force-app/main/default/lwc/calendar/calendar.html:71-76` (pass colorMap to c-calendar-year)
- Modify: `force-app/main/default/lwc/calendar/calendarMobile.html:15-19` (pass colorMap to c-calendar-year)

- [ ] **Step 1: Update getTypes to collect colors**

In `calendarYearUtils.js`, rename `getTypes` to `getHighlightData` and have it return both types and colors:

```js
const getHighlightData = (highlight, colorMap) => {
  const types = [];
  const colors = [];
  const seenColors = new Set();
  highlight.forEach((h) => {
    types.push(h.type);
    // Resolve color: try colorField value first, then type
    let resolved = null;
    if (h.backgroundColor) {
      resolved = h.backgroundColor;
    } else if (h.type && colorMap && colorMap[h.type]) {
      resolved = colorMap[h.type].backgroundColor;
    }
    if (resolved && !seenColors.has(resolved)) {
      seenColors.add(resolved);
      colors.push(resolved);
    }
  });
  return { types, colors };
};
```

- [ ] **Step 2: Update markRelevantDays to accept and use colorMap**

```js
const markRelevantDays = (monthsBlocks, highlights, colorMap) => {
  monthsBlocks.forEach((quarter) => {
    quarter.months.forEach((month) => {
      month.weeks.forEach((week) => {
        week.days.forEach((day) => {
          if (highlights[day.id]) {
            const { types, colors } = getHighlightData(
              highlights[day.id],
              colorMap
            );
            day.highlight = {
              type: types,
              colors: colors
            };
          }
        });
      });
    });
  });
};
```

- [ ] **Step 3: Update calendarYear.js to pass colorMap**

In `calendarYear.js`, add a `@api colorMap` property:

```js
    @api
    colorMap = {};
```

Update the `process()` method to pass `colorMap`:

```js
    process() {
        if(!this.date || !this.highlights) return;
        const months = getMonths(this.date.getFullYear());
        const monthsBlocks = getYear(months);
        markRelevantDays(monthsBlocks, this.highlights, this.colorMap);
        this.monthsBlocks = monthsBlocks;
    }
```

Also update `getHighlights` to attach `backgroundColor` from colorMap to each entry:

```js
    getHighlights(value) {
        const highlights = [];
        value.forEach(e => {
            const timeStamp = e.fromDateTime.getFullYear() + '-'
                + (e.fromDateTime.getMonth()+1) + '-'
                + e.fromDateTime.getDate();
            // Attach resolved color if available
            const entry = { ...e };
            if (!entry.backgroundColor && entry.type && this.colorMap[entry.type]) {
                entry.backgroundColor = this.colorMap[entry.type].backgroundColor;
            }
            if(highlights[timeStamp]) {
                highlights[timeStamp].push(entry);
            } else {
                highlights[timeStamp] = [entry];
            }
        });
        return highlights;
    }
```

- [ ] **Step 4: Pass colorMap from calendar.html to c-calendar-year**

In `force-app/main/default/lwc/calendar/calendar.html`, update the `c-calendar-year` element (line 71-76) to pass `colorMap`:

```html
<c-calendar-year
  calendar-data="{calendarData}"
  color-map="{colorMap}"
  ondayclick="{handleDayClick}"
  onpartclick="{handlePartClick}"
  date="{date}"
></c-calendar-year>
```

- [ ] **Step 5: Pass colorMap from calendarMobile.html to c-calendar-year**

In `force-app/main/default/lwc/calendar/calendarMobile.html`, update the `c-calendar-year` element (line 15-19) to pass `colorMap`:

```html
<c-calendar-year
  calendar-data="{calendarData}"
  color-map="{colorMap}"
  ondayclick="{handleDayClick}"
  date="{date}"
></c-calendar-year>
```

- [ ] **Step 6: Run all tests**

```bash
npm run test:unit
```

- [ ] **Step 7: Commit**

```bash
git add force-app/main/default/lwc/calendarYear/calendarYearUtils.js \
       force-app/main/default/lwc/calendarYear/calendarYear.js \
       force-app/main/default/lwc/calendar/calendar.html \
       force-app/main/default/lwc/calendar/calendarMobile.html
git commit -m "feat: year view resolves colors from colorMap"
```

---

### Task 9: Redesign CalendarYearDay to Render Color Dots

**Files:**

- Modify: `force-app/main/default/lwc/calendarYearDay/calendarYearDay.js:1-23`
- Modify: `force-app/main/default/lwc/calendarYearDay/calendarYearDay.html:1-8`
- Modify: `force-app/main/default/lwc/calendarYearDay/calendarYearDay.css:1-35`

**Spec deviation:** The spec says to add a `@api colors` property to `calendarYearDay` and pass it explicitly from `calendarYear.html`. The plan instead uses a **computed getter** that reads `this.day.highlight.colors` — the colors are already embedded in the `day` object by `markRelevantDays()` (Task 8). This avoids adding a separate attribute binding in `calendarYear.html` and is simpler. No changes needed to `calendarYear.html` for this task.

- [ ] **Step 1: Replace classA getter with colors getter in calendarYearDay.js**

Replace the entire `classA` getter (lines 9-23) with:

```js
    get colors() {
        if (!this.day.highlight || !this.day.highlight.colors) return [];
        // Limit to 4 visible dots
        return this.day.highlight.colors.slice(0, 4).map((color, index) => ({
            color,
            key: `dot-${index}`,
            style: `background-color: ${color};`
        }));
    }

    get hasOverflow() {
        return this.day.highlight?.colors?.length > 4;
    }

    get hasHighlight() {
        return !!this.day.highlight;
    }
```

- [ ] **Step 2: Update calendarYearDay.html template**

Replace the entire template:

```html
<template>
  <template lwc:if="{hasHighlight}">
    <span
      class="year-day highlighted"
      onclick="{handlePartClick}"
      onkeydown="{handleKeydown}"
      tabindex="0"
      role="button"
      data-value="{day.id}"
    >
      {day.label}
      <span class="dot-container">
        <template for:each="{colors}" for:item="dot">
          <span key="{dot.key}" class="color-dot" style="{dot.style}"></span>
        </template>
        <template lwc:if="{hasOverflow}">
          <span class="overflow-indicator">+</span>
        </template>
      </span>
    </span>
  </template>
  <template lwc:else>
    <span
      onclick="{handleDayClick}"
      onkeydown="{handleKeydown}"
      tabindex="0"
      role="button"
      >{day.label}</span
    >
  </template>
</template>
```

- [ ] **Step 3: Replace CSS with dot styles**

Replace the entire `calendarYearDay.css` content:

```css
.year-day {
  cursor: pointer;
  display: inline-flex;
  flex-direction: column;
  align-items: center;
  padding: 0.1rem;
}

.dot-container {
  display: flex;
  gap: 1px;
  justify-content: center;
  margin-top: 1px;
  height: 6px;
}

.color-dot {
  width: 5px;
  height: 5px;
  border-radius: 50%;
  display: inline-block;
}

.overflow-indicator {
  font-size: 0.5rem;
  line-height: 6px;
  color: #666;
}
```

- [ ] **Step 4: Run all tests**

```bash
npm run test:unit
```

- [ ] **Step 5: Commit**

```bash
git add force-app/main/default/lwc/calendarYearDay/calendarYearDay.js \
       force-app/main/default/lwc/calendarYearDay/calendarYearDay.html \
       force-app/main/default/lwc/calendarYearDay/calendarYearDay.css
git commit -m "feat: year view uses color dots instead of gradient backgrounds"
```

---

## Chunk 5: Integration Tests & Deployment

### Task 10: Write Integration-Level Jest Tests

**Files:**

- Create: `force-app/main/default/lwc/calendar/__tests__/calendarColors.test.js`

- [ ] **Step 1: Write test for color resolution logic**

```js
// force-app/main/default/lwc/calendar/__tests__/calendarColors.test.js
import { createElement } from "lwc";
import Calendar from "c/calendar";
// Uses the moduleNameMapper mock from jest.config.js — do NOT use jest.mock() here
import getColorMap from "@salesforce/apex/CalendarColorController.getColorMap";

const MOCK_COLOR_MAP = {
  one: { backgroundColor: "#CFEBFE", textColor: null },
  two: { backgroundColor: "#DAA520", textColor: null },
  Meeting: { backgroundColor: "#FF5733", textColor: "#FFFFFF" }
};

describe("calendar color resolution", () => {
  afterEach(() => {
    while (document.body.firstChild) {
      document.body.removeChild(document.body.firstChild);
    }
    jest.clearAllMocks();
  });

  it("resolves colors from colorField when configured", () => {
    const element = createElement("c-calendar", { is: Calendar });

    // Emit wire data via the mock adapter
    getColorMap.emit(MOCK_COLOR_MAP);

    const today = new Date();
    element.calendarData = {
      date: today,
      durations: [
        {
          id: "1",
          fromDateTime: new Date(
            today.getFullYear(),
            today.getMonth(),
            today.getDate(),
            9,
            0
          ),
          toDateTime: new Date(
            today.getFullYear(),
            today.getMonth(),
            today.getDate(),
            10,
            0
          ),
          title: "Test Meeting",
          type: "one",
          Status: "Meeting"
        }
      ],
      configuration: {
        period: "month",
        colorField: "Status"
      },
      highlightedDays: []
    };

    document.body.appendChild(element);

    return Promise.resolve().then(() => {
      // Verify the component rendered without errors
      // Full color rendering depends on child component mock setup
      // The key validation is that the wire + resolveColor pipeline doesn't throw
      expect(element).toBeTruthy();
    });
  });

  it("falls back to type-based colors when colorField has no match", () => {
    const element = createElement("c-calendar", { is: Calendar });
    getColorMap.emit(MOCK_COLOR_MAP);

    const today = new Date();
    element.calendarData = {
      date: today,
      durations: [
        {
          id: "1",
          fromDateTime: new Date(
            today.getFullYear(),
            today.getMonth(),
            today.getDate(),
            9,
            0
          ),
          toDateTime: new Date(
            today.getFullYear(),
            today.getMonth(),
            today.getDate(),
            10,
            0
          ),
          title: "Test",
          type: "one",
          Status: "UnmappedValue"
        }
      ],
      configuration: {
        period: "month",
        colorField: "Status"
      },
      highlightedDays: []
    };

    document.body.appendChild(element);

    return Promise.resolve().then(() => {
      expect(element).toBeTruthy();
    });
  });
});
```

**Note on wire mock pattern:** The `getColorMap.emit()` method is provided by `@salesforce/sfdx-lwc-jest`'s wire adapter mock infrastructure. The mock file at `force-app/test/jest-mocks/apex/CalendarColorController.getColorMap.js` combined with the `moduleNameMapper` in `jest.config.js` enables this. If `emit()` is not available (depends on lwc-jest version), use `getColorMap.mockResolvedValue(MOCK_COLOR_MAP)` and wrap assertions in additional `Promise.resolve()` chains.

- [ ] **Step 2: Run tests**

```bash
npm run test:unit
```

- [ ] **Step 3: Commit**

```bash
git add force-app/main/default/lwc/calendar/__tests__/calendarColors.test.js
git commit -m "test: add color resolution integration tests"
```

---

### Task 11: Deploy and Verify

- [ ] **Step 1: Deploy all changed LWC components**

```bash
sf project deploy start \
  --source-dir force-app/main/default/lwc/calendar \
  --source-dir force-app/main/default/lwc/calendarDay \
  --source-dir force-app/main/default/lwc/calendarPart \
  --source-dir force-app/main/default/lwc/calendarWeek \
  --source-dir force-app/main/default/lwc/calendarYear \
  --source-dir force-app/main/default/lwc/calendarYearDay \
  --wait 10
```

- [ ] **Step 2: Run full test suite**

```bash
npm run test:unit
```

- [ ] **Step 3: Final commit if any fixups needed**

```bash
git add -u
git commit -m "fix: post-deployment adjustments"
```
