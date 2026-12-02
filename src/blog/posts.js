import { lazy } from "react";

/* ── Blog index ───────────────────────────────────────────────────────
   To publish a new post:
   1. Write it as a component in src/blog/posts/<slug>.jsx (copy an existing one)
   2. Add an entry to POSTS below. Order doesn't matter: sorting is by date.
      - topic:  one of TOPICS (drives the filter chips)
      - stat:   the one number that sums the post up (shown on its card)
      - series: optional, a key of SERIES; part = its position in the series
   3. Optional: add cover art for it in src/blog/covers.jsx
   4. Add /blog/<slug> to public/sitemap.xml
──────────────────────────────────────────────────────────────────── */

export const TOPICS = ["Careers", "Layoffs", "Degree", "Research craft"];

export const SERIES = {
  reviews: {
    title: "What 1.72 million reviews say",
    blurb: "Three reads of the same AmbitionBox data: one company's collapse in confidence, one sector's broken ladder, and who on that ladder feels it most.",
    method: "what-survives-the-funnel", // the post that explains how the data was built
  },
};

export const POSTS = [
  {
    slug: "halfway-through-dseb",
    title: "Halfway through DSEB",
    subtitle: "What five semesters and 41 courses look like from the inside, and what they have let me build",
    date: "2026-12-03",
    readMins: 5,
    topic: "Degree",
    tags: ["Degree", "Plaksha", "Learning"],
    accent: "#81ecec",
    stat: { v: "41", l: "courses in five semesters and a summer" },
    excerpt:
      "On Founder's Day I put my degree on one screen: 41 courses, three disciplines and the threads between them. Here is that map in words, and where it has already turned into work.",
    Body: lazy(() => import("./posts/HalfwayDSEB.jsx")),
  },
  {
    slug: "fewer-layoffs-bigger-layoffs",
    title: "Fewer layoffs, bigger layoffs",
    subtitle: "What 4,428 tech layoffs say about how the cuts changed since 2020",
    date: "2026-11-23",
    readMins: 7,
    topic: "Layoffs",
    tags: ["Layoffs", "Data analysis", "Tech industry"],
    accent: "#ff7675",
    stat: { v: "2.6×", l: "bigger average layoff than in 2023" },
    excerpt:
      "There were almost 80% fewer layoffs in early 2026 than in early 2023. They still put 116,137 people out of work, because the average cut is now 2.6 times bigger.",
    Body: lazy(() => import("./posts/FewerBiggerLayoffs.jsx")),
  },
  {
    slug: "stuck-near-the-top",
    title: "Stuck near the top",
    subtitle: "Senior staff are losing faith in the promotion ladder fastest. In IT, they now feel less secure than the juniors below them",
    date: "2026-11-10",
    readMins: 6,
    topic: "Careers",
    series: "reviews",
    part: 3,
    tags: ["Careers", "Seniority", "IT industry"],
    accent: "#a29bfe",
    stat: { v: "−0.45", l: "promotions rating, IT top brass (trainees: −0.07)" },
    excerpt:
      "Directors, VPs and department heads have marked down their promotion prospects three times as much as trainees since 2022. In IT, the juniors are now the most hopeful people in the building.",
    Body: lazy(() => import("./posts/SeniorityGap.jsx")),
  },
  {
    slug: "two-indias-of-career-growth",
    title: "IT's ladder kept breaking. The rest of India Inc held steady",
    subtitle: "Bankers, builders and factory staff held their ground on promotions. In the city rankings, small towns now lead",
    date: "2026-10-29",
    readMins: 8,
    topic: "Careers",
    series: "reviews",
    part: 2,
    tags: ["Careers", "IT industry", "Cities"],
    accent: "#55efc4",
    stat: { v: "−0.36", l: "IT promotions rating; no other sector lost over 0.12" },
    excerpt:
      "Since mid-2022, IT employees have grown steadily gloomier about promotion while bankers, builders and factory staff held their ground. Agra now tops the city ranking; Bengaluru sits near the bottom.",
    Body: lazy(() => import("./posts/TwoIndias.jsx")),
  },
  {
    slug: "indias-safest-job",
    title: "India's ‘safest job’ lost its safety in four months",
    subtitle: "For years TCS staff said job security was the best part of working there. Then came the summer of 2025",
    date: "2026-10-17",
    readMins: 7,
    topic: "Careers",
    series: "reviews",
    part: 1,
    tags: ["Careers", "TCS", "Job security"],
    accent: "#74b9ff",
    stat: { v: "−1.72", l: "points of TCS job security gone in four months" },
    excerpt:
      "TCS employees rated job security 4.58 out of 5 for eight years. Between May and September 2025, as bench rules tightened and the biggest-ever cuts were announced, it fell to 2.68.",
    Body: lazy(() => import("./posts/TcsSafestJob.jsx")),
  },
  {
    slug: "what-survives-the-funnel",
    title: "1.72 million reviews, 181 firms",
    subtitle: "Most of research is deciding what to throw away",
    date: "2026-10-06",
    readMins: 6,
    topic: "Research craft",
    tags: ["Data cleaning", "Research", "Empirical finance"],
    accent: "#fdcb6e",
    stat: { v: "181", l: "firms left from 1,833 after every filter" },
    excerpt:
      "I scraped 1.72 million employee reviews. My final panel used 181 companies. This is about the steps in between, and why the cutting is the real work.",
    Body: lazy(() => import("./posts/WhatSurvivesTheFunnel.jsx")),
  },
];

// Newest first (same-day posts fall back to series order, later part first)
const byDateDesc = (a, b) => b.date.localeCompare(a.date) || (b.part || 0) - (a.part || 0);
export const sortedPosts = () => [...POSTS].sort(byDateDesc);

// Issue number: 01 is the first post ever published
export const issueOf = (slug) => {
  const chrono = [...POSTS].sort(byDateDesc).reverse();
  return String(chrono.findIndex((p) => p.slug === slug) + 1).padStart(2, "0");
};

export const postBySlug = (slug) => POSTS.find((p) => p.slug === slug) || null;

export const seriesPosts = (key) => POSTS.filter((p) => p.series === key).sort((a, b) => a.part - b.part);

// Posts worth reading next: same series first, then same topic, then shared tags, then newest
export function relatedPosts(slug, n = 3) {
  const me = postBySlug(slug);
  const score = (p) =>
    (me.series && p.series === me.series ? 100 : 0) +
    (p.topic === me.topic ? 10 : 0) +
    p.tags.filter((t) => me.tags.includes(t)).length * 3;
  return sortedPosts().filter((p) => p.slug !== slug).map((p) => [p, score(p)])
    .sort((a, b) => b[1] - a[1]).slice(0, n).map(([p]) => p);
}

export function blogRouteFromPath(pathname) {
  const path = pathname.replace(/\/+$/, "") || "/";
  if (path === "/blog") return { view: "blog" };
  const m = path.match(/^\/blog\/([^/]+)$/);
  if (m && postBySlug(m[1])) return { view: "post", slug: m[1] };
  return null;
}

export function formatDate(iso) {
  const d = new Date(iso + "T00:00:00");
  return d.toLocaleDateString("en-GB", { day: "numeric", month: "short", year: "numeric" });
}
