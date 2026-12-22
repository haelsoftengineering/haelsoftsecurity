import { asset, to } from "@/lib/config";
import { faqs, families, industries, solutions, stages, type SolutionId } from "@/lib/content";
import { familySlugs, industryDetails, services, solutionDetails, type FamilySlug } from "@/lib/details";
import { familyPath, industryPath, solutionPath } from "@/lib/routes";
import { Faqs, LinkCards } from "./cards";
import { Icon } from "./icons";
import { PageHero, Points, Section, Ticks } from "./page";
import { Shell } from "./shell";
import { TrackView } from "./track-view";
import { Arrow, EnquireLink } from "./ui";

const all = { name: "Solutions", path: "/solutions" };
const lower = (name: string) => (/^[A-Z]{2}/.test(name) ? name : name.charAt(0).toLowerCase() + name.slice(1));
const sitePicture = (id: SolutionId, name: string) => <img src={asset(`/images/site-${id}.webp`)} width={1600} height={1000} alt={`Model of a site showing where ${lower(name)} works`} />;
const familyLinks = (slugs: FamilySlug[]) => families.filter((f) => slugs.includes(familySlugs[f.name])).map((f) => ({ href: familyPath(f.name), name: f.name, text: f.items, icon: <Icon name={f.icon} /> }));
const solutionLinks = (ids: SolutionId[]) => solutions.filter((s) => ids.includes(s.id)).map((s) => ({ href: solutionPath(s.id), name: s.name, text: s.outcome, icon: <Icon name={s.icon} /> }));

export function SolutionsPage() {
  return (
    <Shell current="/solutions" enquiry={{ type: "survey", source: "Solutions page" }}>
      <PageHero tone="dark" trail={[all]} eyebrow="Solutions" title={<>Start with what you need <em>to protect</em></>} text="Each solution can work alone or as part of one system. Each page explains the problem, the equipment and what must be planned.">
        <EnquireLink className="button" context={{ type: "survey", source: "Solutions page" }}>Book a site survey</EnquireLink>
      </PageHero>
      <section className="block">
        <div className="wrap">
          <h2 className="sr">All solutions</h2>
          <ul className="picture-cards">
            {solutions.map((s) => (
              <li key={s.id}>
                {sitePicture(s.id, s.name)}
                <div>
                  <h3>{s.name}</h3>
                  <p>{s.outcome}</p>
                </div>
                <SolutionLink id={s.id} name={s.name} />
              </li>
            ))}
            <li className="unsure">
              <h3>Not sure where to start?</h3>
              <p>Tell us what worries you, and we will suggest a plan.</p>
              <EnquireLink className="go" context={{ type: "survey", source: "Solutions page: not sure" }}>Book a site survey <Arrow /></EnquireLink>
            </li>
          </ul>
        </div>
      </section>
    </Shell>
  );
}

const SolutionLink = ({ id, name }: { id: SolutionId; name: string }) => <a className="cover" href={to(solutionPath(id))}><span className="go">Explore<span className="sr"> {name}</span> <Arrow /></span></a>;

export function SolutionPage({ id }: { id: SolutionId }) {
  const s = solutions.find((x) => x.id === id)!;
  const d = solutionDetails[id];
  const path = solutionPath(id);
  const survey = { type: "survey" as const, solution: s.formOption, source: `Solution page: ${s.name}` };
  return (
    <Shell current={path} enquiry={{ ...survey, title: <>Plan {lower(s.name)} <em>for your site</em></> }}>
      <TrackView event="solution_view" subject={d.slug} />
      <PageHero tone="dark" trail={[all, { name: s.name, path }]} eyebrow="Solution" title={s.name} text={s.outcome} media={sitePicture(id, s.name)}>
        <EnquireLink className="button" context={survey}>Book a site survey</EnquireLink>
        <EnquireLink className="button outline" context={{ ...survey, type: "quote" }}>Request a quote</EnquireLink>
      </PageHero>
      <section className="block">
        <div className="wrap two-lists">
          <div><h2>The problem</h2><p className="lead">{d.challenge}</p></div>
          <div><h2>Where it works</h2><Ticks items={d.where} /></div>
        </div>
      </section>
      <Section title="How the parts work together" tone="soft"><Points numbered items={d.chain} /></Section>
      <Section title="What must be planned" text="These points decide whether the system works on the day you need it.">
        <dl className="plan">{d.plan.map((p) => <div key={p.topic}><dt>{p.topic}</dt><dd>{p.text}</dd></div>)}</dl>
      </Section>
      <Section title="Product families involved" tone="soft"><LinkCards items={familyLinks(d.families)} /></Section>
      <Section title="Where it matters most"><LinkCards items={industries.filter((i) => d.industries.includes(i.id)).map((i) => ({ href: industryPath(i.id), name: i.name, text: i.challenge, icon: <Icon name={i.icon} /> }))} /></Section>
      {d.faqs.length > 0 && <Section title="Common questions" tone="soft"><Faqs items={d.faqs.map((n) => faqs[n])} /></Section>}
    </Shell>
  );
}

export function IndustriesPage() {
  return (
    <Shell current="/industries" enquiry={{ type: "survey", source: "Industries page" }}>
      <PageHero tone="dark" trail={[{ name: "Industries", path: "/industries" }]} eyebrow="Industries" title={<>Different sites, <em>different risks</em></>} text="An estate gate and a hospital store need different plans. Choose the kind of site closest to yours.">
        <EnquireLink className="button" context={{ type: "survey", source: "Industries page" }}>Book a site survey</EnquireLink>
      </PageHero>
      <section className="block"><div className="wrap"><h2 className="sr">All industries</h2><LinkCards items={industries.map((i) => ({ href: industryPath(i.id), name: i.name, text: i.challenge, icon: <Icon name={i.icon} /> }))} /></div></section>
    </Shell>
  );
}

export function IndustryPage({ id }: { id: string }) {
  const i = industries.find((x) => x.id === id)!;
  const d = industryDetails[id];
  const path = industryPath(id);
  const survey = { type: "survey" as const, customerType: i.customerType, source: `Industry page: ${i.name}` };
  return (
    <Shell current={path} enquiry={{ ...survey, title: <>Tell us about <em>your site</em></> }}>
      <TrackView event="industry_view" subject={d.slug} />
      <PageHero tone="dark" trail={[{ name: "Industries", path: "/industries" }, { name: i.name, path }]} eyebrow="Industry" title={<>Security for <em>{lower(i.name)}</em></>} text={i.challenge} media={sitePicture(d.solutions[0], solutions.find((s) => s.id === d.solutions[0])!.name)}>
        <EnquireLink className="button" context={survey}>Book a site survey</EnquireLink>
        <EnquireLink className="button outline" context={{ ...survey, type: "quote" }}>Request a quote</EnquireLink>
      </PageHero>
      <Section title="Common needs"><Points items={d.cases} /></Section>
      <section className="block" data-tone="soft">
        <div className="wrap two-lists">
          <div><h2>What we plan first</h2><p className="lead">{i.plan.replace(/\.?$/, ".")}</p></div>
          <div><h2>Before you decide</h2><Ticks items={d.plan} /></div>
        </div>
      </section>
      <Section title="Solutions to look at"><LinkCards items={solutionLinks(d.solutions)} /></Section>
      <Section title="Product families involved" tone="soft"><LinkCards items={familyLinks(d.families)} /></Section>
    </Shell>
  );
}

export function ServicesPage() {
  return (
    <Shell current="/services" enquiry={{ type: "survey", source: "Services page" }}>
      <PageHero tone="dark" trail={[{ name: "Services", path: "/services" }]} eyebrow="Services" title={<>One team from <em>survey to service</em></>} text="Ask for the whole project or for one part of it.">
        <EnquireLink className="button" context={{ type: "survey", source: "Services page" }}>Book a site survey</EnquireLink>
        <EnquireLink className="button outline" context={{ type: "maintenance", source: "Services page" }}>Request maintenance</EnquireLink>
      </PageHero>
      <section className="block"><div className="wrap"><h2 className="sr">All services</h2><LinkCards items={services.map((s) => ({ href: `/services/${s.slug}`, name: s.name, text: s.summary }))} /></div></section>
      <section className="services soft"><div className="wrap"><div className="block-head"><h2>How a project runs</h2><p>You get a document at every stage.</p></div><Stages /></div></section>
    </Shell>
  );
}

const Stages = () => <ol>{stages.map((s) => <li key={s.name}><h3>{s.name}</h3><p>{s.text}</p><p className="gives">{s.gives}</p></li>)}</ol>;

export function ServicePage({ slug }: { slug: string }) {
  const s = services.find((x) => x.slug === slug)!;
  const context = { type: s.type, source: `Service page: ${s.name}` };
  return (
    <Shell current={`/services/${slug}`} enquiry={{ ...context, title: s.ask }}>
      <PageHero tone="dark" trail={[{ name: "Services", path: "/services" }, { name: s.name, path: `/services/${slug}` }]} eyebrow="Service" title={s.name} text={s.summary}>
        <EnquireLink className="button" context={context}>{s.ask}</EnquireLink>
      </PageHero>
      <section className="block">
        <div className="wrap two-lists">
          <div><h2>What it includes</h2><Ticks items={s.includes} /></div>
          <div className="receive"><h2>What you receive</h2><p className="lead">{s.gives}</p></div>
        </div>
      </section>
      <Section title="Other services" tone="soft"><LinkCards items={services.filter((x) => x.slug !== slug).map((x) => ({ href: `/services/${x.slug}`, name: x.name, text: x.summary }))} /></Section>
    </Shell>
  );
}
