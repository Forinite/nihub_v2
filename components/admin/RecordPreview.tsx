"use client";

import { ImageIcon } from "lucide-react";
import Image from "next/image";
import { createElement, type ReactNode } from "react";
import AchievementCard from "@/components/aboutSections/ui/AchievementCard";
import TeamCard from "@/components/aboutSections/ui/TeamCard";
import CommunityCard from "@/components/communitySections/ui/CommunityCard";
import FeaturedCommunityCard from "@/components/communitySections/ui/FeaturedCommunityCard";
import EventCard from "@/components/eventsSections/ui/EventCard";
import HeadlineEventsCard from "@/components/eventsSections/ui/HeadlineEventsCard";
import TrainingsCard from "@/components/eventsSections/ui/TrainingsCard";
import {
  Bai_600,
  Bai_700,
  Jet_400,
  Jet_600,
  Jet_800,
  Pop_400,
} from "@/components/fontAids/Fonts";
import CommentCard from "@/components/homeSections/ui/CommentCard";
import CorePillarCard from "@/components/homeSections/ui/CorePillarCard";
import FeaturedProgramCard from "@/components/homeSections/ui/FeaturedProgramCard";
import RecognisedIndustryCard from "@/components/homeSections/ui/RecognisedIndustryCard";
import ServiceCard from "@/components/servicesSections/ui/ServiceCard";
import { iconOf, knownKey, toCommunity, toEvent } from "@/lib/admin/mappers";
import type { AdminContentRow, SectionId } from "@/lib/admin/sections";
import { iconKeysFor, imagesFor, list, rgb, text } from "@/lib/admin/values";
import {
  getAchievementIcon,
  getContentImage,
  getTeamImage,
} from "@/lib/content-images";
import { padNum } from "@/lib/utils";

const isLocalImage = (path: string) => /^\/(?!\/)/.test(path);

function MissingImage({ className = "" }: { className?: string }) {
  return (
    <div
      className={`flex flex-col items-center justify-center gap-2 bg-[#2B10430F] text-[#6B5B8A] ${className}`}
    >
      <ImageIcon className="h-5 w-5" aria-hidden />
      <Pop_400 text="No image yet" className="text-[12px]" />
    </div>
  );
}

function EditorialCard({
  row,
  step,
  children,
}: {
  row: AdminContentRow;
  step?: number;
  children: ReactNode;
}) {
  const centred = step !== undefined;
  return (
    <div
      style={{ boxShadow: "0px 2px 14px 0px #2B10430F" }}
      className="relative flex h-full justify-center rounded-2xl border border-[#2B10430F] bg-white"
    >
      {centred && (
        <Jet_800
          className="absolute -top-[9.5px] h-fit w-fit rounded-full px-2.5 py-0.5 text-[10px] text-white base-purple-bg"
          text={padNum(step + 1)}
        />
      )}
      <div className={`flex w-full flex-col p-6 ${centred ? "items-center" : ""}`}>
        <div
          className={`flex items-center justify-center rounded-[14px] bg-[#2B104312] ${
            centred ? "mt-2 h-12 w-12" : "h-10 w-10"
          }`}
        >
          {children}
        </div>
        <Bai_700
          className={`pt-4 text-[15px] base-purple-text ${centred ? "text-center" : ""}`}
          text={text(row, "title") || "Title"}
        />
        <Pop_400
          className={`pt-2 text-[13px] base-purple-text-200 ${centred ? "text-center" : ""}`}
          text={text(row, "description")}
        />
      </div>
    </div>
  );
}

export interface RecordPreviewProps {
  sectionId: SectionId;
  row: AdminContentRow;
  /** Where the item falls on the public page. Some cards take a colour from it. */
  index: number;
  /** Use the large card that featured communities and headline events get. */
  large?: boolean;
}

/**
 * Draws an item with the same card visitors see. Where the public site has no
 * card component (the numbers, mostly), the markup matches its section.
 */
export default function RecordPreview({ sectionId, row, index, large }: RecordPreviewProps) {
  switch (sectionId) {
    case "home-stats":
    case "event-stats":
      return (
        <div className="h-full rounded-[14px] bg-white px-5 py-4 communities-stats-shadow">
          <Bai_700 className="text-[22px] leading-8.25 base-purple-text" text={text(row, "value") || "0"} />
          <Jet_400
            className="text-[11px] leading-[16.5px] tracking-[0.55px] base-purple-text-100"
            text={text(row, "label") || "What it counts"}
          />
        </div>
      );

    case "community-stats":
      return (
        <div className="flex h-full items-center gap-3 rounded-[14px] bg-white px-5 py-4 communities-stats-shadow">
          <Bai_700 text={text(row, "value") || "0"} className="text-[20px] base-purple-text" />
          <Jet_600
            text={text(row, "label") || "What it counts"}
            className="text-[11px] uppercase base-purple-text-100"
          />
        </div>
      );

    case "home-impact":
      return (
        <div className="flex h-full flex-col items-center justify-center px-3 py-6 text-center">
          <Bai_700
            className="text-[44px] leading-[52px] tracking-[-1.5px] base-purple-text xl:text-[54px] xl:leading-[58px]"
            text={text(row, "value") || "0"}
          />
          <Bai_600
            className="pt-2 text-[13px] uppercase leading-[18px] tracking-[1px] base-purple-text-200"
            text={text(row, "label") || "What it counts"}
          />
        </div>
      );

    case "community-impact":
      return (
        <div
          style={{ border: "1px solid #2B10430F", boxShadow: "0px 2px 16px 0px #2B104312" }}
          className="flex h-full flex-col items-center justify-center rounded-2xl bg-white px-4 py-7 text-center"
        >
          <Bai_700
            className="text-[38px] leading-11 tracking-[-1px] base-purple-text"
            text={text(row, "value") || "0"}
          />
          <Jet_800
            className="pt-1 text-[12px] uppercase tracking-[0.3px] base-purple-text"
            text={text(row, "label") || "What it counts"}
          />
          {text(row, "note") && (
            <Pop_400 className="pt-1 text-[11px] base-purple-text-100" text={text(row, "note")} />
          )}
        </div>
      );

    case "event-impact":
      return (
        <div className="flex h-full flex-col items-center justify-center rounded-2xl border border-[#FFFFFF1A] bg-[#402758] p-5 text-center">
          <Bai_700
            className="text-[36px] leading-[44px] tracking-[-1px] text-white"
            text={text(row, "value") || "0"}
          />
          <Jet_800
            className="text-[11px] uppercase leading-[18px] tracking-[0.3px] text-white"
            text={text(row, "label") || "What it counts"}
          />
          {text(row, "note") && (
            <Pop_400 className="pt-0.5 text-[11px] text-[#FFFFFFB3]" text={text(row, "note")} />
          )}
        </div>
      );

    case "pillars":
    case "statements":
      return (
        <CorePillarCard
          title={text(row, "title") || "Title"}
          description={text(row, "description")}
          img={getContentImage(knownKey(iconKeysFor.image, text(row, "icon_key")))}
          imgSize={{ x: 20, y: 20 }}
          iconContSize={{ x: 44, y: 44 }}
          headerClassName={
            sectionId === "pillars"
              ? "base-black-text pt-4"
              : "base-purple-text text-[13px] uppercase pt-4"
          }
          textClassName="base-purple-text-100 text-[13px] leading-[21.13px] pt-2"
        />
      );

    case "process":
    case "benefits":
      return (
        <EditorialCard row={row} step={sectionId === "process" ? index : undefined}>
          {createElement(iconOf(row), { color: "#2B1043", width: "20", height: "20" })}
        </EditorialCard>
      );

    case "programmes": {
      const image = text(row, "image_path");
      const card = (
        <FeaturedProgramCard
          image={isLocalImage(image) ? image : imagesFor.programmes[0]}
          status={text(row, "status")}
          title={text(row, "title") || "Programme title"}
          description={text(row, "description")}
          venue={text(row, "venue")}
          date={text(row, "date_label")}
          link="#"
        />
      );
      return (
        <div className="relative bg-white common-rounding">
          {card}
          {!isLocalImage(image) && (
            <MissingImage className="absolute inset-x-0 top-0 h-[180px] rounded-t-2xl !bg-[#EFEAF6]" />
          )}
        </div>
      );
    }

    case "awards":
      return <RecognisedIndustryCard text={text(row, "title") || "Award name"} index={index} />;

    case "partners": {
      const image = text(row, "image_path");
      return (
        <div className="flex h-36 w-full items-center justify-center overflow-hidden rounded-xl bg-white px-6 pb-4 pt-7 communities-stats-shadow">
          {isLocalImage(image) ? (
            <Image
              className="h-full w-full object-contain"
              alt={text(row, "name")}
              src={image}
              width={130}
              height={130}
            />
          ) : (
            <MissingImage className="h-full w-full rounded-lg" />
          )}
        </div>
      );
    }

    case "accreditors":
      return (
        <Bai_700
          className="h-fit w-fit rounded-[14px] border border-[#2B104312] bg-white px-5 py-2.5 text-[14px] base-black-text"
          text={text(row, "name") || "Name"}
        />
      );

    case "testimonials":
      return (
        <div className="h-full rounded-2xl bg-white">
          <CommentCard
            name={text(row, "name") || "Their name"}
            title={text(row, "title")}
            comment={text(row, "quote")}
            index={index}
          />
        </div>
      );

    case "achievements":
      return (
        <AchievementCard
          year={text(row, "year")}
          img={getAchievementIcon(knownKey(iconKeysFor.achievement, text(row, "icon_key")))}
          title={text(row, "title") || "Title"}
          description={text(row, "description")}
        />
      );

    case "team": {
      const image = text(row, "image_path");
      const known = imagesFor.team.includes(image);
      return (
        <div className="relative h-full rounded-2xl bg-white">
          <TeamCard
            image={getTeamImage(knownKey(imagesFor.team, image))}
            name={text(row, "name") || "Their name"}
            role={text(row, "role")}
            statement={text(row, "statement")}
            socials={list(row, "social_links")}
            index={index}
          />
          {!known && (
            <MissingImage className="absolute inset-x-0 top-0 h-52 rounded-t-2xl !bg-[#EFEAF6]" />
          )}
        </div>
      );
    }

    case "communities":
      return large ? (
        <FeaturedCommunityCard community={toCommunity(row)} index={index} />
      ) : (
        <CommunityCard community={toCommunity(row)} index={index} />
      );

    case "services": {
      const label = text(row, "apply_label") || "Apply Now";
      return (
        <ServiceCard
          service={{
            icon: iconOf(row),
            label: text(row, "label") || "Service name",
            mainConcept: text(row, "main_concept"),
            description: text(row, "description"),
            rgb: rgb(row),
            catchPhrase: text(row, "catch_phrase"),
            keywords: list(row, "keywords"),
            apply: { label, link: "#" },
            detailLink: "#",
          }}
        />
      );
    }

    case "events":
      return large ? (
        <HeadlineEventsCard event={toEvent(row)} />
      ) : (
        <EventCard event={toEvent(row)} />
      );

    case "trainings":
      return (
        <TrainingsCard
          training={{
            icon: iconOf(row),
            name: text(row, "name") || "Bootcamp name",
            description: text(row, "description"),
            status: text(row, "status"),
            date: text(row, "date_label"),
            duration: text(row, "duration"),
            venue: text(row, "venue"),
            ...(text(row, "partner_label") ? { partner: text(row, "partner_label") } : {}),
            cost: text(row, "cost"),
            rgb: rgb(row),
            applylink: "#",
            detailLink: "#",
          }}
        />
      );
  }
}
