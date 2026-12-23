import { ArrowRight, ArrowUpRight, Pencil } from "lucide-react";
import Link from "next/link";
import { redirect } from "next/navigation";
import type { ComponentType } from "react";
import { bai600, bai700, jet600, pop400 } from "@/components/fontAids/Fonts";
import DotGridBG from "@/components/homeSections/bg/DotGridBG";
import FeaturedEventCard from "@/components/homeSections/ui/FeaturedEventCard";
import {
  BuildingsIcon,
  CalenderIcon,
  GlobeIcon,
  PeopleIcon,
  RocketIcon,
} from "@/components/SVGAids/SVG";
import { toEvent } from "@/lib/admin/mappers";
import { getAttentionItems, getHomepageEvent, getRecentItems } from "@/lib/admin/overview";
import {
  ADMIN_PAGES,
  ADMIN_SECTIONS,
  type AdminPageId,
  getPage,
  getPageSections,
} from "@/lib/admin/sections";
import { text } from "@/lib/admin/values";
import type { ContentIconProps } from "@/lib/content-types";
import { getAllRows, requireAdmin } from "@/lib/supabase/admin-content";

const pageLooks: Record<AdminPageId, { icon: ComponentType<ContentIconProps>; rgb: string }> = {
  home: { icon: GlobeIcon, rgb: "66, 133, 244" },
  about: { icon: BuildingsIcon, rgb: "43, 16, 67" },
  communities: { icon: PeopleIcon, rgb: "5, 150, 105" },
  services: { icon: RocketIcon, rgb: "124, 58, 237" },
  events: { icon: CalenderIcon, rgb: "249, 115, 22" },
};

const focusRing =
  "focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#6A3FA0]";
const heading = `text-[22px] uppercase leading-8 tracking-[-0.3px] ${bai700}`;

export default async function AdminOverview({
  searchParams,
}: {
  searchParams: Promise<{ table?: string }>;
}) {
  const { supabase, user, isAdmin } = await requireAdmin();
  if (!user) redirect("/admin/login");
  if (!isAdmin) return null; // The layout explains why.

  // Bookmarks from the previous CMS used /admin?table=events.
  const { table } = await searchParams;
  const moved = table && ADMIN_SECTIONS.find((section) => section.table === table);
  if (moved) redirect(`/admin/${moved.page}#${moved.id}`);

  const rows = await getAllRows(supabase);
  const all = Object.values(rows).flat();
  const live = all.filter((row) => row.is_published === true).length;
  const drafts = all.length - live;
  const homepageEvent = getHomepageEvent(rows);
  const attention = getAttentionItems(rows);
  const recent = getRecentItems(rows);

  return (
    <div className="mx-auto max-w-[1080px] px-6 py-8 md:px-8 md:py-10">
      <div className="relative overflow-hidden rounded-2xl text-white base-purple-bg">
        <div className="absolute inset-0 scale-[180%] opacity-10">
          <DotGridBG />
        </div>
        <div
          className="absolute inset-0"
          style={{
            background:
              "radial-gradient(60% 80% at 100% 50%, rgba(255, 178, 52, 0.15) 0%, rgba(255, 178, 52, 0) 100%)",
          }}
        />
        <div className="relative flex flex-wrap items-center justify-between gap-x-10 gap-y-12 p-8 md:p-12">
          <div className="max-w-[440px]">
            <h1
              className={`text-[38px] uppercase leading-[46px] tracking-[-0.5px] md:text-[50px] md:leading-[58px] ${bai700}`}
            >
              Keep NIHUB up to date
            </h1>
            <p className={`pt-4 text-[15px] leading-[26px] text-[#FFFFFFB3] ${pop400}`}>
              {live} items are live on the website
              {drafts ? ` and ${drafts} ${drafts === 1 ? "is" : "are"} in draft` : ""}. Pick a page to
              see it as visitors do, then use the pencil on any card to change it.
            </p>
            <div className={`flex flex-wrap gap-3 pt-8 text-[13px] ${bai700}`}>
              <Link
                href="/admin/events?add=events#events"
                className="hover-btn story-link-shadow flex h-11 items-center gap-2 rounded-[10px] bg-[#FFB234] px-6 text-[#2B1043] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white"
              >
                Add an event
              </Link>
              <a
                href="/"
                target="_blank"
                rel="noreferrer"
                className="hover-btn flex h-11 items-center gap-2 rounded-[10px] border border-[#FFFFFF4D] px-6 text-white focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white"
              >
                Open website
                <ArrowUpRight className="h-4 w-4" aria-hidden />
              </a>
            </div>
          </div>

          {homepageEvent && (
            <div className="w-full max-w-85">
              <div className="flex items-center justify-between pb-3">
                <h2 className={`text-[13px] text-[#FFFFFFCC] ${bai600}`}>On the homepage now</h2>
                <Link
                  href={`/admin/events?edit=${text(homepageEvent, "id")}#events`}
                  aria-label={`Edit ${text(homepageEvent, "name")}`}
                  title="Edit"
                  className="flex h-9 w-9 items-center justify-center rounded-full bg-white text-[#2B1043] transition-colors hover:bg-[#FFB234] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white"
                >
                  <Pencil className="h-3.5 w-3.5" aria-hidden />
                </Link>
              </div>
              <div inert className="text-[#171717] [&>*]:!w-full">
                <FeaturedEventCard event={toEvent(homepageEvent)} />
              </div>
            </div>
          )}
        </div>
      </div>

      <div className="grid gap-x-10 gap-y-12 pt-14 xl:grid-cols-2">
        <div>
          <h2 className={heading}>Needs attention</h2>
          {attention.length ? (
            <ul className="mt-4 divide-y divide-[#2B104314] border-y border-[#2B104314]">
              {attention.map((item) => (
                <li key={item.title}>
                  <Link
                    href={item.href}
                    className={`group flex items-center gap-4 rounded py-4 ${focusRing}`}
                  >
                    <span aria-hidden className="h-2 w-2 shrink-0 rounded-full bg-[#F97316]" />
                    <span className="min-w-0 flex-1">
                      <span className={`block text-[14px] group-hover:text-[#6A3FA0] ${bai600}`}>
                        {item.title}
                      </span>
                      <span className={`block pt-0.5 text-[13px] text-[#6B5B8A] ${pop400}`}>
                        {item.detail}
                      </span>
                    </span>
                    <ArrowRight className="h-4 w-4 shrink-0 text-[#6B5B8A]" aria-hidden />
                  </Link>
                </li>
              ))}
            </ul>
          ) : (
            <p className={`mt-4 border-y border-[#2B104314] py-6 text-[14px] text-[#6B5B8A] ${pop400}`}>
              Nothing right now. Dates, drafts and links all look fine.
            </p>
          )}
        </div>

        <div>
          <h2 className={heading}>Recently edited</h2>
          <ul className="mt-4 divide-y divide-[#2B104314] border-y border-[#2B104314]">
            {recent.map((item) => (
              <li key={item.id}>
                <Link
                  href={item.href}
                  className={`group flex items-center gap-4 rounded py-4 ${focusRing}`}
                >
                  <span className="min-w-0 flex-1">
                    <span className={`block truncate text-[14px] group-hover:text-[#6A3FA0] ${bai600}`}>
                      {item.name}
                    </span>
                    <span className={`block pt-0.5 text-[13px] text-[#6B5B8A] ${pop400}`}>
                      {getPage(item.section.page)?.label}: {item.section.label.toLowerCase()}
                      {item.live ? "" : ", draft"}
                    </span>
                  </span>
                  <time className={`shrink-0 text-[12px] text-[#6B5B8A] ${jet600}`}>{item.when}</time>
                </Link>
              </li>
            ))}
          </ul>
        </div>
      </div>

      <h2 className={`pt-16 ${heading}`}>Pages</h2>
      <ul className="grid gap-6 pb-10 pt-6 md:grid-cols-2">
        {ADMIN_PAGES.map((page) => {
          const { icon: Icon, rgb } = pageLooks[page.id];
          return (
            <li
              key={page.id}
              style={{
                borderTop: "1px solid rgba(43, 16, 67, 0.06)",
                boxShadow: "0px 2px 14px 0px rgba(43, 16, 67, 0.06)",
              }}
              className="relative overflow-hidden rounded-2xl bg-white p-6 pt-7 md:first:col-span-2"
            >
              <span
                aria-hidden
                style={{
                  background: `linear-gradient(90deg, rgba(${rgb}, 0.5) 0%, rgba(${rgb}, 0.2) 100%)`,
                }}
                className="absolute inset-x-0 top-0 h-1.5"
              />
              <Link
                href={`/admin/${page.id}`}
                className={`group flex items-center gap-4 rounded ${focusRing}`}
              >
                <span
                  style={{ background: `rgba(${rgb}, 0.08)` }}
                  className="flex h-12 w-12 shrink-0 items-center justify-center rounded-[14px]"
                >
                  <Icon color={`rgb(${rgb})`} width="22" height="22" />
                </span>
                <span className={`flex-1 text-[18px] group-hover:text-[#6A3FA0] ${bai700}`}>
                  {page.label}
                </span>
                <ArrowRight className="h-4 w-4 text-[#6B5B8A]" aria-hidden />
              </Link>
              <ul className="flex flex-wrap gap-2 pt-5">
                {getPageSections(page.id).map((section) => (
                  <li key={section.id}>
                    <Link
                      href={`/admin/${page.id}#${section.id}`}
                      style={{
                        background: `rgba(${rgb}, 0.06)`,
                        borderColor: `rgba(${rgb}, 0.16)`,
                      }}
                      className={`flex h-8 items-center gap-1.5 rounded-full border px-3 text-[12px] text-[#4A3A63] transition-colors hover:text-[#2B1043] ${bai600} ${focusRing}`}
                    >
                      {section.label}
                      <span className="text-[#6B5B8A]">{rows[section.id]?.length ?? 0}</span>
                    </Link>
                  </li>
                ))}
              </ul>
            </li>
          );
        })}
      </ul>
    </div>
  );
}
