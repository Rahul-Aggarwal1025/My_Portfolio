/* Data for the three AmbitionBox posts (1.72M reviews of 1,830 listed Indian employers, Jan 2017 – Jul 2026).

   Exact figures come straight from the analysis write-ups.
   Two series are read off the published charts, to two decimals:
     - TCS_MONTHLY (every month Jan 2024 – Jul 2026). The labelled months
       (May–Sep 2025, Jul 2026) are the exact published values.
     - IT_YEARLY (2017–2026). 2022 and 2026 are the exact published values.
   HALF_YEAR comes from src/data/promotions_atlas.json (cuts.techco / cuts.nontechco). */

// [month, TCS, other IT employers, non-IT employers] — job-security rating out of 5
export const TCS_MONTHLY = [
  ["2024-01", 4.50, 3.55, 3.83], ["2024-02", 4.45, 3.55, 3.84], ["2024-03", 4.52, 3.59, 3.92],
  ["2024-04", 4.46, 3.69, 3.89], ["2024-05", 4.47, 3.64, 3.82], ["2024-06", 4.48, 3.50, 3.76],
  ["2024-07", 4.49, 3.55, 3.79], ["2024-08", 4.57, 3.55, 3.83], ["2024-09", 4.48, 3.43, 3.78],
  ["2024-10", 4.51, 3.45, 3.76], ["2024-11", 4.47, 3.58, 3.76], ["2024-12", 4.51, 3.58, 3.84],
  ["2025-01", 4.53, 3.54, 3.75], ["2025-02", 4.45, 3.47, 3.75], ["2025-03", 4.45, 3.55, 3.77],
  ["2025-04", 4.37, 3.52, 3.76], ["2025-05", 4.40, 3.57, 3.76], ["2025-06", 4.19, 3.62, 3.79],
  ["2025-07", 3.74, 3.60, 3.79], ["2025-08", 3.04, 3.47, 3.74], ["2025-09", 2.68, 3.49, 3.71],
  ["2025-10", 2.74, 3.42, 3.70], ["2025-11", 2.93, 3.43, 3.74], ["2025-12", 3.05, 3.45, 3.72],
  ["2026-01", 3.20, 3.49, 3.75], ["2026-02", 3.25, 3.48, 3.74], ["2026-03", 3.42, 3.42, 3.77],
  ["2026-04", 3.22, 3.46, 3.72], ["2026-05", 3.00, 3.40, 3.69], ["2026-06", 3.15, 3.40, 3.69],
  ["2026-07", 3.39, 3.40, 3.73],
];

// The four months, with what happened in each
export const FOUR_MONTHS = [
  { m: "May 2025", v: 4.40, ev: "The last normal month" },
  { m: "Jun 2025", v: 4.19, ev: "New bench rules: 225 billable days a year, bench capped at 35 days" },
  { m: "Jul 2025", v: 3.74, ev: "Late July: about 12,261 job cuts announced, mostly middle and senior grades" },
  { m: "Aug 2025", v: 3.04, ev: "" },
  { m: "Sep 2025", v: 2.68, ev: "The low" },
];

// [year, IT employers, all other employers] — job-security rating (2026 = Jan–Jul)
export const IT_YEARLY = [
  [2017, 3.52, 3.70], [2018, 3.81, 3.79], [2019, 3.86, 3.79], [2020, 3.76, 3.70], [2021, 4.14, 3.86],
  [2022, 4.21, 3.93], [2023, 3.91, 3.86], [2024, 3.77, 3.81], [2025, 3.58, 3.75], [2026, 3.39, 3.72],
];

// Promotions rating: Jul 2022–Jun 2023 vs Aug 2025–Jul 2026
export const SECTORS = [
  { s: "IT & software", a: 2.91, b: 2.55, hi: true },
  { s: "Banking & finance", a: 3.38, b: 3.26 },
  { s: "Healthcare & pharma", a: 3.36, b: 3.27 },
  { s: "FMCG, food & beverage", a: 3.24, b: 3.16 },
  { s: "Manufacturing", a: 3.30, b: 3.23 },
  { s: "Construction, power & real estate", a: 3.29, b: 3.31 },
];

// Change in promotions rating, Jul 2022–Jun 2023 vs latest 12 months (400+ reviews in each)
export const MOVERS = [
  ["ITC Infotech", 0.60], ["PolicyBazaar", 0.46], ["Berger Paints", 0.30], ["ICICI Bank", 0.23],
  ["Bharat Electronics", 0.19], ["Tata Communications", -0.47], ["Mahindra Finance", -0.48],
  ["Zensar Technologies", -0.49], ["State Street", -0.61], ["TCS", -0.67],
];

// City rankings, promotions rating. 42 cities with 1,000+ reviews before Jul 2022 and 300+ in Aug 2025–Jul 2026
export const CITIES = {
  high: {
    before: [["Aurangabad", 3.76], ["Jaipur", 3.74], ["Jamnagar", 3.73], ["Agra", 3.70], ["Bhopal", 3.69], ["Vadodara", 3.68], ["Visakhapatnam", 3.68], ["Madurai", 3.66], ["Patna", 3.66], ["Surat", 3.66]],
    after: [["Agra", 3.36], ["Faridabad", 3.35], ["Jaipur", 3.32], ["Varanasi", 3.32], ["Visakhapatnam", 3.32], ["Kanpur", 3.32], ["Vadodara", 3.30], ["Bhopal", 3.27], ["Raipur", 3.27], ["Patna", 3.26]],
  },
  low: {
    before: [["Kolkata", 3.29], ["Noida", 3.37], ["Chandigarh", 3.39], ["Bengaluru", 3.42], ["Pune", 3.46], ["Mohali", 3.47], ["Mumbai", 3.47], ["Jamshedpur", 3.47], ["Delhi", 3.51], ["Gurgaon", 3.51]],
    after: [["Kolkata", 2.71], ["Noida", 2.73], ["Pune", 2.79], ["Bengaluru", 2.80], ["Kochi", 2.81], ["Mumbai", 2.88], ["Nagpur", 2.90], ["Chennai", 2.91], ["Goa", 2.95], ["Chandigarh", 2.99]],
  },
};

// Half-yearly promotions rating, tech vs non-tech companies (from promotions_atlas.json, reviews with an Indian location)
export const HALF_YEAR = {
  labels: ["H2 2017", "H1 2018", "H2 2018", "H1 2019", "H2 2019", "H1 2020", "H2 2020", "H1 2021", "H2 2021", "H1 2022", "H2 2022", "H1 2023", "H2 2023", "H1 2024", "H2 2024", "H1 2025", "H2 2025", "H1 2026"],
  tech: [[3.074, 2820], [3.241, 10204], [3.275, 14015], [3.292, 13112], [3.378, 8660], [3.324, 4500], [3.301, 7243], [3.395, 15733], [3.378, 13851], [3.476, 43981], [2.912, 23126], [2.873, 28898], [2.799, 40473], [2.759, 21784], [2.579, 33008], [2.643, 55121], [2.568, 42723], [2.58, 28448]],
  rest: [[3.48, 11275], [3.599, 32829], [3.601, 44407], [3.616, 41375], [3.661, 28575], [3.628, 15427], [3.493, 27979], [3.597, 46126], [3.567, 32277], [3.641, 97233], [3.343, 54551], [3.29, 73082], [3.345, 107684], [3.32, 50017], [3.272, 82229], [3.243, 137341], [3.231, 140006], [3.208, 83138]],
  formChange: 10, // index of the first half-year after the review form changed
};

// Seniority (read from job titles). Change in promotions rating, Jul 2022–Jun 2023 vs Aug 2025–Jul 2026
export const LEVELS = [
  { k: "Top brass", d: "Director, VP, Head, GM", it: -0.45, other: -0.23 },
  { k: "People managers", d: "and team leads", it: -0.31, other: -0.12 },
  { k: "Titled managers", d: "Assistant, Deputy", it: -0.27, other: -0.09 },
  { k: "Senior staff", d: "Senior, Lead, Principal", it: -0.30, other: -0.10 },
  { k: "Other staff", d: "no seniority word", it: -0.36, other: -0.08 },
  { k: "Entry level", d: "intern, trainee, junior", it: -0.07, other: -0.10 },
];

// Job-security rating at IT employers: before Jul 2022 vs latest 12 months
export const IT_SECURITY = [
  { k: "Top brass", a: 3.72, b: 3.02 },
  { k: "Managers, team leads", a: 3.86, b: 3.17 },
  { k: "Titled managers", a: 3.81, b: 3.13 },
  { k: "Senior staff", a: 4.06, b: 3.35 },
  { k: "Other staff", a: 4.05, b: 3.41 },
  { k: "Entry level", a: 3.94, b: 3.74, entry: true },
];
