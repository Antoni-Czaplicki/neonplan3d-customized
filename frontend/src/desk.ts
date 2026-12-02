// fork: a standing desk behind a cover. The desk's device usually brings more than the cover: its height in
// centimetres (a number to set, a sensor to read) and buttons for the memorised positions (sit, stand, presets).
// Pure logic here; the quick menu draws the panel.
import type { HomeAssistant } from "./types.ts";

export interface DeskPreset {
  entity: string;
  label: string;
  kind: "sit" | "stand" | "preset";
}

export interface DeskLinks {
  /** The entity that shows the height (a sensor, else the number). */
  height: string | null;
  /** The number that sets the height, with its range. */
  setHeight: string | null;
  presets: DeskPreset[];
}

const LENGTH = /^(cm|mm|m|in)$/;
const SIT = /(^|[_\s])(sit|sitting|seat|siedz\w*|sitzen)($|[_\s])/i;
const STAND = /(^|[_\s])(stand|standing|stoj\w*|stehen)($|[_\s])/i;
const PRESET = /(^|[_\s])(preset|position|memory|pos)[_\s]?(\d+)($|[_\s])/i;

/** The desk a cover belongs to: null when its device brings neither a height nor position buttons. */
export function deskLinks(hass: HomeAssistant, cover: string): DeskLinks | null {
  const device = hass.entities?.[cover]?.device_id;
  if (!device || !cover.startsWith("cover.")) return null;
  const siblings = Object.values(hass.entities ?? {}).filter((e) => e.device_id === device && !e.hidden && !e.disabled_by && hass.states[e.entity_id]);
  const length = (id: string) => LENGTH.test(String(hass.states[id]?.attributes.unit_of_measurement ?? ""));
  const setHeight = siblings.find((e) => e.entity_id.startsWith("number.") && length(e.entity_id))?.entity_id ?? null;
  const height = siblings.find((e) => e.entity_id.startsWith("sensor.") && length(e.entity_id))?.entity_id ?? setHeight;
  const deviceName = (hass.devices?.[device]?.name_by_user ?? hass.devices?.[device]?.name ?? "").trim();
  const presets: DeskPreset[] = [];
  for (const e of siblings) {
    if (!e.entity_id.startsWith("button.")) continue;
    const id = e.entity_id.split(".")[1];
    const full = String(hass.states[e.entity_id]?.attributes.friendly_name ?? id);
    const name = deviceName && full.toLowerCase().startsWith(deviceName.toLowerCase() + " ") ? full.slice(deviceName.length + 1) : full;
    if (SIT.test(id)) presets.push({ entity: e.entity_id, label: name, kind: "sit" });
    else if (STAND.test(id)) presets.push({ entity: e.entity_id, label: name, kind: "stand" });
    else if (PRESET.test(id)) presets.push({ entity: e.entity_id, label: name, kind: "preset" });
  }
  if (!height && !presets.length) return null;
  const order = { sit: 0, stand: 1, preset: 2 };
  presets.sort((a, b) => order[a.kind] - order[b.kind] || a.label.localeCompare(b.label, undefined, { numeric: true }));
  return { height, setHeight, presets };
}

/** The height shown ("74.7 cm") and where it stands in the desk's range (0–1, null without a range). */
export function deskHeight(hass: HomeAssistant, d: DeskLinks): { value: number; unit: string; min: number | null; max: number | null; step: number; share: number | null } | null {
  const st = d.height ? hass.states[d.height] : undefined;
  const value = Number(st?.state);
  if (!st || !Number.isFinite(value) || st.state === "") return null;
  const set = d.setHeight ? hass.states[d.setHeight] : undefined;
  const min = typeof set?.attributes.min === "number" ? set.attributes.min : null;
  const max = typeof set?.attributes.max === "number" ? set.attributes.max : null;
  const step = typeof set?.attributes.step === "number" && set.attributes.step > 0 ? set.attributes.step : 0.5;
  const share = min !== null && max !== null && max > min ? Math.max(0, Math.min(1, (value - min) / (max - min))) : null;
  return { value, unit: String(st.attributes.unit_of_measurement ?? ""), min, max, step, share };
}
