/* How the degree connects to the rest of the site.
   Course codes come from src/data/dseb_courses.json (the Founder's Day showcase data).
   Keep these honest: a course is listed only if its outline covers the topic or the
   project was built for / during it. Edit freely. */
import DSEB from "./dseb_courses.json";

export const COURSES = DSEB.courses;
// Discipline colours, shared by the degree page, the homepage strip and the blog
export const AREAS = {
  ds: { name: "Data science & AI", c: "#74b9ff" },
  econ: { name: "Economics", c: "#a29bfe" },
  biz: { name: "Business", c: "#fdcb6e" },
  build: { name: "Engineering & humanities", c: "#c8ccd2" },
};

export const byCode = Object.fromEntries(COURSES.map((c) => [c.code, c]));

// Project id (see projectRoutes.js) → courses it was built on.
// `for` marks the course the project was done as part of.
export const PROJECT_COURSES = {
  1: { courses: ["EC3001", "BU3108", "BU3005", "DS3006"] },
  2: { courses: ["IL224", "IL315", "AI3011", "AI3001"], for: "IL315" },
  3: { courses: ["AI3011", "DS3006", "FM211"] },
  4: { courses: ["AI3001", "AI3011", "DS3006"], for: "AI3001" },
  5: { courses: ["DS3006", "FM211", "FM119"], for: "DS3006" },
  6: { courses: ["BU3005", "EC3001", "DS3006"], for: "BU3005" },
};

// Skill (as written in the Skills section) → courses whose outline teaches it.
// An empty list means it was picked up outside class.
export const SKILL_COURSES = {
  "Python": ["FM111", "FM116", "FM211", "DS3006", "AI3011", "AI3001", "EC3001", "BU3005"],
  "SQL": [],
  "C/C++": ["FM102", "FM121"],
  "pandas": [],
  "statsmodels": [],
  "Stata": ["EC3001"],
  "Panel regression": ["EC3001"],
  "Event studies": ["BU3005"],
  "Refinitiv Eikon": [],
  "PyTorch": ["AI3001"],
  "scikit-learn": ["AI3011"],
  "LightGBM": [],
  "LSTM / GRU": ["AI3001"],
  "PostgreSQL": [],
  "Web scraping": [],
  "SLURM / HPC": [],
  "Git": [],
  "Power BI": [],
  "Streamlit": [],
};

// Skill → projects that used it (matched against each project's tech stack)
export const SKILL_PROJECTS = {
  "Python": [1, 2, 3, 4, 5, 6],
  "pandas": [1, 3, 5, 6],
  "statsmodels": [1, 5, 6],
  "Panel regression": [1, 6],
  "Event studies": [6],
  "Refinitiv Eikon": [1, 6],
  "PyTorch": [4],
  "scikit-learn": [3],
  "LSTM / GRU": [2, 3],
  "SLURM / HPC": [4],
  "Web scraping": [1],
};

// Course → projects that used it (derived)
export const COURSE_PROJECTS = Object.fromEntries(COURSES.map((c) => [
  c.code,
  Object.entries(PROJECT_COURSES).filter(([, v]) => v.courses.includes(c.code)).map(([id]) => Number(id)),
]));
