/**
 * Legacy one-shot migrator (TS → JSON). Demographics source of truth is now:
 *   src/desk/data/states/<stateId>/
 * Edit JSON there and register new states in src/desk/data/demographics/activeState.ts
 */
console.error(
  "No export needed — demographics live under src/desk/data/states/maharashtra/*.json",
);
process.exit(0);