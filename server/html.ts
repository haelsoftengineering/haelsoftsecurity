/** Text that is already safe to put in a page. Only html`` makes it. */
export class Html {
  text: string;
  constructor(text: string) {
    this.text = text;
  }
}

const signs: Record<string, string> = { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" };
const show = (value: unknown): string => {
  if (value instanceof Html) return value.text;
  if (Array.isArray(value)) return value.map(show).join("");
  if (value === null || value === undefined || value === false) return "";
  return String(value).replace(/[&<>"']/g, (sign) => signs[sign]);
};

/** Builds a page part. Every value is escaped unless it was made by html`` itself. */
export const html = (parts: TemplateStringsArray, ...values: unknown[]) => new Html(parts.reduce((text, part, i) => text + show(values[i - 1]) + part));
