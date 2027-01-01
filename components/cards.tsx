import { asset, to } from "@/lib/config";
import type { Range } from "@/lib/content";
import { familyDetails } from "@/lib/details";
import { altOf, brandOf, type Model } from "@/lib/models";
import { modelPath } from "@/lib/routes";
import { ContactAction } from "./contact";
import { NoPicture } from "./no-picture";
import { Arrow, EnquireLink, Pending } from "./ui";

export function ModelCard({ model: m, hidden }: { model: Model; hidden?: boolean }) {
  return (
    <li className="model-card" hidden={hidden}>
      <span className="maker">{m.label ?? brandOf(m)}</span>
      {m.image ? <img src={asset(`/images/model-${m.image}.webp`)} width={600} height={450} loading="lazy" decoding="async" alt={altOf(m)} /> : <NoPicture model={m} />}
      <p className="category">{m.shape}</p>
      <h3>{m.slug ? <a href={to(modelPath(m))}>{m.title}</a> : m.title}</h3>
      {m.model ? <p className="model">{m.model}</p> : <p className="model"><Pending>Model number to be confirmed</Pending></p>}
      {m.facts.length > 0 && <ul className="facts">{m.facts.map((f) => <li key={f}>{f}</li>)}</ul>}
      <div className="card-actions">
        <EnquireLink className="go" context={{ type: "quote", solution: familyDetails[m.family].solution, product: m.model ? `${m.title} (${m.model})` : m.title, source: `Model: ${m.model ?? m.title}` }}>
          Request a quote<span className="sr"> for {m.title}</span>
        </EnquireLink>
        <ContactAction channel="whatsapp" className="go whatsapp-link" source={`Model: ${m.model ?? m.title}`} product={`${brandOf(m)} ${m.title}${m.model ? ` (${m.model})` : ""}`}>WhatsApp<span className="sr"> about {m.title}</span></ContactAction>
      </div>
    </li>
  );
}

export function RangeCard({ range: p }: { range: Range }) {
  return (
    <li>
      <div className="shot" style={{ background: p.background }}>
        <img src={asset(`/images/product-${p.slug}.webp`)} width={513} height={646} loading="lazy" decoding="async" alt={p.alt} style={{ objectPosition: p.position }} />
      </div>
      <div className="card-body">
        <p className="category">{p.category}</p>
        <h4>{p.name}</h4>
        <p>{p.summary}</p>
        <div className="card-actions">
          <EnquireLink className="button small" context={{ type: "quote", product: p.name, source: `Product: ${p.name}` }}>Request a quote<span className="sr"> for {p.name}</span></EnquireLink>
          <a className="link" href={p.official} rel="noopener" target="_blank">Hikvision page<span className="sr"> for {p.name} (opens in a new tab)</span></a>
        </div>
      </div>
    </li>
  );
}

export function Faqs({ items }: { items: { q: string; a: string }[] }) {
  return (
    <div className="faqs">
      {items.map((f) => (
        <details key={f.q} name="faq">
          <summary>{f.q}</summary>
          <p>{f.a}</p>
        </details>
      ))}
    </div>
  );
}

export type LinkItem = { href: string; name: string; text: string; icon?: React.ReactNode };

/** Cards where the whole tile is one link. */
export function LinkCards({ items, label = "Read more" }: { items: LinkItem[]; label?: string }) {
  return (
    <ul className="link-cards">
      {items.map((i) => (
        <li key={i.href}>
          <a href={to(i.href)}>
            {i.icon && <span className="badge">{i.icon}</span>}
            <b>{i.name}</b>
            <span>{i.text}</span>
            <span className="go">{label} <Arrow /></span>
          </a>
        </li>
      ))}
    </ul>
  );
}
