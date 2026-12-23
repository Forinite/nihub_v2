"use client";

import { ArrowUpRight, Eye, EyeOff, Pencil, Plus } from "lucide-react";
import { useCallback, useEffect, useState, useTransition, type ReactNode } from "react";
import { type AdminActionState, setPublishedAction } from "@/app/admin/actions";
import RecordEditor from "@/components/admin/RecordEditor";
import RecordPreview from "@/components/admin/RecordPreview";
import { bai600, bai700, jet600, pop400 } from "@/components/fontAids/Fonts";
import SectionHeaderText from "@/components/ui/SectionHeaderText";
import {
  type AdminContentRow,
  type AdminPageDef,
  getPageSections,
  getSection,
  type SectionDef,
  type SectionId,
} from "@/lib/admin/sections";
import { text } from "@/lib/admin/values";
import type { SectionRows } from "@/lib/supabase/admin-content";

type Filter = "all" | "live" | "drafts";

interface Item {
  row: AdminContentRow;
  /** Position among published items, which decides card colours on the site. */
  index: number;
  large?: boolean;
}

interface Group {
  title?: string;
  layout: string;
  items: Item[];
}

const focusRing =
  "focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#6A3FA0]";

const bandClass = {
  white: "bg-white",
  grey: "core-pillar-section-bg",
  lilac: "pink-bg",
};

const two = "grid gap-x-6 gap-y-9 md:grid-cols-2";
const three = "grid gap-x-6 gap-y-9 md:grid-cols-2 xl:grid-cols-3";
const four = "grid grid-cols-2 gap-x-5 gap-y-8 xl:grid-cols-4";
const wrap = "flex flex-wrap gap-3";

const layouts: Record<SectionId, string> = {
  "home-stats": four,
  pillars: two,
  programmes: two,
  "home-impact": four,
  awards: wrap,
  partners: "grid grid-cols-2 gap-x-5 gap-y-8 sm:grid-cols-3 xl:grid-cols-6",
  testimonials: three,
  statements: three,
  achievements: two,
  team: three,
  "community-stats": two,
  communities: two,
  "community-impact": four,
  process: two,
  services: two,
  benefits: two,
  accreditors: wrap,
  "event-stats": four,
  events: two,
  trainings: two,
  "event-impact": four,
};

const isLive = (row: AdminContentRow) => row.is_published === true;
const matches = (row: AdminContentRow, filter: Filter) =>
  filter === "all" || isLive(row) === (filter === "live");

/** Numbers items the way the public page does: drafts don't take a place. */
function withIndexes(rows: AdminContentRow[]): Item[] {
  return rows.map((row, position) => ({
    row,
    index: rows.slice(0, position).filter(isLive).length,
  }));
}

/** Communities and events split into large and standard cards, as on the site. */
function groupItems(section: SectionDef, rows: AdminContentRow[]): Group[] {
  const layout = layouts[section.id];
  const flag = { communities: "is_featured", events: "is_headline" }[section.id as string];
  if (!flag) return [{ layout, items: withIndexes(rows) }];

  const isCommunities = section.id === "communities";
  const large = withIndexes(rows.filter((row) => row[flag] === true));
  const standard = withIndexes(rows).filter((item) => item.row[flag] !== true);

  return [
    {
      title: isCommunities ? "Featured" : "Headline events",
      layout: isCommunities ? "grid gap-9" : two,
      items: large.map((item) => ({ ...item, large: true })),
    },
    {
      title: isCommunities ? "Everyone else" : "More events",
      layout,
      items: standard,
    },
  ].filter((group) => group.items.length > 0);
}

function Badge({ children, tone }: { children: ReactNode; tone: "amber" | "white" }) {
  return (
    <span
      className={`rounded-full px-2.5 py-1 text-[11px] leading-none text-[#2B1043] ${bai700} ${
        tone === "amber" ? "bg-[#FFB234]" : "border border-[#2B104326] bg-white"
      }`}
    >
      {children}
    </span>
  );
}

function RecordItem({
  section,
  item,
  onEdit,
  onResult,
}: {
  section: SectionDef;
  item: Item;
  onEdit: () => void;
  onResult: (result: AdminActionState) => void;
}) {
  const { row, index, large } = item;
  const [pending, startTransition] = useTransition();
  const live = isLive(row);
  const name = text(row, section.nameKey) || `Untitled ${section.noun}`;
  const inline = section.id === "awards" || section.id === "accreditors";

  const togglePublished = () =>
    startTransition(async () => {
      try {
        onResult(await setPublishedAction(section.id, text(row, "id"), !live));
      } catch {
        onResult({ success: false, message: "Couldn't reach the server. Try again." });
      }
    });

  const buttonBase = `flex cursor-pointer items-center justify-center rounded-full transition-colors duration-200 ${focusRing} ${
    inline ? "h-8 w-8" : "h-9 w-9"
  }`;
  const VisibilityIcon = live ? Eye : EyeOff;

  const controls = (
    <>
      <button
        type="button"
        disabled={pending}
        onClick={togglePublished}
        aria-label={live ? `Hide ${name} from the website` : `Show ${name} on the website`}
        title={live ? "Hide from website" : "Show on website"}
        className={`${buttonBase} border border-[#2B104326] bg-white text-[#6B5B8A] hover:bg-[#F5F0FF] hover:text-[#2B1043] disabled:opacity-50`}
      >
        <VisibilityIcon className="h-4 w-4" aria-hidden />
      </button>
      <button
        type="button"
        onClick={onEdit}
        aria-label={`Edit ${name}`}
        title="Edit"
        className={`${buttonBase} ${
          section.id === "event-impact"
            ? "bg-[#FFB234] text-[#2B1043] hover:bg-white"
            : "border border-[#FFFFFF40] bg-[#2B1043] text-white shadow-[0px_4px_14px_0px_#2B104359] hover:bg-[#6A3FA0]"
        }`}
      >
        <Pencil className="h-3.5 w-3.5" aria-hidden />
      </button>
    </>
  );

  const preview = (
    <RecordPreview sectionId={section.id} row={row} index={index} large={large} />
  );
  const heading = (
    <h3 className="sr-only">
      {name}
      {live ? "" : " (draft)"}
    </h3>
  );

  if (inline) {
    return (
      <li
        className={`flex items-center gap-1.5 rounded-full border p-1.5 ${
          live ? "border-[#2B10431A] bg-white" : "border-dashed border-[#2B104359]"
        }`}
      >
        {heading}
        <div inert className={live ? "" : "opacity-50"}>
          {preview}
        </div>
        {!live && <Badge tone="amber">Draft</Badge>}
        {controls}
      </li>
    );
  }

  return (
    <li className="relative min-w-0">
      {heading}
      <div className="absolute -top-3 left-4 z-30 flex gap-1.5">
        {!live && <Badge tone="amber">Draft</Badge>}
        {section.id === "events" && row.is_featured === true && (
          <Badge tone="white">On the homepage</Badge>
        )}
      </div>
      <div className="absolute -top-5 right-4 z-30 flex gap-1.5">{controls}</div>
      <div
        className={`h-full rounded-2xl ${
          live ? "" : "outline-2 outline-offset-4 outline-dashed outline-[#2B104340]"
        }`}
      >
        {/* The card's own links are for visitors, so they're switched off here. */}
        <div
          inert
          className={`flex h-full [&>*]:min-w-0 [&>*]:flex-1 ${live ? "" : "opacity-55 grayscale-[60%]"}`}
        >
          {preview}
        </div>
      </div>
    </li>
  );
}

function SectionBand({
  section,
  rows,
  filter,
  onAdd,
  onEdit,
  onResult,
}: {
  section: SectionDef;
  rows: AdminContentRow[];
  filter: Filter;
  onAdd: () => void;
  onEdit: (row: AdminContentRow, index: number) => void;
  onResult: (result: AdminActionState) => void;
}) {
  const drafts = rows.filter((row) => !isLive(row)).length;
  const groups = groupItems(section, rows)
    .map((group) => ({
      ...group,
      items: group.items.filter((item) => matches(item.row, filter)),
    }))
    .filter((group) => group.items.length > 0);
  const onPurple = section.id === "event-impact";

  const content = groups.map((group, position) => (
    <div key={group.title ?? section.id} className={position ? "pt-14" : ""}>
      {group.title && (
        <h3 className={`pb-8 text-[18px] text-[#2B1043] ${bai700}`}>{group.title}</h3>
      )}
      <ul className={group.layout}>
        {group.items.map((item) => (
          <RecordItem
            key={text(item.row, "id")}
            section={section}
            item={item}
            onEdit={() => onEdit(item.row, item.index)}
            onResult={onResult}
          />
        ))}
      </ul>
    </div>
  ));

  return (
    <section
      id={section.id}
      data-admin-section
      aria-labelledby={`${section.id}-title`}
      className={`scroll-mt-16 lg:scroll-mt-0 ${bandClass[section.band]}`}
    >
      <div className="mx-auto max-w-[1080px] px-6 py-14 md:px-8 md:py-16">
        <div className="flex flex-wrap items-end justify-between gap-x-8 gap-y-5 pb-10">
          <div>
            {section.label !== section.title && <SectionHeaderText text={section.label} />}
            <h2
              id={`${section.id}-title`}
              className={`pt-3 text-[28px] uppercase leading-9 tracking-[-0.5px] text-[#2B1043] md:text-[34px] md:leading-[42px] ${bai700}`}
            >
              {section.title}
            </h2>
            <p className={`pt-1.5 text-[13px] text-[#6B5B8A] ${pop400}`}>
              {rows.length - drafts} live{drafts ? `, ${drafts} in draft` : ""}
            </p>
          </div>
          <button
            type="button"
            onClick={onAdd}
            className={`hover-btn flex h-11 cursor-pointer items-center gap-2 rounded-[10px] border border-[#2B104340] bg-white px-5 text-[13px] text-[#2B1043] ${bai700} ${focusRing}`}
          >
            <Plus className="h-4 w-4" aria-hidden />
            Add {section.noun}
          </button>
        </div>

        {groups.length === 0 ? (
          <div className="rounded-2xl border border-dashed border-[#2B104333] bg-[#2B10430A] px-6 py-12 text-center">
            <p className={`text-[14px] text-[#6B5B8A] ${pop400}`}>
              Nothing here yet, so visitors see an empty section. Add the first {section.noun}.
            </p>
          </div>
        ) : onPurple ? (
          <div className="rounded-2xl px-6 pb-8 pt-12 shadow-[0px_16px_64px_0px_#2B10434D] base-purple-bg md:px-10 md:pb-10">
            {content}
          </div>
        ) : (
          content
        )}
      </div>
    </section>
  );
}

interface Editing {
  section: SectionDef;
  row: AdminContentRow | null;
  index: number;
}

function findRequested(rows: SectionRows, edit?: string, add?: string): Editing | null {
  const section = add ? getSection(add) : undefined;
  if (section && rows[section.id]) return { section, row: null, index: 0 };
  if (!edit) return null;

  for (const [id, sectionRows] of Object.entries(rows)) {
    const item = withIndexes(sectionRows ?? []).find(({ row }) => row.id === edit);
    const owner = getSection(id);
    if (item && owner) return { section: owner, row: item.row, index: item.index };
  }
  return null;
}

export default function PageBoard({
  page,
  rows,
  edit,
  add,
}: {
  page: AdminPageDef;
  rows: SectionRows;
  /** Open this item's edit panel straight away. */
  edit?: string;
  /** Open a blank panel for this section straight away. */
  add?: string;
}) {
  const sections = getPageSections(page.id);
  const all = Object.values(rows).flat() as AdminContentRow[];
  const counts: Record<Filter, number> = {
    all: all.length,
    live: all.filter(isLive).length,
    drafts: all.filter((row) => !isLive(row)).length,
  };

  const [filter, setFilter] = useState<Filter>("all");
  const [editing, setEditing] = useState<Editing | null>(() => findRequested(rows, edit, add));
  const [toast, setToast] = useState<AdminActionState | null>(null);

  useEffect(() => {
    if (!toast) return;
    const timer = setTimeout(() => setToast(null), toast.success ? 4000 : 8000);
    return () => clearTimeout(timer);
  }, [toast]);

  const closeEditor = useCallback(() => {
    setEditing(null);
    // Drop ?edit= so refreshing the page doesn't reopen the panel.
    if (window.location.search) {
      window.history.replaceState(null, "", window.location.pathname);
    }
  }, []);

  const visibleSections =
    filter === "all"
      ? sections
      : sections.filter((section) => rows[section.id]?.some((row) => matches(row, filter)));

  return (
    <>
      <header className="border-b border-[#2B104314] bg-white">
        <div className="mx-auto flex max-w-[1080px] flex-wrap items-end justify-between gap-x-8 gap-y-6 px-6 py-10 md:px-8">
          <div>
            <h1
              className={`text-[36px] uppercase leading-[45px] tracking-[-0.5px] text-[#2B1043] md:text-[48px] md:leading-[58px] ${bai700}`}
            >
              {page.label}
            </h1>
            <a
              href={page.publicPath}
              target="_blank"
              rel="noreferrer"
              className={`mt-1.5 inline-flex items-center gap-1.5 rounded text-[13px] text-[#6A3FA0] underline-offset-4 hover:underline ${bai600} ${focusRing}`}
            >
              View this page on the website
              <ArrowUpRight className="h-3.5 w-3.5" aria-hidden />
            </a>
          </div>

          <div role="group" aria-label="Show" className="flex gap-2">
            {(["all", "live", "drafts"] as const).map((option) => {
              const active = filter === option;
              return (
                <button
                  key={option}
                  type="button"
                  aria-pressed={active}
                  onClick={() => setFilter(option)}
                  className={`h-9 cursor-pointer rounded-full px-4 text-[12px] capitalize transition-colors duration-200 ${jet600} ${focusRing} ${
                    active
                      ? "bg-[#2B1043] text-white shadow-[0px_4px_12px_0px_#2B10434D]"
                      : "border border-[#2B10431F] bg-[#2B10430F] text-[#6B5B8A] hover:bg-[#2B104320]"
                  }`}
                >
                  {option} ({counts[option]})
                </button>
              );
            })}
          </div>
        </div>
      </header>

      {visibleSections.length === 0 ? (
        <p className={`px-6 py-24 text-center text-[15px] text-[#6B5B8A] ${pop400}`}>
          {filter === "drafts"
            ? "No drafts on this page. Everything here is live."
            : "Nothing on this page is live yet."}
        </p>
      ) : (
        visibleSections.map((section) => (
          <SectionBand
            key={section.id}
            section={section}
            rows={rows[section.id] ?? []}
            filter={filter}
            onAdd={() =>
              setEditing({
                section,
                row: null,
                index: (rows[section.id] ?? []).filter(isLive).length,
              })
            }
            onEdit={(row, index) => setEditing({ section, row, index })}
            onResult={setToast}
          />
        ))
      )}

      {editing && (
        <RecordEditor
          section={editing.section}
          row={editing.row}
          rows={rows[editing.section.id] ?? []}
          index={editing.index}
          onClose={closeEditor}
          onDone={(result) => {
            closeEditor();
            setToast(result);
          }}
        />
      )}

      <div role="status" aria-live="polite" className="pointer-events-none fixed inset-x-0 bottom-6 z-50 flex justify-center px-6 lg:pl-[264px]">
        {toast && (
          <p
            className={`filter-item-in rounded-[10px] px-5 py-3 text-[13px] text-white shadow-[0px_8px_40px_0px_#2B104366] ${bai600} ${
              toast.success ? "bg-[#2B1043]" : "bg-[#B91C1C]"
            }`}
          >
            {toast.message}
          </p>
        )}
      </div>
    </>
  );
}
