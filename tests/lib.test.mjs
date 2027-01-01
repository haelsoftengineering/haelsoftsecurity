import assert from "node:assert/strict";
import { existsSync } from "node:fs";
import test from "node:test";
import { enquiryTypes, validate } from "../lib/enquiry.ts";
import { modelDetails } from "../lib/model-details.ts";
import { models } from "../lib/models.ts";
import { routes } from "../lib/routes.ts";
import { storageTB } from "../lib/storage.ts";

const quote = { fullName: "Ada", email: "ada@example.com", phone: "+234 800 000 0000", customerType: "SME", location: "Lagos", solution: "CCTV", description: "Shop", consent: true };

test("a complete quote passes and is trimmed", () => {
  const r = validate("quote", { ...quote, fullName: "  Ada  " });
  assert.equal(r.ok, true);
  assert.equal(r.data.fullName, "Ada");
});
test("every required field is reported when empty", () => {
  for (const type of Object.keys(enquiryTypes)) {
    const required = enquiryTypes[type].fields.filter((f) => f.required).map((f) => f.name);
    assert.deepEqual(Object.keys(validate(type, {}).errors).sort(), [...required, "consent"].sort());
  }
});
test("bad email, local phone number, unknown option and unknown field are refused", () => {
  const r = validate("quote", { ...quote, email: "ada@", phone: "0800 000 0000", solution: "Drones", extra: "x" });
  assert.deepEqual(Object.keys(r.errors).sort(), ["email", "phone", "solution"]);
  assert.equal("extra" in r.data, false);
});
test("16 cameras at 4 Mbps for 30 full days need about 20.7 TB", () => {
  assert.equal(storageTB(16, 4, 24, 30).toFixed(1), "20.7");
});
test("search titles and descriptions are filled in, unique and claim no appointment by a maker", () => {
  for (const key of ["title", "description"]) {
    const values = routes.map((r) => r[key]);
    assert.equal(new Set(values).size, values.length);
    for (const value of values) assert.doesNotMatch(value, /undefined|dealer|distributor|authorised|official/i);
  }
});
test("every product address is used once, and every specification belongs to a listed product", () => {
  const slugs = models.map((m) => m.slug).filter(Boolean);
  assert.equal(new Set(slugs).size, slugs.length);
  for (const slug of Object.keys(modelDetails)) assert.ok(slugs.includes(slug), slug);
});
test("a product shows facts only when its specification is held", () => {
  for (const m of models.filter((m) => m.brand === "Dahua")) assert.equal(m.facts.length > 0, m.slug in modelDetails, m.model);
});
test("every product picture exists", () => {
  for (const m of models.filter((m) => m.image)) assert.ok(existsSync(new URL(`../public/images/model-${m.image}.webp`, import.meta.url)), m.image);
});
