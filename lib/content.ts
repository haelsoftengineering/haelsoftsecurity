import type { IconName } from "@/components/icons";
import type { EnquiryType } from "./enquiry.ts";
import * as published from "./published.ts";
import { familyNames } from "./schema.ts";

export type SolutionId = "video" | "analytics" | "access" | "perimeter" | "intrusion" | "intercom" | "central";

const solutionsInCode: { id: SolutionId; icon: IconName; name: string; formOption: string; outcome: string; shows: string; uses: string; checks: string }[] = [
  {
    id: "video", icon: "camera", name: "Video surveillance", formOption: "CCTV",
    outcome: "See who came in, where they went and what happened, live or on record.",
    shows: "Each red field is one camera’s planned view. Where they overlap, one camera backs up another.",
    uses: "Network or HD analog cameras, recorders and storage",
    checks: "Lighting, mounting heights, blind spots and how long footage must be kept",
  },
  {
    id: "analytics", icon: "chip", name: "AI-enabled analytics", formOption: "CCTV",
    outcome: "Let cameras pick out people and vehicles, so staff review events and not hours of video.",
    shows: "Frames mark the people and vehicles that a suitable camera can be set up to pick out.",
    uses: "Cameras and recorders with on-board analytics",
    checks: "Which events matter, camera angles and who receives each alert",
  },
  {
    id: "access", icon: "access", name: "Access control", formOption: "Access control",
    outcome: "Decide who can enter each door or gate, and keep a record of when they did.",
    shows: "The vehicle barrier and the main entrance are the two controlled points on this site.",
    uses: "Terminals, readers, controllers, locks and barriers",
    checks: "Door types, fire exits, visitor flow and power at each door",
  },
  {
    id: "perimeter", icon: "fence", name: "Perimeter protection", formOption: "Perimeter",
    outcome: "Know about an intruder at the boundary, before they reach a building.",
    shows: "The full fence line is treated as one monitored edge.",
    uses: "Long-range, PTZ and thermal cameras with detection rules",
    checks: "Fence condition, vegetation, distances and lighting at night",
  },
  {
    id: "intrusion", icon: "bell", name: "Intrusion detection", formOption: "Intrusion",
    outcome: "Get an alarm when a door, window or room is entered out of hours.",
    shows: "Ground-floor glazing and loading doors are the openings to protect first.",
    uses: "Control panels, detectors, door contacts and sirens",
    checks: "Entry points, pets or stock movement, and who responds to an alarm",
  },
  {
    id: "intercom", icon: "intercom", name: "Video intercom", formOption: "Intercom",
    outcome: "See and speak to visitors before anyone opens the gate.",
    shows: "A gate station and an entrance station both call the people inside.",
    uses: "Door stations and indoor stations, over IP or 2-wire",
    checks: "Existing cabling, number of homes or offices, and gate release",
  },
  {
    id: "central", icon: "screens", name: "Central and multi-site monitoring", formOption: "Central monitoring",
    outcome: "Bring every camera and door, from one site or many, to a single control room.",
    shows: "Camera points run back to the control building, where operators watch them together.",
    uses: "Management software, network switches, decoders and displays",
    checks: "Network capacity, backup power, user permissions and links between sites",
  },
];

export const solutions = solutionsInCode.map((s) => {
  const { outcome = s.outcome, uses = s.uses, checks = s.checks } = published.solution[s.id] ?? {};
  return { ...s, outcome, uses, checks };
});

export type Range = { slug: string; name: string; category: string; summary: string; alt: string; official: string; background: string; position?: string; family: string };

/** Ranges supplied by Haelsoft on 22 December 2026. They carry no specifications because these differ from model to model. */
export const ranges: Range[] = [
  {
    slug: "quick-pass", name: "Quick Pass", family: "access-control", category: "Access control",
    summary: "People and vehicle access managed as one solution, for villas, condos, offices and factories.",
    alt: "Hikvision Quick Pass turnstiles with face terminals beside a vehicle barrier and camera",
    official: "https://www.hikvision.com/en/solutions/solutions-for-small-medium-business/Quick-Pass-for-People-and-Vehicle-Access-Control/", background: "#c3cbdc", position: "50% 30%",
  },
  {
    slug: "solarvu", name: "AOV SolarVu Cameras", family: "video-surveillance", category: "Wireless cameras",
    summary: "Solar-powered 4G cameras with 24/7 recording and AI visual detection, for places without mains power.",
    alt: "Two Hikvision SolarVu cameras, each mounted below its own solar panel",
    official: "https://www.hikvision.com/en/products/IP-Products/wireless-cameras/aov-solarvu-4g-camera/", background: "#8fb8e0", position: "50% 38%",
  },
  {
    slug: "pro-series", name: "Pro Series Network Cameras", family: "video-surveillance", category: "Network cameras",
    summary: "Hikvision’s professional camera range, developed across imaging, encoding, audio and AI for modern security applications.",
    alt: "Six white Hikvision Pro Series cameras in dome, turret and bullet shapes on grey blocks",
    official: "https://www.hikvision.com/en/products/IP-Products/Network-Cameras/Pro-Series-EasyIP-/", background: "#4a4849",
  },
  {
    slug: "deepinviewx", name: "DeepinViewX Network Cameras", family: "video-surveillance", category: "Network cameras",
    summary: "AI analytics cameras powered by Hikvision’s Guanlan large-scale AI models, designed for more efficient object classification with fewer false alarms.",
    alt: "White Hikvision DeepinViewX bullet camera with red and blue warning lights, at night",
    official: "https://www.hikvision.com/en/products/IP-Products/Network-Cameras/DeepinView-Series/", background: "#05060f",
  },
  {
    slug: "talkvu", name: "TalkVu Video Intercom", family: "video-intercom", category: "Video intercom",
    summary: "Hikvision’s next-generation intercom for the home, bringing visitor calls, video and home control together.",
    alt: "Hikvision TalkVu door station with keypad, and an indoor touchscreen",
    official: "https://www.hikvision.com/en/products/Video-Intercom-Products/IP-Series/", background: "#0b0a14",
  },
];

const familiesInCode: { name: string; short: string; icon: IconName; items: string }[] = [
  { name: "Video surveillance", short: "Video", icon: "camera", items: "Network cameras, PTZ, panoramic, thermal and special-application cameras" },
  { name: "Traffic and number plates", short: "Traffic", icon: "plate", items: "Checkpoint, traffic flow, incident detection and number plate cameras" },
  { name: "HD analog video", short: "HD analog", icon: "coax", items: "Analog camera families and compatible recorders" },
  { name: "Recording and storage", short: "Recording", icon: "disk", items: "NVRs, DVRs, surveillance drives, decoding and display" },
  { name: "Access control", short: "Access", icon: "access", items: "Face, fingerprint and card terminals, readers, controllers and locks" },
  { name: "Video intercom", short: "Intercom", icon: "intercom", items: "Villa and apartment door stations, and indoor stations" },
  { name: "Intrusion alarm", short: "Alarm", icon: "bell", items: "Control panels, detectors, contacts and sirens" },
  { name: "Networking and transmission", short: "Networking", icon: "network", items: "PoE switches, wireless bridges, access points and routers" },
  { name: "Software and platforms", short: "Software", icon: "cloud", items: "Video and access management, by licence and deployment" },
];

const familySlug = (name: string) => Object.entries(familyNames).find(([, n]) => n === name)![0];
export const families = familiesInCode.map((f) => ({ ...f, items: published.family[familySlug(f.name)]?.items ?? f.items }));

const industriesInCode: { id: string; icon: IconName; name: string; customerType: string; challenge: string; plan: string; consider: string }[] = [
  { id: "estates", icon: "estate", name: "Residential estates", customerType: "Estate", challenge: "Many homes share one gate, one fence and one set of roads. Residents want visitors checked without queues.", plan: "Gate intercom and barrier, perimeter cameras, and views of shared roads", consider: "Who may see footage of shared areas, and how visitors are approved" },
  { id: "corporate", icon: "office", name: "Corporate offices", customerType: "Corporate", challenge: "Staff, visitors and contractors move through the same building with very different rights to enter.", plan: "Reception and floor access control, entrance cameras, and one view across branches", consider: "Integration with the existing network and with staff onboarding" },
  { id: "banking", icon: "bank", name: "Banking", customerType: "Corporate", challenge: "Branches need clear identification at entrances, counters and cash areas, with footage that can be found quickly.", plan: "Identification-grade entrance views, restricted doors, intrusion alarm and central monitoring", consider: "Retention rules, segregated networks and restricted access to recordings" },
  { id: "government", icon: "civic", name: "Government", customerType: "Government", challenge: "Public buildings must stay open to citizens while offices and records stay protected.", plan: "Zoned access control, public-area cameras and a staffed control room", consider: "Formal procurement, documentation and data-protection duties" },
  { id: "education", icon: "school", name: "Education", customerType: "Education", challenge: "A campus has open grounds, several gates and hundreds of people arriving at the same time.", plan: "Gate and corridor cameras, hostel access control and perimeter protection", consider: "Privacy of minors, camera placement and term-time installation" },
  { id: "healthcare", icon: "health", name: "Healthcare", customerType: "Healthcare", challenge: "Hospitals never close, and pharmacies, wards and stores each need a different level of control.", plan: "Controlled doors for restricted areas, corridor cameras and entrance views", consider: "Patient privacy, hygiene during installation and backup power" },
  { id: "hospitality", icon: "hotel", name: "Hospitality", customerType: "Corporate", challenge: "Guests should feel safe without feeling watched.", plan: "Discreet cameras in public areas, service-door access and car park coverage", consider: "Placement that respects guest privacy, and night-time lighting" },
  { id: "retail", icon: "shop", name: "Retail", customerType: "SME", challenge: "Losses happen at tills, stockrooms and deliveries, often during busy hours.", plan: "Till and stockroom views, entrance cameras and an out-of-hours alarm", consider: "Viewing angles over tills, and remote access for owners" },
  { id: "manufacturing", icon: "factory", name: "Manufacturing", customerType: "Industrial", challenge: "Heat, dust and moving machinery are hard on equipment and on lines of sight.", plan: "Rugged or thermal cameras, restricted zones and gate control", consider: "Safe installation around live production, and equipment ratings" },
  { id: "logistics", icon: "boxes", name: "Warehousing and logistics", customerType: "Industrial", challenge: "Goods change hands at loading bays, and each handover needs to be traceable.", plan: "Loading bay and aisle views, vehicle entry records and perimeter cameras", consider: "High ceilings, racking layout and long cable runs" },
  { id: "oil-gas", icon: "drop", name: "Oil and gas", customerType: "Industrial", challenge: "Remote sites have long boundaries, limited power and strict safety rules.", plan: "Long-range and thermal cameras, solar-powered units and central monitoring", consider: "Hazardous-area requirements, connectivity and site permits" },
  { id: "infrastructure", icon: "pylon", name: "Critical infrastructure", customerType: "Government", challenge: "Power, water and telecom sites are often unstaffed, yet cannot be left unwatched.", plan: "Perimeter detection, remote video and controlled entry for maintenance crews", consider: "Backup power, network resilience and response procedures" },
];

export const industries = industriesInCode.map((i) => {
  const { challenge = i.challenge, planShort: plan = i.plan, consider = i.consider } = published.industry[i.id] ?? {};
  return { ...i, challenge, plan, consider };
});

export const stages = [
  { name: "Discover", text: "We listen to what you need to protect and who will use the system.", gives: "Written requirements" },
  { name: "Assess", text: "An engineer surveys the site: light, distance, power, network and entry points.", gives: "Site survey record" },
  { name: "Design", text: "We plan coverage, choose devices, and calculate storage and power.", gives: "Coverage plan and drawings" },
  { name: "Quote", text: "You get an itemised price, with exact models and lead times confirmed.", gives: "Bill of quantities" },
  { name: "Deploy", text: "We mount, cable, label and configure the system.", gives: "Installation checklist" },
  { name: "Commission", text: "We test recording, permissions and remote viewing with you, and train your team.", gives: "Test report and handover" },
  { name: "Maintain", text: "We clean, check and update the system, and plan expansions.", gives: "Service reports" },
];

const faqsInCode = [
  { q: "How do I choose the right camera?", a: "Start with the job, not the model. A camera that shows whether someone is present is different from one that must show a face or a number plate. Distance, light and mounting height decide the rest, which is why we assess the site before naming a model." },
  { q: "What happens during a site survey?", a: "An engineer walks the site with you, notes entry points, lighting, power and network, and asks how the system will be used. The findings become the coverage plan and the bill of quantities." },
  { q: "Should I choose IP or HD analog cameras?", a: "IP cameras send video over a data network and suit new or growing systems. HD analog can reuse existing coaxial cable, which can make sense for an upgrade. The state of your cabling usually decides it." },
  { q: "Can I watch my cameras from my phone?", a: "Many systems support remote viewing when the site has a suitable internet connection. We set it up with named users and strong passwords, and test it with you before handover." },
  { q: "What happens to recording when the power goes out?", a: "Cameras, switches and recorders all need backup power to keep recording. We size a UPS or other backup during design, and include surge protection." },
  { q: "How do I get a price?", a: "Send a quote request with as much as you know. We confirm models, availability and warranty terms in a written quotation, because these depend on the supply channel at the time." },
  { q: "Are you an authorised Hikvision partner?", a: "Haelsoft Security is an independent business that specialises in Hikvision products and solutions. We do not claim any formal partner, distributor or reseller status." },
];

/** Each question keeps its number, because solutions refer to it. New ones go at the end. */
export const faqs = [
  ...faqsInCode.map((f, i) => ({ ...f, ...published.faq[`q${i + 1}`], key: `q${i + 1}` })),
  ...Object.entries(published.faq).filter(([key]) => !/^q\d+$/.test(key)).map(([key, { q, a }]) => ({ q, a, key })),
];

export const outcomes: { icon: IconName; text: string }[] = [
  { icon: "camera", text: "See every entrance" },
  { icon: "access", text: "Control who comes in" },
  { icon: "chip", text: "Pick out people and vehicles" },
  { icon: "fence", text: "Guard the boundary" },
  { icon: "bell", text: "Hear about a break-in at once" },
  { icon: "screens", text: "Watch several sites together" },
];

export const audiences: { icon: IconName; name: string; text: string; action: string; type: EnquiryType }[] = [
  { icon: "owner", name: "Owners and facility managers", text: "You have a home, an estate or a workplace to protect. We survey it and design the whole system.", action: "Book a site assessment", type: "survey" },
  { icon: "integrator", name: "Integrators and contractors", text: "You have a project of your own. Ask us about products, design help or commissioning.", action: "Send a partner enquiry", type: "partner" },
  { icon: "care", name: "Owners of an existing system", text: "Something has failed, or the system has fallen behind. We inspect it, repair it and plan upgrades.", action: "Request maintenance", type: "maintenance" },
];
