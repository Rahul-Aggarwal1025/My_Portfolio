/* Post: India's 'safest job' lost its safety in four months
   Data: 1,722,115 AmbitionBox reviews of 1,830 listed Indian companies, Jan 2017 – Jul 2026. */
import { Lead, P, H2, Pull, Mark } from "../ui";
import { StatStrip, Method, SecurityCollapse, FourMonths, SafetyPremium } from "./reviews/Charts";

export default function TcsSafestJob() {
  return (
    <>
      <Lead>
        For most of the last decade, people who worked at Tata Consultancy Services agreed on one thing
        about their employer: the job was safe. Pay and promotions drew complaints, but security did not.
        Between 2017 and 2024, TCS employees rated its job security <Mark>4.58 out of 5</Mark> on average,
        the highest of the eight things they score. Salary (2.92) and promotions (2.93) came last.
      </Lead>

      <StatStrip items={[
        { v: "4.58", l: "TCS job-security rating, 2017–2024 average: its best-rated feature" },
        { v: "2.68", l: "the same rating in September 2025, four months after 4.40 in May", hot: true },
        { v: "3×", l: "the size of the fall compared with the next-steepest at any large employer" },
        { v: "1.88", l: "TCS promotions rating in May 2026, its lowest month on record" },
      ]} />

      <H2 n="01">The summer it broke</H2>
      <P>
        That consensus broke in the summer of 2025. In my analysis of 1.72 million employee reviews on
        AmbitionBox, covering 1,830 listed Indian companies, the average job-security rating given by TCS
        employees falls from <Mark>4.40 in May 2025 to 2.68 in September</Mark>, a drop of more than 1.7
        points in four months.
      </P>

      <SecurityCollapse />

      <P>
        No other large employer in nine and a half years of data comes close. The next-steepest four-month
        fall in job security at any company with at least 150 reviews a month was 0.59 points, at
        PolicyBazaar in early 2025. The TCS slide was roughly three times as large.
      </P>

      <H2 n="02">Month by month</H2>
      <P>
        The decline tracks the company's own announcements. In June 2025 TCS introduced a stricter
        deployment policy: employees were expected to log at least 225 billable days a year, and time on the
        bench between projects was capped at 35 days, according to reports in Angel One and the Free Press
        Journal. The job-security rating that month slipped to 4.19.
      </P>

      <FourMonths />

      <P>
        In late July the company said it would reduce its workforce by about 2%, or <Mark>12,261
        people</Mark>, during the year, mostly in middle and senior grades. It had 613,069 employees at the
        end of June, Business Today reported, citing PTI. The rating fell to 3.74 in July, 3.04 in August and
        2.68 in September.
      </P>
      <P>
        The reviews were not a sudden flood of angry posters. TCS drew between 1,400 and 2,500 reviews a
        month during the slide, no more than the 1,900 to 3,000 it received each month from January to
        May 2025.
      </P>

      <Pull>No other large employer in nine and a half years of data comes close.</Pull>

      <H2 n="03">A TCS story, not an industry one</H2>
      <P>
        Other IT employers did not move in step. Comparing January–June 2025 with the twelve months from
        August 2025, the job-security rating at TCS fell from 4.42 to 3.03. At other IT employers in the
        data it eased from 3.54 to 3.44. Infosys stayed between 3.6 and 4.0 in every month. Employers
        outside IT went from 3.76 to 3.72.
      </P>
      <P>
        By July 2026 the TCS rating had climbed back to 3.39. That is a recovery from the low, but it is
        still about a full point below where it sat for eight years, and roughly level with the rest of the
        IT sector rather than well above it.
      </P>

      <H2 n="04">The end of IT's safety premium</H2>
      <P>
        The TCS shock sits on top of a longer, quieter change. In 2022, people at IT companies rated their
        job security well above everyone else: 4.21, against 3.93 at all other employers. By 2026 the order
        had reversed, with <Mark>IT at 3.39 and the rest at 3.72</Mark>.
      </P>

      <SafetyPremium />

      <P>
        TCS alone does not explain that reversal. Leave it out and IT employers still fall from 4.05 in 2022
        to 3.43 in 2026. The idea that an IT services job was a safe harbour, once almost taken for granted
        by Indian engineering graduates and their families, has worn away across the sector.
      </P>

      <H2 n="05">Promotions at record lows</H2>
      <P>
        Job security is not the only measure to have slid at TCS. Its promotions rating fell from 3.55 in
        2020 to 2.05 in the first seven months of 2026. The two lowest months on record, 1.88 and 1.89, were
        May and June 2026.
      </P>
      <P>
        Those months came just after the April 2026 pay round, in which junior and mid-level staff received
        average increases of 5% to 8% and lower performance bands 2% to 3%, according to Republic. The
        company's headcount fell by 23,460 over the financial year, to 584,519.
      </P>

      <H2 n="06">Where things held steady</H2>
      <P>
        For comparison, take ICICI Bank, which has about 40,000 reviews in the data and sat through the same
        review-form change and the same economy. Its promotions rating went from 3.73 in 2021 to 3.81 in
        2026. Its job-security rating stayed between 3.98 and 4.21 every year.
      </P>

      <H2 n="07">What this can and can't say</H2>
      <P>
        The reviews cannot prove that the bench policy or the layoffs caused TCS employees to change their
        minds. Ratings record how people feel, and those who write reviews choose to do so. But the timing is
        precise, the fall is unique to one employer, and it is far larger than anything else in nearly a
        decade of data.
      </P>
      <P>
        For a generation of Indian graduates, a TCS offer letter meant a job for life. The people inside the
        company <Mark>no longer describe it that way</Mark>.
      </P>

      <Method>
        <p>
          Figures are averages of the 1–5 ratings in 1,722,115 AmbitionBox reviews of 1,830 listed Indian
          companies, January 2017 to July 2026. AmbitionBox changed its review form in mid-2022, and the
          promotions rating dropped 0.28 points that month in every sector, so promotion comparisons start
          from July 2022 to June 2023. Reviewers choose to post; ratings show perception, and timing alone
          cannot prove cause. Accenture, Cognizant, Amazon and unlisted start-ups are not included.
        </p>
        <p>
          TCS figures rest on about 100,000 reviews; monthly points from 2025 on use 786 to 3,017 reviews each.
        </p>
      </Method>
    </>
  );
}
