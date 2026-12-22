import type { ReactNode } from "react";
import { contactRows } from "@/lib/config";
import type { EnquiryContext } from "@/lib/events";
import { ContactAction, ContactBar } from "./contact";
import { EnquiryForm } from "./enquiry-form";
import { Footer } from "./footer";
import { Header } from "./header";
import { Icon } from "./icons";
import { Ribbons } from "./ribbons";
import { Eyebrow, Pending } from "./ui";

/** Header, enquiry form and footer around every page. The form opens with the page’s own subject filled in. */
export function Shell({ children, current, enquiry }: { children: ReactNode; current?: string; enquiry?: EnquiryContext & { title?: ReactNode } }) {
  const { title, ...context } = enquiry ?? { source: "Enquiry section" };
  return (
    <>
      <a className="skip" href="#main">Skip to content</a>
      <Header current={current} />
      <main id="main" tabIndex={-1}>
        {children}
        <section id="enquiry" className="enquiry" aria-labelledby="enquiry-title">
          <Ribbons tone="dark" />
          <div className="wrap">
            <div className="enquiry-side">
              <div><Eyebrow>Talk to us</Eyebrow><h2 id="enquiry-title">{title ?? <>Tell us <em>about your site</em></>}</h2></div>
              <p>A few details are enough to start. If you are not sure what you need, say so and we will work it out with you.</p>
              <dl>
                {contactRows.map((row) => (
                  <div key={row.label}>
                    <dt>{row.label}</dt>
                    <dd>{row.value ? (row.href ? <a href={row.href}>{row.value}</a> : row.value) : <Pending>To be supplied</Pending>}</dd>
                  </div>
                ))}
              </dl>
              <div className="actions">
                <ContactAction channel="whatsapp" source="Enquiry section" className="button ghost">WhatsApp us</ContactAction>
                <ContactAction channel="phone" source="Enquiry section" className="button ghost">Call us</ContactAction>
              </div>
            </div>
            <EnquiryForm initial={context} />
          </div>
        </section>
      </main>
      <Footer />
      <ContactAction channel="whatsapp" source="Floating button" className="float"><Icon name="chat" />WhatsApp</ContactAction>
      <ContactBar />
    </>
  );
}
