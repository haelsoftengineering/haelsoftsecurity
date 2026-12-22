import assert from "node:assert/strict";
import test from "node:test";
import { enquiryTypes, validate } from "../lib/enquiry.ts";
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
test("search titles and descriptions are filled in, unique and claim no Hikvision appointment", () => {
  for (const key of ["title", "description"]) {
    const values = routes.map((r) => r[key]);
    assert.equal(new Set(values).size, values.length);
    for (const value of values) assert.doesNotMatch(value, /undefined|dealer|distributor|authorised|official/i);
  }
});
