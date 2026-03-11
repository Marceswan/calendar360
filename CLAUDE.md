# Calendar 360 — Project Instructions

## Project Overview

Reusable Salesforce LWC calendar package supporting day, week, month, and year views. See `AI_Continuation_Document-10Mar2026-2055.md` for full project context.

## Codebase Exploration

**Use the `codebase-memory-exploring` skill frequently** when navigating or understanding the codebase. The project is indexed in the knowledge graph (981+ nodes). Before grepping or manually searching:

1. Use `list_projects` to confirm indexing
2. Use `get_graph_schema` for structural overview
3. Use `search_graph` to find functions, classes, and modules
4. Use `get_code_snippet` to read specific function source
5. Use `trace_call_path` (via `codebase-memory-tracing`) to understand call chains

**Also use these codebase-memory skills as appropriate:**

- `codebase-memory-tracing` — when tracing who calls what, finding callers, understanding dependency chains, or doing impact analysis before changes
- `codebase-memory-quality` — when looking for dead code, unused functions, high fan-out functions, refactor candidates, or code quality audits
- `codebase-memory-reference` — when you need help with graph query syntax, Cypher examples, edge types, or tool documentation

## Relevant Skills

Use these skills when their trigger conditions match:

| Skill                          | When to Use                                                         |
| ------------------------------ | ------------------------------------------------------------------- |
| `codebase-memory-exploring`    | Navigating code, finding functions/classes, understanding structure |
| `codebase-memory-tracing`      | Tracing call paths, impact analysis, dependency chains              |
| `codebase-memory-quality`      | Dead code detection, quality audits, refactor candidates            |
| `SalesforceDevelopment`        | Generating LWC components, Apex classes, Flows, validation rules    |
| `SalesforceTesting`            | Writing test classes, test data builders, improving coverage        |
| `SalesforceDocumentation`      | Job aids, technical specs, runbooks, user guides                    |
| `SalesforceUAT`                | User acceptance testing scripts                                     |
| `SalesforceAcceptanceCriteria` | Writing acceptance criteria and user stories                        |
| `SalesforceDataMigration`      | Data migration plans, field mappings, bulk API                      |
| `codex-validation`             | Pre-coding plan review and post-coding commit review                |
| `web-research`                 | Researching Salesforce docs, LWC patterns, best practices           |

## Development Rules

- **Deploy only files being directly worked on** — never bulk deploy
- **Never delete files** — move to `archived_files/` subdirectory if removal needed
- **Minimum 90% Apex code coverage** (when Apex is added)
- **Run `npm run test:unit` after every change** to verify no regressions
- 5 pre-existing test failures are known (test data setup issues, not code bugs)
- New tests should follow existing patterns: `createElement`, `afterEach` cleanup, `Promise.resolve().then()`

## Architecture Constraints (DO NOT TOUCH)

- Do NOT refactor the event bubbling chain (part → day → week → calendar)
- Do NOT remove `calendarPart.period` @api property (browser caching workaround)
- Do NOT use `composed: true` on CustomEvents
- Do NOT break the `calendarData` setter API contract
- Do NOT rename `calendar/calendarDay.js` without updating all imports
- `calendar/calendarDay.js` is a UTILITY module, not the calendarDay component

## Git Workflow

- Create feature branches for new work
- Commit frequently with descriptive messages
- Always confirm with user before pushing or creating PRs

## Key Reference Files

- `docs/superpowers/plans/2026-03-10-phase1-baseline-modernization.md` — Phase 1 plan (completed)
- `calendar_2026_modernization_checklist.md` — Full modernization roadmap
- `AI_Continuation_Document-10Mar2026-2055.md` — Latest project handoff document
