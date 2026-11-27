# Milestone II project status

## Implemented
- Pure DFA validation and simulation engine, separated from DOM code.
- Validation of unique states and symbols, valid initial/final states, valid transition endpoints and alphabet symbols, duplicate transitions, and complete state-symbol coverage.
- Single Unicode-code-point alphabet symbols.
- Empty-string semantics: zero transitions; acceptance depends on whether the initial state is final.
- SVG state diagram, generated transition table, Run All and Step Next trace.
- Editing invalidates the applied machine until it is validated again.
- Invalid-input reporting with offending symbol and one-based position.
- Automated verification: 19 core assertions and 33 advanced string cases (52 total passed).

## Advanced language coverage
- Strings over {a,b} containing at least two a's.
- Strings over {a,b} ending in ab.
- Strings over {a,b} containing substring aba.

## Verification boundary / remaining work
Automated tests exercise the pure core engine. Browser-level diagram rendering, event flow, responsive layout and screenshots have not been recorded as passed. Complete the checklist in tests/test_cases.md using the actual target browser. Specifically inspect curved transitions and label spacing in the SVG diagram.

## Not implemented
NFA/epsilon-NFA, conversion, minimization, regular-expression conversion, PDA, Turing machines, cloud saving and user accounts.
