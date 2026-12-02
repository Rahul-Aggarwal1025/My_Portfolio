/* Body building blocks for posts */
const textOf = (node) =>
  typeof node === "string" || typeof node === "number" ? String(node)
    : Array.isArray(node) ? node.map(textOf).join("")
      : node?.props?.children ? textOf(node.props.children) : "";
const slugify = (s) => s.toLowerCase().replace(/['’]/g, "").replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");

export const Lead = ({ children }) => <p className="bp-lead">{children}</p>;
export const P = ({ children }) => <p className="bp-p">{children}</p>;
export const H2 = ({ children, n }) => {
  const title = textOf(children);
  return (
    <h2 className="bp-h2" id={slugify(title)} data-toc={title} data-n={n || ""}>
      {n && <span className="bp-h2__n">{n}</span>}{children}
    </h2>
  );
};
export const Pull = ({ children }) => <blockquote className="bp-pull"><span>{children}</span></blockquote>;
export const Note = ({ label = "Margin note", children }) => <aside className="bp-note"><b>{label}</b>{children}</aside>;
export const List = ({ items }) => (
  <ol className="bp-list">{items.map(([title, body], i) => <li key={i}><b>{title}</b> {body}</li>)}</ol>
);
export const Mark = ({ children }) => <mark className="bp-mark">{children}</mark>;
