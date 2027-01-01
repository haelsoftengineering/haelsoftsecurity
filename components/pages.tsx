import type { ReactNode } from "react";
import { industries, solutions } from "@/lib/content";
import { familySlugs, guides, services } from "@/lib/details";
import { models } from "@/lib/models";
import { dahuaPath, industryPath, modelPath, solutionPath } from "@/lib/routes";
import { AboutPage, ContactPage, GuidePage, PrivacyPage, ProjectsPage, ResourcesPage } from "./company-pages";
import { Home } from "./home";
import { DahuaPage, FamilyPage, ModelPage, ProductsPage } from "./product-pages";
import { IndustriesPage, IndustryPage, ServicePage, ServicesPage, SolutionPage, SolutionsPage } from "./solution-pages";

/** The page for each path in lib/routes.ts. The browser test opens every one. */
export const pages: Record<string, () => ReactNode> = {
  "/": () => <Home />,
  "/about": () => <AboutPage />,
  "/products": () => <ProductsPage />,
  [dahuaPath]: () => <DahuaPage />,
  ...Object.fromEntries(Object.values(familySlugs).map((slug) => [`/products/${slug}`, () => <FamilyPage slug={slug} />])),
  ...Object.fromEntries(models.filter((m) => m.slug).map((m) => [modelPath(m), () => <ModelPage model={m} />])),
  "/solutions": () => <SolutionsPage />,
  ...Object.fromEntries(solutions.map((s) => [solutionPath(s.id), () => <SolutionPage id={s.id} />])),
  "/industries": () => <IndustriesPage />,
  ...Object.fromEntries(industries.map((i) => [industryPath(i.id), () => <IndustryPage id={i.id} />])),
  "/services": () => <ServicesPage />,
  ...Object.fromEntries(services.map((s) => [`/services/${s.slug}`, () => <ServicePage slug={s.slug} />])),
  "/projects": () => <ProjectsPage />,
  "/resources": () => <ResourcesPage />,
  ...Object.fromEntries(guides.map((g) => [`/resources/${g.slug}`, () => <GuidePage slug={g.slug} />])),
  "/contact": () => <ContactPage />,
  "/privacy": () => <PrivacyPage />,
};
