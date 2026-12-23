export const FESTIVE_ENABLED = true;

export const FESTIVE_TIME_ZONE = "Asia/Kolkata";

export const FESTIVE_SEASONS = ["christmas", "newyear"];

function indiaDate(date) {
  const parts = new Intl.DateTimeFormat("en-US", {
    timeZone: FESTIVE_TIME_ZONE,
    year: "numeric",
    month: "numeric",
    day: "numeric",
  }).formatToParts(date);
  const get = (type) => Number(parts.find((p) => p.type === type)?.value);
  return { year: get("year"), month: get("month"), day: get("day") };
}

export function getFestiveSeason(date = new Date()) {
  if (!FESTIVE_ENABLED) return null;
  const { month, day } = indiaDate(date);
  if (month === 12 && day >= 15 && day <= 26) return "christmas";
  if ((month === 12 && day >= 27) || (month === 1 && day <= 6)) return "newyear";
  return null;
}
