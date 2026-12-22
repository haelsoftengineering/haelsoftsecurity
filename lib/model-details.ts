import { models } from "./models.ts";
import * as published from "./published.ts";
import { read } from "./schema.ts";

/** Copied from Hikvision’s own document for each exact model. Nothing is inferred from similar models. */
export type Details = {
  summary: string;
  features: string[];
  specs: { group: string; rows: [string, string][] }[];
  uses: string[];
  note?: string;
  datasheet: { title: string; date: string; url?: string };
};

const modelDetailsInCode: Record<string, Details> = {
  "ds-2cd23166g3-i2uy": {
    summary: "A 16 MP outdoor turret camera with infrared light and person and vehicle classification. It suits wide scenes where you may need to zoom into the recording later.",
    features: ["Person and vehicle classification based on deep learning", "Low-light performance powered by DarkFighter", "130 dB wide dynamic range for scenes with strong back light", "Line crossing, intrusion, region entrance and region exiting detection", "Two built-in microphones on the -2U version only"],
    specs: [
      { group: "Picture", rows: [["Image sensor", "1/1.8″ progressive scan CMOS"], ["Maximum resolution", "4608 × 3456"], ["Frame rate at full resolution", "12.5 fps (50 Hz), 15 fps (60 Hz)"], ["Minimum illumination", "Colour 0.0008 lux at F1.6, black and white 0 lux with IR"], ["Wide dynamic range", "130 dB"]] },
      { group: "Lens and light", rows: [["Lens", "Fixed, 2.8 mm or 4 mm"], ["Horizontal field of view", "94.5° (2.8 mm), 73.3° (4 mm)"], ["Aperture", "F1.6"], ["Added light", "IR, up to 40 m"]] },
      { group: "Recording and network", rows: [["Compression", "H.265+, H.265, H.264+, H.264"], ["On-board storage", "Memory card slot, up to 512 GB"], ["Network port", "1 RJ45, 10/100 Mbps"]] },
      { group: "Build", rows: [["Power", "12 V DC, max. 8.5 W, or PoE (802.3af), max. 10.5 W"], ["Weather rating", "IP67, NEMA 4X"], ["Corrosion protection", "Moderate"], ["Operating temperature", "−30 °C to 60 °C"], ["Size", "Ø 138.3 × 115.4 mm"], ["Weight", "About 750 g"]] },
    ],
    uses: ["Car parks and forecourts", "Large rooms and halls", "Wide building entrances"],
    note: "At full resolution this camera records at 12.5 or 15 frames per second. We check whether that suits the scene.",
    datasheet: { title: "DS-2CD23166G3-I(2U)Y datasheet", date: "29 October 2025", url: "https://assets.hikvision.com/prd/normal/all/doc/sm000106865/DS-2CD23166G3-I2UY_Datasheet_20251029.pdf" },
  },
  "ids-2cd5387g2-v-xs": {
    summary: "An 8 MP turret camera made for perimeter protection. It combines infrared and white light, a large aperture and on-board analytics for people and vehicles.",
    features: ["Line crossing, intrusion, region entrance and region exiting detection", "Alarms can be limited to people and vehicles", "Infrared and white light, up to 40 m", "Powered by the Guanlan large-scale model, with AI encoding", "Two built-in microphones and a built-in speaker", "130 dB wide dynamic range"],
    specs: [
      { group: "Picture", rows: [["Image sensor", "1/1.8″ progressive scan CMOS"], ["Maximum resolution", "3840 × 2160"], ["Frame rate at full resolution", "25 fps (50 Hz), 30 fps (60 Hz)"], ["Minimum illumination", "Colour 0.0005 lux at F1.0, 0 lux with light"], ["Wide dynamic range", "130 dB"]] },
      { group: "Lens and light", rows: [["Lens", "Fixed, 2.8 mm or 4 mm"], ["Horizontal field of view", "108.8° (2.8 mm), 93.0° (4 mm)"], ["Aperture", "F1.0"], ["Added light", "IR and white light, up to 40 m"], ["Distance to identify a person", "8.9 m (2.8 mm), 10.5 m (4 mm), by EN 62676-4"]] },
      { group: "Recording and network", rows: [["Compression", "H.265+, H.265, H.264+, H.264"], ["Bitrate", "32 Kbps to 16 Mbps"], ["On-board storage", "Memory card slot, up to 1 TB"], ["Network port", "1 RJ45, 10/100 Mbps"], ["Alarm connections", "1 input, 1 output"]] },
      { group: "Build", rows: [["Power", "12 V DC, max. 11.2 W, or PoE (802.3at), max. 12.7 W"], ["Body", "Aluminium alloy"], ["Weather rating", "IP67"], ["Corrosion protection", "No specific protection"], ["Operating temperature", "−30 °C to 60 °C"], ["Size", "Ø 138.63 × 123.42 mm"], ["Weight", "About 820 g"]] },
    ],
    uses: ["Fence lines and gates", "Yards and loading areas after hours", "Entrances that need an audible warning"],
    note: "The datasheet gives no specific corrosion protection for this model. For a site near the sea, ask us about alternatives.",
    datasheet: { title: "iDS-2CD5387G2/V-XS datasheet", date: "30 June 2026" },
  },
  "ds-2de2c400mwg-e": {
    summary: "A compact 4 MP camera that pans and tilts, with infrared and white light. One unit can watch several directions in turn.",
    features: ["Pans 0° to 345° and tilts 0° to 80°", "Human detection and Auto-tracking Lite", "Infrared and white light, each up to 30 m", "Built-in microphone and speaker", "Hik-Connect for remote viewing"],
    specs: [
      { group: "Picture", rows: [["Image sensor", "1/3″ progressive scan CMOS"], ["Maximum resolution", "2560 × 1440"], ["Frame rate at full resolution", "20 fps"], ["Minimum illumination", "Colour 0.01 lux and black and white 0.005 lux at F2.0, 0 lux with light"], ["Wide dynamic range", "Digital WDR"]] },
      { group: "Lens and movement", rows: [["Lens", "2.8 mm or 4 mm"], ["Horizontal field of view", "94° (2.8 mm), 70° (4 mm)"], ["Pan", "0° to 345°, up to 25° per second"], ["Tilt", "0° to 80°, up to 20° per second"], ["Added light", "IR up to 30 m, white light up to 30 m"]] },
      { group: "Recording and network", rows: [["Compression", "H.265, H.264"], ["Bitrate", "32 Kbps to 8 Mbps"], ["On-board storage", "Memory card slot, up to 512 GB"], ["Network port", "1 RJ45, 10/100 Mbps"]] },
      { group: "Build", rows: [["Power", "12 V DC, max. 9 W, or PoE (802.3af), max. 10.5 W"], ["Body", "Plastic"], ["Weather rating", "IP66"], ["Corrosion protection", "No specific protection"], ["Operating temperature", "−30 °C to 40 °C"], ["Size", "163.9 × 185.8 × 131.9 mm"], ["Weight", "600 g"]] },
    ],
    uses: ["Courtyards and driveways", "Small yards and shop floors", "Positions where one camera must check several directions"],
    note: "A moving camera records only the direction it faces, so we pair it with fixed cameras where a view must never be missed. Its upper operating limit is 40 °C, so placement out of direct sun matters.",
    datasheet: { title: "DS-2DE2C400MWG-E datasheet", date: "15 January 2025" },
  },
  "ds-2cd1023g3-liuf-sx": {
    summary: "A 2 MP bullet camera with infrared and white light, two-way audio and a warning light. It suits smaller sites that need day and night cover.",
    features: ["Smart Hybrid Light with three lighting modes", "Motion Detection 3.0 with person and vehicle classification", "Live Guard warning light, white or red and blue", "Two-way audio with built-in microphone and speaker", "Memory card slot, up to 512 GB"],
    specs: [
      { group: "Picture", rows: [["Image sensor", "1/2.9″ progressive scan CMOS"], ["Maximum resolution", "1920 × 1080"], ["Frame rate at full resolution", "25 fps (50 Hz), 30 fps (60 Hz)"], ["Minimum illumination", "Colour 0.003 lux at F1.6, black and white 0 lux with IR"], ["Wide dynamic range", "Digital WDR"]] },
      { group: "Lens and light", rows: [["Lens", "Fixed, 2.8 mm or 4 mm"], ["Horizontal field of view", "103° (2.8 mm), 82° (4 mm)"], ["Aperture", "F1.6"], ["Added light", "IR and white light, up to 30 m"]] },
      { group: "Recording and network", rows: [["Compression", "H.265+, H.265, H.264+, H.264"], ["Bitrate", "32 Kbps to 8 Mbps"], ["On-board storage", "Memory card slot, up to 512 GB"], ["Network port", "1 RJ45, 10/100 Mbps"]] },
      { group: "Build", rows: [["Power", "12 V DC, max. 8.7 W, or PoE (802.3af), max. 10.5 W"], ["Body", "Metal front cover, plastic body and bracket"], ["Weather rating", "IP67"], ["Operating temperature", "−30 °C to 60 °C"], ["Size", "69.1 × 66.9 × 172.9 mm"], ["Weight", "About 310 g"]] },
    ],
    uses: ["Shopfronts and side gates", "Homes and small offices", "Doors where a warning light may help"],
    note: "The datasheet lists no perimeter protection rules for this model.",
    datasheet: { title: "DS-2CD1023G3-LIUF/SX datasheet", date: "13 October 2026" },
  },
  "ds-2cd1023g0e-i": {
    summary: "A simple 2 MP bullet camera with infrared light for day and night recording.",
    features: ["2 MP picture", "H.265+ compression", "EXIR 2.0 infrared light, up to 30 m", "Digital wide dynamic range", "Dust and water resistant"],
    specs: [
      { group: "Picture", rows: [["Image sensor", "1/2.7″ progressive scan CMOS"], ["Maximum resolution", "1920 × 1080"], ["Frame rate at full resolution", "25 fps (50 Hz), 30 fps (60 Hz)"], ["Minimum illumination", "Colour 0.01 lux at F2.0, black and white 0 lux with IR"], ["Wide dynamic range", "Digital WDR"]] },
      { group: "Lens and light", rows: [["Lens", "2.8 mm or 4 mm"], ["Horizontal field of view", "112.1° (2.8 mm), 90.2° (4 mm)"], ["Aperture", "F2.0"], ["Added light", "IR, up to 30 m"]] },
      { group: "Recording and network", rows: [["Compression", "H.265+, H.265, H.264+, H.264"], ["Bitrate", "32 Kbps to 8 Mbps"], ["Network port", "1 RJ45, 10/100 Mbps"]] },
      { group: "Build", rows: [["Power", "12 V DC, max. 5 W, or PoE (802.3af), max. 6.5 W"], ["Weather rating", "IP67"], ["Operating temperature", "−30 °C to 60 °C"], ["Size", "177.6 × 66.2 × 67.8 mm"], ["Weight", "About 270 g"]] },
    ],
    uses: ["Corridors and stores", "Short external walls", "Small sites with a simple brief"],
    datasheet: { title: "DS-2CD1023G0E-I datasheet", date: "9 April 2026" },
  },
  "ids-tcvk00-he": {
    summary: "A 20 MP checkpoint camera that reads number plates across up to four lanes. Its datasheet names highways, tunnels, toll stations and urban roads as places to use it.",
    features: ["Number plate reading, with Nigeria on the list of supported countries", "Recognises vehicle type, and vehicle colour in daytime", "Captures vehicles that have no number plate", "Detects lane changes, driving on the lane line and wrong-way driving", "Seatbelt and phone use detection with a flash light added", "Speed detection with a radar added"],
    specs: [
      { group: "Picture", rows: [["Image sensor", "1.1″ GMOS"], ["Maximum resolution", "6112 × 3488"], ["Frame rate at full resolution", "25 fps (50 Hz), 30 fps (60 Hz)"], ["Minimum illumination", "Colour 0.007 lux and black and white 0.005 lux, both at F1.4"], ["Day and night", "IR cut filter"]] },
      { group: "Lens and light", rows: [["Lens", "Motorised varifocal, 11 mm to 40 mm"], ["Horizontal field of view", "62.4° to 24.3°"], ["Built-in light", "White light, up to 30 m"], ["External light", "Strobe and flash light"]] },
      { group: "Traffic", rows: [["Coverage", "Up to 4 lanes"], ["Vehicle speed", "10 to 320 km/h"], ["Trigger", "Video, radar or external input"], ["Motorcycle number plates", "Supported"]] },
      { group: "Recording and network", rows: [["Compression", "H.265, H.264, MJPEG"], ["Bitrate", "32 Kbps to 16 Mbps"], ["On-board storage", "Memory card slot, up to 512 GB"], ["Network ports", "2 RJ45, up to 1000 Mbps"], ["Alarm connections", "2 inputs, 7 outputs"]] },
      { group: "Build", rows: [["Power", "100 to 240 V AC, max. 35 W"], ["Body", "Aluminium alloy"], ["Weather and impact rating", "IP66, IK10"], ["Corrosion protection", "No specific protection"], ["Operating temperature", "−40 °C to 70 °C"], ["Size", "525.7 × 175.7 × 142.2 mm"], ["Weight", "About 5.1 kg"]] },
    ],
    uses: ["Toll points and road checkpoints", "Entrances to ports and large sites", "Highways, tunnels and urban roads"],
    note: "These cameras can report driving events, but only the responsible authority can enforce traffic law. On a public road, its approval is needed before design starts.",
    datasheet: { title: "iDS-TCVK00-HE datasheet", date: "2 December 2026" },
  },
  "ids-tcvg00-he": {
    summary: "A 16 MP checkpoint camera that reads number plates across up to four lanes. Its datasheet names highways, tunnels, toll stations and urban roads as places to use it.",
    features: ["Number plate reading, with Nigeria on the list of supported countries", "Recognises vehicle type, and vehicle colour in daytime", "Captures vehicles that have no number plate", "Detects lane changes, driving on the lane line and wrong-way driving", "Seatbelt and phone use detection with a flash light added", "Speed detection with a radar added"],
    specs: [
      { group: "Picture", rows: [["Image sensor", "1.1″ GMOS"], ["Maximum resolution", "5328 × 3040"], ["Frame rate at full resolution", "25 fps (50 Hz), 24 fps (60 Hz)"], ["Minimum illumination", "Colour 0.007 lux and black and white 0.005 lux, both at F1.4"], ["Day and night", "Colour day and night"]] },
      { group: "Lens and light", rows: [["Lens", "Motorised varifocal, 11 mm to 40 mm"], ["Horizontal field of view", "55.5° to 21.7°"], ["Built-in light", "White light, up to 30 m"], ["External light", "Strobe and flash light"]] },
      { group: "Traffic", rows: [["Coverage", "Up to 4 lanes"], ["Vehicle speed", "10 to 320 km/h"], ["Trigger", "Video, radar or external input"], ["Motorcycle number plates", "Supported"]] },
      { group: "Recording and network", rows: [["Compression", "H.265, H.264, MJPEG"], ["Bitrate", "32 Kbps to 16 Mbps"], ["On-board storage", "Memory card slot, up to 512 GB"], ["Network ports", "2 RJ45, up to 1000 Mbps"], ["Alarm connections", "2 inputs, 7 outputs"]] },
      { group: "Build", rows: [["Power", "100 to 240 V AC, max. 35 W"], ["Body", "Aluminium alloy"], ["Weather and impact rating", "IP66, IK10"], ["Corrosion protection", "No specific protection"], ["Operating temperature", "−40 °C to 70 °C"], ["Size", "525.7 × 175.7 × 142.2 mm"], ["Weight", "About 5.1 kg"]] },
    ],
    uses: ["Toll points and road checkpoints", "Entrances to ports and large sites", "Highways, tunnels and urban roads"],
    note: "These cameras can report driving events, but only the responsible authority can enforce traffic law. On a public road, its approval is needed before design starts.",
    datasheet: { title: "iDS-TCVG00-HE datasheet", date: "2 December 2026" },
  },
  "ids-tcm803-hi": {
    summary: "An 8 MP bullet camera with built-in number plate recognition, including motorcycles. It suits gates and roads with up to four lanes.",
    features: ["Number plate reading, with Nigeria on the list of supported countries", "Reads motorcycle number plates", "Recognises vehicle type and manufacturer, and vehicle colour in daytime", "140 dB wide dynamic range for strong back light", "Reports traffic flow, average speed and queue length", "Detects congestion, stopped vehicles and wrong-way driving"],
    specs: [
      { group: "Picture", rows: [["Image sensor", "1/1.8″ progressive scan CMOS"], ["Maximum resolution", "3840 × 2160"], ["Frame rate at full resolution", "25 fps (50 Hz), 30 fps (60 Hz)"], ["Minimum illumination", "Colour 0.0005 lux at F1.2, black and white 0 lux with IR"], ["Wide dynamic range", "140 dB"]] },
      { group: "Lens and light", rows: [["Lens options", "2.8 to 12 mm, 8 to 32 mm or 10 to 50 mm"], ["Horizontal field of view", "111.1° to 38.4° (2.8 to 12 mm), 41.9° to 15.1° (8 to 32 mm), 41.2° to 9.3° (10 to 50 mm)"], ["Focus", "Automatic"], ["Added light", "IR, up to 50 m"]] },
      { group: "Traffic", rows: [["Coverage", "Up to 4 lanes"], ["Vehicle speed", "5 to 120 km/h"], ["Block and allow list", "Up to 50,000 records"]] },
      { group: "Recording and network", rows: [["Compression", "H.265, H.264, MJPEG"], ["Bitrate", "32 Kbps to 16 Mbps"], ["On-board storage", "Memory card slot, up to 1 TB"], ["Network port", "1 RJ45, up to 1000 Mbps"], ["Alarm connections", "1 input, 1 output, 2 relays"], ["Access control connection", "1 Wiegand"]] },
      { group: "Build", rows: [["Power", "12 to 24 V DC, or PoE (802.3bt), max. 23 W"], ["Body", "Aluminium alloy"], ["Weather and impact rating", "IP68, IK10"], ["Corrosion protection", "Moderate on /Y versions, no specific protection on others"], ["Operating temperature", "−30 °C to 60 °C"], ["Size", "414 × 120 × 120 mm"], ["Weight", "About 2.98 kg"]] },
    ],
    uses: ["Estate, campus and factory gates", "Car park entrances and exits", "Urban roads with up to four lanes"],
    note: "Choose the lens from the distance to the number plate. Near the sea, ask for the /Y version.",
    datasheet: { title: "iDS-TCM803-HI datasheet", date: "12 October 2026" },
  },
  "ids-tch55p-h": {
    summary: "A post with three built-in cameras that counts axles and tyres and captures the full side view of a long vehicle.",
    features: ["Counts axles and tyres by video", "Recognises axle type, including raised axles", "Captures the complete side view of extra long vehicles", "Pictures of the front and rear of the vehicle", "Number plate reading, with Nigeria on the list of supported countries", "Adjustable built-in light"],
    specs: [
      { group: "Picture", rows: [["Image sensors", "Middle 1/2.7″ CMOS, left and right 1/1.8″ CMOS"], ["Maximum resolution", "Middle 2688 × 1944, left and right 2944 × 1728"], ["Frame rate at full resolution", "Middle 50 fps (50 Hz) or 60 fps (60 Hz), left and right 25 fps or 30 fps"], ["Minimum illumination", "Middle, colour 0.04 lux at F2.2. Left and right, colour 0.0005 lux at F1.6"], ["Wide dynamic range", "Supported"]] },
      { group: "Lens and light", rows: [["Lenses", "Fixed. Middle 1.16 mm, left and right 4 mm"], ["Horizontal field of view", "Middle 164°, left and right 89.2°"], ["Aperture", "Middle F2.2, left and right F1.6"], ["Added light", "IR and white light. Left and right up to 20 m, middle up to 4 m"]] },
      { group: "Recording and network", rows: [["Compression", "H.265, H.264, MJPEG"], ["Bitrate", "32 Kbps to 8 Mbps"], ["On-board storage", "Memory card slot, up to 512 GB"], ["Network ports", "2 RJ45, up to 1000 Mbps"], ["Alarm connection", "1 input"]] },
      { group: "Build", rows: [["Power", "100 to 240 V AC, max. 60 W"], ["Body", "SGCC galvanised steel"], ["Weather rating", "IP54"], ["Operating temperature", "−30 °C to 70 °C"], ["Size", "1839.8 × 503.3 × 282.5 mm"], ["Weight", "About 22.25 kg"]] },
    ],
    uses: ["Toll points that charge by axle", "Weighbridges and truck inspection points", "Entrances to ports and depots"],
    note: "It is rated IP54, which is lower than most outdoor cameras. We check its exposure to rain and dust first.",
    datasheet: { title: "iDS-TCH55P-H datasheet", date: "24 October 2025" },
  },
  "ids-tcs907-hir": {
    summary: "A 9 MP camera combined with 80 GHz radar. It follows several vehicles at once and reports incidents in tunnels and on highways and urban roads.",
    features: ["Follows the paths of several vehicles and shows them on screen", "Detects stopped vehicles, congestion, wrong-way driving and lane changes", "Detects fallen objects, fire, smoke, pedestrians and animals on the road", "Measures traffic flow, average speed, queue length and headway", "3D noise reduction for clearer pictures"],
    specs: [
      { group: "Picture", rows: [["Image sensor", "1″ GMOS, 9 MP"], ["Video", "Up to 4096 × 2160 at 50 fps"], ["Minimum illumination", "Colour 0.001 lux and black and white 0.0005 lux, both at F1.4"], ["Compression", "H.265, H.264"]] },
      { group: "Radar", rows: [["Frequency", "80 GHz"]] },
    ],
    uses: ["Tunnels", "Highways", "Urban roads"],
    note: "We have Hikvision’s product page for this model but not its datasheet, so power, size and weather rating are still to be confirmed. These cameras can report driving events, but only the responsible authority can enforce traffic law. On a public road, its approval is needed before design starts.",
    datasheet: { title: "iDS-TCS907-HIR product page, from a screenshot", date: "22 December 2026" },
  },
};
const edited = models.flatMap((m) => {
  const d = published.product[m.key];
  if (!d?.summary || !m.slug) return [];
  const details: Details = {
    summary: d.summary, features: read.list(d.features), specs: read.specs(d.specs), uses: read.list(d.uses), ...(d.note && { note: d.note }),
    datasheet: { title: `${d.model} datasheet`, date: d.datasheetDate, ...(d.datasheetUrl && { url: d.datasheetUrl }) },
  };
  return [[m.slug, details] as const];
});
export const modelDetails: Record<string, Details> = { ...modelDetailsInCode, ...Object.fromEntries(edited) };
