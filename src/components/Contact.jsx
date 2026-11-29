import { useState } from "react";
import resumePdf from "../assets/resume_rahul.pdf";
import "../styles/contact.css";

const EMAIL = "rahulaggarwal1025@gmail.com";

/* Closing call to action: one clear next step after the projects and experience */
function Contact() {
  const [copied, setCopied] = useState(false);
  const copy = () => {
    navigator.clipboard?.writeText(EMAIL).then(() => { setCopied(true); setTimeout(() => setCopied(false), 1800); });
  };
  return (
    <section id="contact" className="ct-section">
      <div className="ct-card">
        <span className="ct-tape" aria-hidden="true" />
        <div className="ct-text">
          <span className="ct-kicker">Next step</span>
          <h2>Let’s <span>talk.</span></h2>
          <p>Hiring for a data science or research role, or curious about one of these projects? Send me a note.</p>
        </div>
        <div className="ct-actions">
          <a className="ct-btn primary" href={`mailto:${EMAIL}`}>Email me <span aria-hidden="true">→</span></a>
          <button className="ct-copy" onClick={copy}>{copied ? "Copied ✓" : EMAIL}</button>
          <div className="ct-row">
            <a className="ct-btn" href="https://www.linkedin.com/in/rahul-aggarwal-28a281321/" target="_blank" rel="noopener noreferrer">LinkedIn ↗</a>
            <a className="ct-btn" href="https://github.com/Rahul-Aggarwal1025" target="_blank" rel="noopener noreferrer">GitHub ↗</a>
            <a className="ct-btn" href={resumePdf} target="_blank" rel="noopener noreferrer">Resume ↗</a>
          </div>
        </div>
      </div>
    </section>
  );
}
export default Contact
