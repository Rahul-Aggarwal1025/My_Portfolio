/* One shareable URL per project page: /projects/<slug> */
export const PROJECT_ROUTES = {
  1: { slug: "employee-sentiment", title: "Employee Sentiment & Stock Returns" },
  2: { slug: "glucose-monitoring", title: "Non-Invasive Glucose Monitoring" },
  3: { slug: "solar-irradiance", title: "Solar Irradiance Forecasting" },
  4: { slug: "looped-llm-early-exit", title: "Early Exit for Looped Language Models" },
  5: { slug: "gender-gap-healthcare", title: "Gender Gap in Healthcare Spending" },
  6: { slug: "analyst-revisions", title: "Analyst Revisions vs Earnings Surprises" },
};

const SITE_TITLE = "Rahul Aggarwal | Data Science & Econometrics Portfolio";

export const pathFor = (id) => `/projects/${PROJECT_ROUTES[id].slug}`;

export function idFromPath(pathname) {
  const m = pathname.replace(/\/+$/, "").match(/^\/projects\/([^/]+)$/);
  if (!m) return null;
  const hit = Object.entries(PROJECT_ROUTES).find(([, r]) => r.slug === m[1]);
  return hit ? Number(hit[0]) : null;
}

export function setTitle(id) {
  document.title = id ? `${PROJECT_ROUTES[id].title} | Rahul Aggarwal` : SITE_TITLE;
}
