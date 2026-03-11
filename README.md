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
  calendar-data="{calendarData}"
  ondatechange="{handleDateChange}"
  onperiodchange="{handlePeriodChange}"
  onpartclick="{handlePartClick}"
  onpartdoubleclick="{handlePartDoubleClick}"
  ondayclick="{handleDayClick}"
></c-calendar>
```

### Data Format

```javascript
this.calendarData = {
  date: new Date(), // The date to display
  highlightedDays: [], // Array of {date: Date} for highlighted days
  configuration: {
    period: "month", // 'day' | 'week' | 'month' | 'year'
    readOnly: false, // Disable interactions
    leftColumnMonth: false, // Show week numbers in month view
    leftColumnWeek: false, // Show hour markers in week view
    stackedWeek: false, // Stack events instead of overlapping
    partHeightFixedMonth: false, // Fixed height for events in month view
    heightFixedMonth: false // Fixed height for day cells in month view
  },
  durations: [
    // Events to display
    {
      id: "unique-id",
      fromDateTime: new Date("2026-03-10T09:00:00"),
      toDateTime: new Date("2026-03-10T10:00:00"),
      title: "<b>Meeting</b>", // Supports rich text
      title2: "9:00 - 10:00",
      type: "one" // CSS class: one|two|three|four|five
    }
  ]
};
```

### Events

| Event             | Detail       | Description                                  |
| ----------------- | ------------ | -------------------------------------------- |
| `datechange`      | `Date`       | User navigated to a new date                 |
| `periodchange`    | `string`     | User switched view (day/week/month/year)     |
| `partclick`       | `{id}`       | Single click on an event                     |
| `partdoubleclick` | `{ids}`      | Double click on an event (includes selected) |
| `partshiftclick`  | `{id}`       | Shift+click on an event (toggle selection)   |
| `dayclick`        | `Date`       | Click on an empty day cell                   |
| `drop`            | `{ids, day}` | Drag and drop event(s) to a new day          |

### Configuration Options

| Option                                   | Type     | Default   | Description                         |
| ---------------------------------------- | -------- | --------- | ----------------------------------- |
| `period`                                 | string   | `'month'` | Initial view                        |
| `periods`                                | string[] | all       | Restrict available views            |
| `readOnly`                               | boolean  | `false`   | Disable all interactions            |
| `leftColumnMonth`                        | boolean  | `false`   | Show week numbers                   |
| `leftColumnWeek`                         | boolean  | `false`   | Show hour time markers              |
| `stackedWeek`                            | boolean  | `false`   | Stack events vertically             |
| `stackedDay`                             | boolean  | `false`   | Stack events vertically in day view |
| `partHeightFixedMonth`                   | boolean  | `false`   | Fixed event height in month         |
| `partHeightFixedWeek`                    | boolean  | `false`   | Fixed event height in week          |
| `heightFixedMonth`                       | boolean  | `false`   | Fixed day cell height in month      |
| `heightFixedWeek`                        | boolean  | `false`   | Fixed day cell height in week       |
| `scheduler`                              | boolean  | `false`   | Use scheduler button template       |
| `preventSelectionOfPartsOfDifferentDays` | boolean  | `false`   | Limit multi-select to same day      |

## Event Types and Colors

Events use a `type` property that maps to CSS classes:

| Type    | Default Color        |
| ------- | -------------------- |
| `one`   | Light blue (#CFEBFE) |
| `two`   | Goldenrod            |
| `three` | Green-yellow         |
| `four`  | Pink                 |
| `five`  | Teal (#53bed6)       |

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
