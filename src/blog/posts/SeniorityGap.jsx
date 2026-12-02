/* Post: Stuck near the top
   Data: 1,722,115 AmbitionBox reviews of 1,830 listed Indian companies, Jan 2017 – Jul 2026.
   Seniority is inferred from the words in each reviewer's job title. */
import { Lead, P, H2, Pull, Mark, Note } from "../ui";
import { StatStrip, Method, Ladder, SecurityFlip, PayVsLadder } from "./reviews/Charts";

export default function SeniorityGap() {
  return (
    <>
      <Lead>
        The usual worry about India's white-collar job market is that young people cannot get a foot on the
        ladder. Employee reviews suggest a second, quieter problem higher up. Since 2022, the people whose
        confidence in promotion has fallen furthest are <Mark>the ones who have already climbed the most</Mark>.
      </Lead>

      <StatStrip items={[
        { v: "−0.45", l: "change in promotions rating for IT directors, VPs and heads since mid-2022", hot: true },
        { v: "−0.07", l: "the same change for IT interns, trainees and juniors" },
        { v: "3.13", l: "entry-level IT staff's promotions rating now; every rung above sits at 2.55–2.67" },
        { v: "3.02", l: "IT top brass's job-security rating now, down from 3.72 before mid-2022" },
      ]} />

      <H2 n="01">The top rung slipped most</H2>
      <P>
        I sorted 1.72 million AmbitionBox reviews, covering 1,830 listed Indian companies, by the seniority in
        each reviewer's job title. Between the first year after the site's review form changed (July 2022 to
        June 2023) and the twelve months to July 2026, directors, vice presidents, department heads and
        general managers lowered their average promotions rating by 0.24 points out of 5. Interns, trainees
        and juniors lowered theirs by 0.08.
      </P>

      <Ladder />

      <P>
        The pattern holds inside and outside IT. At non-IT employers, top brass fell 0.23 points while every
        other level fell between 0.08 and 0.12. At IT employers the whole ladder slid, but the top rung slid
        most, by <Mark>0.45 points</Mark>, and the bottom rung least, by 0.07.
      </P>

      <H2 n="02">Trainees are now the optimists</H2>
      <P>
        The result is an odd shape at IT companies. Entry-level IT staff now rate their promotion prospects
        at 3.13. Every level above them, from senior engineers to vice presidents, sits between 2.55 and 2.67.
      </P>

      <Pull>In IT, the juniors are now the most hopeful people in the building.</Pull>

      <P>
        That fits what IT companies have been doing. TCS, India's largest IT employer, said its restructuring
        in the 2026 financial year fell mainly on the middle and senior grades, while it hired more than
        44,000 freshers that year, according to YourStory, which described the industry's staffing pyramid
        as hollowing out from the middle.
      </P>

      <H2 n="03">Seniors feel least secure</H2>
      <P>
        The same gradient shows up when IT employees rate their job security, a measure the 2022 form change
        barely touched. Before mid-2022, senior staff at IT firms rated their job security 4.06, slightly
        above entry-level staff at 3.94. In the latest year, top brass rate their job security at 3.02,
        managers and team leads at 3.17 and titled managers at 3.13. Entry-level staff rate theirs at 3.74.
      </P>

      <SecurityFlip />

      <P>
        Put plainly, the people with the most experience at IT companies now <Mark>feel the least safe in
        their jobs</Mark>. For entry-level staff the fall since before mid-2022 was 0.21 points; for senior
        staff, managers and top brass it was about 0.7.
      </P>

      <H2 n="04">The 'almost managers'</H2>
      <P>
        A longer view picks out one more group. Comparing all reviews from 2017 to mid-2022 with all reviews
        since, the steepest fall in promotions rating, 0.54 points, came from senior individual contributors:
        senior software engineers, senior executives and senior associates who are not yet managing people.
        Entry-level staff fell least, by 0.37.
      </P>
      <Note label="Why this group matters">
        These are the people whose next step is usually into management, and that step appears to have
        become harder to see.
      </Note>

      <H2 n="05">It's the ladder, not the pay</H2>
      <P>
        The complaint is not mainly about salary. Ratings of pay barely moved at any level between the two
        periods, changing by between −0.10 and +0.03 points. People at every rung appear broadly as content
        with what they are paid as before. What has changed is how they see <Mark>the route upward</Mark>.
      </P>

      <PayVsLadder />

      <P>
        For employers this is an awkward combination. Senior staff carry institutional knowledge and run
        teams. If they come to believe that the path above them is closed and the job beneath them is at
        risk, retaining them gets harder, even if pay holds up.
      </P>

      <H2 n="06">What the numbers can and cannot say</H2>
      <P>
        Seniority here is inferred from job titles, a rough measure: about half of reviews carry no seniority
        word at all, such as 'Sales Executive' or 'Software Engineer', and are counted as other staff. The
        groups at the very top of IT are small, about 600 to 1,000 reviews in each period. And reviewers
        choose to write. But the pattern appears in IT and outside it, in promotions and in job security, and
        it matches what the industry itself says about where its cuts have fallen.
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
          <b>Seniority groups.</b> Entry = intern, trainee, junior, graduate engineer trainee. Senior staff =
          Senior, Sr, Lead or Principal without managing people. Managers = people managers and team leads.
          Titled managers = Assistant, Deputy and similar manager titles. Top brass = Director, VP, AVP, Head,
          Chief, GM, AGM, DGM. IT top brass: 609 and 1,021 reviews in the two periods; IT entry level: 1,572
          and 1,253.
        </p>
      </Method>
    </>
  );
}
