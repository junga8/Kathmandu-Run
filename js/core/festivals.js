// The festival calendar: which festival is in season on a given day, by the real Nepali calendar.
// Nepali festivals follow the lunar calendar, so each year's dates are listed by hand from published holiday lists
// (sources in docs/reports/2026-12-13-launch-kathmandu-dash.md). Add the next year's dates when the government
// publishes them; on a day not listed, no festival is in season and the game shows festivals only now and then.

/** [festival, first day, last day] (inclusive, the player's local date). Windows never overlap. */
export const FEST_SEASONS = [
  ['losar', '2027-02-05', '2027-02-09'],        // Sonam Losar, 7 Feb
  ['shivaratri', '2027-03-04', '2027-03-07'],   // Maha Shivaratri, 6 Mar
  ['losar', '2027-03-08', '2027-03-11'],        // Gyalpo Losar, 9 Mar
  ['holi', '2027-03-14', '2027-03-22'],         // Fagu week: the chir goes up, Holi on 21 Mar in the hills
  ['newyear', '2027-04-12', '2027-04-15'],      // Nepali New Year 2084, 14 Apr
  ['indra', '2027-09-13', '2027-09-20'],        // Indra Jatra, about 14 Sep (provisional)
  ['dashain', '2027-09-30', '2027-10-14'],      // Ghatasthapana to Kojagrat Purnima (provisional)
  ['tihar', '2027-10-26', '2027-10-31'],        // Tihar, Laxmi Puja 29 Oct (provisional)
];

const ymd = (d) => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;

/** The festival in season on date d (a Date), or null. */
export function festivalOn(d) {
  const k = ymd(d);
  for (const [f, a, b] of FEST_SEASONS) if (k >= a && k <= b) return f;
  return null;
}
