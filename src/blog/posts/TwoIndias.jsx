/* Post: IT's ladder kept breaking. The rest of India Inc held steady.
   Data: 1,722,115 AmbitionBox reviews of 1,830 listed Indian companies, Jan 2017 – Jul 2026. */
import { Lead, P, H2, Pull, Mark, Note } from "../ui";
import { StatStrip, Method, SectorDumbbell, HalfYearTrend, EmployerSplit, Movers, CityBump } from "./reviews/Charts";

export default function TwoIndias() {
  return (
    <>
      <Lead>
        Ask Indian workers how they rate their chances of promotion and the answer now depends heavily on
        one question: <Mark>do you work in IT?</Mark> Employees at IT and software companies have marked down
        their promotion prospects year after year since 2022. In almost every other part of the economy, the
        rating has barely moved.
      </Lead>

      <StatStrip items={[
        { v: "−0.36", l: "fall in IT's promotions rating, 2.91 to 2.55 out of 5", hot: true },
        { v: "−0.12", l: "the biggest fall in any other large sector (banking & finance)" },
        { v: "87%", l: "of 995 well-reviewed employers saw their own rating fall" },
        { v: "Agra", l: "now tops the city ranking. Bengaluru is fourth from the bottom" },
      ]} />

      <H2 n="01">One sector fell. The rest held.</H2>
      <P>
        The pattern comes from my analysis of 1.72 million reviews on AmbitionBox covering 1,830 listed
        Indian companies. Measured from the first year after the site's review form changed in mid-2022 to
        the twelve months ending July 2026, IT employees' average promotions rating fell from 2.91 to 2.55
        out of 5, a drop of 0.36 points.
      </P>

      <SectorDumbbell />

      <P>
        Across the other big sectors the change was a fraction of that. Banking and finance slipped 0.12,
        healthcare and pharma 0.09, FMCG, food and beverage 0.08, and manufacturing 0.07. Construction,
        power and real estate edged up by 0.02.
      </P>
      <P>
        Pay surveys point the same way. Aon's latest salary survey puts technology consulting and services at
        the bottom of its sector list for pay rises, at 6.6% in both 2026 and 2027, while it projects
        non-banking finance companies at 10.1% and real estate and infrastructure at 9.8% for 2027, according
        to People Matters.
      </P>

      <H2 n="02">Why the clock starts in 2022</H2>
      <P>
        One warning before going further. In mid-2022 AmbitionBox changed its review form, and the
        promotions rating dropped about 0.28 points that month <Mark>in every sector at once</Mark>. That
        drop is about the form, not about careers, so every comparison here starts from the first year after
        it. Plot every half-year since 2017 and you can see both things: the shared cliff at the form change,
        and then the split.
      </P>

      <HalfYearTrend />

      <P>
        On the right of the dashed line, tech companies keep sliding, from 2.91 in the second half of 2022 to
        2.58 in the first half of 2026. Everyone else drifts from 3.34 to 3.21.
      </P>

      <H2 n="03">The employer, not the job</H2>
      <P>
        The gap is not about coders versus everyone else. Earlier work on the same reviews found that inside
        IT companies, staff in human resources and finance marked down their promotion prospects about as
        sharply as software engineers. What matters is <Mark>who you work for</Mark>.
      </P>
      <P>
        Nor is it a trick of which companies happen to get reviewed. Among 995 employers with at least 30
        reviews both before and after mid-2022, 87% saw their own promotions rating fall. At tech employers
        it fell by 0.62 points on average; at the rest by 0.33. And size mattered.
      </P>

      <EmployerSplit />

      <H2 n="04">Winners and losers</H2>
      <P>
        TCS fell furthest of any large employer, from 2.71 to 2.04. State Street, Zensar Technologies,
        Mahindra Finance and Tata Communications each lost close to half a point. At the other end, ITC
        Infotech rose 0.60 points, PolicyBazaar 0.46 and Berger Paints 0.30, a reminder that individual
        companies can still buck their sector.
      </P>

      <Movers />

      <P>
        Banking offers the cleanest comparison. ICICI Bank's promotions rating went from 3.73 in 2021 to 3.81
        in 2026. HDFC Bank's slid from 3.71 to 3.02 over the same years, a period that included its merger
        with HDFC Ltd, which took effect on 1 July 2023. The data cannot say whether the merger is the
        reason, but the two private lenders started level and are now far apart.
      </P>
      <P>
        Gold-loan lenders stand out too. Manappuram Finance's rating rose from 3.50 before mid-2022 to 3.82
        in the latest year, and Muthoot Finance's from 3.15 to 3.34, as non-bank lenders planned about 3,000
        new gold-loan branches within a year, Upstox reported in November 2025.
      </P>

      <H2 n="05">Small towns, bigger hopes</H2>
      <P>
        The city ranking has turned upside down for India's tech capitals. In the latest year, the five
        cities where employees rate promotions lowest are Kolkata, Noida, Pune, Bengaluru and Kochi. The
        highest are Agra, Faridabad, Jaipur, Varanasi and Visakhapatnam.
      </P>

      <CityBump />

      <P>
        Most of this is about which industries each city hosts. Within companies outside IT, the eight largest
        metros fell by similar amounts, from 0.27 points in Delhi to 0.42 in Mumbai. The cities near the
        bottom are, largely, the cities where IT employs the most people.
      </P>

      <Note label="The Kochi exception">
        Kochi's rating fell 0.83 points between the pre-2022 years and the latest year, the biggest drop of
        any city. Comparing all years before and after mid-2022, its fall was about 0.29 points larger than
        its mix of industries would predict. Among its TCS reviewers the rating went from 3.54 to 1.76,
        though that rests on only 164 recent reviews.
      </Note>

      <Pull>The decline is concentrated in one sector, and within it in the largest employers.</Pull>

      <H2 n="06">What it adds up to</H2>
      <P>
        For most of India Inc, the promotion picture since 2022 has been flat rather than falling. The
        decline is concentrated in one sector, and within it in the largest employers. For a country that
        sent a generation of graduates into IT services on the promise of steady advancement, <Mark>that
        concentration is the story</Mark>.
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
          Sectors follow each company's main AmbitionBox industry tag. Cities follow the reviewer's stated
          location, matched to the government's house-rent-allowance city list. The half-yearly chart uses
          reviews with an Indian location and splits companies into tech and non-tech firms, so its levels
          differ slightly from the sector figures.
        </p>
      </Method>
    </>
  );
}
