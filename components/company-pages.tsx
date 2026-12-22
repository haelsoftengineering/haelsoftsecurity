import { asset, business, to } from "@/lib/config";
import { faqs } from "@/lib/content";
import { guides } from "@/lib/details";
import { enquiryTypes, type EnquiryType } from "@/lib/enquiry";
import { modelDetails } from "@/lib/model-details";
import { models } from "@/lib/models";
import { Faqs, LinkCards } from "./cards";
import { Library, type LibraryItem } from "./library";
import { PageHero, Points, Section, Ticks } from "./page";
import { Shell } from "./shell";
import { StorageEstimator } from "./storage-estimator";
import { Arrow, EnquireLink, Pending } from "./ui";

export function AboutPage() {
  return (
    <Shell current="/about" enquiry={{ type: "survey", source: "About page" }}>
      <PageHero tone="dark" trail={[{ name: "About", path: "/about" }]} eyebrow="About us" title={<>Security engineering <em>from Haelsoft</em></>} text={`Haelsoft Security is the security engineering and systems integration business of ${business.parent}. We design, supply, install and maintain electronic security systems.`} media={<img src={asset("/images/hero-1200.webp")} width={1200} height={675} alt="Model of a site at night. Red light on the ground shows the area each camera covers." />}>
        <a className="button" href={to("/services")}>See our services</a>
        <a className="button outline" href={to("/contact")}>Contact us</a>
      </PageHero>
      <section className="block">
        <div className="wrap two-lists">
          <div><h2>Our mission</h2><p className="lead">To deliver reliable, professionally installed Hikvision security systems that help people and organisations protect their people, property and operations.</p></div>
          <div><h2>Our vision</h2><p className="lead">To become one of Nigeria’s recognised specialists in intelligent video surveillance and integrated security.</p></div>
        </div>
      </section>
      <Section title="How we work" tone="soft">
        <Points items={[
          { name: "The site comes first", text: "We survey light, distance, power and network before we choose a device." },
          { name: "You can check the plan", text: "The coverage plan and bill of quantities are written down before you commit." },
          { name: "Facts come from datasheets", text: "We confirm each exact model, and never assume one behaves like another." },
          { name: "Security of the system itself", text: "We change default passwords, name each user and limit who can see and export footage." },
          { name: "Tested with you", text: "Recording, permissions and remote viewing are tested in front of you at handover." },
          { name: "Care after handover", text: "Maintenance covers cleaning, health checks and planned upgrades." },
        ]} />
      </Section>
      <Section title="Our relationship with Hikvision">
        <div className="notice"><p>We are an independent company that specialises in Hikvision technology. We are not a Hikvision subsidiary, and Hikvision has not endorsed this website. If we receive a formal partner status, we will state it here with its exact wording.</p></div>
      </Section>
      <Section title="The team" tone="soft"><div className="notice"><Pending>Names, roles and photographs to be supplied, with each person’s permission</Pending></div></Section>
    </Shell>
  );
}

export function ProjectsPage() {
  return (
    <Shell current="/projects" enquiry={{ type: "survey", source: "Projects page", title: <>Start <em>your project</em></> }}>
      <PageHero trail={[{ name: "Projects", path: "/projects" }]} eyebrow="Projects" title={<>Case studies need <em>the client’s permission</em></>} text="No case studies are published yet. A security project says a lot about a building, so we publish one only when the client has agreed in writing.">
        <EnquireLink className="button" context={{ type: "survey", source: "Projects page" }}>Discuss your project</EnquireLink>
        <a className="button outline" href={to("/services")}>See how a project runs</a>
      </PageHero>
      <section className="block" data-tone="soft">
        <div className="wrap two-lists">
          <div><h2>What a case study will show</h2><Ticks items={["The kind of site and the problem to solve", "What was designed, and why", "The product families used", "What changed for the client, with evidence", "Photographs approved by the client"]} /></div>
          <div><h2>What we never publish</h2><Ticks items={["Footage or live views from a client’s cameras", "Camera positions, site plans or network details", "Passwords or system settings", "A client’s name or words without written approval"]} /></div>
        </div>
      </section>
    </Shell>
  );
}

export function ResourcesPage() {
  const items: LibraryItem[] = [
    ...guides.map((g) => ({ kind: "Guide" as const, name: g.title, text: `${g.summary} ${g.minutes} minute read.`, href: `/resources/${g.slug}` })),
    ...models.flatMap((m) => {
      const sheet = m.slug && modelDetails[m.slug]?.datasheet;
      return sheet && sheet.url ? [{ kind: "Datasheet" as const, name: m.model!, text: `${m.title}. ${sheet.date}.`, href: sheet.url, external: true }] : [];
    }),
  ];
  return (
    <Shell current="/resources" enquiry={{ type: "quote", source: "Resources page", title: <>Still have <em>a question?</em></> }}>
      <PageHero trail={[{ name: "Resources", path: "/resources" }]} eyebrow="Resources" title={<>Know what to ask <em>before you buy</em></>} text="Short guides, official datasheets and a storage calculator." />
      <section className="block"><div className="wrap"><h2 className="sr">Library</h2><Library items={items} /></div></section>
      <section className="resources soft"><div className="wrap"><div><h2>Common questions</h2><Faqs items={faqs} /></div><StorageEstimator /></div></section>
    </Shell>
  );
}

export function GuidePage({ slug }: { slug: string }) {
  const g = guides.find((x) => x.slug === slug)!;
  return (
    <Shell current={`/resources/${slug}`} enquiry={{ type: "survey", source: `Guide: ${g.title}`, title: <>Want us to <em>work it out with you?</em></> }}>
      <PageHero trail={[{ name: "Resources", path: "/resources" }, { name: g.title, path: `/resources/${slug}` }]} eyebrow={`Guide, ${g.minutes} minute read`} title={g.title} text={g.summary} />
      <section className="block">
        <div className="wrap article">
          <article>
            <Pending>Draft: a Haelsoft engineer must review this guide before launch</Pending>
            {g.sections.map((s) => <section key={s.heading}><h2>{s.heading}</h2>{s.text.map((t) => <p key={t}>{t}</p>)}</section>)}
          </article>
          {slug === "plan-storage" && <StorageEstimator />}
        </div>
      </section>
      <Section title="More guides" tone="soft"><LinkCards label="Read the guide" items={guides.filter((x) => x.slug !== slug).map((x) => ({ href: `/resources/${x.slug}`, name: x.title, text: x.summary }))} /></Section>
    </Shell>
  );
}

export function ContactPage() {
  return (
    <Shell current="/contact" enquiry={{ type: "quote", source: "Contact page", title: <>Send us <em>your enquiry</em></> }}>
      <PageHero trail={[{ name: "Contact", path: "/contact" }]} eyebrow="Contact" title={<>What do you need <em>help with?</em></>} text="Choose one, and the right form opens below." />
      <section className="block contact-types">
        <div className="wrap">
          <h2 className="sr">Kinds of enquiry</h2>
          <ul className="link-cards">
            {(Object.keys(enquiryTypes) as EnquiryType[]).map((type) => (
              <li key={type}>
                <EnquireLink context={{ type, source: "Contact page" }}>
                  <b>{enquiryTypes[type].label}</b><span>{enquiryTypes[type].intro}</span><span className="go">Open the form <Arrow /></span>
                </EnquireLink>
              </li>
            ))}
          </ul>
        </div>
      </section>
    </Shell>
  );
}

export function PrivacyPage() {
  return (
    <Shell current="/privacy" enquiry={{ source: "Privacy page" }}>
      <PageHero trail={[{ name: "Privacy", path: "/privacy" }]} eyebrow="Privacy" title="What this website collects" text="This page describes how the website works. It is a draft, and a qualified adviser must complete it before launch." />
      <section className="block">
        <div className="wrap article">
          <article>
            <Pending>Draft: legal review required</Pending>
            <section><h2>When you send an enquiry</h2><p>We receive what you type in the form: your name, contact details, the location of the site and what you tell us about the project. We also record which page the form was sent from. We use this to answer your enquiry.</p><p>Please do not send passwords, camera footage or detailed site plans through the form.</p></section>
            <section><h2>Marketing</h2><p>We send marketing messages only if you tick the separate box for them. You can send an enquiry without it.</p></section>
            <section><h2>Visitor statistics</h2><p>If statistics are turned on, the website counts pages viewed and buttons pressed. It does not pass what you type in a form to a statistics service.</p></section>
            <section><h2>To be completed</h2><Ticks items={["Legal name and address of the data controller", "Lawful basis under the Nigeria Data Protection Act 2023", "How long enquiries are kept", "Who else receives them, such as hosting and email providers", "How to ask for a copy, a correction or deletion", "Contact for privacy questions and complaints"]} /></section>
          </article>
        </div>
      </section>
    </Shell>
  );
}
