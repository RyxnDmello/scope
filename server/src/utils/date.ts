import { addSeconds, addMinutes, addHours } from "date-fns";

export const SESSION_CLEANUP_GRACE_SECONDS = 1800;

/**
 * Offsets the current time by hours and minutes.
 *
 * @param minutes - The minute offset.
 * @param hours - The hour offset.
 * @returns The resulting date.
 */
export const getDate = (minutes: number, hours = 0) =>
  addMinutes(addHours(new Date(), hours), minutes);

/** Construct paired dates from one instant; query update validators cannot enforce this invariant. */
export const sessionDates = (expirySeconds: number, now = new Date()) => ({
  expiresAt: addSeconds(now, expirySeconds),
  deletesAt: addSeconds(now, expirySeconds + SESSION_CLEANUP_GRACE_SECONDS),
});
