import { asset, siteUrl, to } from "@/lib/config";
import { families, ranges, solutions } from "@/lib/content";
import { familyDetails, familySlugs, type FamilySlug } from "@/lib/details";
import { modelDetails } from "@/lib/model-details";
import { altOf, brandOf, isCamera, kindOf, models, type Model } from "@/lib/models";
import { dahuaPath, familyPath, modelPath, solutionPath } from "@/lib/routes";
import { LinkCards, ModelCard, RangeCard } from "./cards";
import { DatasheetLink } from "./datasheet-link";
import { Ecosystem } from "./ecosystem";
import { Finder } from "./finder";
import { Icon } from "./icons";
import { Interested } from "./interested";
import { NoPicture } from "./no-picture";
import { JsonLd, PageHero, Points, Section, Ticks } from "./page";
import { Shell } from "./shell";
import { TrackView } from "./track-view";
import { Arrow, EnquireLink, Pending } from "./ui";

const products = { name: "Products", path: "/products" };
const longDate = (iso: string) => new Date(iso).toLocaleDateString("en-GB", { day: "numeric", month: "long", year: "numeric", timeZone: "UTC" });

export function ProductsPage() {
  return (
    <Shell current="/products" enquiry={{ type: "quote", source: "Products page", title: <>Ask for a <em>written quotation</em></> }}>
      <PageHero trail={[products]} eyebrow="Products" title={<>Hikvision and Dahua products, <em>checked before we quote</em></>} text="Search the models below or start from a product family. We confirm the exact model, price and availability in writing.">
        <a className="button" href="#models">Search models</a>
        <EnquireLink className="button outline" context={{ type: "quote", source: "Products page" }}>Request a quote</EnquireLink>
      </PageHero>
      <section className="portfolio"><div className="wrap"><div className="block-head"><h2>Product families</h2><p>Nine families can work as one system.</p></div><Ecosystem /></div></section>
      <section className="catalogue" aria-labelledby="finder-title">
        <div className="wrap">
          <div className="block-head"><h2 id="finder-title">Product models</h2><p>Specifications are shown where we hold the maker’s document for the exact model. Other models are still being confirmed. You can also see <a className="inline-link" href={to(dahuaPath)}>Dahua products on their own page</a>.</p></div>
          <Finder />
          <h3 className="ranges-title">Hikvision ranges to know</h3>
          <ul className="cards five">{ranges.map((r) => <RangeCard key={r.slug} range={r} />)}</ul>
        </div>
      </section>
    </Shell>
  );
}

export function FamilyPage({ slug }: { slug: FamilySlug }) {
  const family = families.find((f) => familySlugs[f.name] === slug)!;
  const d = familyDetails[slug];
  const path = familyPath(family.name);
  const listed = models.some((m) => m.family === slug);
  const cameras = isCamera({ family: slug });
  const inRange = ranges.filter((r) => r.family === slug);
  const quote = { type: "quote" as const, solution: d.solution, product: family.name, source: `Family page: ${family.name}` };
  return (
    <Shell current={path} enquiry={{ ...quote, title: <>Ask about <em>{family.short.replace(/^[A-Z](?=[a-z])/, (c) => c.toLowerCase())}</em></> }}>
      <TrackView event="product_category_view" subject={slug} />
      <PageHero trail={[products, { name: family.name, path }]} eyebrow="Product family" title={family.name} text={d.overview} media={d.image && <img className={d.image.src.startsWith("model-") ? "cut-out" : undefined} src={asset(`/images/${d.image.src}.webp`)} width={800} height={600} alt={d.image.alt} />}>
        <EnquireLink className="button" context={quote}>Request a quote</EnquireLink>
        {listed && <a className="button outline" href="#models">Search models</a>}
      </PageHero>
      <Section title="What the family includes"><Points items={d.types} /></Section>
      {listed && <section className="catalogue"><div className="wrap"><div className="block-head"><h2>{cameras ? "Camera models" : "Models"}</h2><p>Specifications come from the maker’s document for each exact model.</p></div><Finder family={slug} /></div></section>}
      {inRange.length > 0 && <Section title={inRange.length > 1 ? "Ranges to know" : "A range to know"} tone={listed ? undefined : "soft"}><ul className="cards ranges-few">{inRange.map((r) => <RangeCard key={r.slug} range={r} />)}</ul></Section>}
      <section className="block">
        <div className="wrap two-lists">
          <div><h2>Where it is used</h2><Ticks items={d.uses} /></div>
          <div><h2>What to tell us</h2><Ticks items={d.tell} /></div>
        </div>
      </section>
      {!listed && (
        <Section title="Models" tone="soft">
          <div className="notice"><p>We have not listed individual models in this family yet. Each one is added only after we have checked its datasheet. Tell us what you need, and we will confirm a model in the quotation.</p><EnquireLink className="button" context={quote}>Ask for a model</EnquireLink></div>
        </Section>
      )}
      <Section title="Solutions that use it"><LinkCards items={solutions.filter((s) => d.solutions.includes(s.id)).map((s) => ({ href: solutionPath(s.id), name: s.name, text: s.outcome, icon: <Icon name={s.icon} /> }))} /></Section>
    </Shell>
  );
}

export function DahuaPage() {
  const quote = { type: "quote" as const, product: "Dahua products", source: "Dahua page" };
  return (
    <Shell current={dahuaPath} enquiry={{ ...quote, title: <>Ask about <em>Dahua products</em></> }}>
      <TrackView event="product_category_view" subject="dahua" />
      <PageHero trail={[products, { name: "Dahua", path: dahuaPath }]} eyebrow="Products by brand" title={<>Dahua products, <em>supplied and installed</em></>} text="We lead with Hikvision, and supply Dahua when it suits the site, the budget or the system you already have. We confirm the exact model, price and availability in writing.">
        <a className="button" href="#models">Search Dahua models</a>
        <EnquireLink className="button outline" context={quote}>Request a quote</EnquireLink>
      </PageHero>
      <section className="catalogue" aria-labelledby="dahua-models">
        <div className="wrap">
          <div className="block-head"><h2 id="dahua-models">Dahua models</h2><p>Specifications are shown where we hold Dahua’s document for the exact model. Where a card has no model number, we confirm it in the quotation.</p></div>
          <Finder brand="Dahua" />
        </div>
      </section>
      <Section title="Our relationship with Dahua">
        <div className="notice"><p>We are an independent company. We do not claim authorised Dahua partner, distributor or reseller status, and Dahua has not endorsed this website.</p></div>
      </Section>
    </Shell>
  );
}

export function ModelPage({ model: m }: { model: Model }) {
  const d = m.slug ? modelDetails[m.slug] : undefined;
  const path = modelPath(m);
  const family = families.find((f) => familySlugs[f.name] === m.family)!;
  const name = `${m.title} (${m.model})`;
  const quote = { type: "quote" as const, solution: "CCTV", product: name, source: `Model page: ${m.model}` };
  const kind = kindOf(m);
  const brand = brandOf(m);
  const similar = models.filter((x) => x !== m && x.slug && x.family === m.family && (m.family === "traffic" || x.use === m.use)).sort((a, b) => Number(brandOf(b) === brand) - Number(brandOf(a) === brand)).slice(0, 4);
  return (
    <Shell current={path} enquiry={{ ...quote, title: <>Ask about <em>this {isCamera(m) ? "camera" : "product"}</em></> }}>
      <TrackView event="product_view" subject={m.model!} />
      <JsonLd data={{ "@type": "Product", name: m.title, model: m.model, brand: { "@type": "Brand", name: brand }, category: kind, ...(m.image && { image: new URL(`/images/model-${m.image}.webp`, siteUrl).href }), ...(d && { description: d.summary }) }} />
      <PageHero
        trail={[products, { name: family.name, path: familyPath(family.name) }, { name: m.model!, path }]}
        eyebrow={`${m.label ?? brand} ${kind}`} title={m.title}
        text={<><span className="model-code">{m.model}</span>{d?.summary ?? "We have the name and number of this model, and are waiting for its datasheet."}</>}
        media={m.image ? <img className={brand === "Dahua" ? "cut-out small" : "cut-out"} src={asset(`/images/model-${m.image}.webp`)} width={800} height={600} alt={altOf(m)} /> : <NoPicture model={m} />}
      >
        <EnquireLink className="button" context={quote}>Request a quote</EnquireLink>
        <EnquireLink className="button outline" context={{ ...quote, description: `Please confirm availability and lead time for ${m.model}.` }}>Confirm availability</EnquireLink>
      </PageHero>
      {m.discontinued && <section className="block"><div className="wrap"><p className="advice"><b>Check first.</b> {brand} lists this model as discontinued. We confirm whether stock is still available, or offer a current replacement, before we quote.</p></div></section>}
      {d ? (
        <>
          <section className="block">
            <div className="wrap two-lists">
              <div><h2>Key features</h2><Ticks items={d.features} /></div>
              <div><h2>Where it fits</h2><Ticks items={d.uses} />{d.note && <p className="advice"><b>Check first.</b> {d.note}</p>}</div>
            </div>
          </section>
          <Interested quote={quote} product={`${brand} ${name}`} />
          <Section title="Specification" tone="soft" text={`Copied from ${brand}’s document for this exact model. Other versions can differ.`}>
            <div className="spec-groups">
              {d.specs.map((g) => (
                <table key={g.group}>
                  <caption>{g.group}</caption>
                  <tbody>{g.rows.map(([k, v]) => <tr key={k}><th scope="row">{k}</th><td>{v}</td></tr>)}</tbody>
                </table>
              ))}
            </div>
            <div className="source">
              <p>Source: {brand}, {d.datasheet.title}, {d.datasheet.date}. Checked {longDate(m.reviewed)}.</p>
              {d.datasheet.url && <DatasheetLink href={d.datasheet.url} model={m.model!} brand={brand} />}
            </div>
          </Section>
        </>
      ) : (
        <>
        <Interested quote={quote} product={`${brand} ${name}`} />
        <Section title="Specification" tone="soft">
          <div className="notice">
            <Pending>Datasheet to be supplied</Pending>
            <p>We do not publish figures taken from similar models. Ask us about {m.model}, and we will confirm its specification in the quotation.</p>
            <p className="small-note">Name and number from: {m.source}. Checked {longDate(m.reviewed)}.</p>
          </div>
        </Section>
        </>
      )}
      {similar.length > 0 && (
        <Section title={m.use === "Perimeter" ? "Other perimeter models" : "Other models to consider"} text="Listed because they belong to the same group. We confirm compatibility for each system.">
          <div className="models"><ul>{similar.map((x) => <ModelCard key={x.model} model={x} />)}</ul></div>
          <a className="link" href={to("/products")}>All products <Arrow /></a>
        </Section>
      )}
    </Shell>
  );
}
