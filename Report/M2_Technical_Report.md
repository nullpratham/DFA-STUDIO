# DFA Studio
## Milestone II — Technical Project Report & Source Code Documentation

**Institution:** Bennett University, School of Computer Science & Engineering  
**Course:** CSET302 — Automata Theory and Computability  
**Faculty:** Upasana  
**Submission date:** 24 November 2026

### Team

| Member | Student ID | Role |
|---|---|---|
| Pratham Raj | S24CSEU2199 | Team Lead |
| Aarna Verma | S24CSEU2297 | Team Member |
| Tanvi Goyal | S24CSEU2250 | Team Member |
| Yashvi Kaushik | S24CSEU2300 | Team Member |
| Ojas Vats | S24CSEU2241 | Team Member |

## Abstract
DFA Studio is a browser-based educational simulator for deterministic finite automata. It provides an editable DFA definition interface, validates states, alphabet, initial and accepting states, and the complete deterministic transition function. A valid machine is rendered as an SVG state diagram and transition table, and users can simulate input strings either in full or one symbol at a time. The engine is separated from the UI for independent testing. It reports acceptance or rejection from the final state, flags symbols outside the alphabet and treats ε as a zero-transition input. Native HTML, CSS and JavaScript are used without a backend or third-party runtime dependency.

## 1. Introduction and scope
The project helps learners connect the formal DFA definition with a graph, transition table and execution trace. Included functionality: DFA configuration, transition editing, completeness and determinism validation, SVG diagram, transition table, full and stepwise simulation, trace, empty-string behavior and invalid-symbol reporting. NFA/ε-NFA, conversions, minimization, regular-expression conversion, PDA, Turing machines, accounts and cloud persistence are outside the scope.

## 2. Theory
A DFA is a five-tuple:

`M = (Q, Σ, δ, q₀, F)`

where Q is the finite state set, Σ is the input alphabet, δ: Q × Σ → Q is the transition function, q₀ is the initial state and F is the accepting-state set. A complete DFA has exactly one transition for every pair in Q × Σ.

For input w=a₁a₂…aₙ, the machine begins at q₀ and applies δ once per symbol. It accepts if the final state belongs to F. For ε, no transition occurs and acceptance depends on q₀ ∈ F.

The starter DFA accepts binary strings ending in 1: Q={q0,q1}, Σ={0,1}, q₀=q0, F={q1}; q0/0→q0, q0/1→q1, q1/0→q0, q1/1→q1.

## 3. Architecture and implementation
The HTML layer provides controls and panels. The UI controller handles input, applied-machine state, and rendering. The pure DFA core validates and simulates without depending on the DOM.

| File | Responsibility |
|---|---|
| index.html | Application structure and controls |
| src/dfa-core.js | Pure DFA validation and simulation; browser/CommonJS exports |
| src/app.js | UI events, state lifecycle, SVG/table/trace rendering |
| src/styles.css | Responsive interface styling |
| tests/core.test.cjs | Core validation and simulation tests |
| tests/advanced.test.cjs | Advanced multi-state language tests |

### Technology stack
HTML5, CSS3, Vanilla JavaScript and SVG. Node.js with its built-in assert module runs tests. No third-party runtime libraries, backend, database or build step is required.

### Validation
The validator checks non-empty and unique state/alphabet sets, one Unicode code point per alphabet symbol, valid initial and accepting states, valid transition sources/destinations and symbols, duplicate state-symbol pairs, and complete coverage of Q × Σ.

### Simulation
Input is processed as Unicode code points. The engine checks alphabet membership, initializes the trace at q₀, performs one transition per symbol, and checks the final state against F. Invalid symbols are reported with a one-based position. Step Next advances one consumed symbol; Run All shows the complete trace.

### Complexity
For input length n, simulation performs one transition lookup per symbol: O(n) expected time. The n+1-state trace uses O(n) additional space.

## 4. Testing and results
Tests use Node.js built-in assert. Run:

```bash
node tests/core.test.cjs
node tests/advanced.test.cjs
```

**Automated outcome: 52/52 passed**
- 19 core assertions: ordinary strings, ε, invalid symbols, malformed definitions and a Unicode-symbol DFA.
- 33 advanced cases across three DFAs:
  1. Strings over {a,b} containing at least two a's (12 cases).
  2. Strings over {a,b} ending in ab (11 cases).
  3. Strings over {a,b} containing substring aba (10 cases).

These results verify the pure DFA engine. Browser rendering, responsive layout, event flow and screenshots are not claimed as passed. Complete the manual checklist in tests/test_cases.md in the target browser.

## 5. Team contributions
- **Pratham Raj (Team Lead):** Overall system design, DFA engine implementation, UI development, integration, debugging and testing.
- **Aarna Verma:** Reviewed DFA examples and functional test cases.
- **Tanvi Goyal:** Reviewed report documentation, formatting and proofreading.
- **Yashvi Kaushik:** Provided UI review, diagram feedback and usability suggestions.
- **Ojas Vats:** Executed sample DFAs and reviewed simulation outputs and test results.

## 6. Conclusion and future scope
DFA Studio implements a focused browser workflow for constructing, validating, visualizing and simulating complete DFAs. The core engine passed 52 automated cases (19 core assertions plus 33 advanced string cases). The remaining verification task is to complete browser acceptance checks and capture genuine screenshots. Possible future extensions include import/export, manual diagram layout and additional automata models.

## References
1. J. E. Hopcroft, R. Motwani and J. D. Ullman, *Introduction to Automata Theory, Languages, and Computation*, 3rd ed., Pearson, 2006.
2. Bennett University, SCSET, CSET302 Technical Project Report & Source Code Documentation Guide, Milestone II, 2026.
3. MDN Web Docs, JavaScript Guide and SVG documentation.

## Browser evidence
Before submission, capture the running application showing the applied example and diagram, transition table, ACCEPTED for 1011, REJECTED for 100, INVALID INPUT for 102, and mobile-width layout. Add screenshots under screenshots/.