import { useEffect, useState } from "react";
import { pages } from "../components/pages";
import { pageHash } from "../lib/config";
import { routes } from "../lib/routes";

const byHash = new Map(routes.map((r) => [`#${pageHash(r.path)}`, r]));

/** Shows every page of the site from one file. The page is chosen by the address after #. */
export function PreviewApp() {
  const [path, setPath] = useState("/");
  useEffect(() => {
    const read = (first?: boolean) => {
      const route = location.hash ? byHash.get(location.hash) : routes[0];
      if (!route) return; // an anchor within the current page
      setPath(route.path);
      document.title = route.path === "/" ? "Haelsoft Security website" : `${route.title} | Haelsoft Security`;
      if (first && route.path === "/") return;
      requestAnimationFrame(() => { scrollTo({ top: 0, behavior: "instant" }); document.getElementById("main")?.focus({ preventScroll: true }); });
    };
    read(true);
    const onHash = () => read();
    addEventListener("hashchange", onHash);
    return () => removeEventListener("hashchange", onHash);
  }, []);
  return <div key={path}>{pages[path]()}</div>;
}
