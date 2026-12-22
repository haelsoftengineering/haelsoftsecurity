/** Decimal terabytes, as printed on drives. Bitrate is the average per camera in megabits per second. */
export const storageTB = (cameras: number, mbps: number, hoursPerDay: number, days: number) =>
  (cameras * mbps * hoursPerDay * 3600 * days) / 8 / 1_000_000;
