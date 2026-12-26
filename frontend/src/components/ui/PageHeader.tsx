import type { ReactNode } from "react";

export default function PageHeader({
  eyebrow,
  title,
  children,
}: {
  eyebrow?: string;
  title: string;
  children?: ReactNode;
}) {
  return (
    <header className="page-header">
      {eyebrow ? <p className="mono-label">{eyebrow}</p> : null}
      <h1 className="page-title">{title}</h1>
      {children ? <div className="lead">{children}</div> : null}
    </header>
  );
}
