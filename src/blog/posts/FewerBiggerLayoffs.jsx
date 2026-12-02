/* Post: Fewer layoffs, bigger layoffs
   Data: layoffs.fyi, scraped; 4,428 rows from 11 Mar 2020 to 29 May 2026.
   Every number below was computed from that file. */
import { Lead, P, H2, Pull, Note, Mark } from "../ui";
import { MonthlyChart, SizeShift, IndustrySlope, MissingByStage, IndiaPanel } from "./layoffs/Charts";

function BigNumbers() {
  return (
    <div className="lb-nums" role="group" aria-label="January to May, 2023 versus 2026">
      <div className="lb-nums__head"><span>Jan–May 2023</span><span /><span>Jan–May 2026</span></div>
      <div className="lb-num"><b>782</b><i>layoffs</i><b className="is-new">168</b></div>
      <div className="lb-num"><b>202,901</b><i>people</i><b className="is-new">116,137</b></div>
      <div className="lb-num lb-num--hi"><b>394</b><i>people per layoff</i><b className="is-new">1,037</b></div>
    </div>
  );
}

export default function FewerBiggerLayoffs() {
  return (
    <>
      <Lead>
        A while back I scraped the full layoffs.fyi tracker: <Mark>4,428 layoffs at 2,915 companies</Mark>,
        from March 2020 to the end of May 2026. The headlines about tech layoffs have gone quiet since
        2023. The data says that's only half true.
      </Lead>

      <H2 n="01">The count fell. The cuts didn't.</H2>
      <P>
        Compare the first five months of 2023, the worst stretch in the data, with the first five months
        of this year.
      </P>

      <BigNumbers />

      <P>
        There were almost 80% fewer layoffs in early 2026. But they still put 116,137 people out of work,
        more than half of the 2023 figure, because the average layoff is now <Mark>2.6 times bigger</Mark>.
        March 2026 alone had 31 layoffs and 46,536 people, thanks mostly to Oracle (30,000) and Dell (11,000).
      </P>

      <MonthlyChart />

      <P>
        Flip the chart between the two views and the story changes shape. Counted by layoffs, the wave
        is a 2022–23 event that has mostly ended. Counted by people, it never really ended. It moved.
      </P>

      <H2 n="02">From startups to giants</H2>
      <P>
        In 2020, cuts of 1,000 people or more made up about a third of everyone laid off. In 2026 so far
        they make up <Mark>84%</Mark>. The small layoffs of under 100 people, the kind a seed-stage startup
        makes, went from 15% of people to about 1%.
      </P>

      <SizeShift />

      <P>
        The same shift shows up in who is cutting. Public companies made 7% of the layoffs in 2020 and 42%
        in 2026. The median layoff went from 60 people to 200. The companies that come back again and again
        are the biggest ones: Amazon appears 19 times, Google 17, Microsoft 16.
      </P>

      <Pull>The layoff wave didn't end. It moved from startups to the largest companies in tech.</Pull>

      <H2 n="03">What's being cut</H2>
      <P>
        The industry mix moved too. In 2022–23 a lot of the cuts came from healthcare, food, crypto and
        education companies. By 2025–26 those four barely register: healthcare alone fell from 7.8% of
        people laid off to 0.3%. Hardware went the other way, from 6.5% to 21.3% (Intel, Dell).
      </P>

      <IndustrySlope />

      <Note label="About “Other”">
        layoffs.fyi files some of the biggest companies, including Oracle and Microsoft, under "Other", and
        its share jumps from 10.5% to 23.7%. I left it off the chart because it isn't an industry, but it
        points the same way: towards very large, established firms.
      </Note>

      <H2 n="04">What the data can't see</H2>
      <P>
        Before trusting any of this, it's worth asking what's missing. <Mark>34.5% of the rows have no
        headcount</Mark>: the tracker knows a company cut jobs, but not how many. And the gaps aren't random.
      </P>

      <MissingByStage />

      <P>
        Two thirds of seed-stage layoffs come without a number, against about a quarter for late-stage
        startups. Of the 349 full shutdowns, 75% have no headcount at all. So every "people laid off" total,
        including mine above, undercounts small companies.
      </P>
      <P>
        Could that explain the shift towards big layoffs? Mostly not, for two reasons. The share of rows
        without a headcount was 39% in 2023 and 33% in 2026, so the gap didn't widen. And the fall in the
        number of layoffs doesn't depend on headcounts at all.
      </P>

      <H2 n="05">India is a different story</H2>
      <P>
        India has 340 layoffs in the data, the second most after the US. They look nothing like the global
        trend.
      </P>

      <IndiaPanel />

      <P>
        Indian layoffs are almost entirely a startup story. Only 1.8% happened at listed companies, against
        25.7% everywhere else, and 12.9% were full shutdowns, against 7.5%. Education is the most common
        industry, with 53 layoffs. India never got the shift to giant cuts. Its layoffs peaked in 2023 and
        then faded, down to 11 in the first five months of 2026.
      </P>

      <H2 n="06">The limits</H2>
      <P>
        layoffs.fyi counts layoffs that were reported in public, mostly at tech companies, and 63% of the
        rows are in the US. "People laid off" means the sum of reported headcounts, and 2026 only runs to
        29 May. None of this says why companies are cutting. It says who, how big, and how that changed.
      </P>
      <P>
        Still, the main finding holds up to these checks: <Mark>fewer layoffs, much bigger
        layoffs</Mark>. If you only count headlines, you'd think it was over.
      </P>
    </>
  );
}
