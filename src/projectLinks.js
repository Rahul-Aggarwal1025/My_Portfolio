/* Where each project's code lives. Add a repo here and it shows up on the
   homepage clipboard, the project page top bar and the project page footer. */
import { PROJECT_ROUTES } from "./projectRoutes";

const GH = "https://github.com/Rahul-Aggarwal1025";

export const PROJECT_CODE = {
  // Employee Sentiment: repo stays private until the paper is written.
  // When it goes public, replace this line with: 1: { repo: `${GH}/personnel_fin_WLB` },
  1: { private: true },
  3: { repo: `${GH}/solar-irradiance-prediction` },
  4: { repo: `${GH}/DL_Group_28` },
  5: { repo: `${GH}/Gender_gap_in_Healthcare_Analysis` },
};

export const codeFor = (id) => PROJECT_CODE[id] || null;

export function codeForTitle(title) {
  const hit = Object.entries(PROJECT_ROUTES).find(([, r]) => r.title === title);
  return hit ? codeFor(Number(hit[0])) : null;
}
