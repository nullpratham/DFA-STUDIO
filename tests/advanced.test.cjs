const assert = require("node:assert/strict");
const { validateDefinition, simulate } = require("../src/dfa-core.js");

function makeMachine(states, alphabet, initial, finals, transitions) {
  const checked = validateDefinition({ states, alphabet, initial, finals, transitions });
  assert.equal(checked.valid, true, checked.errors.join("; "));
  return checked.machine;
}
function check(machine, cases, label) {
  for (const [input, expected] of cases) {
    const actual = simulate(machine, input).status;
    assert.equal(actual, expected, `${label}: input ${JSON.stringify(input)}`);
  }
}

// Language: all strings over {a,b} containing at least two a's.
const atLeastTwoA = makeMachine(
  ["q0", "q1", "q2"], ["a", "b"], "q0", ["q2"],
  [
    { from: "q0", symbol: "a", to: "q1" }, { from: "q0", symbol: "b", to: "q0" },
    { from: "q1", symbol: "a", to: "q2" }, { from: "q1", symbol: "b", to: "q1" },
    { from: "q2", symbol: "a", to: "q2" }, { from: "q2", symbol: "b", to: "q2" }
  ]
);
check(atLeastTwoA, [
  ["", "REJECTED"], ["b", "REJECTED"], ["bbb", "REJECTED"],
  ["a", "REJECTED"], ["ba", "REJECTED"], ["baba", "ACCEPTED"],
  ["aa", "ACCEPTED"], ["aba", "ACCEPTED"], ["bbaa", "ACCEPTED"],
  ["ababa", "ACCEPTED"], ["bbabb", "REJECTED"], ["aabbb", "ACCEPTED"]
], "at least two a's");

const endingAB = makeMachine(
  ["s0", "s1", "s2"], ["a", "b"], "s0", ["s2"],
  [
    { from: "s0", symbol: "a", to: "s1" }, { from: "s0", symbol: "b", to: "s0" },
    { from: "s1", symbol: "a", to: "s1" }, { from: "s1", symbol: "b", to: "s2" },
    { from: "s2", symbol: "a", to: "s1" }, { from: "s2", symbol: "b", to: "s0" }
  ]
);
check(endingAB, [
  ["ab", "ACCEPTED"], ["aab", "ACCEPTED"], ["bab", "ACCEPTED"],
  ["bbab", "ACCEPTED"], ["", "REJECTED"], ["a", "REJECTED"],
  ["b", "REJECTED"], ["aba", "REJECTED"], ["abb", "REJECTED"],
  ["baba", "REJECTED"], ["aaab", "ACCEPTED"]
], "ending in ab");

const containsABA = makeMachine(
  ["p0", "p1", "p2", "p3"], ["a", "b"], "p0", ["p3"],
  [
    { from: "p0", symbol: "a", to: "p1" }, { from: "p0", symbol: "b", to: "p0" },
    { from: "p1", symbol: "a", to: "p1" }, { from: "p1", symbol: "b", to: "p2" },
    { from: "p2", symbol: "a", to: "p3" }, { from: "p2", symbol: "b", to: "p0" },
    { from: "p3", symbol: "a", to: "p3" }, { from: "p3", symbol: "b", to: "p3" }
  ]
);
check(containsABA, [
  ["aba", "ACCEPTED"], ["baba", "ACCEPTED"], ["ababa", "ACCEPTED"],
  ["aabac", "INVALID_INPUT"], ["", "REJECTED"], ["a", "REJECTED"],
  ["abb", "REJECTED"], ["baa", "REJECTED"], ["abab", "ACCEPTED"],
  ["bbababb", "ACCEPTED"]
], "contains aba");

console.log("PASS: 33 advanced DFA cases across 3 multi-state languages");
