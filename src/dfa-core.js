(function (root, factory) {
  const api = factory();
  if (typeof module === "object" && module.exports) module.exports = api;
  root.DFACore = api;
})(typeof globalThis !== "undefined" ? globalThis : this, function () {
  "use strict";

  function unique(values) { return new Set(values).size === values.length; }
  function cleanList(value) {
    if (Array.isArray(value)) return value.map(v => String(v).trim()).filter(Boolean);
    return String(value ?? "").split(",").map(v => v.trim()).filter(Boolean);
  }
  function validateDefinition(input) {
    const states = cleanList(input.states);
    const alphabet = cleanList(input.alphabet);
    const finals = cleanList(input.finals);
    const initial = String(input.initial ?? "").trim();
    const rows = Array.isArray(input.transitions) ? input.transitions : [];
    const errors = [];
    if (states.length === 0) errors.push("Add at least one state.");
    if (!unique(states)) errors.push("State names must be unique.");
    if (alphabet.length === 0) errors.push("Add at least one input symbol.");
    if (!unique(alphabet)) errors.push("Alphabet symbols must be unique.");
    if (alphabet.some(symbol => Array.from(symbol).length !== 1))
      errors.push("Each alphabet symbol must be exactly one Unicode character.");
    if (!states.includes(initial)) errors.push("The initial state must be one of the defined states.");
    finals.forEach(q => { if (!states.includes(q)) errors.push(`Accepting state "${q}" is not in the state set.`); });
    if (!unique(finals)) errors.push("Accepting states must not contain duplicates.");

    const stateSet = new Set(states), alphabetSet = new Set(alphabet);
    const transitionMap = new Map();
    rows.forEach((row, index) => {
      const from = String(row.from ?? "").trim();
      const symbol = String(row.symbol ?? "").trim();
      const to = String(row.to ?? "").trim();
      if (!from && !symbol && !to) return;
      if (!from || !symbol || !to) {
        errors.push(`Transition row ${index + 1} is incomplete.`);
        return;
      }
      if (!stateSet.has(from)) errors.push(`Transition row ${index + 1} has unknown source state "${from}".`);
      if (!alphabetSet.has(symbol)) errors.push(`Transition row ${index + 1} uses symbol "${symbol}" outside the alphabet.`);
      if (!stateSet.has(to)) errors.push(`Transition row ${index + 1} has unknown destination state "${to}".`);
      const key = JSON.stringify([from, symbol]);
      if (transitionMap.has(key)) errors.push(`Duplicate transition for (${from}, ${symbol}).`);
      else transitionMap.set(key, to);
    });

    states.forEach(from => alphabet.forEach(symbol => {
      if (!transitionMap.has(JSON.stringify([from, symbol])))
        errors.push(`Missing transition for (${from}, ${symbol}).`);
    }));

    if (errors.length) return { valid: false, errors, machine: null };
    return {
      valid: true, errors: [],
      machine: {
        states: [...states], alphabet: [...alphabet], initial,
        finals: [...finals], transitions: transitionMap
      }
    };
  }

  function simulate(machine, input) {
    if (!machine || !(machine.transitions instanceof Map))
      return { status: "INVALID_DEFINITION", accepted: false, error: "A validated DFA definition is required.", trace: [] };
    const symbols = Array.from(String(input ?? ""));
    const invalidIndex = symbols.findIndex(symbol => !machine.alphabet.includes(symbol));
    if (invalidIndex !== -1) {
      return {
        status: "INVALID_INPUT", accepted: false,
        error: `Symbol "${symbols[invalidIndex]}" at position ${invalidIndex + 1} is outside the alphabet.`,
        trace: [{ step: 0, state: machine.initial, symbol: null, note: "Initial state" }]
      };
    }
    let current = machine.initial;
    const trace = [{ step: 0, state: current, symbol: null, note: "Initial state" }];
    for (let i = 0; i < symbols.length; i++) {
      const symbol = symbols[i];
      const key = JSON.stringify([current, symbol]);
      if (!machine.transitions.has(key)) {
        return {
          status: "INVALID_DEFINITION", accepted: false,
          error: `Missing transition for (${current}, ${symbol}).`,
          trace
        };
      }
      current = machine.transitions.get(key);
      trace.push({ step: i + 1, state: current, symbol, note: `Read "${symbol}"` });
    }
    const accepted = machine.finals.includes(current);
    return {
      status: accepted ? "ACCEPTED" : "REJECTED",
      accepted, finalState: current, error: null, trace
    };
  }

  return { validateDefinition, simulate, cleanList };
});