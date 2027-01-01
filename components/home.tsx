import { asset, business, to } from "@/lib/config";
import { dahuaPath, modelPath } from "@/lib/routes";
import { audiences, faqs, outcomes, ranges, stages } from "@/lib/content";
import { Ecosystem } from "./ecosystem";
import { Fluid } from "./fluid";
import { Icon } from "./icons";
import { Models } from "./models";
import { Industries } from "./industries";
import { MotionToggle } from "./motion-toggle";
import { Ribbons } from "./ribbons";
import { Faqs, RangeCard } from "./cards";
import { Shell } from "./shell";
import { Solutions } from "./solutions";
import { StorageEstimator } from "./storage-estimator";
import { Arrow, EnquireLink, Eyebrow } from "./ui";

function Hero() {
  return (
    <section className="hero" aria-labelledby="hero-title">
      <Ribbons tone="light" />
      <div className="wrap">
        <div className="hero-copy">
          <Eyebrow>Hikvision supplier and installer in Nigeria</Eyebrow>
          <h1 id="hero-title">Intelligent Security. <em>Engineered for Protection.</em></h1>
          <p>Haelsoft Security supplies and installs Hikvision and Dahua CCTV, access control and intercom systems across Nigeria. We design each system for its site, and maintain it after handover.</p>
          <div className="actions">
            <EnquireLink className="button" context={{ type: "survey", source: "Hero" }}>Request a security consultation</EnquireLink>
            <a className="button dark" href={to("/products")}>Explore Hikvision products <Arrow /></a>
          </div>
        </div>
        <div className="showcase">
          <svg className="view" viewBox="0 0 560 560" aria-hidden="true">
            <defs><linearGradient id="view" x1="0" y1="0" x2="1" y2="1"><stop stopColor="#d7000f" stopOpacity=".30" /><stop offset="1" stopColor="#d7000f" stopOpacity="0" /></linearGradient></defs>
            <path d="M150 130 560 250 A430 430 0 0 1 270 560Z" fill="url(#view)" />
            <path d="M420 209 A282 282 0 0 1 228 410M490 229 A354 354 0 0 1 250 483" fill="none" stroke="#d7000f" strokeOpacity=".45" strokeDasharray="3 6" />
          </svg>
          <a className="product-card one" href={to(modelPath({ family: "video-surveillance", slug: "ids-2cd5387g2-v-xs" }))}><img src={asset("/images/model-2cd5387.webp")} width={530} height={560} fetchPriority="high" alt="Hikvision DeepinViewX turret camera" /><span>Video surveillance</span></a>
          <a className="product-card two" href={to(modelPath({ family: "video-surveillance", slug: "ds-2de2c400mwg-e" }))}><img src={asset("/images/model-2de2c400.webp")} width={436} height={560} alt="Hikvision pan and tilt camera" /><span>Pan and tilt</span></a>
          <a className="product-card three" href={to("/products/video-surveillance")}><img src={asset("/images/model-colorvu-8mp.webp")} width={560} height={270} alt="Hikvision ColorVu bullet camera" /><span>ColorVu bullet</span></a>
          <EnquireLink className="price-chip" context={{ type: "quote", source: "Hero products" }}><small>Price and availability</small>Request a quote</EnquireLink>
        </div>
      </div>
      <MotionToggle />
    </section>
  );
}

function Why() {
  return (
    <section className="why" aria-labelledby="why-title">
      <div className="wrap">
        <div className="split">
          <div><Eyebrow>Why it matters</Eyebrow><h2 id="why-title">A camera is one part of <em>a safe site</em></h2></div>
          <div>
            <p className="lead">The rest is what it watches, who gets the alert and what they do next.</p>
            <p>We connect cameras, doors, gates, alarms and the network behind them, so the people responsible for a site can see a problem and act on it.</p>
            <a className="link" href={to("/solutions")}>Explore solutions <Arrow /></a>
          </div>
        </div>
        <ul className="outcomes">{outcomes.map((o) => <li key={o.text}><Icon name={o.icon} />{o.text}</li>)}</ul>
      </div>
    </section>
  );
}

function About() {
  return (
    <section id="about" className="about" aria-labelledby="about-title">
      <div className="wrap">
        <div>
          <Eyebrow>About Haelsoft Security</Eyebrow>
          <h2 id="about-title">We plan what every camera should see <em>before we mount one.</em></h2>
          <p>Haelsoft Security is the security engineering and systems integration business of {business.parent}. We are independent, and we specialise in Hikvision technology. We also supply Dahua.</p>
          <ul className="pillars">
            <li><h3>Design</h3><p>A survey, then a coverage plan you can check.</p></li>
            <li><h3>Install</h3><p>Mounted, cabled, labelled and tested with you.</p></li>
            <li><h3>Maintain</h3><p>Cleaned, checked and updated after handover.</p></li>
          </ul>
          <div className="actions">
            <a className="button" href={to("/services")}>See how we work <Arrow /></a>
            <a className="button ghost" href={to("/about")}>About us</a>
          </div>
        </div>
        <div className="site-view">
          <img src={asset("/images/hero.webp")} srcSet={`${asset("/images/hero-1200.webp")} 1200w, ${asset("/images/hero.webp")} 2400w`} sizes="(max-width: 960px) 160vw, 1100px" width={2400} height={1350} loading="lazy" decoding="async" alt="Model of an office and warehouse site at night. Red light on the ground shows the area each camera covers." />
          <Fluid />
        </div>
      </div>
    </section>
  );
}

function Portfolio() {
  return (
    <section id="products" className="portfolio" aria-labelledby="products-title">
      <div className="wrap">
        <div className="head">
          <div><Eyebrow>Products</Eyebrow><h2 id="products-title">Hikvision products, <em>matched to the job</em></h2></div>
          <p>Nine product families can work as one system. Choose one to see what it includes.</p>
        </div>
        <Ecosystem />
      </div>
    </section>
  );
}

function Catalogue() {
  return (
    <section className="catalogue" aria-labelledby="catalogue-title">
      <div className="wrap">
        <Models heading={<><Eyebrow>From the range</Eyebrow><h2 id="catalogue-title">Camera models</h2><p>Prices are not shown online. We confirm the exact model, price and availability in a quotation. We also supply <a className="inline-link" href={to(dahuaPath)}>Dahua products</a>.</p></>} />
        <h3 className="ranges-title">Hikvision ranges to know</h3>
        <ul className="cards five">{ranges.map((r) => <RangeCard key={r.slug} range={r} />)}</ul>
      </div>
    </section>
  );
}

function Audiences() {
  return (
    <section id="audiences" className="audiences" aria-labelledby="audiences-title">
      <div className="wrap">
        <Eyebrow>Who we work with</Eyebrow>
        <h2 id="audiences-title">Start from <em>where you are</em></h2>
        <ul>
          {audiences.map((a) => (
            <li key={a.name}>
              <span className="badge"><Icon name={a.icon} /></span>
              <h3>{a.name}</h3>
              <p>{a.text}</p>
              <EnquireLink className="go" context={{ type: a.type, source: `Audience: ${a.name}` }}>{a.action} <Arrow /></EnquireLink>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}

function Services() {
  return (
    <section id="services" className="services" aria-labelledby="services-title">
      <div className="wrap">
        <div className="head">
          <div><Eyebrow>Services</Eyebrow><h2 id="services-title">You get a document <em>at every stage</em></h2></div>
          <p>Consultation, survey, design, supply, installation, integration, training, maintenance and upgrades, in one sequence.</p>
        </div>
        <ol>
          {stages.map((s) => (
            <li key={s.name}>
              <h3>{s.name}</h3>
              <p>{s.text}</p>
              <p className="gives"><span className="sr">You receive: </span>{s.gives}</p>
            </li>
          ))}
        </ol>
        <EnquireLink className="button dark" context={{ type: "survey", source: "How we work" }}>Book a site assessment <Arrow /></EnquireLink>
      </div>
    </section>
  );
}

function Projects() {
  return (
    <section id="projects" className="projects" aria-labelledby="projects-title">
      <div className="wrap">
        <div><Eyebrow>Projects</Eyebrow><h2 id="projects-title">Projects appear here only <em>with the client’s permission</em></h2></div>
        <div>
          <p>A published case study can reveal how a building is protected. We ask for written approval and review every photo before anything goes online.</p>
        </div>
      </div>
    </section>
  );
}

function Resources() {
  return (
    <section id="resources" className="resources" aria-labelledby="resources-title">
      <div className="wrap">
        <div>
          <Eyebrow>Resources</Eyebrow>
          <h2 id="resources-title">Before you buy, <em>know what to ask</em></h2>
          <Faqs items={faqs} />
          <a className="link" href={to("/resources")}>Guides and datasheets <Arrow /></a>
        </div>
        <StorageEstimator />
      </div>
    </section>
  );
}

export function Home() {
  return (
    <Shell>
      <Hero />
      <Why />
      <About />
      <Portfolio />
      <Catalogue />
      <Solutions />
      <Industries />
      <Services />
      <Audiences />
      <Resources />
      <Projects />
    </Shell>
  );
}
