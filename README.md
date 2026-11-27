# DFA Studio — Milestone II

A client-side educational simulator for deterministic finite automata (DFA), developed for CSET302 — Automata Theory and Computability.

## Features
- Configure states, alphabet, initial state, accepting states and transitions.
- Validate DFA definitions for completeness and determinism before applying.
- Render state diagrams with initial-state arrows, accepting-state rings, transition arrows and self-loops.
- Generate the transition table from the applied DFA.
- Run strings or step through one symbol at a time.
- Display visited-state traces and ACCEPTED / REJECTED results.
- Detect symbols outside the alphabet and prevent simulation of invalid or stale definitions.
- Correctly handle the empty string (epsilon).

## Tech stack
- HTML5, CSS3, Vanilla JavaScript
- SVG for state-diagram rendering
- Node.js built-in assert for automated core tests
- No backend, database, framework or third-party runtime library

## Run
Open index.html in a modern browser. If local-file restrictions apply:
```bash
python3 -m http.server 8000
```
Open http://localhost:8000.

## Automated tests
Requires Node.js (18+ recommended):
```bash
node tests/core.test.cjs
node tests/advanced.test.cjs
```
The test suites cover 19 core validation/simulation assertions and 33 advanced input cases across three multi-state DFAs. These are core-engine tests; they do not replace manual browser and responsive-layout checks.

## Repository structure
```
index.html
src/
  dfa-core.js
  app.js
  styles.css
tests/
  core.test.cjs
  advanced.test.cjs
  test_cases.md
docs/                 M1 design documentation
Report/                M2 report source/evidence
screenshots/           Add real browser screenshots here
```

## DFA model and algorithm
A DFA is M = (Q, Σ, δ, q0, F). The core validates the tuple and requires exactly one transition for every state-symbol pair. Simulation starts at q0, reads each input code point, performs a transition lookup and records the trace. The final state is accepted iff it belongs to F.

For an input of length n, simulation is O(n) time and O(n) trace space.

## Scope
Implemented: DFA definition, validation, SVG visualization, transition table, string simulation and execution trace.
Not implemented: NFA/epsilon-NFA, conversions, minimization, regex conversion, PDA, Turing machines, accounts, cloud storage or backend.

## Team
| Member | Student ID | Role |
|---|---|---|
| Pratham Raj | S24CSEU2199 | Team Lead |
| Aarna Verma | S24CSEU2297 | Team Member |
| Tanvi Goyal | S24CSEU2250 | Team Member |
| Yashvi Kaushik | S24CSEU2300 | Team Member |
| Ojas Vats | S24CSEU2241 | Team Member |

Individual contributions in the report should reflect work actually completed.
