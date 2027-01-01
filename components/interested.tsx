import { ContactAction } from "./contact";
import type { EnquiryContext } from "@/lib/events";
import { Icon } from "./icons";
import { EnquireLink } from "./ui";

/** The call to action on every product page: a quotation, WhatsApp or a call, each about this product. */
export function Interested({ quote, product }: { quote: EnquiryContext; product: string }) {
  const source = `Product panel: ${quote.product}`;
  return (
    <section className="block interested" aria-labelledby="interested-title">
      <div className="wrap">
        <div className="interested-panel">
          <h2 id="interested-title">Interested in this product?</h2>
          <p>Get the current price, availability and expert advice from Haelsoft Security.</p>
          <div className="actions">
            <EnquireLink className="button" context={{ ...quote, source }}>Request a quote</EnquireLink>
            <ContactAction channel="whatsapp" source={source} product={product} className="button whatsapp"><Icon name="chat" />WhatsApp us</ContactAction>
            <ContactAction channel="phone" source={source} className="button ghost"><Icon name="phone" />Call us</ContactAction>
          </div>
          <ul>{["Pricing by quotation", "Datasheet on request", "Expert product guidance"].map((t) => <li key={t}><Icon name="check" />{t}</li>)}</ul>
        </div>
      </div>
    </section>
  );
}
