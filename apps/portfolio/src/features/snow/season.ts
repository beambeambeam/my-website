/** December and January, as `Date` month indexes. */
const SNOW_MONTHS = new Set([11, 0]);

/** Returns true while the site shows snow, in the visitor's own time zone. */
export const isSnowSeason = (date: Date) => SNOW_MONTHS.has(date.getMonth());
