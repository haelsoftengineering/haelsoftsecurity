import type { Details } from "./model-details.ts";
import type { Model } from "./models.ts";

/**
 * Dahua products. Names and model numbers come from a product list the owner supplied as screenshots on 1 January 2027.
 * Facts are added only where Dahua's own document for the exact model was found. Pictures were cut from the same screenshots, with the owner's go-ahead. A product shown without one there has none here.
 */
const listing = "product list supplied 1 January 2027";
const common = { brand: "Dahua", image: null, source: listing, reviewed: "2027-01-01" } as const;
const files = "https://materialfile.dahuasecurity.com/uploads/cpq/prm-os-srv-res/smart/datasheetzipfiles";

export const dahuaModels: Model[] = [
  {
    ...common, family: "video-surveillance", megapixels: 2, technology: "Infrared", use: "General coverage", slug: "dh-ipc-hdbw2231ep-s-s2",
    title: "2 MP Infrared Mini Dome Network Camera", shape: "Dome", model: "DH-IPC-HDBW2231EP-S-S2", facts: [],
  },
  {
    ...common, label: "Dahua EZ-IP", discontinued: true, family: "video-surveillance", megapixels: 4, technology: "Infrared", use: "General coverage", slug: "ez-ipc-b1b40p",
    title: "4 MP Infrared Mini Bullet Network Camera", shape: "Bullet", model: "EZ-IPC-B1B40P", facts: [],
  },
  {
    ...common, label: "Dahua EZ-IP", discontinued: true, family: "video-surveillance", megapixels: 4, technology: "Infrared", use: "General coverage", slug: "ez-ipc-t1b40p",
    title: "4 MP Infrared Turret Network Camera", shape: "Turret", model: "EZ-IPC-T1B40P", facts: [],
  },
  {
    ...common, family: "hd-analog", megapixels: 5, technology: "Full-color", use: "General coverage", slug: "dh-hac-hdw1509tlp-led",
    title: "5 MP Full-color HDCVI Turret", shape: "Turret", model: "DH-HAC-HDW1509TLP-LED",
    facts: ["2592 × 1944 maximum resolution", "Warm white light up to 20 m", "HDCVI, TVI, AHD or CVBS output, IP67"],
  },
  {
    ...common, family: "hd-analog", megapixels: 2, technology: "Infrared", use: "General coverage", slug: "dh-hac-b5e20p",
    title: "2 MP Outdoor HDCVI Bullet, ECO Series", shape: "Bullet", model: "DH-HAC-B5E20P", image: "dahua-b5e20p", facts: [],
  },
  {
    // Dahua lists the S4 version of this camera as discontinued. The version supplied is not known, so the page does not say so.
    ...common, family: "hd-analog", megapixels: 2, technology: "Infrared", use: "General coverage", slug: "dh-hac-hfw1200rp-z-ire6",
    title: "2 MP Motorised Varifocal HDCVI Bullet", shape: "Bullet", model: "DH-HAC-HFW1200RP-Z-IRE6", facts: [],
  },
  {
    ...common, discontinued: true, family: "recording-storage", technology: "PoE recorder", use: "Recording", slug: "dhi-nvr4104hs-p-4ks2",
    title: "4-channel Compact PoE Network Recorder", shape: "Network recorder", model: "DHI-NVR4104HS-P-4KS2", facts: [],
  },
  {
    ...common, discontinued: true, family: "recording-storage", technology: "PoE recorder", use: "Recording", slug: "dhi-nvr4208-8p-4ks2",
    title: "8-channel PoE Network Recorder", shape: "Network recorder", model: "DHI-NVR4208-8P-4KS2",
    facts: ["8 PoE ports, 130 W in total", "Two drives, up to 10 TB each", "4K output over HDMI"],
  },
  {
    ...common, discontinued: true, family: "recording-storage", technology: "PoE recorder", use: "Recording", slug: "dhi-nvr4216-16p-4ks2-l",
    title: "16-channel PoE Network Recorder", shape: "Network recorder", model: "DHI-NVR4216-16P-4KS2/L",
    facts: ["16 PoE ports, 117 W in total", "Two drives, up to 8 TB each", "4K output over HDMI"],
  },
  {
    ...common, family: "networking", technology: "PoE", use: "Connecting cameras", slug: "dh-pfs3218-16et-135",
    title: "16-port PoE Switch with 2 Uplink Ports", shape: "PoE switch", model: "DH-PFS3218-16ET-135", image: "dahua-pfs3218",
    facts: ["16 PoE ports at 100 Mbps", "2 gigabit uplink ports", "135 W PoE in total, unmanaged"],
  },
  {
    ...common, family: "networking", technology: "PoE", use: "Connecting cameras", slug: "dh-pfs3226-24et-240",
    title: "24-port PoE Switch with 2 Uplink Ports", shape: "PoE switch", model: "DH-PFS3226-24ET-240", image: "dahua-pfs3226",
    facts: ["24 PoE ports at 100 Mbps", "2 gigabit uplinks, copper or SFP", "240 W PoE in total, unmanaged"],
  },
  {
    ...common, family: "networking", technology: "12 V DC", use: "Powering cameras", slug: "dh-pfm344d-4ch-bs",
    title: "4-channel Switching Power Supply", shape: "Power supply", model: "DH-PFM344D-4CH-BS", image: "dahua-pfm344d-4ch",
    facts: ["12 V, 13.5 V or 15 V DC output", "Up to 12 W per channel, 30 W in total", "Overcurrent and short-circuit protection"],
  },
  {
    ...common, family: "networking", technology: "12 V DC", use: "Powering cameras", slug: "dh-pfm344d-8ch-bs",
    title: "8-channel Switching Power Supply", shape: "Power supply", model: "DH-PFM344D-8CH-BS", image: "dahua-pfm344d-8ch", facts: [],
  },
  {
    ...common, family: "networking", technology: "12 V DC", use: "Powering cameras", slug: "dh-pfm344d-20ch-bs",
    title: "20-channel Switching Power Supply", shape: "Power supply", model: "DH-PFM344D-20CH-BS", image: "dahua-pfm344d-20ch", facts: [],
  },
  {
    ...common, family: "networking", technology: "Cat6", use: "Cabling", slug: "dh-pfm920i-6un-cn",
    title: "UTP Cat6 Network Cable, 305 m", shape: "Cable", model: "DH-PFM920I-6UN-CN", image: "dahua-cat6",
    facts: ["305 m box", "99.95% oxygen-free copper", "ANSI/TIA-568-C.2"],
  },
  {
    ...common, family: "networking", technology: "RG59 with power", use: "Cabling", slug: "dh-pfm941l-rg59-20-300",
    title: "RG59 Coaxial Cable with Power, 300 m", shape: "Cable", model: "DH-PFM941L-RG59/20-300", image: "dahua-rg59", facts: [],
  },
  // Listed without a model number. The card says so, and these have no page of their own until the number is known.
  { ...common, family: "video-surveillance", technology: "Warm light", use: "General coverage", image: "dahua-turret-warm", title: "Turret with Two Warm Lights", shape: "Turret", model: null, facts: [] },
  { ...common, family: "video-surveillance", technology: "Warm light", use: "General coverage", image: "dahua-turret-wide", title: "Turret with Two Wide Lights", shape: "Turret", model: null, facts: [] },
  { ...common, family: "video-surveillance", technology: "Warm light", use: "General coverage", image: "dahua-turret-sensor", title: "Turret with Two Warm Lights and Centre Sensor", shape: "Turret", model: null, facts: [] },
  { ...common, family: "video-surveillance", technology: "Warm light", use: "General coverage", image: "dahua-turret-4led", title: "Turret with Four-light Strip", shape: "Turret", model: null, facts: [] },
  { ...common, family: "video-surveillance", technology: "Dual light", use: "General coverage", image: "dahua-turret-twin", title: "Turret with Two Lights", shape: "Turret", model: null, facts: [] },
  { ...common, family: "video-surveillance", technology: "Dual light", use: "General coverage", image: "dahua-turret-warm-white", title: "Turret with Warm and White Lights", shape: "Turret", model: null, facts: [] },
  { ...common, family: "video-surveillance", technology: "Warning light", use: "Perimeter", image: "dahua-turret-warning", title: "Turret with Red and Blue Warning Light", shape: "Turret", model: null, facts: [] },
  { ...common, family: "video-surveillance", technology: "Warm light", use: "General coverage", image: "dahua-bullet-warm", title: "Bullet with Two Warm Lights", shape: "Bullet", model: null, facts: [] },
  { ...common, family: "video-surveillance", technology: "Warm light", use: "General coverage", image: "dahua-bullet-dual-warm", title: "Large-window Bullet with Two Warm Lights", shape: "Bullet", model: null, facts: [] },
  { ...common, family: "video-surveillance", technology: "Warm light", use: "General coverage", image: "dahua-bullet-wide", title: "Compact Bullet with Two Wide Lights", shape: "Bullet", model: null, facts: [] },
  { ...common, family: "video-surveillance", technology: "Warm light", use: "General coverage", image: "dahua-bullet-3led", title: "Bullet with Three-light Strip", shape: "Bullet", model: null, facts: [] },
  { ...common, family: "video-surveillance", technology: "Dual light", use: "General coverage", image: "dahua-bullet-twin", title: "Bullet with Two Lights", shape: "Bullet", model: null, facts: [] },
  { ...common, family: "video-surveillance", technology: "Dual light", use: "General coverage", image: "dahua-bullet-warm-white", title: "Bullet with Warm and White Lights", shape: "Bullet", model: null, facts: [] },
  { ...common, family: "video-surveillance", technology: "", use: "General coverage", image: "dahua-bullet-large", title: "Large-window Bullet", shape: "Bullet", model: null, facts: [] },
  { ...common, family: "video-surveillance", technology: "Warning light", use: "Perimeter", image: "dahua-bullet-warning", title: "Bullet with Red and Blue Warning Light", shape: "Bullet", model: null, facts: [] },
  { ...common, family: "video-surveillance", technology: "", use: "General coverage", image: "dahua-ptz-wall", title: "PTZ Dome with Wall Mount", shape: "PTZ", model: null, facts: [] },
  { ...common, family: "video-surveillance", technology: "Dual light", use: "General coverage", image: "dahua-ptz-hybrid", title: "PTZ Dome with Infrared and Warm Lights", shape: "PTZ", model: null, facts: [] },
  { ...common, family: "video-surveillance", technology: "Solar", use: "Sites without mains power", image: "dahua-solar-ptz", title: "Solar PTZ with Warm Lights", shape: "PTZ", model: null, facts: [] },
  { ...common, family: "video-surveillance", technology: "Solar", use: "Sites without mains power", image: "dahua-solar-dual", title: "Solar Dual-lens PTZ", shape: "PTZ", model: null, facts: [] },
  { ...common, family: "traffic", technology: "Video", use: "Roads and gates", image: "dahua-traffic-3led", title: "Traffic Camera with Three-light Unit", shape: "Traffic camera", model: null, facts: [] },
  { ...common, family: "traffic", technology: "Video", use: "Roads and gates", image: "dahua-traffic-4led", title: "Traffic Camera with Four Lights", shape: "Traffic camera", model: null, facts: [] },
  { ...common, family: "traffic", technology: "Video", use: "Roads and gates", image: "dahua-traffic-8led", title: "Traffic Camera in Large Housing with Eight Lights", shape: "Traffic camera", model: null, facts: [] },
  { ...common, family: "recording-storage", technology: "PoE recorder", use: "Recording", image: "dahua-nvr-4ch", title: "Compact 4-channel PoE Recorder", shape: "Network recorder", model: null, facts: [] },
  { ...common, family: "recording-storage", technology: "PoE recorder", use: "Recording", image: "dahua-nvr-8ch", title: "Compact 8-channel PoE Recorder", shape: "Network recorder", model: null, facts: [] },
  { ...common, family: "recording-storage", technology: "PoE recorder", use: "Recording", image: "dahua-nvr-16ch", title: "16-channel PoE Recorder with Alarm Connections", shape: "Network recorder", model: null, facts: [] },
  { ...common, family: "recording-storage", technology: "", use: "Recording", image: "dahua-nvr-dual-lan", title: "Recorder with Two Network and Two HDMI Ports", shape: "Network recorder", model: null, facts: [] },
  { ...common, family: "recording-storage", technology: "", use: "Recording", image: "dahua-recorder-compact", title: "Compact Video Recorder", shape: "Video recorder", model: null, facts: [] },
  { ...common, family: "recording-storage", technology: "", use: "Recording", image: "dahua-recorder-long", title: "Desktop Video Recorder, Longer Case", shape: "Video recorder", model: null, facts: [] },
  { ...common, family: "recording-storage", technology: "", use: "Control rooms", image: "dahua-led-display", title: "Indoor Fine-pitch LED Display Cabinet", shape: "LED display", model: null, facts: [] },
  { ...common, family: "access-control", technology: "Face recognition", use: "Doors and gates", image: "dahua-face-terminal", title: "Face Recognition Terminal", shape: "Face terminal", model: null, facts: [] },
  { ...common, family: "access-control", technology: "Face recognition", use: "Doors and gates", image: "dahua-face-light-bar", title: "Slim Face Recognition Terminal with Light Bar", shape: "Face terminal", model: null, facts: [] },
  { ...common, family: "access-control", technology: "Fingerprint and card", use: "Staff attendance", image: "dahua-attendance", title: "Fingerprint and Card Attendance Terminal", shape: "Attendance terminal", model: null, facts: [] },
  { ...common, family: "video-intercom", technology: "", use: "Homes and offices", image: "dahua-intercom-kit", title: "Video Intercom Kit: Door Station and Indoor Monitor", shape: "Intercom kit", model: null, facts: [] },
  { ...common, family: "intrusion-alarm", technology: "", use: "Shop exits", image: "dahua-eas-antenna", title: "Anti-theft Antennas for Shop Exits, Pair", shape: "Retail anti-theft", model: null, facts: [] },
  { ...common, family: "intrusion-alarm", technology: "", use: "Shop exits", image: "dahua-eas-tag", title: "Reusable Anti-theft Hard Tag with Pin", shape: "Retail anti-theft", model: null, facts: [] },
  { ...common, family: "networking", technology: "Battery backup", use: "Backup power", image: "dahua-ups", title: "UPS for Recorders and Switches", shape: "UPS", model: null, facts: [] },
];

export const dahuaDetails: Record<string, Details> = {
  "dh-hac-hdw1509tlp-led": {
    summary: "A 5 MP outdoor HD analog turret camera with a warm white light, so it can record in colour at night over coaxial cable.",
    features: ["Colour pictures at night with the built-in warm white light", "Works over coaxial cable with HDCVI, TVI, AHD and CVBS recorders", "Fixed lens, 2.8 mm or 3.6 mm", "Dust and water protection to IP67"],
    specs: [
      { group: "Picture", rows: [["Image sensor", "1/2.7″ CMOS"], ["Maximum resolution", "2592 × 1944"], ["Frame rate", "20 fps at 5 MP, 25 fps at 4 MP and 1080p"], ["Minimum illumination", "0.005 lux at F1.2, 0 lux with the light on"]] },
      { group: "Lens and light", rows: [["Lens", "Fixed, 2.8 mm or 3.6 mm"], ["Horizontal field of view", "98° (2.8 mm), 83° (3.6 mm)"], ["Aperture", "F1.2"], ["Added light", "Warm white, up to 20 m"]] },
      { group: "Build", rows: [["Power", "12 V DC ±30%, max. 3 W"], ["Weather rating", "IP67"], ["Operating temperature", "−40 °C to 60 °C"], ["Size", "Ø 97 × 85.8 mm"], ["Weight", "220 g"]] },
    ],
    uses: ["Shop fronts and entrances", "Homes and small offices", "Upgrades that keep existing coaxial cable"],
    note: "This version has no built-in microphone. The recorder must accept a 5 MP analog signal, so we check yours before quoting.",
    datasheet: { title: "DH-HAC-HDW1509TL(-A)-LED datasheet, Russian edition", date: "July 2020" },
  },
  "dhi-nvr4208-8p-4ks2": {
    summary: "An 8-channel network recorder that also powers its cameras through eight built-in PoE ports.",
    features: ["Records and powers up to eight network cameras", "Two drive bays for longer recording", "4K output to a screen over HDMI", "Four alarm inputs and two alarm outputs"],
    specs: [
      { group: "Recording", rows: [["Channels", "8"], ["Recording resolution", "Up to 8 MP"], ["Incoming bandwidth", "200 Mbps"], ["Compression", "Smart H.265+, H.265, Smart H.264+, H.264"], ["Storage", "2 SATA drives, up to 10 TB each"]] },
      { group: "Connections", rows: [["PoE ports", "8, max. 25.5 W per port, 130 W in total"], ["Network port", "1 RJ45, 10/100/1000 Mbps"], ["Screens", "1 HDMI (3840 × 2160), 1 VGA (1920 × 1080)"], ["Alarm", "4 inputs, 2 outputs"], ["USB", "1 USB 2.0, 1 USB 3.0"]] },
      { group: "Build", rows: [["Power", "100 to 240 V AC"], ["Operating temperature", "−10 °C to 55 °C"], ["Size", "375 × 327.4 × 53 mm"], ["Weight", "2.6 kg without drives"]] },
    ],
    uses: ["Homes and shops with up to eight cameras", "Small offices", "Sites without a separate PoE switch"],
    datasheet: { title: "DHI-NVR4208-8P-4KS2 datasheet", date: "3 March 2021", url: "https://material.dahuasecurity.com/uploads/cpq/DHI-NVR4208-8P-4KS2_datasheet_20210303.pdf" },
  },
  "dhi-nvr4216-16p-4ks2-l": {
    summary: "A 16-channel network recorder that also powers its cameras through sixteen built-in PoE ports.",
    features: ["Records and powers up to sixteen network cameras", "Two drive bays for longer recording", "4K output to a screen over HDMI", "Four alarm inputs and two alarm outputs"],
    specs: [
      { group: "Recording", rows: [["Channels", "16"], ["Recording resolution", "Up to 8 MP"], ["Incoming bandwidth", "128 Mbps"], ["Compression", "Smart H.265+, H.265, Smart H.264+, H.264"], ["Storage", "2 SATA drives, up to 8 TB each"]] },
      { group: "Connections", rows: [["PoE ports", "16, max. 25.5 W per port, 117 W in total"], ["Network port", "1 RJ45, 10/100/1000 Mbps"], ["Screens", "1 HDMI (up to 4K), 1 VGA"], ["Alarm", "4 inputs, 2 outputs"], ["USB", "2 USB 2.0"]] },
      { group: "Build", rows: [["Power", "100 to 240 V AC"], ["Operating temperature", "−10 °C to 55 °C"], ["Size", "375 × 320 × 48.2 mm"], ["Weight", "2.63 kg"]] },
    ],
    uses: ["Shops, schools and offices with up to sixteen cameras", "Estates and compounds", "Sites without a separate PoE switch"],
    note: "The 117 W is shared by all sixteen ports, so cameras with strong lights or motors may need a separate switch.",
    datasheet: { title: "DHI-NVR4216-16P-4KS2/L datasheet", date: "2019" },
  },
  "dh-pfs3218-16et-135": {
    summary: "An unmanaged switch that connects and powers up to sixteen cameras, with two faster ports for the recorder and the network.",
    features: ["Sixteen ports carry data and power over one cable", "Two gigabit uplink ports", "Long-distance PoE mode", "Restarts a camera that stops responding (PD Alive)"],
    specs: [
      { group: "Ports", rows: [["PoE ports", "16, 10/100 Mbps"], ["Uplink ports", "2, gigabit"], ["Switching capacity", "7.2 Gbps"], ["Managed", "No"]] },
      { group: "Power over Ethernet", rows: [["Standards", "IEEE 802.3af, 802.3at, Hi-PoE"], ["Per port", "Ports 1 and 2 up to 60 W, ports 3 to 16 up to 30 W"], ["Total", "135 W"]] },
      { group: "Build", rows: [["Power", "100 to 240 V AC"], ["Operating temperature", "−10 °C to 55 °C"], ["Size", "440 × 300 × 44 mm"]] },
    ],
    uses: ["Camera systems of up to sixteen cameras", "Shops, schools and offices", "A gatehouse or outbuilding with several cameras"],
    note: "The 135 W is shared by all the ports. We add up the cameras’ power before choosing a switch.",
    datasheet: { title: "PFS3218-16ET-135 product page", date: "October 2026", url: `${files}/PFS3218-16ET-135_S0_datasheet_20240301.pdf` },
  },
  "dh-pfs3226-24et-240": {
    summary: "An unmanaged switch that connects and powers up to twenty-four cameras, with two faster uplinks over copper or fibre.",
    features: ["Twenty-four ports carry data and power over one cable", "Two gigabit uplinks, each by RJ45 or SFP", "Long-distance PoE mode", "Restarts a camera that stops responding (PD Alive)"],
    specs: [
      { group: "Ports", rows: [["PoE ports", "24, 10/100 Mbps"], ["Uplink ports", "2 combo ports, gigabit RJ45 or SFP"], ["Switching capacity", "8.8 Gbps"], ["Managed", "No"]] },
      { group: "Power over Ethernet", rows: [["Standards", "IEEE 802.3af, 802.3at, Hi-PoE"], ["Per port", "Ports 1 and 2 up to 60 W, ports 3 to 24 up to 30 W"], ["Total", "240 W"]] },
      { group: "Build", rows: [["Power", "100 to 240 V AC"], ["Operating temperature", "−10 °C to 55 °C"], ["Size", "440 × 300 × 44 mm"]] },
    ],
    uses: ["Camera systems of up to twenty-four cameras", "Estates, campuses and warehouses", "Sites that link buildings by fibre"],
    note: "The 240 W is shared by all the ports. We add up the cameras’ power before choosing a switch.",
    datasheet: { title: "PFS3226-24ET-240 product page", date: "October 2026", url: `${files}/PFS3226-24ET-240_S0_datasheet_20240315.pdf` },
  },
  "dh-pfm344d-4ch-bs": {
    summary: "A wall-mounted power supply that feeds up to four cameras from one mains connection.",
    features: ["Four outputs from one unit", "Three output voltages, for short and long cable runs", "Protection against overcurrent, short circuit and overvoltage", "UK-type mains cable"],
    specs: [
      { group: "Power", rows: [["Input", "100 to 240 V AC"], ["Output", "12 V, 13.5 V or 15 V DC"], ["Rated current", "2.5 A at 12 V, 2.25 A at 13.5 V, 2 A at 15 V"], ["Output power", "12 W per channel, 30 W in total"]] },
      { group: "Build", rows: [["Mounting", "Wall"], ["Operating temperature", "0 °C to 40 °C"], ["Size", "140.1 × 94.5 × 34.2 mm"], ["Weight", "230 g"]] },
    ],
    uses: ["HD analog camera systems", "Homes and small shops"],
    note: "The unit is rated up to 40 °C, so it needs a cool, ventilated place indoors.",
    datasheet: { title: "PFM344D-4CH-BS product page", date: "October 2026", url: `${files}/DH-PFM344D-4CH-BS_datasheet_20250122.pdf` },
  },
  "dh-pfm920i-6un-cn": {
    summary: "A 305 m box of Cat6 network cable with pure copper conductors, for cameras, door terminals and office networks.",
    features: ["Oxygen-free copper conductors, 99.95% pure", "305 m in one box", "Tested to ANSI/TIA-568-C.2", "CPR class Eca"],
    specs: [
      { group: "Cable", rows: [["Type", "UTP Cat6"], ["Length", "305 m"], ["Conductor", "Oxygen-free copper, 0.53 mm"], ["Sheath", "PVC, grey, about 5.8 mm"], ["Impedance", "100 Ω ±15 Ω, 4 to 250 MHz"], ["Resistance", "Max. 9.0 Ω per 100 m"]] },
      { group: "Use", rows: [["Operating temperature", "−20 °C to 75 °C"], ["Weight", "About 11.6 kg"]] },
    ],
    uses: ["Network cameras powered over PoE", "Door terminals and intercoms", "Office networks"],
    datasheet: { title: "DH-PFM920I-6UN-CN datasheet", date: "2022", url: "https://material.dahuasecurity.com/uploads/soft/20230403/DH-PFM920I-6UN-CN_datasheet.pdf" },
  },
};
