import resumePdf from "../assets/resume_rahul.pdf";

function Footer({ onNavigate }) {
  const navItems = [
    { label: "Home", href: "#home" },
    { label: "Skills", href: "#skills" },
    { label: "Projects", href: "#projects" },
    { label: "Experience", href: "#experience" },
    { label: "Blog", href: "/blog" },
  ];

  const socialItems = [
    { label: "GitHub", href: "https://github.com/Rahul-Aggarwal1025" },
    { label: "LinkedIn", href: "https://www.linkedin.com/in/rahul-aggarwal-28a281321/" },
  ];

  const handleNavClick = (e, href) => {
    if (e.metaKey || e.ctrlKey || e.shiftKey || e.button === 1) return;
    e.preventDefault();
    onNavigate?.(href);
  };

  return (
    <footer
      className="footer-container"
      style={{
        background: "#1D222E",
        color: "#FAF6EE",
        padding: "54px 24px 36px",
        fontFamily: "'Outfit', sans-serif",
        position: "relative",
        zIndex: 10,
        boxSizing: "border-box",
        width: "100%",
      }}
    >
      {/* Upper Grid Row */}
      <div
        className="footer-upper-grid"
        style={{
          maxWidth: "940px",
          margin: "0 auto",
          display: "flex",
          flexWrap: "wrap",
          justifyContent: "space-between",
          alignItems: "flex-start",
          gap: "36px",
        }}
      >
        {/* Left Side: Brand Column */}
        <div
          className="footer-brand-col"
          style={{ flex: "1 1 300px", display: "flex", flexDirection: "column", gap: "8px" }}
        >
          <div
            role="link"
            tabIndex={0}
            aria-label="Back to top"
            onKeyDown={(e) => { if (e.key === "Enter") onNavigate?.("#home"); }}
            onClick={() => onNavigate?.("#home")}
            style={{
              fontSize: "20px",
              fontWeight: "900",
              margin: 0,
              color: "#FAF6EE",
              letterSpacing: "-0.3px",
              cursor: "pointer",
            }}
          >
            R<span style={{ color: "#a29bfe" }}>.</span>
          </div>
          <p
            className="footer-brand-desc"
            style={{
              fontSize: "13px",
              fontWeight: "500",
              color: "rgba(250, 246, 238, 0.65)",
              lineHeight: "1.6",
              margin: "4px 0 0",
              maxWidth: "280px",
            }}
          >
            Solving complex data puzzles, scraping review databases, and building structured insights out of unstructured text.
          </p>
          <a
            href="mailto:rahulaggarwal1025@gmail.com"
            style={{
              display: "inline-block",
              alignSelf: "flex-start",
              marginTop: "12px",
              fontSize: "13.5px",
              fontWeight: "700",
              color: "#a29bfe",
              textDecoration: "none",
              transition: "opacity 0.2s ease",
            }}
            onMouseEnter={(e) => (e.target.style.opacity = 0.85)}
            onMouseLeave={(e) => (e.target.style.opacity = 1)}
          >
            ✉️ rahulaggarwal1025@gmail.com
          </a>
        </div>

        {/* Right Side: Links Columns */}
        <div className="footer-links-grid" style={{ display: "flex", flexWrap: "wrap", gap: "48px" }}>
          {/* Navigation links */}
          <div style={{ display: "flex", flexDirection: "column", gap: "10px" }}>
            <h3
              style={{
                fontSize: "11px",
                fontWeight: "900",
                color: "#a29bfe",
                textTransform: "uppercase",
                letterSpacing: "0.8px",
                margin: "0 0 4px",
              }}
            >
              Explore
            </h3>
            {navItems.map((item, idx) => (
              <a
                key={idx}
                href={item.href.startsWith("#") ? `/${item.href}` : item.href}
                onClick={(e) => handleNavClick(e, item.href)}
                style={{
                  fontSize: "13.5px",
                  fontWeight: "600",
                  color: "rgba(250, 246, 238, 0.75)",
                  textDecoration: "none",
                  transition: "color 0.2s ease",
                }}
                onMouseEnter={(e) => (e.target.style.color = "#a29bfe")}
                onMouseLeave={(e) => (e.target.style.color = "rgba(250, 246, 238, 0.75)")}
              >
                {item.label}
              </a>
            ))}
          </div>

          {/* Social / Contact Links */}
          <div style={{ display: "flex", flexDirection: "column", gap: "10px" }}>
            <h3
              style={{
                fontSize: "11px",
                fontWeight: "900",
                color: "#a29bfe",
                textTransform: "uppercase",
                letterSpacing: "0.8px",
                margin: "0 0 4px",
              }}
            >
              Connect
            </h3>
            {socialItems.map((item, idx) => (
              <a
                key={idx}
                href={item.href}
                target="_blank"
                rel="noopener noreferrer"
                style={{
                  fontSize: "13.5px",
                  fontWeight: "600",
                  color: "rgba(250, 246, 238, 0.75)",
                  textDecoration: "none",
                  transition: "color 0.2s ease",
                }}
                onMouseEnter={(e) => (e.target.style.color = "#a29bfe")}
                onMouseLeave={(e) => (e.target.style.color = "rgba(250, 246, 238, 0.75)")}
              >
                {item.label}
              </a>
            ))}
            <a
              href={resumePdf}
              target="_blank"
              rel="noopener noreferrer"
              download="Rahul_Aggarwal_Resume.pdf"
              style={{
                fontSize: "13.5px",
                fontWeight: "600",
                color: "rgba(250, 246, 238, 0.75)",
                textDecoration: "none",
                transition: "color 0.2s ease",
              }}
              onMouseEnter={(e) => (e.target.style.color = "#a29bfe")}
              onMouseLeave={(e) => (e.target.style.color = "rgba(250, 246, 238, 0.75)")}
            >
              Resume PDF
            </a>
          </div>
        </div>
      </div>

      {/* Divider */}
      <div
        style={{
          maxWidth: "940px",
          margin: "28px auto 20px",
          borderTop: "1px solid rgba(250, 246, 238, 0.08)",
        }}
      />

      {/* Bottom Copyright and Disclaimer */}
      <div
        className="footer-bottom-row"
        style={{
          maxWidth: "940px",
          margin: "0 auto",
          display: "flex",
          flexWrap: "wrap",
          justifyContent: "space-between",
          alignItems: "center",
          gap: "12px",
          fontSize: "11.5px",
          fontWeight: "500",
          color: "rgba(250, 246, 238, 0.66)",
        }}
      >
        <span>© 2026 Rahul. Hand-crafted using React & Vite.</span>
        <span style={{ fontSize: "11px", fontStyle: "italic" }}>
          No cookies, just good vibes and lots of caffeine
        </span>
      </div>

      {/* Responsive Styles for Mobile */}
      <style>{`
        @media (max-width: 768px) {
          .footer-container {
            padding: 40px 20px 28px !important;
          }
          .footer-upper-grid {
            flex-direction: column !important;
            align-items: flex-start !important;
            gap: 28px !important;
          }
          .footer-brand-col {
            flex: 1 1 100% !important;
            width: 100% !important;
            max-width: 100% !important;
          }
          .footer-brand-desc {
            max-width: 100% !important;
          }
          .footer-links-grid {
            display: grid !important;
            grid-template-columns: 1fr 1fr !important;
            gap: 24px !important;
            width: 100% !important;
          }
          .footer-bottom-row {
            flex-direction: column !important;
            align-items: flex-start !important;
            gap: 8px !important;
            text-align: left !important;
          }
        }
      `}</style>
    </footer>
  );
}

export default Footer;
