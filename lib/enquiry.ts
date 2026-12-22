export type EnquiryType = "quote" | "survey" | "partner" | "maintenance";

export type Field = {
  name: string;
  label: string;
  kind: "text" | "email" | "tel" | "select" | "textarea";
  required?: boolean;
  options?: readonly string[];
  hint?: string;
  autoComplete?: string;
  wide?: boolean;
};

const customerTypes = ["Residential", "SME", "Corporate", "Estate", "Government", "Education", "Healthcare", "Industrial", "Integrator", "Other"] as const;
export const solutionOptions = ["CCTV", "Access control", "Intercom", "Intrusion", "Perimeter", "Central monitoring", "Maintenance", "Other"] as const;
const contactMethods = ["Phone", "Email", "WhatsApp"] as const;

const contact: Field[] = [
  { name: "fullName", label: "Full name", kind: "text", required: true, autoComplete: "name" },
  { name: "organisation", label: "Organisation", kind: "text", autoComplete: "organization" },
  { name: "email", label: "Email", kind: "email", required: true, autoComplete: "email" },
  { name: "phone", label: "Phone or WhatsApp", kind: "tel", required: true, autoComplete: "tel", hint: "Include the country code, such as +234" },
];
const contactOrg = contact.map((f) => (f.name === "organisation" ? { ...f, required: true } : f));
const method: Field = { name: "contactMethod", label: "How should we reply?", kind: "select", options: contactMethods };

export const enquiryTypes: Record<EnquiryType, { label: string; intro: string; submit: string; submitEvent: string; fields: Field[] }> = {
  quote: {
    label: "Quote",
    intro: "Tell us what you need to protect. Prices and availability are confirmed in a written quotation.",
    submit: "Request a quote",
    submitEvent: "quote_form_submit",
    fields: [
      ...contact,
      { name: "customerType", label: "Type of customer", kind: "select", required: true, options: customerTypes },
      { name: "location", label: "Project location", kind: "text", required: true, hint: "City and state" },
      { name: "solution", label: "Solution required", kind: "select", required: true, options: solutionOptions },
      { name: "product", label: "Product or model", kind: "text" },
      { name: "quantity", label: "Number of cameras, doors or sites", kind: "text", hint: "“Not sure” is fine" },
      { name: "stage", label: "Project stage", kind: "select", options: ["Researching", "Budgeting", "Ready to procure", "Urgent issue", "Upgrade"] },
      { name: "budget", label: "Budget range", kind: "text", hint: "“Not sure” is fine" },
      method,
      { name: "description", label: "About the project", kind: "textarea", required: true, wide: true },
    ],
  },
  survey: {
    label: "Consultation or site survey",
    intro: "This sends a request. A visit is booked only once Haelsoft confirms the date with you.",
    submit: "Request a consultation",
    submitEvent: "site_survey_submit",
    fields: [
      ...contact,
      { name: "location", label: "Site location", kind: "text", required: true, hint: "City and state" },
      { name: "premises", label: "Type of premises", kind: "select", required: true, options: ["Home", "Residential estate", "Office", "Shop or mall", "School or campus", "Hospital or clinic", "Hotel", "Factory", "Warehouse", "Public building", "Other"] },
      { name: "size", label: "Approximate size", kind: "text", hint: "Buildings, floors or area" },
      { name: "existing", label: "Existing security system", kind: "text" },
      { name: "preferredTime", label: "Best time to contact you", kind: "text" },
      method,
      { name: "description", label: "What should the system achieve?", kind: "textarea", required: true, wide: true, hint: "Mention any constraints, such as power, access or working hours" },
    ],
  },
  partner: {
    label: "Partner or integrator",
    intro: "For resellers, contractors and system integrators. Every application is reviewed by a person.",
    submit: "Send partner enquiry",
    submitEvent: "partner_enquiry_submit",
    fields: [
      ...contactOrg,
      { name: "location", label: "Location", kind: "text", required: true, hint: "City and state" },
      { name: "businessType", label: "Type of business", kind: "select", required: true, options: ["Reseller", "System integrator", "Contractor", "Consultant", "Other"] },
      { name: "expertise", label: "Areas of expertise", kind: "text" },
      { name: "product", label: "Product interests", kind: "text" },
      { name: "description", label: "How would you like to work together?", kind: "textarea", required: true, wide: true },
    ],
  },
  maintenance: {
    label: "Maintenance",
    intro: "For faults, health checks and expansions of a system that is already installed.",
    submit: "Request maintenance",
    submitEvent: "maintenance_request_submit",
    fields: [
      ...contact,
      { name: "location", label: "Installation location", kind: "text", required: true, hint: "City and state" },
      { name: "systemType", label: "Type of system", kind: "select", required: true, options: ["CCTV", "Access control", "Intercom", "Intrusion alarm", "Several systems", "Other"] },
      { name: "product", label: "Model, if known", kind: "text" },
      { name: "issue", label: "Type of issue", kind: "select", required: true, options: ["Not recording", "No picture", "No remote viewing", "Access or door fault", "Health check", "Expansion", "Other"] },
      { name: "severity", label: "How serious is it?", kind: "select", options: ["System is down", "Partly working", "Minor", "Planned work"] },
      method,
      { name: "description", label: "What is happening?", kind: "textarea", required: true, wide: true, hint: "Please leave out passwords and login details" },
    ],
  },
};

export const isEnquiryType = (value: unknown): value is EnquiryType =>
  typeof value === "string" && Object.hasOwn(enquiryTypes, value);

/** Shared by the browser and the server, so both apply the same rules. */
export function validate(type: EnquiryType, values: Record<string, unknown>) {
  const errors: Record<string, string> = {};
  const data: Record<string, string> = {};
  for (const field of enquiryTypes[type].fields) {
    const raw = values[field.name];
    const value = typeof raw === "string" ? raw.trim() : "";
    const limit = field.kind === "textarea" ? 4000 : 200;
    if (!value) {
      if (field.required) errors[field.name] = field.kind === "select" ? "Choose an option" : `Enter ${field.name === "description" ? "a short description" : `${field.label.charAt(0).toLowerCase()}${field.label.slice(1)}`}`;
      continue;
    }
    if (value.length > limit) errors[field.name] = `Keep this under ${limit} characters`;
    else if (field.kind === "email" && !/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(value)) errors[field.name] = "Enter an email address like name@company.com";
    else if (field.kind === "tel" && !/^\+\d{8,15}$/.test(value.replace(/[\s().-]/g, ""))) errors[field.name] = "Start with the country code, such as +234 for Nigeria";
    else if (field.options && !field.options.includes(value)) errors[field.name] = "Choose one of the listed options";
    else data[field.name] = value;
  }
  if (values.consent !== true) errors.consent = "Tick this box so we can use your details to reply";
  return { data, errors, ok: Object.keys(errors).length === 0 };
}
