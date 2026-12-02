// fork: icons from Lucide (https://lucide.dev, ISC licence, © Lucide Icons and Contributors), as the inner markup of a
// 24 × 24 stroke icon. Static strings only – nothing a user typed goes through here.
import { svg, type TemplateResult } from "lit";
import { unsafeSVG } from "lit/directives/unsafe-svg.js";

const ICONS = {
  "arrow-up": '<path d="m5 12 7-7 7 7"/><path d="M12 19V5"/>',
  "arrow-down": '<path d="M12 5v14"/><path d="m19 12-7 7-7-7"/>',
  square: '<rect width="18" height="18" x="3" y="3" rx="2"/>',
  armchair:
    '<path d="M19 9V6a2 2 0 0 0-2-2H7a2 2 0 0 0-2 2v3"/><path d="M3 16a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-5a2 2 0 0 0-4 0v1.5a.5.5 0 0 1-.5.5h-9a.5.5 0 0 1-.5-.5V11a2 2 0 0 0-4 0z"/><path d="M5 18v2"/><path d="M19 18v2"/>',
  "person-standing":
    '<path d="M12 8v6"/><path d="m16 21-.59-1.27A32.6 32.6 0 0012 14a32.6 32.6 0 00-3.41 5.73L8 21"/><path d="M5 6s3.5 2 7 2 7-2 7-2"/><circle cx="12" cy="4" r="1" fill="currentColor"/>',
  bookmark: '<path d="M17 3a2 2 0 0 1 2 2v15a1 1 0 0 1-1.496.868l-4.512-2.578a2 2 0 0 0-1.984 0l-4.512 2.578A1 1 0 0 1 5 20V5a2 2 0 0 1 2-2z"/>',
} as const;

export type LucideName = keyof typeof ICONS;

/** A Lucide icon as an inline SVG in the text colour. */
export function lucide(name: LucideName, size = 18): TemplateResult {
  return svg`<svg viewBox="0 0 24 24" width=${size} height=${size} fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${unsafeSVG(ICONS[name])}</svg>`;
}
