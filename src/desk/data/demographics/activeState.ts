/**
 * Desk demographics data is loaded per state from `src/desk/data/states/<id>/`.
 * Add a folder + manifest, register the id here, and point `ACTIVE_DEMOGRAPHICS_STATE_ID` at it.
 */
export const ACTIVE_DEMOGRAPHICS_STATE_ID = "maharashtra" as const;

export type DemographicsStateId = typeof ACTIVE_DEMOGRAPHICS_STATE_ID;