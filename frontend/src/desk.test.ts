import assert from "node:assert/strict";
import { test } from "node:test";
import { deskHeight, deskLinks } from "./desk.ts";
import type { HomeAssistant } from "./types.ts";

const st = (entity_id: string, state: string, attributes: Record<string, unknown> = {}) => ({ entity_id, state, attributes });
function house(): HomeAssistant {
  const ids = ["cover.desk", "number.desk_height", "sensor.desk_height", "sensor.desk_wifi", "button.desk_sit", "button.desk_stand", "button.desk_preset_2", "button.desk_preset_1", "button.desk_restart", "button.desk_memory"];
  return {
    entities: Object.fromEntries([...ids.map((id) => [id, { entity_id: id, device_id: "d1" }]), ["cover.blind", { entity_id: "cover.blind", device_id: "d2" }]]),
    devices: { d1: { id: "d1", name: "Desk" } },
    states: {
      "cover.desk": st("cover.desk", "open", { current_position: 20 }),
      "cover.blind": st("cover.blind", "open"),
      "number.desk_height": st("number.desk_height", "74.7", { unit_of_measurement: "cm", min: 63.5, max: 118, step: 0.1, friendly_name: "Desk Height" }),
      "sensor.desk_height": st("sensor.desk_height", "74.6999", { unit_of_measurement: "cm" }),
      "sensor.desk_wifi": st("sensor.desk_wifi", "-80", { unit_of_measurement: "dBm" }),
      "button.desk_sit": st("button.desk_sit", "unknown", { friendly_name: "Desk Sit" }),
      "button.desk_stand": st("button.desk_stand", "unknown", { friendly_name: "Desk Stand" }),
      "button.desk_preset_1": st("button.desk_preset_1", "unknown", { friendly_name: "Desk Preset 1" }),
      "button.desk_preset_2": st("button.desk_preset_2", "unknown", { friendly_name: "Desk Preset 2" }),
      "button.desk_restart": st("button.desk_restart", "unknown", { friendly_name: "Desk Restart" }),
      "button.desk_memory": st("button.desk_memory", "unknown", { friendly_name: "Desk Memory" }),
    },
  } as unknown as HomeAssistant;
}

test("a desk's cover brings its height and its memorised positions", () => {
  const hass = house();
  const d = deskLinks(hass, "cover.desk")!;
  assert.equal(d.height, "sensor.desk_height");
  assert.equal(d.setHeight, "number.desk_height");
  // sit and stand first, the presets by number; restart and the bare memory key are no positions
  assert.deepEqual(d.presets.map((p) => [p.entity, p.label, p.kind]), [
    ["button.desk_sit", "Sit", "sit"],
    ["button.desk_stand", "Stand", "stand"],
    ["button.desk_preset_1", "Preset 1", "preset"],
    ["button.desk_preset_2", "Preset 2", "preset"],
  ]);
  const h = deskHeight(hass, d)!;
  assert.equal(h.unit, "cm");
  assert.equal(h.min, 63.5);
  assert.ok(Math.abs(h.share! - (74.7 - 63.5) / 54.5) < 1e-3);
});

test("a plain blind is no desk", () => {
  assert.equal(deskLinks(house(), "cover.blind"), null);
});
