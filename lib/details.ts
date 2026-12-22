import type { SolutionId } from "./content.ts";
import * as published from "./published.ts";
import { read, type Doc } from "./schema.ts";

/** Replaces each entry's text with its published edit, where there is one. */
const withEdits = <K extends string, T>(entries: Record<K, T>, edits: Record<string, Doc>, change: (entry: T, edit: Doc) => T) =>
  Object.fromEntries(Object.entries<T>(entries).map(([key, entry]) => [key, edits[key] ? change(entry, edits[key]) : entry])) as Record<K, T>;

/** Longer content for the solution, industry, service and product family pages. Short summaries stay in content.ts. */

export type FamilySlug = "video-surveillance" | "traffic" | "hd-analog" | "recording-storage" | "access-control" | "video-intercom" | "intrusion-alarm" | "networking" | "software";

export const familySlugs: Record<string, FamilySlug> = {
  "Video surveillance": "video-surveillance",
  "Traffic and number plates": "traffic",
  "HD analog video": "hd-analog",
  "Recording and storage": "recording-storage",
  "Access control": "access-control",
  "Video intercom": "video-intercom",
  "Intrusion alarm": "intrusion-alarm",
  "Networking and transmission": "networking",
  "Software and platforms": "software",
};

type FamilyDetail = { overview: string; types: { name: string; text: string }[]; uses: string[]; tell: string[]; solution: string; solutions: SolutionId[]; image?: { src: string; alt: string } };

const familyDetailsInCode: Record<FamilySlug, FamilyDetail> = {
  "video-surveillance": {
    overview: "Network cameras send video over a data cable, which usually carries their power too. The family covers everything from a small camera over a shop door to a long-range unit on a perimeter.",
    types: [
      { name: "Fixed bullet, turret and dome", text: "One steady view of one area. The shape affects mounting, glare and how easily the camera can be turned away." },
      { name: "PTZ", text: "Pans, tilts and zooms to follow an event across a large area. It sees only where it is pointing, so it works alongside fixed cameras." },
      { name: "Panoramic and multi-sensor", text: "One position covers a wide area, such as a hall, junction or car park." },
      { name: "Thermal", text: "Detects heat instead of light, which suits long boundaries and total darkness." },
      { name: "Special application", text: "Built for one task, such as reading number plates or working from solar power." },
    ],
    uses: ["Entrances, receptions and counters", "Car parks, yards and estate roads", "Perimeters and remote sites", "Tills, stockrooms and loading bays"],
    tell: ["What each camera must show: a person present, a face or a number plate", "The distance from the camera to that point", "How dark it gets at night", "Whether cabling is already in place"],
    solution: "CCTV", solutions: ["video", "analytics", "perimeter"],
    image: { src: "model-2cd5387", alt: "Hikvision DeepinViewX turret camera" },
  },
  traffic: {
    overview: "Traffic cameras read number plates, count vehicles and report events such as a stopped vehicle. They serve gates, toll points, ports, large estates and roads managed by public bodies.",
    types: [
      { name: "Checkpoint cameras", text: "Capture each vehicle and its number plate at a gate, toll point or road checkpoint." },
      { name: "Number plate cameras", text: "Read plates at entrances and on urban roads. Some models combine radar with video." },
      { name: "Traffic flow cameras", text: "Measure how many vehicles pass and how freely they move." },
      { name: "Incident detection cameras", text: "Report events such as congestion, a stopped vehicle or driving the wrong way." },
      { name: "Container number cameras", text: "Read the number on a shipping container as it enters or leaves." },
      { name: "Axle counting cameras", text: "Count axles and tyres, which helps to classify heavy vehicles." },
    ],
    uses: ["Estate, campus and factory gates", "Ports, depots and container yards", "Toll points and weighbridges", "Roads managed by a public authority"],
    tell: ["The number of lanes, and how fast vehicles move", "The height and distance at which a camera can be mounted", "Which details you need: plate, vehicle type, axles or events", "Who will hold the records, and for how long"],
    solution: "CCTV", solutions: ["analytics", "video", "perimeter"],
    image: { src: "model-tcvk00", alt: "Hikvision 20 MP checkpoint camera" },
  },
  "hd-analog": {
    overview: "HD analog cameras send high-definition video over coaxial cable to a compatible recorder. They are often considered when a building already has sound coaxial cabling that would be costly to replace.",
    types: [
      { name: "HD analog cameras", text: "Bullet, turret and dome shapes for indoor and outdoor positions." },
      { name: "Compatible recorders", text: "DVRs that match the camera’s signal type. The two must be confirmed together." },
    ],
    uses: ["Upgrades that reuse existing coaxial cable", "Smaller shops, homes and offices", "Sites where cameras do not need the data network"],
    tell: ["The make and age of the current recorder", "The type and condition of the existing cable", "How many cameras work today", "Whether you expect to add cameras later"],
    solution: "CCTV", solutions: ["video"],
  },
  "recording-storage": {
    overview: "The recorder decides how long footage is kept, how quickly it can be found and how many people can watch. It is sized from the cameras, not chosen separately.",
    types: [
      { name: "NVRs", text: "Record network cameras. Some power the cameras directly through built-in PoE ports." },
      { name: "DVRs", text: "Record HD analog cameras over coaxial cable." },
      { name: "Surveillance drives", text: "Hard drives made for constant writing. The number and size follow from the days you need to keep." },
      { name: "Decoding and display", text: "Decoders, screens and controllers for a guard desk or control room." },
    ],
    uses: ["Keeping footage for a set number of days", "Finding an event by time, person or vehicle where the cameras support it", "Showing many cameras on a control room wall"],
    tell: ["The number of cameras and their resolution", "How many days footage must be kept", "Whether recording is constant or only on events", "Who needs to watch, and from where"],
    solution: "CCTV", solutions: ["video", "central"],
  },
  "access-control": {
    overview: "Access control decides who can open a door, gate or barrier, and keeps a record of each entry. The lock, the door and the fire escape route matter as much as the reader on the wall.",
    types: [
      { name: "Face recognition terminals", text: "Hands-free entry. Enrolment needs clear consent and careful handling of biometric data." },
      { name: "Fingerprint and card terminals", text: "A proven choice for staff doors and offices." },
      { name: "Readers and controllers", text: "Readers at the door and a controller in a secure place, for sites with many doors." },
      { name: "Locks and accessories", text: "Magnetic locks, strikes, exit buttons and door closers matched to each door." },
      { name: "Turnstiles and barriers", text: "Orderly entry for people and vehicles at busy gates." },
    ],
    uses: ["Staff entrances and server rooms", "Estate gates and visitor lanes", "Hostels, wards and stores", "Any door where keys are hard to control"],
    tell: ["The number of doors and what they are made of", "How many people need access, and at what times", "Which doors are fire exits", "Whether you need attendance records"],
    solution: "Access control", solutions: ["access", "intercom"],
    image: { src: "product-quick-pass", alt: "Hikvision Quick Pass turnstiles beside a vehicle barrier" },
  },
  "video-intercom": {
    overview: "A video intercom lets someone inside see and speak to a visitor before opening the door or gate. Systems range from one villa to an apartment block with a main entrance and many homes.",
    types: [
      { name: "Villa door stations", text: "A single call point at the gate or front door." },
      { name: "Apartment and building stations", text: "One entrance panel that can call many homes or offices." },
      { name: "Indoor stations", text: "Screens inside the building for answering calls and opening the door." },
      { name: "IP, 2-wire and 4-wire", text: "The existing cable often decides which type fits." },
    ],
    uses: ["Private homes and villas", "Apartment blocks and estates", "Office receptions and service gates"],
    tell: ["The number of entrances and homes or offices", "The type of cable already in the walls", "How the gate or door is opened today", "Whether calls should also reach a phone"],
    solution: "Intercom", solutions: ["intercom", "access"],
    image: { src: "product-talkvu", alt: "Hikvision TalkVu door station and indoor screen" },
  },
  "intrusion-alarm": {
    overview: "An intrusion alarm watches openings and rooms when a building should be empty. It works best when someone is clearly responsible for answering it.",
    types: [
      { name: "Control panels", text: "Receive signals from every detector, sound the alarm and send alerts." },
      { name: "Detectors", text: "Motion, glass-break and other sensors chosen for each room." },
      { name: "Contacts", text: "Report when a door or window opens." },
      { name: "Sirens", text: "Warn people on site and draw attention outside." },
    ],
    uses: ["Shops and offices after closing", "Warehouses and stores", "Homes, at night or while travelling"],
    tell: ["The doors, windows and rooms to protect", "Who will respond, day and night", "Animals or moving stock that could trigger a detector", "Whether the building suits wired or wireless devices"],
    solution: "Intrusion", solutions: ["intrusion", "perimeter"],
  },
  networking: {
    overview: "Every network camera and door terminal depends on the cabling and switches behind it. A security network needs enough bandwidth, enough power for each device and separation from office traffic.",
    types: [
      { name: "PoE switches", text: "Carry data and power to cameras over one cable. The total power must cover every connected device." },
      { name: "Wireless bridges", text: "Link a distant building or gate where a cable cannot be laid." },
      { name: "Access points", text: "Wi-Fi coverage for staff and compatible devices." },
      { name: "Routers and accessories", text: "Connect sites and provide controlled remote access." },
    ],
    uses: ["Linking cameras across a compound", "Joining a gatehouse to the main building", "Keeping security traffic apart from office traffic"],
    tell: ["The number of devices and the longest cable run", "Whether buildings can see each other", "The switches and network already in use", "Who manages the office network"],
    solution: "CCTV", solutions: ["central", "video"],
  },
  software: {
    overview: "Management software brings cameras, doors and alarms into one screen, with separate permissions for each user. What is available depends on the licence, region, version and devices.",
    types: [
      { name: "Video management", text: "Live view, playback and search across recorders and sites." },
      { name: "Access management", text: "People, doors, schedules and entry records in one place." },
      { name: "Remote viewing", text: "Viewing by named users on approved phones and computers." },
    ],
    uses: ["Control rooms and guard desks", "Businesses with several branches", "Sites that need cameras and doors in one view"],
    tell: ["The number of sites, cameras and doors", "How many people will use it, and in which roles", "The devices you already own", "Whether data must stay on your own server"],
    solution: "Central monitoring", solutions: ["central", "access"],
  },
};
export const familyDetails = withEdits(familyDetailsInCode, published.family, (f, d) => ({ ...f, overview: d.overview, types: read.pairs(d.types), uses: read.list(d.uses), tell: read.list(d.tell) }));

type SolutionDetail = { slug: string; challenge: string; where: string[]; chain: { name: string; text: string }[]; plan: { topic: string; text: string }[]; families: FamilySlug[]; industries: string[]; faqs: number[] };

const solutionDetailsInCode: Record<SolutionId, SolutionDetail> = {
  video: {
    slug: "video-surveillance",
    challenge: "Many sites already have cameras, yet the footage does not help when something happens. The face is too small, the light was behind it, or the recording had already been overwritten.",
    where: ["Homes and estates", "Shops and offices", "Schools and hospitals", "Warehouses and yards"],
    chain: [{ name: "Cameras", text: "Placed for the detail each view needs" }, { name: "PoE switch", text: "Carries power and data" }, { name: "Recorder", text: "Keeps footage for the agreed days" }, { name: "Screens and phones", text: "For named users only" }],
    plan: [
      { topic: "Lighting", text: "We check each view at night, and add light or choose a camera that suits the dark." },
      { topic: "Storage", text: "We size drives from camera count, bitrate and the days you must keep." },
      { topic: "Network", text: "Cameras sit on their own part of the network, away from office traffic." },
      { topic: "Power", text: "Cameras, switches and the recorder share one backup plan." },
      { topic: "Environment", text: "Rain, dust, heat and salt air decide the housing and mount." },
      { topic: "Permissions", text: "Each user gets a separate login and sees only what they need." },
    ],
    families: ["video-surveillance", "hd-analog", "recording-storage", "networking"], industries: ["estates", "retail", "corporate", "logistics"], faqs: [0, 2, 3, 4],
  },
  analytics: {
    slug: "ai-analytics",
    challenge: "Nobody can watch twenty screens all night. Basic motion alerts do not help either, because rain, shadows and animals set them off until staff stop looking.",
    where: ["Perimeters after hours", "Car parks and gates", "Restricted areas", "Busy entrances"],
    chain: [{ name: "Capable camera", text: "Classifies people and vehicles" }, { name: "Rule", text: "A line, an area and a schedule" }, { name: "Alert", text: "Sent to the right person" }, { name: "Review", text: "A short clip, not hours of video" }],
    plan: [
      { topic: "Camera angle", text: "Analytics need a clear view at the right height and distance." },
      { topic: "Lighting", text: "Poor light reduces accuracy, so we test at night as well as by day." },
      { topic: "Alert rules", text: "We start with a few rules that matter and adjust them after a trial period." },
      { topic: "Network", text: "Alerts to phones and control rooms need a stable connection." },
      { topic: "Privacy", text: "Face and body features are used only where there is a lawful reason and a clear notice." },
      { topic: "Limits", text: "No system is always right. We show you what it can miss before handover." },
    ],
    families: ["traffic", "video-surveillance", "recording-storage", "software"], industries: ["logistics", "infrastructure", "corporate", "oil-gas"], faqs: [0, 1, 5],
  },
  access: {
    slug: "access-control",
    challenge: "Keys get copied, and nobody knows who still has one. When something goes missing, there is no record of who entered.",
    where: ["Offices and server rooms", "Hostels and wards", "Estate gates", "Stores and cash areas"],
    chain: [{ name: "Reader or terminal", text: "Card, fingerprint or face" }, { name: "Controller", text: "Checks permission in a secure place" }, { name: "Lock or barrier", text: "Opens for the right person" }, { name: "Record", text: "Who, where and when" }],
    plan: [
      { topic: "Fire safety", text: "People must always be able to leave. Exit buttons and fail-safe locks are planned first." },
      { topic: "Doors", text: "Wood, glass and steel doors each need a different lock." },
      { topic: "Power", text: "We plan what every lock does when the power fails." },
      { topic: "Permissions", text: "Groups and schedules are agreed with you before anyone is enrolled." },
      { topic: "Personal data", text: "Fingerprints and faces are sensitive data. They need consent, protection and a deletion rule." },
      { topic: "Network", text: "Doors should keep working if the network goes down." },
    ],
    families: ["access-control", "software", "networking"], industries: ["corporate", "banking", "healthcare", "education"], faqs: [1, 5],
  },
  perimeter: {
    slug: "perimeter-protection",
    challenge: "By the time a camera at the building sees an intruder, they are already inside. A long fence is hard to patrol and often dark.",
    where: ["Estates and compounds", "Factories and depots", "Telecom and power sites", "Farms and remote land"],
    chain: [{ name: "Boundary", text: "Repaired, cleared and lit where needed" }, { name: "Detection", text: "Cameras or sensors along the line" }, { name: "Verification", text: "A closer view of what caused the alert" }, { name: "Response", text: "A named person and an agreed action" }],
    plan: [
      { topic: "Fence condition", text: "Gaps and overgrowth are fixed before equipment is added." },
      { topic: "Distance", text: "We measure each stretch, so detection zones meet without gaps." },
      { topic: "Lighting", text: "Thermal or low-light cameras are considered where lighting is not practical." },
      { topic: "Power", text: "Distant positions may need solar power, batteries or long cable runs." },
      { topic: "Weather", text: "Rain, dust and salt air affect both equipment and false alarms." },
      { topic: "Neighbours", text: "Views are kept to your own boundary wherever possible." },
    ],
    families: ["video-surveillance", "intrusion-alarm", "networking"], industries: ["estates", "manufacturing", "oil-gas", "infrastructure"], faqs: [1, 4],
  },
  intrusion: {
    slug: "intrusion-detection",
    challenge: "A break-in at night is often found the next morning. An alarm that nobody answers is no better than having none.",
    where: ["Shops after closing", "Offices and branches", "Stores and warehouses", "Homes"],
    chain: [{ name: "Detectors", text: "On doors, windows and rooms" }, { name: "Control panel", text: "Armed and disarmed by known users" }, { name: "Siren and alert", text: "On site and by phone" }, { name: "Response", text: "Checked, ideally with a camera view" }],
    plan: [
      { topic: "Entry points", text: "We list every door, window and roof access, then rank them." },
      { topic: "False alarms", text: "Pets, fans and moving stock decide which detector goes where." },
      { topic: "Users", text: "Each person has their own code, so arming and disarming can be traced." },
      { topic: "Power", text: "The panel needs a battery that is tested on schedule." },
      { topic: "Communication", text: "We plan how alerts get out if the internet is down." },
      { topic: "Response", text: "The call list and the action are written down before handover." },
    ],
    families: ["intrusion-alarm", "video-surveillance"], industries: ["retail", "banking", "logistics", "estates"], faqs: [1, 4, 5],
  },
  intercom: {
    slug: "video-intercom",
    challenge: "Opening a gate without knowing who is there is a risk. Walking to the gate every time is not practical either.",
    where: ["Villas and duplexes", "Apartment blocks", "Office receptions", "Service entrances"],
    chain: [{ name: "Door station", text: "Camera, call button and speaker" }, { name: "Cable or network", text: "IP or 2-wire" }, { name: "Indoor station", text: "See, speak and decide" }, { name: "Gate or door", text: "Released from inside" }],
    plan: [
      { topic: "Existing cable", text: "Sound 2-wire cable may be reusable, which avoids opening walls." },
      { topic: "Mounting height", text: "The camera must show both tall visitors and wheelchair users." },
      { topic: "Sun and rain", text: "Direct sun washes out faces, so position and shade matter." },
      { topic: "Gate release", text: "The lock or motor must match the door station’s output." },
      { topic: "Power", text: "The intercom should keep working through a power cut." },
      { topic: "Users", text: "In shared buildings, we agree who can open which entrance." },
    ],
    families: ["video-intercom", "access-control", "networking"], industries: ["estates", "corporate", "hospitality"], faqs: [1, 3, 5],
  },
  central: {
    slug: "central-monitoring",
    challenge: "Each branch has its own recorder and its own password. Finding one clip means calling someone at the site and hoping they know how.",
    where: ["Multi-branch businesses", "Campuses and estates", "Industrial groups", "Control rooms"],
    chain: [{ name: "Sites", text: "Cameras, doors and alarms" }, { name: "Secure links", text: "Between each site and the centre" }, { name: "Management software", text: "One view, many permissions" }, { name: "Operators", text: "Screens, procedures and records" }],
    plan: [
      { topic: "Bandwidth", text: "Video is recorded on site, and only what is needed is sent to the centre." },
      { topic: "Permissions", text: "A branch manager sees one branch. Head office sees them all." },
      { topic: "Power", text: "The control room and each site need their own backup." },
      { topic: "Existing equipment", text: "We test which current devices can join before anything is replaced." },
      { topic: "Records", text: "Exports and logins are logged, so footage use can be checked." },
      { topic: "People", text: "Screens need trained operators and a written procedure." },
    ],
    families: ["software", "recording-storage", "networking"], industries: ["banking", "corporate", "retail", "infrastructure"], faqs: [1, 3, 4],
  },
};
export const solutionDetails = withEdits(solutionDetailsInCode, published.solution, (s, d) => ({ ...s, challenge: d.challenge, where: read.list(d.where), chain: read.pairs(d.chain), plan: read.pairs(d.plan).map((p) => ({ topic: p.name, text: p.text })) }));

type IndustryDetail = { slug: string; cases: { name: string; text: string }[]; solutions: SolutionId[]; families: FamilySlug[]; plan: string[] };

const industryDetailsInCode: Record<string, IndustryDetail> = {
  estates: {
    slug: "residential-estates",
    cases: [{ name: "Visitors at the gate", text: "Residents approve a visitor before the barrier opens, and the visit is recorded." }, { name: "Shared roads", text: "Cameras cover junctions and parking without looking into homes." }, { name: "The boundary fence", text: "Guards know which stretch of fence needs checking." }],
    solutions: ["intercom", "access", "perimeter", "video"], families: ["video-intercom", "access-control", "video-surveillance"],
    plan: ["Agree with the residents’ association who can view footage.", "Plan backup power for the gate, because it is used at every hour.", "Allow for more homes if the estate is still being built."],
  },
  corporate: {
    slug: "corporate-offices",
    cases: [{ name: "Reception", text: "Visitors are met, recorded and given access only where they are expected." }, { name: "Restricted rooms", text: "Server rooms and records are open to named staff." }, { name: "Several branches", text: "Head office can review an event without calling each site." }],
    solutions: ["access", "video", "central"], families: ["access-control", "video-surveillance", "software"],
    plan: ["Involve the IT team early, so cameras and doors have their own network.", "Connect staff joining and leaving to access rights.", "Install around working hours to limit disruption."],
  },
  banking: {
    slug: "banking",
    cases: [{ name: "Entrances and counters", text: "Views are planned so that a face can be identified, not only noticed." }, { name: "Cash areas", text: "Entry is limited to named staff and every opening is recorded." }, { name: "After closing", text: "Alarm and video are reviewed together at a central point." }],
    solutions: ["video", "access", "intrusion", "central"], families: ["video-surveillance", "access-control", "intrusion-alarm"],
    plan: ["Confirm how long recordings must be kept before sizing storage.", "Keep the security network separate from banking systems.", "Limit and log every export of footage."],
  },
  government: {
    slug: "government",
    cases: [{ name: "Public halls", text: "Queues and entrances are visible to staff who can help." }, { name: "Offices and archives", text: "Zones separate public areas from staff areas." }, { name: "Control room", text: "Operators see the whole site and follow one procedure." }],
    solutions: ["access", "video", "central"], families: ["traffic", "access-control", "video-surveillance", "software"],
    plan: ["Allow time for formal procurement and documentation.", "Record data-protection duties before cameras are placed.", "Plan training for operators who work in shifts."],
  },
  education: {
    slug: "education",
    cases: [{ name: "Gates at peak times", text: "Arrivals are covered without slowing students down." }, { name: "Hostels", text: "Only residents and staff can enter, at the agreed hours." }, { name: "Open grounds", text: "The boundary is watched when the campus is empty." }],
    solutions: ["video", "access", "perimeter"], families: ["video-surveillance", "access-control"],
    plan: ["Keep cameras out of private areas, and tell parents and students where they are.", "Schedule cabling for the holidays.", "Decide who may view footage of minors."],
  },
  healthcare: {
    slug: "healthcare",
    cases: [{ name: "Pharmacy and stores", text: "Access is limited, and each entry has a name and a time." }, { name: "Wards", text: "Visitors are managed without delaying staff in an emergency." }, { name: "Entrances and car parks", text: "Views stay useful through the night." }],
    solutions: ["access", "video", "intercom"], families: ["access-control", "video-surveillance", "video-intercom"],
    plan: ["Never place cameras where they compromise patient privacy.", "Agree clean working methods for occupied areas.", "Connect critical doors to backup power."],
  },
  hospitality: {
    slug: "hospitality",
    cases: [{ name: "Lobby and corridors", text: "Discreet cameras cover shared areas only." }, { name: "Staff and service doors", text: "Kitchens, stores and offices are open to the right shift." }, { name: "Car park", text: "Vehicles and walkways stay visible after dark." }],
    solutions: ["video", "access", "intercom"], families: ["video-surveillance", "access-control"],
    plan: ["Choose camera styles that suit the interior.", "Work around occupancy and events.", "Tell guests clearly where cameras are used."],
  },
  retail: {
    slug: "retail",
    cases: [{ name: "Tills", text: "The view shows hands, cash and goods at the counter." }, { name: "Stockroom and deliveries", text: "Each delivery can be checked against the footage." }, { name: "After hours", text: "An alarm reaches the owner, with video to check what happened." }],
    solutions: ["video", "intrusion", "central"], families: ["video-surveillance", "recording-storage", "intrusion-alarm"],
    plan: ["Check glare from shop windows at different times of day.", "Keep the recorder locked away from the shop floor.", "Give each owner and manager a separate login."],
  },
  manufacturing: {
    slug: "manufacturing",
    cases: [{ name: "Restricted zones", text: "Only trained staff can enter areas with moving machinery." }, { name: "Gate and yard", text: "Vehicles, contractors and deliveries are recorded." }, { name: "Long boundaries", text: "Alerts point guards to the right section." }],
    solutions: ["perimeter", "video", "access"], families: ["video-surveillance", "access-control", "networking"],
    plan: ["Match each device’s rating to heat, dust and vibration.", "Agree safe working rules around live production.", "Protect cables from vehicles and machinery."],
  },
  logistics: {
    slug: "warehousing-logistics",
    cases: [{ name: "Loading bays", text: "Each handover can be traced to a vehicle and a time." }, { name: "Aisles", text: "Cameras are placed for the racking as it is, not for an empty floor." }, { name: "Vehicle entry", text: "Trucks are recorded at the gate where a suitable camera is fitted." }],
    solutions: ["video", "analytics", "perimeter"], families: ["traffic", "video-surveillance", "recording-storage", "networking"],
    plan: ["Plan for high ceilings and safe access when mounting.", "Check views again when the racking layout changes.", "Use fibre or bridges where cable runs are too long."],
  },
  "oil-gas": {
    slug: "oil-gas",
    cases: [{ name: "Remote boundaries", text: "Long-range or thermal views reduce the need for constant patrols." }, { name: "Sites without mains power", text: "Solar units can cover positions that a cable cannot reach." }, { name: "One operations centre", text: "Several sites report to one place." }],
    solutions: ["perimeter", "analytics", "central"], families: ["video-surveillance", "networking", "software"],
    plan: ["Identify hazardous areas first, because only certified equipment may be used there.", "Obtain site permits and inductions before the survey.", "Test connectivity at each location."],
  },
  infrastructure: {
    slug: "critical-infrastructure",
    cases: [{ name: "Unstaffed sites", text: "Staff can check an alert by video before anyone travels." }, { name: "Maintenance crews", text: "Entry is granted for a set time and recorded." }, { name: "Fence line", text: "Detection covers the full boundary, not only the gate." }],
    solutions: ["perimeter", "access", "central"], families: ["traffic", "video-surveillance", "access-control", "networking"],
    plan: ["Design for loss of power and loss of network.", "Write the response procedure together with the site operator.", "Restrict who can see site layouts and camera positions."],
  },
};
export const industryDetails = withEdits(industryDetailsInCode, published.industry, (i, d) => ({ ...i, cases: read.pairs(d.cases), plan: read.list(d.plan) }));

const servicesInCode: { slug: string; name: string; summary: string; includes: string[]; gives: string; ask: string; type: "survey" | "quote" | "maintenance" }[] = [
  { slug: "consultation", name: "Consultation and site survey", summary: "We find out what you need to protect, then walk the site to see what could stop a system from working.", includes: ["A first call to understand the risk and the people involved", "A survey of entry points, light, distances, power and network", "A review of any system you already have", "A written record of requirements"], gives: "Written requirements and a site survey record", ask: "Book a site assessment", type: "survey" },
  { slug: "system-design", name: "System design", summary: "Every device gets a position and a reason before anything is bought.", includes: ["A coverage plan that shows what each camera sees", "Device selection for each position", "Storage, network and power calculations", "Drawings and a bill of quantities"], gives: "Coverage plan, drawings and bill of quantities", ask: "Ask for a design", type: "survey" },
  { slug: "supply", name: "Supply", summary: "You get an itemised quotation with exact models, so you can compare like with like.", includes: ["Model numbers confirmed against current Hikvision documents", "Availability and lead time checked at the time of quotation", "Warranty terms confirmed for that supply route", "Alternatives explained when a model is not available"], gives: "Itemised quotation", ask: "Request a quote", type: "quote" },
  { slug: "installation", name: "Installation", summary: "Neat, labelled and safe work that another engineer could understand later.", includes: ["Mounting, cabling and containment", "Labels at both ends of every cable", "Configuration with strong, unique passwords", "Safe working practices agreed for your site"], gives: "Installation checklist", ask: "Discuss an installation", type: "survey" },
  { slug: "integration", name: "Integration and commissioning", summary: "We prove that the system does what the design promised, with you watching.", includes: ["Cameras, doors and alarms set up to work together where supported", "Recording and playback tests for every camera", "User accounts and permissions", "Remote viewing where you want it"], gives: "Test report and handover file", ask: "Discuss an integration", type: "survey" },
  { slug: "training", name: "Training", summary: "The system is only useful if your people can find the right clip and know what to do next.", includes: ["Daily use for guards and reception staff", "Search, export and user management for administrators", "What to check each week", "Who to contact when something fails"], gives: "Short guides for users and administrators", ask: "Ask about training", type: "survey" },
  { slug: "maintenance", name: "Maintenance and support", summary: "Lenses get dirty, drives wear out and passwords are forgotten. Regular checks find problems before an incident does.", includes: ["Planned visits for cleaning and health checks", "Fault finding and repair", "A review of firmware and user accounts", "A service report after each visit"], gives: "Service report", ask: "Request maintenance", type: "maintenance" },
  { slug: "upgrades", name: "Upgrades and expansion", summary: "We keep what still works and replace what holds the system back.", includes: ["A check of current cameras, cabling, recorder and storage", "A plan for new buildings, doors or cameras", "Storage and network capacity for the larger system", "A changeover that limits gaps in recording"], gives: "Upgrade plan", ask: "Plan an upgrade", type: "maintenance" },
];
export const services = servicesInCode.map((s) => {
  const d = published.service[s.slug];
  return d ? { ...s, summary: d.summary, includes: read.list(d.includes), gives: d.gives, ask: d.ask } : s;
});

const guidesInCode: { slug: string; title: string; summary: string; minutes: number; sections: { heading: string; text: string[] }[] }[] = [
  {
    slug: "choose-a-camera", title: "How to choose a security camera", minutes: 3,
    summary: "Start with what the picture must show. Resolution comes later.",
    sections: [
      { heading: "Decide what the picture must prove", text: ["Seeing that someone is there takes far less detail than recognising a face you know, and identifying a stranger takes more again. Write down which of these each view needs.", "Most camera datasheets list the distance at which a lens reaches each level. The distances shrink quickly as the task gets harder."] },
      { heading: "Measure the distance", text: ["Measure from the likely mounting point to the place where the face or vehicle will be. A wide lens covers more area with less detail. A narrower lens reaches further but leaves gaps at the sides."] },
      { heading: "Look at the scene at night", text: ["Visit the site after dark. Note street lights, headlights and bright doorways. A strong light behind a person can turn a face into a shadow, even with a good camera."] },
      { heading: "Then compare models", text: ["Compare lens, low-light performance, dynamic range, weather rating and power. Higher resolution helps only when the lens, light and storage can support it."] },
    ],
  },
  {
    slug: "plan-storage", title: "How to plan recording storage", minutes: 3,
    summary: "Four numbers decide how many days of footage you keep.",
    sections: [
      { heading: "The four numbers", text: ["Storage depends on the number of cameras, the average bitrate of each, the hours recorded per day and the days you must keep.", "One camera at 4 Mbps, recording all day, uses about 43 GB per day. Sixteen of them use about 21 TB in 30 days."] },
      { heading: "Why estimates vary", text: ["A quiet corridor compresses well. A busy road or heavy rain does not. Use a cautious bitrate for planning, then check the real figure after a week."] },
      { heading: "Leave room", text: ["Allow for more cameras and for drive protection such as RAID, which uses part of the raw capacity. Use drives made for surveillance."] },
      { heading: "Keep only what you need", text: ["Longer is not always better. Footage of people is personal data, so set a period you can justify and delete the rest."] },
    ],
  },
  {
    slug: "prepare-for-a-survey", title: "How to prepare for a site survey", minutes: 2,
    summary: "A little preparation makes the visit shorter and the quotation more accurate.",
    sections: [
      { heading: "Before the visit", text: ["List what worries you most and any incidents so far. Find building plans if you have them, but do not send them by open email. You can show them on site."] },
      { heading: "People to have available", text: ["The person who knows the building, the person who manages the network, and whoever will answer alerts. One person can fill all three roles on a small site."] },
      { heading: "Access", text: ["Make sure ceilings, risers, the main electrical panel and the roof can be reached. Mention any areas where visitors need a permit or escort."] },
      { heading: "Existing equipment", text: ["Have the recorder’s location and the administrator’s login available on the day. Never send a password in an enquiry form."] },
    ],
  },
];
/** Guides that an engineer has approved. The others stay out of search. */
export const approvedGuides = new Set(Object.entries(published.guide).filter(([, d]) => d.approved).map(([slug]) => slug));
const guideFrom = (slug: string, d: Doc) => ({ slug, title: d.title, summary: d.summary, minutes: Number(d.minutes), sections: read.sections(d.sections) });
export const guides = [
  ...guidesInCode.map((g) => (published.guide[g.slug] ? guideFrom(g.slug, published.guide[g.slug]) : g)),
  ...Object.entries(published.guide).filter(([slug]) => !guidesInCode.some((g) => g.slug === slug)).map(([slug, d]) => guideFrom(slug, d)),
];
