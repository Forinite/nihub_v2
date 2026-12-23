"use client";

import { ArrowUpRight, LogOut, Menu, X } from "lucide-react";
import Image from "next/image";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useRef, useState, type ComponentType } from "react";
import { signOutAction } from "@/app/admin/actions";
import {
  BuildingsIcon,
  CalenderIcon,
  GlobeIcon,
  GridIcon,
  PeopleIcon,
  RocketIcon,
} from "@/components/SVGAids/SVG";
import { bai600, bai700, pop400 } from "@/components/fontAids/Fonts";
import { ADMIN_PAGES, type AdminPageId, getPageSections } from "@/lib/admin/sections";
import type { ContentIconProps } from "@/lib/content-types";

const pageIcons: Record<AdminPageId, ComponentType<ContentIconProps>> = {
  home: GlobeIcon,
  about: BuildingsIcon,
  communities: PeopleIcon,
  services: RocketIcon,
  events: CalenderIcon,
};

const focusRing =
  "focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#FFB234]";

/** The section currently under the top of the screen. */
function useActiveSection(pathname: string) {
  const [active, setActive] = useState("");

  useEffect(() => {
    const sections = document.querySelectorAll<HTMLElement>("[data-admin-section]");
    const observer = new IntersectionObserver(
      (entries) => {
        const current = entries.find((entry) => entry.isIntersecting);
        if (current) setActive(current.target.id);
      },
      { rootMargin: "-20% 0px -75% 0px" }
    );
    sections.forEach((section) => observer.observe(section));
    return () => observer.disconnect();
  }, [pathname]);

  return active;
}

function SidebarContent({
  email,
  onNavigate,
}: {
  email: string;
  onNavigate?: () => void;
}) {
  const pathname = usePathname();
  const activeSection = useActiveSection(pathname);

  const itemClass = (active: boolean) =>
    `flex h-11 items-center gap-3 rounded-[10px] px-3 text-[14px] transition-colors duration-200 ${bai600} ${focusRing} ${
      active
        ? "bg-[#FFFFFF1A] text-white"
        : "text-[#C4B8D3] hover:bg-[#FFFFFF0D] hover:text-white"
    }`;

  return (
    <div className="flex h-full flex-col text-white base-purple-bg-2">
      <div className="px-6 pb-7 pt-7">
        <Link href="/admin" onClick={onNavigate} className={`inline-block rounded ${focusRing}`}>
          <Image
            src="/assets/images/nihub-logo-light.png"
            alt="NIHUB content manager"
            width={150}
            height={34}
            priority
          />
        </Link>
      </div>

      <nav aria-label="Content" className="flex-1 overflow-y-auto px-3 pb-6">
        <ul className="space-y-1">
          <li>
            <Link
              href="/admin"
              onClick={onNavigate}
              aria-current={pathname === "/admin" ? "page" : undefined}
              className={itemClass(pathname === "/admin")}
            >
              <GridIcon color={pathname === "/admin" ? "#FFB234" : "currentColor"} width="18" height="18" />
              Overview
            </Link>
          </li>

          {ADMIN_PAGES.map((page) => {
            const href = `/admin/${page.id}`;
            const active = pathname === href;
            const Icon = pageIcons[page.id];

            return (
              <li key={page.id}>
                <Link
                  href={href}
                  onClick={onNavigate}
                  aria-current={active ? "page" : undefined}
                  className={itemClass(active)}
                >
                  <Icon color={active ? "#FFB234" : "currentColor"} width="18" height="18" />
                  {page.label}
                </Link>

                {active && (
                  <ul className="my-2 ml-[21px] border-l border-[#FFFFFF1F]">
                    {getPageSections(page.id).map((section) => {
                      const current = activeSection === section.id;
                      return (
                        <li key={section.id}>
                          <a
                            href={`#${section.id}`}
                            onClick={onNavigate}
                            aria-current={current ? "location" : undefined}
                            className={`-ml-px flex h-9 items-center border-l-2 pl-5 text-[13px] transition-colors duration-200 ${pop400} ${focusRing} ${
                              current
                                ? "border-[#FFB234] text-white"
                                : "border-transparent text-[#B5A7C7] hover:text-white"
                            }`}
                          >
                            {section.label}
                          </a>
                        </li>
                      );
                    })}
                  </ul>
                )}
              </li>
            );
          })}
        </ul>
      </nav>

      <div className="border-t border-[#FFFFFF14] p-3">
        <a
          href="/"
          target="_blank"
          rel="noreferrer"
          className={`flex h-11 items-center justify-between rounded-[10px] px-3 text-[13px] text-[#C4B8D3] transition-colors duration-200 hover:bg-[#FFFFFF0D] hover:text-white ${bai600} ${focusRing}`}
        >
          Open website
          <ArrowUpRight className="h-4 w-4" aria-hidden />
        </a>

        <div className="mt-1 flex items-center gap-3 rounded-[10px] px-3 py-2">
          <span
            aria-hidden
            className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-[#6A3FA0] text-[12px] uppercase ${bai700}`}
          >
            {email.slice(0, 2)}
          </span>
          <span className={`min-w-0 flex-1 truncate text-[12px] text-[#C4B8D3] ${pop400}`} title={email}>
            {email}
          </span>
          <form action={signOutAction}>
            <button
              aria-label="Sign out"
              title="Sign out"
              className={`flex h-9 w-9 cursor-pointer items-center justify-center rounded-[10px] text-[#C4B8D3] transition-colors duration-200 hover:bg-[#FFFFFF1A] hover:text-white ${focusRing}`}
            >
              <LogOut className="h-4 w-4" aria-hidden />
            </button>
          </form>
        </div>
      </div>
    </div>
  );
}

export default function Sidebar({ email }: { email: string }) {
  const menu = useRef<HTMLDialogElement>(null);
  const closeMenu = () => menu.current?.close();

  return (
    <>
      <aside className="fixed inset-y-0 left-0 z-40 hidden w-[264px] lg:block">
        <SidebarContent email={email} />
      </aside>

      <header className="sticky top-0 z-40 flex h-16 items-center justify-between bg-white px-6 shadow-[0px_2px_20px_0px_rgba(43,16,67,0.08)] lg:hidden">
        <Link href="/admin">
          <Image
            src="/assets/images/nihub-logo-dark.png"
            alt="NIHUB content manager"
            width={140}
            height={32}
          />
        </Link>
        <button
          type="button"
          aria-label="Open menu"
          onClick={() => menu.current?.showModal()}
          className="-mr-2 flex h-11 w-11 cursor-pointer items-center justify-center rounded-[10px] text-[#2B1043]"
        >
          <Menu className="h-6 w-6" aria-hidden />
        </button>
      </header>

      <dialog
        ref={menu}
        aria-label="Menu"
        onClick={(event) => event.target === menu.current && closeMenu()}
        className="admin-menu m-0 h-dvh max-h-none w-[288px] max-w-[85vw] lg:hidden"
      >
        <SidebarContent email={email} onNavigate={closeMenu} />
        <button
          type="button"
          aria-label="Close menu"
          onClick={closeMenu}
          className="absolute right-3 top-5 flex h-11 w-11 cursor-pointer items-center justify-center rounded-[10px] text-white"
        >
          <X className="h-5 w-5" aria-hidden />
        </button>
      </dialog>
    </>
  );
}
