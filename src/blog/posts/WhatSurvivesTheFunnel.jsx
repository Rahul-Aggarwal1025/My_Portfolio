/* Post: 1.72 million reviews, 181 firms
   Every number here comes from the Employee Sentiment project page. */
import { Lead, P, H2, Pull, Note, List, Mark } from "../ui";
import Funnel from "./Funnel";

export default function WhatSurvivesTheFunnel() {
  return (
    <>
      <Lead>
        The number I'm proudest of in my employee-sentiment project isn't the result. It's <Mark>181</Mark>.
        That's how many companies were left from the 1.72 million reviews I scraped, and getting from the
        first number to the second took most of the project.
      </Lead>

      <H2 n="01">The funnel</H2>
      <P>
        The question is easy to say. When employees at Indian listed companies report that their
        work-life balance got worse, does anything show up in the stock price the next quarter?
        Answering it means matching reviews to companies, matching companies to prices, and having
        enough of both in every quarter from FY2019 to FY2025.
      </P>

      <Funnel />

      <P>
        Every row of that chart is a decision, and every decision costs data. The biggest cut came from asking for
        at least 15 reviews in at least 26 of the 28 quarters. That took 1,833 matched firms down to 212,
        which means almost nine in ten were gone in one line of code.
      </P>
      <P>
        It feels wasteful. But a company with three reviews in a quarter doesn't have a "sentiment". It has
        three people's moods. Average them anyway and the noise starts to look like signal, which is the
        one thing a study like this can't afford.
      </P>

      <H2 n="02">The step that doesn't scale</H2>
      <P>
        The last cut was the smallest and the most tedious: checking the matches by hand. Eleven review
        pages turned out to belong to a different company than the one they were matched to.
        Eleven out of 192 is under 6%.
      </P>
      <Pull>Bad matches don't crash your code. They just join your sample.</Pull>
      <P>
        That is what makes this kind of error dangerous. Nothing fails. The scraper finishes, the merge
        runs, the regression prints a coefficient, and the result quietly includes reviews about the
        wrong company. No test catches it unless you go and look.
      </P>

      <H2 n="03">Then try to break it</H2>
      <P>
        Once the panel existed (181 firms × 28 quarters = 5,068 firm-quarters, 4,131 with everything
        needed for estimation), a result showed up. A one-standard-deviation fall in work-life-balance
        ratings is associated with about <Mark>+0.83 percentage points</Mark> of excess return the
        next quarter.
      </P>
      <P>So the next job was to try to kill it.</P>
      <List
        items={[
          ["Shuffle the reviews.", "Across 1,101 placebo reshuffles, only 0.6% got as far as the real estimate."],
          ["Count every test.", "I tested eight different ratings, not one. Work-life balance still survives the Romano–Wolf correction for multiple testing (p = 0.026)."],
          ["Wait for new data.", "The quarters that came in after the main sample point the same way and are about the same size. On their own they're too few to be significant (power around 25–30%), and I'd rather say that than hide it."],
        ]}
      />

      <H2 n="04">Write down what it doesn't show</H2>
      <P>
        The most useful section of the write-up is the list of limits. The result is an association
        within firms, not a cause, and the mechanism is still open. Weighted by company size the effect
        is about zero, so this is a small-firm story. A portfolio built on it would turn over about 83%
        a quarter, and at 100 basis points of trading costs only about 0.35% a quarter would be left.
      </P>
      <Note label="Why bother">
        None of these limits make the result go away. They tell you how big it really is and who it
        applies to, which is what a reader needs before they believe any of it.
      </Note>

      <H2 n="05">The habit</H2>
      <P>
        If I had to turn the whole project into one piece of advice: <Mark>count what you drop</Mark>.
        At every filter, write down how many rows went in and how many came out. The funnel at the top
        of this post is exactly that list, drawn as a chart. It's the most honest picture of the project
        I have.
      </P>
    </>
  );
}
