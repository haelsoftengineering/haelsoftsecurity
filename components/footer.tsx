import { business, contactRows, to } from "@/lib/config";
import { families, industries, solutions } from "@/lib/content";
import { dahuaPath, familyPath, industryPath, solutionPath } from "@/lib/routes";
import { ContactAction } from "./contact";
import { EnquireLink, Logo, Pending } from "./ui";

const company = [["About", "/about"], ["Services", "/services"], ["Projects", "/projects"], ["Resources", "/resources"], ["Contact", "/contact"], ["Privacy", "/privacy"]];

export function Footer() {
  return (
    <footer className="footer">
      <div className="wrap">
        <div className="footer-top">
          <div><h2>Need a price or a second opinion?</h2><p>Tell us what you have in mind. We confirm models and availability in writing.</p></div>
          <div className="actions">
            <EnquireLink className="button" context={{ type: "quote", source: "Footer" }}>Request a quote</EnquireLink>
            <ContactAction channel="whatsapp" source="Footer" className="button ghost">WhatsApp</ContactAction>
          </div>
        </div>
        <div className="footer-main">
          <div>
            <Logo />
            <p>{business.descriptor}. A business of {business.parent}, Nigeria.</p>
            <dl>
              {contactRows.map((row) => <div key={row.label}><dt>{row.label}</dt><dd>{row.value ? (row.href ? <a href={row.href}>{row.value}</a> : row.value) : <Pending>To be supplied</Pending>}</dd></div>)}
            </dl>
          </div>
          <nav aria-label="Footer">
            <div><h3>Products</h3><ul>{families.map((f) => <li key={f.name}><a href={to(familyPath(f.name))}>{f.name}</a></li>)}<li><a href={to(dahuaPath)}>Dahua products</a></li><li><a href={to("/products")}>All products</a></li></ul></div>
            <div><h3>Solutions</h3><ul>{solutions.map((s) => <li key={s.id}><a href={to(solutionPath(s.id))}>{s.name}</a></li>)}</ul></div>
            <div><h3>Industries</h3><ul>{industries.map((i) => <li key={i.id}><a href={to(industryPath(i.id))}>{i.name}</a></li>)}</ul></div>
            <div><h3>Company</h3><ul>{company.map(([label, href]) => <li key={label}><a href={to(href)}>{label}</a></li>)}</ul></div>
          </nav>
        </div>
        <div className="legal">
          <p>Haelsoft Security is an independent business and does not claim authorised Hikvision or Dahua partner, distributor or reseller status. Hikvision, Dahua and their product names are trademarks of their owners. Product images: Hikvision and Dahua.</p>
        </div>
      </div>
    </footer>
  );
}
