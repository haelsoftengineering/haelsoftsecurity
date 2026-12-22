"use client";
import { useEffect, useRef, useState, type FormEvent } from "react";
import { business, isPreview, phoneHref } from "@/lib/config";
import { enquiryTypes, isEnquiryType, validate, type EnquiryType, type Field } from "@/lib/enquiry";
import { track, type EnquiryContext } from "@/lib/events";

type Values = Record<string, string>;
type Status = { kind: "idle" | "sending" | "preview" } | { kind: "sent"; reference: string } | { kind: "failed"; reason: "offline" | "not_configured" | "too_many" };

const types = Object.keys(enquiryTypes) as EnquiryType[];
const prefillable = ["solution", "product", "customerType", "contactMethod", "description"] as const;
const newKey = () => Array.from(crypto.getRandomValues(new Uint8Array(16)), (b) => b.toString(16).padStart(2, "0")).join("");

export function EnquiryForm({ initial }: { initial: EnquiryContext }) {
  const [type, setType] = useState<EnquiryType>(initial.type ?? "quote");
  const [values, setValues] = useState<Values>(() => Object.fromEntries(prefillable.flatMap((name) => (initial[name] ? [[name, initial[name]]] : []))));
  const [consent, setConsent] = useState(false);
  const [marketing, setMarketing] = useState(false);
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [status, setStatus] = useState<Status>({ kind: "idle" });
  const [source, setSource] = useState(initial.source);
  const started = useRef(false);
  const key = useRef("");
  const autoDescription = useRef(initial.description ?? "");
  const form = useRef<HTMLFormElement>(null);
  const result = useRef<HTMLDivElement>(null);
  const config = enquiryTypes[type];

  useEffect(() => {
    const onEnquire = (event: Event) => {
      const context = (event as CustomEvent<EnquiryContext>).detail;
      if (isEnquiryType(context.type)) setType(context.type);
      setSource(context.source);
      setErrors({});
      setStatus({ kind: "idle" });
      setValues((old) => {
        const next = { ...old };
        for (const name of prefillable) {
          const value = context[name];
          if (value === undefined) continue;
          // Never replace a description the visitor has written themselves.
          if (name === "description") {
            if (old.description && old.description !== autoDescription.current) continue;
            autoDescription.current = value;
          }
          next[name] = value;
        }
        return next;
      });
    };
    window.addEventListener("haelsoft:enquire", onEnquire);
    return () => window.removeEventListener("haelsoft:enquire", onEnquire);
  }, []);

  useEffect(() => {
    if (status.kind !== "idle" && status.kind !== "sending") result.current?.focus();
  }, [status]);

  const onStart = () => {
    if (started.current) return;
    started.current = true;
    track(`${type}_form_start`, { source });
  };

  const showErrors = (found: Record<string, string>) => {
    setErrors(found);
    setStatus({ kind: "idle" });
    const first = [...config.fields.map((f) => f.name), "consent"].find((name) => found[name]);
    if (first) requestAnimationFrame(() => form.current?.querySelector<HTMLElement>(`#f-${first}`)?.focus());
  };

  const onSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (status.kind === "sending") return;
    const website = new FormData(event.currentTarget).get("website");
    const { errors: found, ok } = validate(type, { ...values, consent });
    if (!ok) return showErrors(found);
    setErrors({});
    if (isPreview) return setStatus({ kind: "preview" });

    setStatus({ kind: "sending" });
    key.current ||= newKey();
    try {
      const response = await fetch("/api/enquiries", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ ...values, type, consent, marketing, source, website, key: key.current }),
      });
      const body = (await response.json()) as { reference?: string; errors?: Record<string, string>; error?: string };
      if (response.status === 422 && body.errors) return showErrors(body.errors);
      if (!response.ok || !body.reference) return setStatus({ kind: "failed", reason: body.error === "not_configured" || body.error === "too_many" ? body.error : "offline" });
      track(config.submitEvent, { source });
      setStatus({ kind: "sent", reference: body.reference });
      setValues({});
      setConsent(false);
      setMarketing(false);
      key.current = "";
      started.current = false;
    } catch {
      setStatus({ kind: "failed", reason: "offline" });
    }
  };

  const control = (field: Field) => {
    const id = `f-${field.name}`;
    const described = [field.hint && `${id}-hint`, errors[field.name] && `${id}-error`].filter(Boolean).join(" ") || undefined;
    const shared = {
      id,
      name: field.name,
      value: values[field.name] ?? "",
      autoComplete: field.autoComplete,
      "aria-required": field.required || undefined,
      "aria-invalid": errors[field.name] ? true : undefined,
      "aria-describedby": described,
      onChange: (e: { target: { value: string } }) => setValues({ ...values, [field.name]: e.target.value }),
    };
    return (
      <div key={field.name} className={field.wide ? "field wide" : "field"}>
        <label htmlFor={id}>{field.label}{!field.required && <small> (optional)</small>}</label>
        {field.kind === "select" ? (
          <select {...shared}>
            <option value="">Choose</option>
            {field.options?.map((o) => <option key={o}>{o}</option>)}
          </select>
        ) : field.kind === "textarea" ? (
          <textarea {...shared} rows={4} />
        ) : (
          <input {...shared} type={field.kind} />
        )}
        {field.hint && <p className="hint" id={`${id}-hint`}>{field.hint}</p>}
        {errors[field.name] && <p className="error" id={`${id}-error`}>{errors[field.name]}</p>}
      </div>
    );
  };

  return (
    <form ref={form} className="form" noValidate onSubmit={onSubmit} onFocus={onStart} aria-label="Enquiry">
      <fieldset className="types">
        <legend>What do you need?</legend>
        {types.map((t) => (
          <label key={t} data-on={t === type}>
            <input type="radio" name="type" value={t} checked={t === type} onChange={() => { setType(t); setErrors({}); setStatus({ kind: "idle" }); }} />
            {enquiryTypes[t].label}
          </label>
        ))}
      </fieldset>
      <p className="intro">{config.intro}</p>
      <div className="fields">{config.fields.map(control)}</div>
      <div className="trap" aria-hidden="true"><label>Leave this empty<input name="website" tabIndex={-1} autoComplete="off" /></label></div>
      <div className="checks">
        <label>
          <input id="f-consent" type="checkbox" checked={consent} aria-required aria-invalid={errors.consent ? true : undefined} aria-describedby={errors.consent ? "f-consent-error" : undefined} onChange={(e) => setConsent(e.target.checked)} />
          Haelsoft Security may use these details to answer my enquiry.
        </label>
        {errors.consent && <p className="error" id="f-consent-error">{errors.consent}</p>}
        <label>
          <input type="checkbox" checked={marketing} onChange={(e) => setMarketing(e.target.checked)} />
          Send me occasional product and service news. (optional)
        </label>
      </div>
      <button type="submit" className="button" disabled={status.kind === "sending"}>{status.kind === "sending" ? "Sending…" : config.submit}</button>
      <div ref={result} tabIndex={-1} role="status" className="outcome" data-kind={status.kind}>
        {status.kind === "sent" && <><b>We have your enquiry.</b> Your reference is <b>{status.reference}</b>. Please keep it for any follow-up.</>}
        {status.kind === "preview" && <><b>Everything is filled in correctly.</b> This is a review copy, so nothing was sent. The form starts delivering once the enquiry inbox is connected.</>}
        {status.kind === "failed" && (status.reason === "not_configured"
          ? <><b>This was not sent.</b> Our online form is not open yet. {phoneHref ? <>Please call or message us on <a href={phoneHref}>{business.phone}</a> instead.</> : "Please try again later."} What you typed is still here.</>
          : status.reason === "too_many"
          ? <><b>This was not sent.</b> Several enquiries have just come from this connection. Please try again in an hour. What you typed is still here.</>
          : <><b>This was not sent.</b> Check your connection and try again. What you typed is still here.</>)}
      </div>
    </form>
  );
}
