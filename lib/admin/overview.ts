import {
  ADMIN_SECTIONS,
  type AdminContentRow,
  type SectionDef,
} from "@/lib/admin/sections";
import { text } from "@/lib/admin/values";
import type { SectionRows } from "@/lib/supabase/admin-content";

export interface AttentionItem {
  title: string;
  detail: string;
  href: string;
}

export interface RecentItem {
  id: string;
  name: string;
  section: SectionDef;
  live: boolean;
  when: string;
  href: string;
}

const isLive = (row: AdminContentRow) => row.is_published === true;
const plural = (noun: string) =>
  noun.endsWith("y") ? `${noun.slice(0, -1)}ies` : `${noun}s`;
const editHref = (section: SectionDef, row: AdminContentRow) =>
  `/admin/${section.page}?edit=${text(row, "id")}#${section.id}`;

/** The event shown on the homepage: the first published, featured one. */
export const getHomepageEvent = (rows: SectionRows) =>
  (rows.events ?? []).find((row) => isLive(row) && row.is_featured === true);

/** Things on the site that look wrong or unfinished, worked out from the content. */
export function getAttentionItems(rows: SectionRows): AttentionItem[] {
  const now = Date.now();
  const items: AttentionItem[] = [];
  const events = ADMIN_SECTIONS.find((section) => section.id === "events")!;
  const liveEvents = (rows.events ?? []).filter(isLive);
  const homepageEvent = getHomepageEvent(rows);
  const hasStarted = (row: AdminContentRow) => {
    const start = Date.parse(text(row, "starts_at"));
    return !Number.isNaN(start) && start < now;
  };

  if (!homepageEvent) {
    items.push({
      title: "No event on the homepage",
      detail: "Edit an event and turn on “Put on the homepage”.",
      href: "/admin/events#events",
    });
  } else if (hasStarted(homepageEvent)) {
    items.push({
      title: `The countdown for ${text(homepageEvent, "name")} has ended`,
      detail: "The homepage is showing zeros. Set a new date or feature another event.",
      href: editHref(events, homepageEvent),
    });
  }

  for (const row of liveEvents) {
    if (row === homepageEvent) continue;
    if (hasStarted(row) && text(row, "status").toLowerCase() === "upcoming") {
      items.push({
        title: `${text(row, "name")} still says Upcoming`,
        detail: "Its start time has passed.",
        href: editHref(events, row),
      });
    }
  }

  for (const section of ADMIN_SECTIONS) {
    const sectionRows = rows[section.id] ?? [];
    const drafts = sectionRows.filter((row) => !isLive(row));
    if (drafts.length) {
      items.push({
        title:
          drafts.length === 1
            ? `${text(drafts[0], section.nameKey)} is still a draft`
            : `${drafts.length} ${plural(section.noun)} are still drafts`,
        detail: "Visitors can't see drafts until you publish them.",
        href:
          drafts.length === 1
            ? editHref(section, drafts[0])
            : `/admin/${section.page}#${section.id}`,
      });
    }

    const links = section.fields.filter((field) => field.kind === "url");
    const unlinked = sectionRows.filter(
      (row) => isLive(row) && links.some((field) => text(row, field.key) === "#")
    ).length;
    if (unlinked) {
      items.push({
        title: `${unlinked} ${unlinked === 1 ? `${section.noun} has` : `${plural(section.noun)} have`} buttons that go nowhere`,
        detail: "The link is still the placeholder “#”.",
        href: `/admin/${section.page}#${section.id}`,
      });
    }
  }

  return items;
}

const dateFormat = new Intl.DateTimeFormat("en-GB", {
  day: "numeric",
  month: "short",
  hour: "2-digit",
  minute: "2-digit",
  timeZone: "Africa/Lagos",
});

export function getRecentItems(rows: SectionRows, limit = 6): RecentItem[] {
  return ADMIN_SECTIONS.flatMap((section) =>
    (rows[section.id] ?? []).map((row) => ({ section, row }))
  )
    .sort((a, b) => text(b.row, "updated_at").localeCompare(text(a.row, "updated_at")))
    .slice(0, limit)
    .map(({ section, row }) => {
      const updated = new Date(text(row, "updated_at"));
      return {
        id: text(row, "id"),
        name: text(row, section.nameKey),
        section,
        live: isLive(row),
        when: Number.isNaN(updated.getTime()) ? "" : dateFormat.format(updated),
        href: editHref(section, row),
      };
    });
}
