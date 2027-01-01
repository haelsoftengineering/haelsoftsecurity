"use client";
import { useEffect, useRef, useState } from "react";
import { business, to } from "@/lib/config";
import { families, industries, solutions } from "@/lib/content";
import { services } from "@/lib/details";
import { dahuaPath, familyPath, industryPath, solutionPath } from "@/lib/routes";
import { ContactAction } from "./contact";
import { Arrow, EnquireLink, Logo, Pending } from "./ui";

type Item = { label: string; path: string };
type Menu = { label: string; path: string; items?: Item[]; note?: string; all?: string };

const menus: Menu[] = [
  { label: "About", path: "/about" },
  { label: "Products", path: "/products", all: "Search all products", note: "Hikvision and Dahua, confirmed by model before we quote.", items: [...families.map((f) => ({ label: f.name, path: familyPath(f.name) })), { label: "Dahua products", path: dahuaPath }] },
  { label: "Solutions", path: "/solutions", all: "All solutions", note: "Start with what you need to protect.", items: solutions.map((s) => ({ label: s.name, path: solutionPath(s.id) })) },
  { label: "Industries", path: "/industries", all: "All industries", note: "How priorities change from one kind of site to the next.", items: industries.map((i) => ({ label: i.name, path: industryPath(i.id) })) },
  { label: "Services", path: "/services", all: "All services", note: "One team from first call to yearly service.", items: services.map((s) => ({ label: s.name, path: `/services/${s.slug}` })) },
  { label: "Projects", path: "/projects" },
  { label: "Resources", path: "/resources" },
  { label: "Contact", path: "/contact" },
];

export function Header({ current = "" }: { current?: string }) {
  const [open, setOpen] = useState<string | null>(null);
  const [drawer, setDrawer] = useState(false);
  const root = useRef<HTMLElement>(null);
  const toggle = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    const onKey = (event: KeyboardEvent) => {
      if (event.key !== "Escape") return;
      if (open) root.current?.querySelector<HTMLElement>(`[data-menu="${open}"]`)?.focus();
      else if (drawer) toggle.current?.focus();
      setOpen(null);
      setDrawer(false);
    };
    const onPointer = (event: PointerEvent) => {
      if (!root.current?.contains(event.target as Node)) setOpen(null);
    };
    document.addEventListener("keydown", onKey);
    document.addEventListener("pointerdown", onPointer);
    return () => {
      document.removeEventListener("keydown", onKey);
      document.removeEventListener("pointerdown", onPointer);
    };
  }, [open, drawer]);

  const here = (path: string) => (path === current ? "page" as const : undefined);
  const close = () => {
    setOpen(null);
    setDrawer(false);
  };

  return (
    <>
      <div className="utility">
        <div className="wrap">
          <span>{business.descriptor}</span>
          <span className="utility-contact">
            {business.phone ? <ContactAction channel="phone" source="Utility bar">{business.phone}</ContactAction> : <Pending>Phone, WhatsApp and service area to be supplied</Pending>}
          </span>
        </div>
      </div>
      <header className="header" ref={root} onBlur={(e) => { if (open && e.relatedTarget && !e.currentTarget.contains(e.relatedTarget)) setOpen(null); }}>
        <div className="wrap">
          <a href={to("/")} onClick={close}><Logo /><span className="sr"> home</span></a>
          <nav aria-label="Main" className="nav">
            <ul>
              {menus.map((menu) => (
                <li key={menu.label}>
                  {menu.items ? (
                    <button type="button" data-menu={menu.label} data-here={current.startsWith(menu.path) || undefined} aria-expanded={open === menu.label} aria-controls={`menu-${menu.label}`} onClick={() => setOpen(open === menu.label ? null : menu.label)}>
                      {menu.label}
                      <svg viewBox="0 0 10 6" aria-hidden="true"><path d="m1 1 4 4 4-4" fill="none" stroke="currentColor" strokeWidth="1.6" /></svg>
                    </button>
                  ) : (
                    <a href={to(menu.path)} aria-current={here(menu.path)} onClick={close}>{menu.label}</a>
                  )}
                  {menu.items && (
                    <div className="mega" id={`menu-${menu.label}`} hidden={open !== menu.label}>
                      <div className="wrap">
                        <div>
                          <strong>{menu.label}</strong>
                          <p>{menu.note}</p>
                          <a className="go" href={to(menu.path)} onClick={close}>{menu.all} <Arrow /></a>
                        </div>
                        <ul>
                          {menu.items.map((item) => (
                            <li key={item.label}><a href={to(item.path)} aria-current={here(item.path)} onClick={close}>{item.label}</a></li>
                          ))}
                        </ul>
                      </div>
                    </div>
                  )}
                </li>
              ))}
            </ul>
          </nav>
          <EnquireLink className="button small" context={{ type: "quote", source: "Header" }} onClick={close}>Request a quote</EnquireLink>
          <button ref={toggle} type="button" className="menu-toggle" aria-expanded={drawer} aria-controls="drawer" onClick={() => setDrawer(!drawer)}>
            {drawer ? "Close" : "Menu"}
          </button>
        </div>
        <nav id="drawer" className="drawer" aria-label="Main, mobile" hidden={!drawer}>
          {menus.map((menu) =>
            menu.items ? (
              <details key={menu.label} name="drawer">
                <summary>{menu.label}</summary>
                <ul>
                  <li><a href={to(menu.path)} onClick={close}>{menu.all}</a></li>
                  {menu.items.map((item) => (
                    <li key={item.label}><a href={to(item.path)} aria-current={here(item.path)} onClick={close}>{item.label}</a></li>
                  ))}
                </ul>
              </details>
            ) : (
              <a key={menu.label} href={to(menu.path)} aria-current={here(menu.path)} onClick={close}>{menu.label}</a>
            ),
          )}
        </nav>
      </header>
    </>
  );
}
