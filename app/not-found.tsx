import { Logo } from "@/components/ui";

export default function NotFound() {
  return (
    <main className="not-found">
      <Logo />
      <h1>This page is not here</h1>
      <p>The address may be wrong, or the page may have moved.</p>
      <div className="actions"><a className="button dark" href="/">Go to the homepage</a><a className="button outline" href="/products">Search products</a></div>
    </main>
  );
}
