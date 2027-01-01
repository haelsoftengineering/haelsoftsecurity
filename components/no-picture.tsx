import type { Model } from "@/lib/models";
import { Icon, type IconName } from "./icons";

const icons: Partial<Record<Model["family"], IconName>> = { "recording-storage": "disk", networking: "network" };

/** Stands in for a product picture that has not been supplied yet. */
export function NoPicture({ model: m }: { model: Pick<Model, "family" | "shape"> }) {
  return (
    <div className="no-picture">
      <Icon name={m.shape === "Cable" ? "coax" : m.shape === "Power supply" ? "chip" : icons[m.family] ?? "camera"} />
      <span>Picture to follow</span>
    </div>
  );
}
