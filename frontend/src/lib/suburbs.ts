/**
 * The suburbs people can search. Add one here once it has homes, spelt
 * exactly as it is in the database.
 */
export const SUBURBS = ["North Melbourne", "South Melbourne"] as const;

export type Suburb = (typeof SUBURBS)[number];
