# Haelsoft Security website

Next.js 16 (App Router), React 19, TypeScript and Tailwind CSS 4. It holds every public page. The enquiry system and its admin are in `server/`, and run in the same Cloudflare Worker. The team edits products and page text in the admin.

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

The enquiry form and the admin stay closed until the admin is set up, as described below. Until then the form says that it is not open and gives the phone number.

## Search engines and AI agents

`NEXT_PUBLIC_ALLOW_INDEXING=true` opens the site. `robots.txt` allows every crawler, the sitemap lists the finished pages, and `/llms.txt` gives AI agents a plain-text guide. A page marked `draft: true` in `lib/routes.ts` stays out of all of them. Remove the mark once the page is approved.

Still to come: the full privacy notice (data controller, lawful basis under the Nigeria Data Protection Act 2023, how long enquiries are kept, who receives them, how to ask for access or deletion), terms of use, the team, and the first approved project.

## Pages

`lib/routes.ts` lists every page with its title and description. Metadata, the sitemap and the review copy read from it. `components/pages.tsx` holds the page for each path.

## Enquiries and the admin

`POST /api/enquiries` checks each enquiry and saves it in a Cloudflare database (a Durable Object with SQLite). The team works on enquiries at `admin.haelsoftsecurity.com`.

- `server/store.ts`: the tables and every rule about enquiries, people, routing and roles
- `server/admin.ts`: the admin pages
- `server/gate.ts` and `server/access.ts`: check who is asking, before anything else runs
- `server/office.ts`: joins these to Cloudflare, and sends email

People sign in through Cloudflare Access, so this site stores no passwords. The admin checks Access's signed token on every request.

### Set up the admin

1. In Cloudflare, open Zero Trust and add an Access application for `admin.haelsoftsecurity.com`. Allow only your team's email addresses.
2. Put the team domain (`https://<team>.cloudflareaccess.com`), the application's audience tag and the first owner's email address in `vars` in `wrangler.jsonc`. None of these is a secret.
3. Deploy, then sign in with the owner's address. Add other people under People. The form on the website opens at the same time.

Email is off until an owner turns it on under Settings. First set up the domain under Email Sending in Cloudflare. It uses the `cf-bounce` subdomain, so it does not affect Google Workspace mail.

Cloudflare can restore the database to any point in the last 30 days. An owner or manager can also export enquiries as CSV.

## Content

The text in `lib/` is the starting point. Edits made in the admin replace it, as follows:

1. Someone edits a product, page or question. This saves a draft, and the website does not change.
2. An approver or an owner compares the draft with the current text and publishes it. A product needs its exact model number, source and check date first.
3. The admin starts a Cloudflare build through the deploy hook saved under Settings.
4. `scripts/pull-content.mjs` fetches the published text and pictures from the live site and adds them to the build. If it cannot, the build stops and the live site stays as it is. `CONTENT_FROM=none` builds without the edits.

`lib/schema.ts` lists every field the editor offers. The wording of the home, about and privacy pages is still in `components/`.


- `lib/models.ts`: camera models, each with its source and review date
- `lib/model-details.ts`: full specifications, copied from Hikvision's document for each exact model
- `lib/details.ts`: longer text for families, solutions, industries, services and guides
- `lib/content.ts`: short summaries, product ranges, stages and FAQs
- `lib/enquiry.ts`: the four forms and their rules, shared by browser and server
- `public/brand`: proposed logo files

Before you add a product, take its exact model and facts from Hikvision's datasheet for that model, and note the source beside it. Never copy facts from a similar model. A model without a number has no page of its own.

## Checks

```sh
npm run typecheck
npm test
npm run build && npm start   # then, in a second terminal:
npm run test:browser         # needs Chrome; set CHROME to its path if it is not found
npm run test:admin           # after a build; starts its own local copy of Cloudflare
```

`npm run preview:build` writes a static review copy to `preview/`.
