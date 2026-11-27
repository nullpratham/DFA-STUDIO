# DFA Studio — M2 Test Plan and Results

## Automated test commands
```bash
node tests/core.test.cjs
node tests/advanced.test.cjs
```

Observed outcomes: 19/19 core assertions and 33/33 advanced string cases passed (52 total).

## Core reference DFA
The example accepts binary strings ending in 1: Q={q0,q1}, Σ={0,1}, q0 initial, F={q1}; q0/0→q0, q0/1→q1, q1/0→q0, q1/1→q1.

| Input / condition | Expected | Test coverage |
|---|---|---|
| 1011 | ACCEPTED; trace q0→q1→q0→q1→q1 | Core |
| 100 | REJECTED; final q0 | Core |
| 1 / 0 | ACCEPTED / REJECTED | Core |
| Empty input ε | REJECTED; zero transitions | Core |
| 102 | INVALID_INPUT; offending position reported | Core |
| Missing / duplicate transition | Invalid definition | Core |
| Unknown initial / final state | Invalid definition | Core |
| Duplicate state / alphabet symbol | Invalid definition | Core |
| Multi-code-point symbol ab | Invalid definition | Core |
| Unknown transition source / symbol | Invalid definition | Core |
| Null/unvalidated machine | INVALID_DEFINITION | Core |
| One-code-point Unicode symbol DFA | Valid and simulates | Core |

## Advanced DFA tests
- **At least two a's:** 3-state machine, 12 cases.
- **Ends in ab:** 3-state machine, 11 cases.
- **Contains aba:** 4-state machine, 10 cases, including prefix overlap and invalid alphabet symbol.

## Browser acceptance checklist — run manually
Do not mark these passed until tested and captured on the target browser.

| ID | Action | Expected |
|---|---|---|
| B01 | Load example | States, diagram and transition table render |
| B02 | Run 1011 | ACCEPTED and correct trace |
| B03 | Run 100 | REJECTED, final q0 |
| B04 | Step Next | One symbol consumed per click |
| B05 | Edit definition without applying | Simulation is blocked as stale |
| B06 | Apply edited definition | Updated machine used |
| B07 | Enter 102 | INVALID INPUT and position shown |
| B08 | Remove required transition | Validation error |
| B09 | Add duplicate transition | Validation error |
| B10 | Run empty string | Zero transitions; initial-state acceptance rule |
| B11 | Resize to mobile width | Controls usable, no page-level horizontal overflow |
| B12 | Inspect complex diagram | Opposite-direction arrows and labels readable, no overlap |

## Verification boundary
Core test results do not prove browser rendering, SVG layout, event handling or responsive behavior. Add genuine browser screenshots to the screenshots/ directory.
