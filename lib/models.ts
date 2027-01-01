import { dahuaModels } from "./dahua.ts";
import type { FamilySlug } from "./details.ts";

export type Shape = "Bullet" | "Turret" | "Dome" | "Pan and tilt" | "Checkpoint camera" | "Number plate camera" | "Traffic flow camera" | "Incident detection camera" | "Container number camera" | "Axle counting camera" | "Mobile system" | "Network recorder" | "PoE switch" | "Power supply" | "Cable" | "PTZ" | "Traffic camera" | "Video recorder" | "LED display" | "Face terminal" | "Attendance terminal" | "Intercom kit" | "Retail anti-theft" | "UPS";

export type Brand = "Hikvision" | "Dahua";

export type Model = {
  /** Left out for Hikvision, the lead brand. Read it with brandOf. */
  brand?: Brand;
  /** Shown on the card in place of the brand, for a brand within the brand. */
  label?: string;
  /** True when the maker lists this model among its discontinued products. */
  discontinued?: true;
  /** Null until a picture that we may publish has been supplied. */
  image: string | null;
  title: string;
  shape: Shape;
  /** Exact manufacturer code. Null means Haelsoft still has to confirm it, and the card says so. */
  model: string | null;
  /** Only facts printed in the datasheet for this exact model. Empty when no datasheet has been supplied. */
  facts: string[];
  source: string;
  reviewed: string;
  family: FamilySlug;
  /** Left out when the supplied material does not say. */
  megapixels?: number;
  /** Empty when the supplied material does not say. */
  technology: string;
  use: string;
  /** Set once the exact model is known. Models without one have no page of their own. */
  slug?: string;
};

const listing = "Hikvision Africa product list, screenshot supplied 22 December 2026";
const pictures = "Product picture and name supplied 22 December 2026";
const reviewed = "2026-12-22";

export const isCamera = (m: Pick<Model, "family">) => ["video-surveillance", "traffic", "hd-analog"].includes(m.family);

export const models: Model[] = [
  {
    family: "video-surveillance", megapixels: 16, technology: "AcuSense", use: "General coverage", slug: "ds-2cd23166g3-i2uy",
    image: "2cd23166", title: "16MP AcuSense Powered by DarkFighter Fixed Turret", shape: "Turret", model: "DS-2CD23166G3-I(2U)Y",
    facts: ["4608 × 3456 maximum resolution", "Person and vehicle classification", "130 dB WDR, IP67, PoE"],
    source: "https://assets.hikvision.com/prd/normal/all/doc/sm000106865/DS-2CD23166G3-I2UY_Datasheet_20251029.pdf", reviewed,
  },
  {
    family: "video-surveillance", megapixels: 8, technology: "DeepinViewX", use: "Perimeter", slug: "ids-2cd5387g2-v-xs",
    image: "2cd5387", title: "8MP DeepinViewX Fixed Lens Turret for Perimeter Protection", shape: "Turret", model: "iDS-2CD5387G2/V-XS",
    facts: ["3840 × 2160 maximum resolution", "Line crossing and intrusion detection", "Light range up to 40 m, 130 dB WDR, IP67"],
    source: "iDS-2CD5387G2_V-XS_Datasheet_20260630.pdf", reviewed,
    // The datasheet claims 90% fewer false alarms than conventional AI cameras. Not published, because the test conditions are not given.
  },
  {
    family: "video-surveillance", megapixels: 4, technology: "Smart Hybrid Light", use: "General coverage", slug: "ds-2de2c400mwg-e",
    image: "2de2c400", title: "4 MP Fixed Outdoor Smart Hybrid-light PT", shape: "Pan and tilt", model: "DS-2DE2C400MWG-E",
    facts: ["2560 × 1440 maximum resolution", "Pans 0° to 345°, tilts 0° to 80°", "Light range up to 30 m, IP66, PoE"],
    source: "DS-2DE2C400MWG-E_Datasheet_20250115.pdf", reviewed,
    // The datasheet gives the aperture as F1.6 in one place and F2.0 in another. Left out until confirmed.
  },
  {
    family: "video-surveillance", megapixels: 2, technology: "Smart Hybrid Light", use: "General coverage", slug: "ds-2cd1023g3-liuf-sx",
    image: "2cd1023g3", title: "2 MP Smart Hybrid Light 3.0 Fixed Bullet", shape: "Bullet", model: "DS-2CD1023G3-LIUF/SX",
    facts: ["1920 × 1080 maximum resolution", "Warning light and two-way audio", "Light range up to 30 m, IP67, PoE"],
    source: "DS-2CD1023G3-LIUF_SX_Datasheet_20261013.pdf", reviewed,
  },
  {
    family: "video-surveillance", megapixels: 2, technology: "EXIR 2.0", use: "General coverage", slug: "ds-2cd1023g0e-i",
    image: "2cd1023g0e", title: "2 MP Fixed Bullet", shape: "Bullet", model: "DS-2CD1023G0E-I",
    facts: ["1920 × 1080 maximum resolution", "H.265+ compression", "Infrared range up to 30 m, IP67, PoE"],
    source: "DS-2CD1023G0E-I_Datasheet_20260409.pdf", reviewed,
  },
  {
    family: "video-surveillance", megapixels: 8, technology: "DeepinViewX", use: "Perimeter", slug: "ids-2cd5t87g2-v-xhsy",
    image: "2cd5t87", title: "8MP DeepinViewX Fixed Lens Bullet for Perimeter Protection", shape: "Bullet", model: "iDS-2CD5T87G2/V-X(H)S(Y)", facts: [], source: listing, reviewed,
  },
  {
    family: "video-surveillance", megapixels: 4, technology: "DeepinViewX", use: "Perimeter", slug: "ids-2cd5d47g2-v-xs",
    image: "2cd5d47", title: "4MP DeepinViewX Fixed Lens Dome for Perimeter Protection", shape: "Dome", model: "iDS-2CD5D47G2/V-XS", facts: [], source: listing, reviewed,
  },
  {
    family: "video-surveillance", megapixels: 4, technology: "DeepinViewX", use: "Perimeter", slug: "ids-2cd5347g2-v-xs",
    image: "2cd5347", title: "4MP DeepinViewX Fixed Lens Turret for Perimeter Protection", shape: "Turret", model: "iDS-2CD5347G2/V-XS", facts: [], source: listing, reviewed,
  },
  {
    family: "video-surveillance", megapixels: 8, technology: "DeepinView", use: "Number plates", slug: "ids-2cd7a86g2-p-izhsy",
    image: "2cd7a86", title: "8MP DeepinView ANPR Moto Varifocal Bullet", shape: "Bullet", model: "iDS-2CD7A86G2/P-IZHS(Y)(/5G)", facts: [], source: listing, reviewed,
  },
  {
    family: "video-surveillance", megapixels: 8, technology: "ColorVu", use: "General coverage",
    image: "colorvu-8mp", title: "8 MP ColorVu 3.0 Fixed Bullet", shape: "Bullet", model: null, facts: [], source: "Image supplied 22 December 2026", reviewed,
    // The 2025 H2 brochure lists several ColorVu 3.0 bullets that come in 8 MP, so the image alone does not identify the model.
  },
  {
    family: "video-surveillance", megapixels: 4, technology: "Dual lens", use: "General coverage",
    image: "dual-pt", title: "4MP + 4MP Dual-Lens Mini PT", shape: "Pan and tilt", model: null, facts: [], source: "Image supplied 22 December 2026", reviewed,
    // The camera in the image does not match the dual-lens PT model shown in the 2025 H2 brochure.
  },
  // The traffic datasheets also claim capture and plate reading rates above 98%, under recommended conditions. Not published, because site conditions decide the result.
  {
    family: "traffic", megapixels: 20, technology: "Video", use: "Checkpoints", slug: "ids-tcvk00-he",
    image: "tcvk00", title: "20MP Checkpoint Camera", shape: "Checkpoint camera", model: "iDS-TCVK00-HE",
    facts: ["6112 × 3488 maximum resolution", "Number plates across up to 4 lanes", "11 to 40 mm motorised lens, IP66, IK10"],
    source: "iDS-TCVK00-HE_Datasheet_20261202.pdf", reviewed,
  },
  {
    family: "traffic", megapixels: 16, technology: "Video", use: "Checkpoints", slug: "ids-tcvg00-he",
    // The datasheets for iDS-TCVG00-HE and iDS-TCVK00-HE show the same picture.
    image: "tcvk00", title: "16MP Checkpoint Camera", shape: "Checkpoint camera", model: "iDS-TCVG00-HE",
    facts: ["5328 × 3040 maximum resolution", "Number plates across up to 4 lanes", "11 to 40 mm motorised lens, IP66, IK10"],
    source: "iDS-TCVG00-HE_Datasheet_20261202.pdf", reviewed,
  },
  {
    family: "traffic", megapixels: 8, technology: "Video", use: "Number plates", slug: "ids-tcm803-hi",
    image: "tcm803", title: "8MP ANPR Moto Varifocal Bullet Camera", shape: "Number plate camera", model: "iDS-TCM803-HI",
    facts: ["3840 × 2160 maximum resolution", "Number plates across up to 4 lanes", "140 dB WDR, IP68, IK10, PoE"],
    source: "iDS-TCM803-HI_Datasheet_20261012.pdf", reviewed,
  },
  {
    family: "traffic", megapixels: 9, technology: "Radar and video", use: "Incidents", slug: "ids-tcs907-hir",
    image: "tcs907", title: "9 MP Radar-video Fusion Incident Detection Camera", shape: "Incident detection camera", model: "iDS-TCS907-HIR",
    facts: ["9 MP picture with 80 GHz radar", "Detects stopped vehicles, wrong-way driving and more", "For tunnels, highways and urban roads"],
    source: "Hikvision product page, screenshot supplied 22 December 2026", reviewed,
  },
  {
    family: "traffic", megapixels: 5, technology: "Video", use: "Axle counting", slug: "ids-tch55p-h",
    image: "tch55p", title: "5 MP Axles Counting Trinocular Camera", shape: "Axle counting camera", model: "iDS-TCH55P-H",
    facts: ["Three fixed lenses in one post", "Counts axles and tyres", "Full side view of long vehicles"],
    source: "iDS-TCH55P-H_Datasheet_20251024.pdf", reviewed,
  },
  {
    family: "traffic", megapixels: 20, technology: "Video", use: "Checkpoints",
    image: "traffic-20mp-ir", title: "20MP IR Checkpoint Camera", shape: "Checkpoint camera", model: null,
    facts: [],
    source: pictures, reviewed,
  },
  {
    family: "traffic", megapixels: 16, technology: "Video", use: "Checkpoints",
    image: "traffic-16mp-ir", title: "16MP IR Checkpoint Camera", shape: "Checkpoint camera", model: null,
    facts: [],
    source: pictures, reviewed,
  },
  {
    family: "traffic", megapixels: 12, technology: "Radar and video", use: "Checkpoints",
    image: "traffic-12mp-radar", title: "12MP Radar-video Fusion Checkpoint Camera", shape: "Checkpoint camera", model: null,
    facts: [],
    source: pictures, reviewed,
  },
  {
    family: "traffic", megapixels: 12, technology: "Video", use: "Checkpoints",
    image: "traffic-12mp", title: "12MP Checkpoint Camera", shape: "Checkpoint camera", model: null,
    facts: [],
    source: pictures, reviewed,
  },
  {
    family: "traffic", megapixels: 12, technology: "Video", use: "Checkpoints",
    image: "traffic-12mp-ir-unit", title: "12 MP IR ANPR Checkpoint Capture Unit", shape: "Checkpoint camera", model: null,
    facts: [],
    source: pictures, reviewed,
  },
  {
    family: "traffic", megapixels: 9, technology: "Video", use: "Checkpoints",
    image: "traffic-9mp-ir", title: "9MP IR Checkpoint Camera", shape: "Checkpoint camera", model: null,
    facts: [],
    source: pictures, reviewed,
  },
  {
    family: "traffic", megapixels: 5, technology: "Video", use: "Checkpoints",
    image: "traffic-5mp-unit", title: "5 MP ANPR Checkpoint Capture Unit", shape: "Checkpoint camera", model: null,
    facts: [],
    source: pictures, reviewed,
  },
  {
    family: "traffic", megapixels: 8, technology: "Radar and video", use: "Number plates",
    image: "traffic-8mp-ir-radar", title: "8 MP IR Radar-Video ANPR Smart Monitoring", shape: "Number plate camera", model: null,
    facts: [],
    source: pictures, reviewed,
  },
  {
    family: "traffic", megapixels: 8, technology: "Radar and video", use: "Number plates",
    image: "traffic-8mp-radar", title: "8 MP Radar-Video ANPR Smart Monitoring", shape: "Number plate camera", model: null,
    facts: [],
    source: pictures, reviewed,
  },
  {
    family: "traffic", megapixels: 9, technology: "Video", use: "Incidents",
    image: "traffic-9mp-unit", title: "9 MP Incident Detection Capture Unit", shape: "Incident detection camera", model: null,
    facts: [],
    source: pictures, reviewed,
  },
  {
    family: "traffic", megapixels: 4, technology: "Video", use: "Traffic flow",
    image: "traffic-flow", title: "4 MP IR Traffic Flow Camera", shape: "Traffic flow camera", model: null,
    facts: [],
    source: pictures, reviewed,
  },
  {
    family: "traffic", megapixels: 4, technology: "Video", use: "Container numbers",
    image: "traffic-container", title: "4 MP IR Container No. Recognition Camera", shape: "Container number camera", model: null,
    facts: [],
    source: pictures, reviewed,
  },
  {
    family: "traffic", technology: "Video", use: "Mobile use",
    image: "traffic-mobile", title: "Mobile Intelligent Panoramic Positioning System", shape: "Mobile system", model: null,
    facts: [],
    source: pictures, reviewed,
  },
  // Products with a picture come first, cameras before the rest.
  ...dahuaModels.filter((m) => m.image && isCamera(m)),
  ...dahuaModels.filter((m) => m.image && !isCamera(m)),
  ...dahuaModels.filter((m) => !m.image),
];

export const brandOf = (m: Pick<Model, "brand">): Brand => m.brand ?? "Hikvision";

/** What the product is, as written in the middle of a sentence. */
export const kindOf = (m: Pick<Model, "shape">) => {
  const kind = ["Bullet", "Turret", "Dome", "Pan and tilt", "PTZ"].includes(m.shape) ? `${m.shape} camera` : m.shape;
  return kind.replace(/^[A-Z](?=[a-z]+\b)/, (c) => c.toLowerCase());
};

/** Text for the picture of a product. */
export const altOf = (m: Pick<Model, "brand" | "title" | "family">) => `${brandOf(m)} ${m.title}${isCamera(m) && !/camera/i.test(m.title) ? " camera" : ""}`;

export const modelBySlug = (slug: string) => models.find((m) => m.slug === slug);
