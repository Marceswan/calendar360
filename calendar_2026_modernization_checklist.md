# Calendar LWC — 2026 Modernization Checklist

## Goal
Bring the `steinwinde/calendar` project up to a credible 2026 standard for a reusable Salesforce Lightning Web Component calendar package.

---

## 1. Platform and Versioning

### 1.1 Raise API versions
- [ ] Update all component `.js-meta.xml` files from API **56.0** to the current target version for the org/release strategy.
- [ ] Confirm compatibility against the latest supported LWC runtime behavior.
- [ ] Retest all views after the version bump: day, week, month, year.

### 1.2 Validate runtime compatibility
- [ ] Test under **Lightning Web Security**.
- [ ] Verify behavior in **Lightning App Builder**.
- [ ] Verify behavior in **Experience Cloud** if public/community usage is a goal.
- [ ] Confirm no reliance on legacy Locker-era assumptions.

### 1.3 Define support policy
- [ ] Add a compatibility matrix to the README.
- [ ] Document supported Salesforce release baseline.
- [ ] Document browser/device support expectations.

---

## 2. Accessibility

### 2.1 Keyboard support
- [ ] Add full keyboard navigation for calendar grids and scheduler regions.
- [ ] Support arrow-key movement across days/time slots where appropriate.
- [ ] Support `Enter` and `Space` for primary activation.
- [ ] Add keyboard-accessible alternatives for drag-and-drop interactions.

### 2.2 Focus management
- [ ] Ensure all interactive elements are reachable by tab.
- [ ] Add visible focus styles for buttons, cells, events, and navigational controls.
- [ ] Manage focus predictably after view changes, modal open/close, or event creation/edit flows.

### 2.3 Semantics and ARIA
- [ ] Add appropriate labels for view controls, navigation buttons, and event elements.
- [ ] Improve screen-reader announcements for:
  - current day
  - selected date
  - selected event
  - busy/free state
  - drag/drop target feedback
- [ ] Review semantic roles for grid-like calendar structures.

### 2.4 Accessibility testing
- [ ] Add automated accessibility tests.
- [ ] Add a regression checklist for keyboard-only usage.
- [ ] Manually test with a screen reader before release.

---

## 3. Internationalization and Localization

### 3.1 Externalize UI strings
- [ ] Move all visible UI strings into **Custom Labels**.
- [ ] Remove hard-coded labels like `Day`, `Week`, `Month`, `Year`, `Today`, `previous`, and `next`.

### 3.2 Locale consistency
- [ ] Standardize date formatting across all views.
- [ ] Ensure weekday and month names are consistently locale-aware.
- [ ] Verify 12-hour vs 24-hour time presentation behaves correctly by locale.

### 3.3 Timezone and calendar behavior
- [ ] Define timezone strategy clearly.
- [ ] Ensure event placement respects timezone conversion rules.
- [ ] Make first day of week configurable where feasible.
- [ ] Test DST transitions and edge cases.

### 3.4 Expanded language support
- [ ] Verify the component renders correctly in non-English orgs.
- [ ] Validate layout for longer translated labels.
- [ ] Consider RTL validation if broad international reuse is a goal.

---

## 4. UX and Layout Modernization

### 4.1 Remove fragile layout assumptions
- [ ] Audit hard-coded dimensions and magic numbers.
- [ ] Reduce dependence on fixed heights for major layouts.
- [ ] Replace brittle positional math where possible.

### 4.2 Improve responsiveness
- [ ] Make mobile behavior a first-class supported experience rather than a partial fallback.
- [ ] Validate small-screen usability for:
  - navigation
  - switching views
  - event selection
  - scrolling
  - touch gestures
- [ ] Test tablet layouts separately from phone layouts.

### 4.3 Visual polish
- [ ] Align visuals more closely with current SLDS patterns.
- [ ] Use design tokens/styling hooks where possible.
- [ ] Improve spacing, density, and readability in crowded states.
- [ ] Ensure event overflow behavior is understandable and consistent.

### 4.4 Interaction model review
- [ ] Reduce reliance on double-click for important actions.
- [ ] Ensure touch, mouse, and keyboard interactions all map to equivalent functionality.
- [ ] Review gesture behavior for accidental activation and discoverability.

---

## 5. Component API and Architecture

### 5.1 Simplify public configuration
- [ ] Replace sprawling boolean attribute combinations with a more intentional API shape.
- [ ] Group related options by concern:
  - view
  - interaction mode
  - layout
  - localization
  - appearance
- [ ] Deprecate redundant or conflicting flags.

### 5.2 Define stable contracts
- [ ] Document all public `@api` properties.
- [ ] Document all events the component emits.
- [ ] Define expected event object shape for consumers.
- [ ] Clarify supported data format for calendar entries.

### 5.3 Internal refactoring
- [ ] Separate date math and layout calculation from rendering logic.
- [ ] Extract reusable utilities for overlap logic, range calculation, and localization.
- [ ] Reduce cross-component complexity where state is overly coupled.

### 5.4 Extension model
- [ ] Decide whether the component is only a UI shell or also a data orchestration layer.
- [ ] Consider an adapter/provider pattern for event data sources.
- [ ] Define whether inline editing, creation, and drag-resize are core or optional features.

---

## 6. Code Quality and Testing

### 6.1 Unit tests
- [ ] Expand Jest coverage for date calculations.
- [ ] Add tests for event overlap and placement logic.
- [ ] Add tests for navigation state changes.
- [ ] Add tests for locale/timezone formatting behavior.

### 6.2 Rendering and interaction tests
- [ ] Add tests for each supported view.
- [ ] Add tests for click, keyboard, touch, and drag interactions.
- [ ] Add regression tests for responsive/mobile-specific behavior.

### 6.3 Static analysis
- [ ] Upgrade ESLint configuration to current recommended standards.
- [ ] Add Salesforce Code Analyzer to CI.
- [ ] Enforce formatting/linting in pull requests.

### 6.4 Quality gates
- [ ] Define a minimum coverage threshold.
- [ ] Fail CI on lint/test/a11y failures.
- [ ] Add release readiness criteria before tagging versions.

---

## 7. Documentation and OSS Readiness

### 7.1 README overhaul
- [ ] Rewrite the README for first-time adopters.
- [ ] Add installation/setup instructions.
- [ ] Add configuration examples for common use cases.
- [ ] Add screenshots or demo GIFs for each view.

### 7.2 Usage guidance
- [ ] Document supported and unsupported scenarios.
- [ ] Explain performance expectations for large datasets.
- [ ] Document known limits and edge cases.
- [ ] Include guidance for accessibility and localization usage.

### 7.3 Release hygiene
- [ ] Start semantic versioning.
- [ ] Add a changelog.
- [ ] Publish tagged releases.
- [ ] Add contribution guidelines.
- [ ] Add issue templates if the project is meant for community adoption.

### 7.4 Packaging and distribution
- [ ] Decide on source-only vs unlocked package / 2GP distribution.
- [ ] Provide a clean demo app or sample implementation.
- [ ] Make install and upgrade paths explicit.

---

## 8. Performance and Reliability

### 8.1 Rendering performance
- [ ] Test performance with dense event datasets.
- [ ] Measure render cost for day/week/month/year views.
- [ ] Reduce unnecessary rerenders and recomputation.

### 8.2 Data scaling
- [ ] Define recommended limits for number of events rendered.
- [ ] Consider lazy-loading or virtualization strategies for heavy schedules.
- [ ] Document tradeoffs for stacked and overlapping layouts.

### 8.3 Reliability
- [ ] Add defensive handling for malformed event input.
- [ ] Add guardrails for missing dates or invalid ranges.
- [ ] Improve error surfaces for integrators.

---

## 9. Suggested Delivery Plan

## Phase 1 — Baseline modernization
- [ ] Raise API version
- [ ] Externalize labels
- [ ] Add CI
- [ ] Fix the most brittle hard-coded layout values
- [ ] Add core keyboard/focus support
- [ ] Refresh README

## Phase 2 — Product-quality uplift
- [ ] Refactor public API
- [ ] Improve mobile UX
- [ ] Add robust tests for all views/interactions
- [ ] Standardize locale/timezone behavior
- [ ] Improve a11y semantics and announcements

## Phase 3 — Best-in-class OSS package
- [ ] Add packaging strategy
- [ ] Publish releases/changelog
- [ ] Provide polished demos/examples
- [ ] Add extension/data provider model
- [ ] Tune performance for large datasets

---

## 10. Definition of “2026-ready”
The project can reasonably be considered 2026-ready when it meets all of the following:

- [ ] Current Salesforce/LWC API baseline adopted
- [ ] Keyboard and screen-reader accessible
- [ ] Locale-safe and label-driven
- [ ] Responsive across desktop, tablet, and phone
- [ ] Public API is documented and stable
- [ ] CI enforces lint, test, and accessibility checks
- [ ] README and release process are production-quality
- [ ] Known limitations are explicit rather than implied

---

## Recommended first actions
1. Raise API versions and run a compatibility sweep.
2. Move every user-facing string into Custom Labels.
3. Add keyboard/focus support before any visual polish work.
4. Add CI with lint + Jest + accessibility checks.
5. Refactor the public configuration model before adding new features.

