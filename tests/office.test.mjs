import assert from "node:assert/strict";
import { DatabaseSync } from "node:sqlite";
import test from "node:test";
import { adminPage } from "../server/admin.ts";
import { currentDocuments } from "../lib/documents.ts";
import { Content } from "../server/content.ts";
import { kinds, problems, read, write } from "../lib/schema.ts";
import { html } from "../server/html.ts";
import { Store } from "../server/store.ts";

const quote = { type: "quote", fullName: "Ada Test", email: "ada@example.com", phone: "+2348000000000", location: "Ikeja, Lagos", solution: "CCTV", customerType: "SME", quantity: "8", description: "Eight cameras for a shop", consent: true };
const fault = { ...quote, type: "maintenance", systemType: "CCTV", issue: "Not recording" };
const owners = ["boss@example.com"];

function office() {
  const db = new DatabaseSync(":memory:");
  const clock = { now: Date.parse("2026-12-22T09:00:00Z") };
  const store = new Store((query, ...values) => db.prepare(query).all(...values.map((v) => (v instanceof ArrayBuffer ? new Uint8Array(v) : v))).map((row) => ({ ...row })), () => clock.now);
  const boss = store.signIn("Boss@example.com", owners);
  const add = (name, role) => {
    assert.deepEqual(store.savePerson(boss, null, { email: `${name}@example.com`, name, role }), {});
    return store.person(`${name}@example.com`);
  };
  const send = (changes = {}, visitor = "") => store.create({ ...quote, ...changes }, visitor);
  const content = new Content(store, currentDocuments());
  const ask = (who, path, form, file) => adminPage(store, content, { method: form ? "POST" : "GET", url: `https://admin.test${path}`, form: Object.entries(form ?? {}), file }, `${who}@example.com`, owners);
  return { store, content, boss, add, send, ask, clock, db };
}

test("an enquiry is saved once, however often it is sent", () => {
  const { store, boss, send } = office();
  const first = send({ key: "k1", unknown: "ignored" });
  assert.match(first.reference, /^HS-26-[2-9A-HJKMNP-Z]{6}$/);
  assert.deepEqual(send({ key: "k1" }), first);
  const { rows, total } = store.list(boss, {});
  assert.equal(total, 1);
  assert.deepEqual([rows[0].full_name, rows[0].status], ["Ada Test", "submitted"]);
  assert.deepEqual(JSON.parse(rows[0].details), { "Type of customer": "SME", "Number of cameras, doors or sites": "8" });
});

test("bad data is refused", () => {
  const { store, boss, send } = office();
  for (const changes of [{ type: "other" }, { type: "__proto__" }, { email: "no" }, { fullName: "" }, { description: "x".repeat(4001) }, { location: ["a"] }, { consent: false }]) assert.ok("errors" in send(changes), JSON.stringify(changes));
  assert.equal(store.list(boss, {}).total, 0);
});

test("one visitor is limited without blocking others, and is forgotten later", () => {
  const { store, send, clock } = office();
  for (let i = 0; i < 5; i++) assert.ok(send({}, "a").reference);
  assert.deepEqual(send({}, "a"), { error: "too_many" });
  assert.ok(send({}, "b").reference);
  clock.now += 3_700_000;
  assert.ok(send({}, "a").reference);
  assert.equal(store.forgetVisitors(), false);
  clock.now += 7_300_000;
  assert.equal(store.forgetVisitors(), true);
});

test("the first fitting rule assigns the owner", () => {
  const { store, boss, add, send } = office();
  const sales = add("sales", "sales");
  const support = add("support", "support");
  store.saveRule(boss, null, { position: "1", type: "maintenance", assign_to: String(support.id), active: "yes" });
  store.saveRule(boss, null, { position: "2", type: "quote", location_contains: "lagos", assign_to: String(sales.id), notify_email: "desk@example.com", active: "yes" });
  send();
  store.create(fault, "");
  send({ location: "Abuja" });
  assert.deepEqual(store.list(boss, {}).rows.map((e) => [e.owner_name, e.status]).reverse(), [["sales", "routed"], ["support", "routed"], [null, "submitted"]]);
  assert.deepEqual(JSON.parse(store.list(sales, {}).rows[0].notify_to), ["desk@example.com", "sales@example.com"]);
});

test("each role sees and changes only its own enquiries", () => {
  const { store, boss, add, send, ask } = office();
  const [sales, support] = [add("sales", "sales"), add("support", "support")];
  add("manager", "manager");
  const mine = send().reference;
  const other = send().reference;
  const misrouted = store.create(fault, "").reference;
  for (const reference of [mine, misrouted]) store.update(boss, store.enquiry(boss, reference), { version: "1", status: "routed", assigned_to: String(sales.id) });
  assert.deepEqual(store.list(sales, {}).rows.map((e) => e.reference), [mine]);
  assert.equal(store.list(support, {}).total, 0);
  assert.equal(ask("manager", "/").body.includes(other), true);
  assert.equal(ask("sales", `/enquiries/${other}`).status, 404);
  assert.equal(ask("sales", `/enquiries/${misrouted}`).status, 404);
  for (const path of ["/routing", "/people", "/settings", "/activity"]) assert.equal(ask("sales", path).status, 404, path);
  for (const path of ["/people", "/settings"]) assert.equal(ask("manager", path).status, 404, path);
  for (const [path, form] of [["/export", {}], ["/people", { email: "x@example.com", name: "x", role: "owner" }], [`/enquiries/${mine}/delete`, { confirm: mine }]]) assert.equal(ask("sales", path, form).status, 404, path);
  // Sales can record progress, but cannot reassign or rewrite what the customer sent.
  assert.equal(ask("sales", `/enquiries/${mine}`, { version: "2", status: "qualified", assigned_to: String(support.id), full_name: "Changed" }).status, 303);
  const after = store.enquiry(boss, mine);
  assert.deepEqual([after.status, after.assigned_to, after.full_name], ["qualified", sales.id, "Ada Test"]);
});

test("nobody gets in without a role, and the last owner cannot be removed", () => {
  const { store, boss, ask } = office();
  assert.equal(ask("stranger", "/").status, 403);
  assert.equal(ask("stranger", "/export", {}).status, 403);
  assert.ok(store.savePerson(boss, boss.id, { name: "Boss", role: "sales", active: "yes" }).role);
  assert.ok(store.savePerson(boss, boss.id, { name: "Boss", role: "owner" }).role);
  store.savePerson(boss, null, { email: "two@example.com", name: "Two", role: "owner" });
  assert.deepEqual(store.savePerson(boss, boss.id, { name: "Boss", role: "owner" }), {});
  // Someone who was switched off stays out, even if the configuration still names them.
  assert.equal(ask("boss", "/").status, 403);
});

test("closing needs a reason, and two people cannot save over each other", () => {
  const { store, boss, send, ask } = office();
  const path = `/enquiries/${send().reference}`;
  assert.match(ask("boss", path, { version: "1", status: "lost" }).body, /Give a short reason/);
  assert.equal(ask("boss", path, { version: "1", status: "lost", outcome_reason: "Chose another supplier" }).status, 303);
  assert.match(ask("boss", path, { version: "1", status: "won", outcome_reason: "x" }).body, /Someone else changed/);
  assert.equal(store.list(boss, {}).rows[0].status, "lost");
});

test("the activity log never holds customer details or note text", () => {
  const { store, send, ask } = office();
  const path = `/enquiries/${send().reference}`;
  ask("boss", path, { version: "1", status: "qualified", next_action: "Call Ada on Monday" });
  ask("boss", `${path}/note`, { text: "Gate code is private" });
  const log = JSON.stringify(store.audit().rows);
  for (const text of ["Ada", "Monday", "Gate", "+234", "Eight"]) assert.equal(log.includes(text), false, text);
  assert.deepEqual(JSON.parse(store.audit().rows[1].changes), { status: "qualified", next_action: "changed" });
});

test("the export is recorded and safe in a spreadsheet", () => {
  const { store, send, ask } = office();
  send({ organisation: '=HYPERLINK("http://bad")' });
  const page = ask("boss", "/export", {});
  assert.match(page.body, /"'=HYPERLINK\(""http:\/\/bad""\)"/);
  assert.match(page.body, /"'\+2348000000000"/);
  assert.equal(store.audit().rows[0].action, "exported enquiries");
});

test("search treats every sign as plain text, and pages never repeat an enquiry", () => {
  const { store, boss, send, clock } = office();
  send({ fullName: "100% Test_Co" });
  for (let i = 0; i < 60; i++) { clock.now += 60_000; send(); }
  assert.equal(store.list(boss, { q: "100%" }).total, 1);
  assert.equal(store.list(boss, { q: "t_C" }).total, 1);
  assert.equal(store.list(boss, { q: "' OR 1=1 --" }).total, 0);
  const seen = [1, 2].flatMap((page) => store.list(boss, { page }).rows.map((e) => e.id));
  assert.equal(new Set(seen).size, 61);
});

test("what a customer types is shown as text, never as code", () => {
  const { send, ask } = office();
  const { reference } = send({ description: "<script>alert(1)</script>", fullName: '"><img src=x>' });
  for (const path of ["/", `/enquiries/${reference}`]) assert.doesNotMatch(ask("boss", path).body, /<script|<img/);
  assert.equal(html`<p>${"<b>"}${html`<i>${"&"}</i>`}${false}${[1, 2]}</p>`.text, "<p>&lt;b&gt;<i>&amp;</i>12</p>");
});

test("emails wait only while they are on, new and not yet sent", () => {
  const { store, boss, send, clock } = office();
  store.saveSettings(boss, { emailOn: "yes", emailFrom: "site@example.com", notifyEmails: "team@example.com" });
  send();
  let [enquiry] = store.waiting();
  store.emailFailed(enquiry);
  assert.equal(store.waiting()[0].email_attempts, 1);
  store.emailSent(enquiry, "team");
  assert.equal(store.waiting().length, 0);
  store.saveSettings(boss, { emailOn: "yes", emailFrom: "site@example.com", acknowledgement: "Dear {name}" });
  [enquiry] = store.waiting();
  store.emailSent(enquiry, "customer");
  assert.equal(store.list(boss, {}).rows[0].status, "acknowledged");
  send();
  clock.now += 90_000_000;
  assert.equal(store.waiting().length, 0);
  assert.ok(store.saveSettings(boss, { emailOn: "yes" }).emailFrom);
});

test("deleting an enquiry removes it and its notes, and needs its reference", () => {
  const { send, ask, db } = office();
  const { reference } = send();
  ask("boss", `/enquiries/${reference}/note`, { text: "Note" });
  assert.equal(ask("boss", `/enquiries/${reference}/delete`, { confirm: "yes" }).status, 422);
  assert.equal(ask("boss", `/enquiries/${reference}/delete`, { confirm: reference }).status, 303);
  assert.equal(db.prepare("SELECT (SELECT count(*) FROM enquiries) + (SELECT count(*) FROM notes) AS n").get().n, 0);
});

const png = { type: "image/png", data: new Uint8Array([0x89, 0x50, 0x4e, 0x47, 13, 10, 26, 10, 0, 0, 0, 0]).buffer };
const camera = { model: "DS-TEST(1)/X", title: "Test Camera", family: "video-surveillance", shape: "Bullet", technology: "ColorVu", use: "Perimeter", image: "2cd23166", source: "test.pdf", reviewed: "2026-12-01", version: "0" };

test("every text on the website survives a trip through the editor unchanged", () => {
  for (const [kind, docs] of Object.entries(currentDocuments())) {
    for (const [key, { doc }] of Object.entries(docs)) {
      assert.deepEqual(Object.keys(doc).sort(), kinds[kind].fields.map((f) => f.name).sort(), `${kind} ${key}`);
      for (const [name, value] of Object.entries(doc)) {
        const type = kinds[kind].fields.find((f) => f.name === name).kind;
        if (type in read) assert.equal(write[type](read[type](value)), value, `${kind} ${key} ${name}`);
      }
    }
  }
});

test("a draft changes nothing until an approver publishes it", () => {
  const { content, add, ask } = office();
  add("writer", "editor");
  add("approver", "approver");
  const key = "?key=q1";
  const before = content.get("faq", "q1").live;
  assert.equal(ask("writer", `/content/faq/edit${key}`, { version: "0", q: "New question?", a: "New answer." }).status, 303);
  assert.deepEqual(content.snapshot().content, {});
  assert.equal(ask("writer", `/content/faq/publish${key}`, { version: "1" }).status, 422);
  assert.equal(ask("writer", `/content/faq/send${key}`, {}).status, 303);
  assert.match(ask("approver", `/content/faq/review${key}`).body, /Waiting for approval[\s\S]*New answer\./);
  assert.equal(ask("approver", `/content/faq/publish${key}`, { version: "1" }).status, 422, "an outdated page cannot publish");
  assert.equal(ask("approver", `/content/faq/publish${key}`, { version: "2" }).status, 303);
  assert.deepEqual(content.snapshot().content, { faq: { q1: { q: "New question?", a: "New answer." } } });
  assert.equal(content.pending(), true);
  // The original text can be brought back.
  const original = content.history("faq", "q1").at(-1);
  assert.deepEqual(JSON.parse(original.doc), before);
  ask("approver", `/content/faq/restore${key}`, { id: String(original.id) });
  assert.deepEqual(content.get("faq", "q1").draft, before);
  assert.equal(content.snapshot().content.faq.q1.q, "New question?");
});

test("a product without a model number, source or check date cannot be published", () => {
  const { store, boss, content } = office();
  for (const name of ["source", "reviewed", "image", "family"]) {
    const { key } = content.save(boss, "product", null, { ...camera, model: `DS-${name}`, [name]: "" }, null);
    const errors = content.publish(boss, "product", content.get("product", key), { version: "1" });
    assert.ok(errors[name], name);
  }
  assert.ok(content.save(boss, "product", null, { ...camera, model: "" }, null).errors.model);
  content.save(boss, "product", "colorvu-8mp", { ...content.get("product", "colorvu-8mp").live, version: "0" }, null);
  assert.ok(content.publish(boss, "product", content.get("product", "colorvu-8mp"), { version: "1" }).model);
  assert.deepEqual(content.snapshot().content, {});
  assert.deepEqual(problems("product", { ...camera, reviewed: "2099-01-01" }), { reviewed: "The check date cannot be in the future" });
  assert.equal(store.setting("buildNeeded"), "");
});

test("a new product gets its own address, and only its published picture is public", () => {
  const { boss, content } = office();
  const { key } = content.save(boss, "product", null, camera, png);
  assert.equal(key, "ds-test1-x");
  const { image } = content.get("product", key).draft;
  assert.equal(content.publicImage(image), undefined);
  assert.ok(content.save(boss, "product", null, camera, null).errors.model, "the same model cannot be added twice");
  assert.ok(content.save(boss, "product", null, { ...camera, model: "B" }, { type: "image/png", data: new TextEncoder().encode("<svg onload=alert(1)>").buffer }).errors.image);
  assert.deepEqual(content.publish(boss, "product", content.get("product", key), { version: "1" }), {});
  assert.equal(content.publicImage(image).type, "image/png");
  assert.deepEqual(content.snapshot().images, [image]);
});

test("wording that claims a Hikvision status needs a confirmation", () => {
  const { boss, content } = office();
  content.save(boss, "faq", "q1", { version: "0", q: "Are you a dealer?", a: "We are an authorised distributor." }, null);
  const entry = content.get("faq", "q1");
  assert.deepEqual(content.claims("faq", entry), ["dealer", "authorised", "distributor"]);
  assert.ok(content.publish(boss, "faq", entry, { version: "1" }).claims);
  assert.deepEqual(content.publish(boss, "faq", entry, { version: "1", claims: "yes" }), {});
});

test("each role edits only its own kind of content, and two editors cannot save over each other", () => {
  const { add, ask } = office();
  for (const role of ["editor", "product", "approver", "sales", "manager"]) add(role, role);
  const may = (who) => ["faq", "product", "contact"].filter((kind) => ask(who, `/content/${kind}`).status === 200);
  assert.deepEqual(["editor", "product", "approver", "sales", "manager"].map(may), [["faq"], ["product"], ["faq", "product", "contact"], [], []]);
  assert.equal(ask("editor", "/").location, "/content");
  assert.equal(ask("editor", "/?q=a").location, "/content");
  assert.equal(ask("editor", "/export", {}).status, 404);
  ask("editor", "/content/faq/edit?key=q2", { version: "0", q: "One", a: "One" });
  assert.match(ask("approver", "/content/faq/edit?key=q2", { version: "0", q: "Two", a: "Two" }).body, /Someone else changed/);
  assert.equal(ask("editor", "/content/__proto__").status, 404);
});
