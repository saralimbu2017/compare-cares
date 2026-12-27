export const SERVICES = [
  "Food",
  "Room",
  "Physio Therapy",
  "Gym",
  "Housekeeping",
  "Movie Theatre",
  "Swimming Pool",
  "Outings",
  "Bowling",
  "Library and Internet",
] as const;

export type Service = (typeof SERVICES)[number];
