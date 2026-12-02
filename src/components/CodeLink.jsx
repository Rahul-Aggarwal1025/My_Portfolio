/* GitHub link (or "private until the paper" note) for a project */
import { FaGithub, FaLock } from "react-icons/fa";

export function CodeLink({ code, variant = "bar" }) {
  if (!code) return null;
  if (code.private) {
    return (
      <span className={`code-link code-link--${variant} is-private`} title="The code will be public once the paper is out">
        <FaLock aria-hidden="true" />
        <span>{variant === "card" ? "Code after paper" : "Code private until paper"}</span>
      </span>
    );
  }
  return (
    <a
      className={`code-link code-link--${variant}`}
      href={code.repo}
      target="_blank"
      rel="noopener noreferrer"
      onClick={(e) => e.stopPropagation()}
      onKeyDown={(e) => e.stopPropagation()}
      aria-label="View the code on GitHub (opens in a new tab)"
    >
      <FaGithub aria-hidden="true" />
      <span>{variant === "foot" ? "View the code on GitHub" : variant === "card" ? "GitHub" : "Code"}</span>
      <span aria-hidden="true">↗</span>
    </a>
  );
}
