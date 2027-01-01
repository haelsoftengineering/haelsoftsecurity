# Haelsoft Security website

Next.js 16 (App Router), React 19, TypeScript and Tailwind CSS 4. It holds every public page. The enquiry service and admin are a separate Django project in `backend/`, with its own README. Page content still lives in code. A content editor for products and pages is not built yet.

## Run it

Needs Node.js 22 or later.

```sh
cp .env.example .env.local
npm install
npm run dev
```

`npm run build && npm start` runs the production version in a local copy of Cloudflare, on port 8787.

## Settings

Every setting is in `.env.example`. A contact detail that is left empty shows as "to be supplied". Nothing is guessed. Search engines are blocked until `NEXT_PUBLIC_ALLOW_INDEXING=true`.

Public settings of the live site are in `.env.production`. Never put a secret there.

## Cloudflare

The site runs on Cloudflare Workers through OpenNext. `wrangler.jsonc` names the domain, and `worker.js` sends `www` to the main address.

Cloudflare builds the site from this repository on each push to `main`, with these settings:

- Build command: `npm run build`
- Deploy command: `npx wrangler deploy`

If a push to `main` does not reach the live site, open the Worker in Cloudflare, then Settings > Builds. A message that the project is disconnected from Git means Cloudflare has lost access to this repository on GitHub. Reconnect it, then push again, because missed pushes are not built.

To connect the enquiry service, add `ENQUIRY_API_URL` and the secret `ENQUIRY_API_TOKEN` to the Worker. Until then the form says that it is not open and gives the phone number.

## Search engines and AI agents

`NEXT_PUBLIC_ALLOW_INDEXING=true` opens the site. `robots.txt` allows every crawler, the sitemap lists the finished pages, and `/llms.txt` gives AI agents a plain-text guide. A page marked `draft: true` in `lib/routes.ts` stays out of all of them. Remove the mark once the page is approved.

Still to come: the full privacy notice (data controller, lawful basis under the Nigeria Data Protection Act 2023, how long enquiries are kept, who receives them, how to ask for access or deletion), terms of use, the team, and the first approved project.

## Pages

`lib/routes.ts` lists every page with its title and description. Metadata, the sitemap and the review copy read from it. `components/pages.tsx` holds the page for each path.

## Enquiries

`POST /api/enquiries` checks each enquiry and passes it to `ENQUIRY_API_URL`, the service in `backend/`. That service saves it and answers with `{"reference": "..."}`. Any other answer is shown to the visitor as not sent.

`CLIENT_IP_HEADER` names the header that holds the visitor's address. `wrangler.jsonc` sets it for Cloudflare. Without it, only the limit on all enquiries per hour applies.

## Content

- `lib/models.ts`: camera models, each with its source and review date
- `lib/model-details.ts`: full specifications, copied from Hikvision's document for each exact model
- `lib/dahua.ts`: Dahua models, their specifications, including those still waiting for a model number. Dahua has its own page at `/products/dahua`
- `lib/details.ts`: longer text for families, solutions, industries, services and guides
- `lib/content.ts`: short summaries, product ranges, stages and FAQs
- `lib/enquiry.ts`: the four forms and their rules, shared by browser and server
- `public/brand`: proposed logo files

Before you add a product, take its exact model and facts from the maker's datasheet for that model, and note the source beside it. Never copy facts from a similar model. A model without a number has no page of its own.

## Checks

```sh
npm run typecheck
npm test
npm run build && npm start   # then, in a second terminal:
npm run test:browser         # needs Chrome; set CHROME to its path if it is not found
```

`npm run preview:build` writes a static review copy to `preview/`.
