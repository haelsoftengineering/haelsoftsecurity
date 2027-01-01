const paths = {
  camera: "M3 8.5 15.5 5l1.6 5.6L4.6 14zM17 7.6l3.4-1 .9 3-3.4 1M8 13.2V19H3.5",
  chip: "M7 7h10v10H7zM10 10h4v4h-4zM9.5 7V3.5M14.5 7V3.5M9.5 20.5V17M14.5 20.5V17M7 9.5H3.5M7 14.5H3.5M20.5 9.5H17M20.5 14.5H17",
  access: "M5 3.5h14v17H5zM12 12.2a2.6 2.6 0 1 0 0-5.2 2.6 2.6 0 0 0 0 5.2M8 17c.6-2 2.2-3 4-3s3.4 1 4 3",
  fence: "M4 20V8l2-3 2 3v12M10 20V8l2-3 2 3v12M16 20V8l2-3 2 3v12M2.5 11.5h19M2.5 16.5h19",
  bell: "M6 17V11a6 6 0 0 1 12 0v6M4 17h16M10 20h4M12 5V3M4.5 6 3 4.5M19.5 6 21 4.5",
  intercom: "M7 2.5h10v19H7zM12 9.5a1.9 1.9 0 1 0 0-3.8 1.9 1.9 0 0 0 0 3.8M10 13h4M10 15.5h4M12 18.7v.1",
  screens: "M3 4h8v7H3zM13 4h8v7h-8zM3 13h8v7H3zM13 13h8v7h-8z",
  disk: "M4 5h16v14H4zM4 14h16M7.5 16.6h3M16.5 16.6v.1",
  coax: "M2.5 12h5M16.5 12h5M7.5 8.5h9v7h-9zM10.5 8.5v7M13.5 8.5v7",
  network: "M9 3h6v5H9zM3 16h6v5H3zM15 16h6v5h-6zM12 8v4M6 16v-4h12v4",
  cloud: "M7 18.5a4 4 0 0 1-.4-8 5.6 5.6 0 0 1 10.9 1.2 3.4 3.4 0 0 1-.3 6.8z",
  estate: "M3 20.5V11l5-4 5 4v9.5M13 20.5V8.5l4-3 4 3v12M2 20.5h20M6.5 20.5V15h3v5.5",
  office: "M5 20.5v-17h10v17M15 9h4v11.5M3 20.5h18M8 7h1M11 7h1M8 11h1M11 11h1M8 15h1M11 15h1",
  bank: "M3 9.5 12 4l9 5.5zM5.5 10v7M10 10v7M14 10v7M18.5 10v7M3 20h18M4 17.2h16",
  civic: "M4 20.5V11h16v9.5M12 3v3M8 11a4 4 0 0 1 8 0M2.5 20.5h19M8 14v4M12 14v4M16 14v4",
  school: "M2 9.5 12 5l10 4.5L12 14zM6.5 11.8V17c3 2.3 8 2.3 11 0v-5.2M22 9.5V15",
  health: "M4 4h16v16H4zM12 8v8M8 12h8",
  hotel: "M3 19V6M3 15.5h18V19M21 15.5V13a3 3 0 0 0-3-3h-7v5.5M7 12.8a1.8 1.8 0 1 0 0-3.6 1.8 1.8 0 0 0 0 3.6",
  shop: "M5 8h14l1 12.5H4zM8.5 10.5V7a3.5 3.5 0 0 1 7 0v3.5",
  factory: "M3 20.5V10l5.5 3.5V10L14 13.5V4h4l1.5 16.5zM2 20.5h20M7 17h2M12 17h2",
  boxes: "M3 13h8v7.5H3zM13 13h8v7.5h-8zM8 4h8v7H8zM7 13v3M17 13v3M12 4v3",
  drop: "M12 3.5c3.8 4.2 6 7.2 6 10.2a6 6 0 0 1-12 0c0-3 2.2-6 6-10.2M9.2 14a2.9 2.9 0 0 0 2.3 2.9",
  pylon: "M12 2.5 7 21M12 2.5 17 21M5 7.5h14M6 12h12M9.3 12.5 15.9 17M14.7 12.5 8.1 17",
  owner: "M12 11.5a4 4 0 1 0 0-8 4 4 0 0 0 0 8M4.5 20.5c.8-4 3.7-6 7.5-6s6.7 2 7.5 6",
  integrator: "M4 4h5v5H4zM15 4h5v5h-5zM4 15h5v5H4zM15 15h5v5h-5zM9 6.5h6M9 17.5h6M6.5 9v6M17.5 9v6",
  care: "M14.5 6.5a4.5 4.5 0 0 1 5.7-1.2l-3 3 .5 2 2 .5 1.5-1.7a4.5 4.5 0 0 1-6 5.3L8.5 21 4 16.5l6.7-6.7a4.5 4.5 0 0 1 3.8-3.3",
  plate: "M2.5 7.5h19v9h-19zM6 10.5v3M9 10.5v3M12.5 10.5h2.2v3h-2.2zM18 10.5v3",
  phone: "M6 3.5h3l1.5 4.5-2 1.5a12 12 0 0 0 6 6l1.5-2 4.5 1.5v3a2 2 0 0 1-2.2 2A16.5 16.5 0 0 1 4 5.7 2 2 0 0 1 6 3.5",
  check: "M4.5 12.5 10 18 19.5 7",
  chat: "M4 20.5l1.3-4A8.3 8.3 0 1 1 8.4 19.3zM9 10.5h6M9 13.5h4",
} as const;

export type IconName = keyof typeof paths;

export function Icon({ name }: { name: IconName }) {
  return (
    <svg className="icon" viewBox="0 0 24 24" aria-hidden="true" focusable="false">
      <path d={paths[name]} fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}
