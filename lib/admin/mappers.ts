import type { AdminContentRow } from "@/lib/admin/sections";
import { iconKeysFor, list, rgb, text } from "@/lib/admin/values";
import { getContentIcon } from "@/lib/content-icons";
import type { Community, EventContent } from "@/lib/content-types";

// The public lookups throw on unknown keys. Drafts can hold anything, so fall
// back to the first known key here instead of breaking the page.
export const knownKey = (keys: string[], key: string) => (keys.includes(key) ? key : keys[0]);
export const iconOf = (row: AdminContentRow) =>
  getContentIcon(knownKey(iconKeysFor.content, text(row, "icon_key")));

export const toEvent = (row: AdminContentRow): EventContent => ({
  icon: iconOf(row),
  status: text(row, "status"),
  type: text(row, "event_type"),
  name: text(row, "name") || "Event name",
  description: text(row, "description"),
  date: text(row, "date_label"),
  startsAt: text(row, "starts_at") || null,
  starts: text(row, "starts_label"),
  venue: text(row, "venue"),
  seats: text(row, "seats"),
  rgb: rgb(row),
  keywords: list(row, "keywords"),
  registerLink: "#",
  learnMoreLink: "#",
});

export const toCommunity = (row: AdminContentRow): Community => ({
  icon: iconOf(row),
  name: text(row, "name") || "Community name",
  catchPhrase: text(row, "catch_phrase"),
  abbr: text(row, "abbreviation"),
  mainConcept: text(row, "main_concept"),
  description: text(row, "description"),
  keywords: list(row, "keywords"),
  stats: {
    members: text(row, "member_count"),
    meetings: text(row, "meeting_frequency"),
    ...(text(row, "partner_label") ? { partner: text(row, "partner_label") } : {}),
  },
  joinLink: "#",
  learnMoreLink: "#",
});
