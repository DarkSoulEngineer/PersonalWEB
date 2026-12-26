import type { ReactNode } from "react";

export default function SectionHeader({
  id,
  title,
  children,
}: {
  id?: string;
  title: string;
  children?: ReactNode;
}) {
  return (
    <div className="section-header">
      <h2 id={id} className="section-title">
        {title}
      </h2>
      {children ? <p className="section-blurb">{children}</p> : null}
    </div>
  );
}
