import type { ReactNode } from "react";
import { siteUrl, to } from "@/lib/config";
import { Ribbons } from "./ribbons";
import { Eyebrow } from "./ui";

export type Crumb = { name: string; path: string };

export function JsonLd({ data }: { data: object }) {
  return <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify({ "@context": "https://schema.org", ...data }).replace(/</g, "\\u003c") }} />;
}

/** The last crumb is the current page. */
function Breadcrumbs({ trail }: { trail: Crumb[] }) {
  const all = [{ name: "Home", path: "/" }, ...trail];
  return (
    <nav aria-label="Breadcrumb" className="crumbs">
      <ol>
        {all.map((c, i) => (
          <li key={c.path}>{i === all.length - 1 ? <span aria-current="page">{c.name}</span> : <a href={to(c.path)}>{c.name}</a>}</li>
        ))}
      </ol>
      <JsonLd data={{ "@type": "BreadcrumbList", itemListElement: all.map((c, i) => ({ "@type": "ListItem", position: i + 1, name: c.name, item: new URL(c.path, siteUrl).href })) }} />
    </nav>
  );
}

export function PageHero({ trail, eyebrow, title, text, media, tone = "light", children }: { trail: Crumb[]; eyebrow: string; title: ReactNode; text: ReactNode; media?: ReactNode; tone?: "light" | "dark"; children?: ReactNode }) {
  return (
    <section className="page-hero" data-tone={tone} data-media={media ? true : undefined} aria-labelledby="page-title">
      {!media && <Ribbons tone={tone} />}
      <div className="wrap">
        <div>
          <Breadcrumbs trail={trail} />
          <Eyebrow>{eyebrow}</Eyebrow>
          <h1 id="page-title">{title}</h1>
          <p className="lead">{text}</p>
          {children && <div className="actions">{children}</div>}
        </div>
        {media && <div className="page-media">{media}</div>}
      </div>
    </section>
  );
}

export function Section({ title, text, tone, children }: { title: ReactNode; text?: ReactNode; tone?: "soft" | "dark"; children: ReactNode }) {
  return (
    <section className="block" data-tone={tone}>
      <div className="wrap">
        <div className="block-head"><h2>{title}</h2>{text && <p>{text}</p>}</div>
        {children}
      </div>
    </section>
  );
}

/** Named points with a short explanation each. */
export function Points({ items, numbered }: { items: { name: string; text: string }[]; numbered?: boolean }) {
  const Tag = numbered ? "ol" : "ul";
  return <Tag className="points">{items.map((i) => <li key={i.name}><h3>{i.name}</h3><p>{i.text}</p></li>)}</Tag>;
}

export const Ticks = ({ items }: { items: string[] }) => <ul className="ticks">{items.map((i) => <li key={i}>{i}</li>)}</ul>;
