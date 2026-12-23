"use client";

import { Check, Plus, X } from "lucide-react";
import Image from "next/image";
import { createElement, useState, type KeyboardEvent, type ReactNode } from "react";
import { bai600, jet600, pop400 } from "@/components/fontAids/Fonts";
import type { FieldDef } from "@/lib/admin/sections";
import { iconKeysFor, imagesFor } from "@/lib/admin/values";
import { getAchievementIcon, getContentImage } from "@/lib/content-images";
import { getContentIcon } from "@/lib/content-icons";
import { getSocialIcon } from "@/lib/largerFunctions/GetSocialIcon";

interface FieldProps {
  field: FieldDef;
  value: unknown;
  error?: string;
  onChange: (value: unknown) => void;
  /** The item's accent colour, so icons and tags look as they will on the site. */
  accent: number[];
  /** Images other items already use. */
  usedImages: string[];
}

const focusRing =
  "focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#6A3FA0]";

const pill = (selected: boolean) =>
  `inline-flex h-9 cursor-pointer items-center gap-2 rounded-full px-4 text-[13px] transition-colors duration-200 ${bai600} ${focusRing} ${
    selected
      ? "bg-[#2B1043] text-white shadow-[0px_4px_12px_0px_#2B10434D]"
      : "border border-[#2B10431F] bg-[#2B10430A] text-[#6B5B8A] hover:border-[#2B104340] hover:bg-[#2B104314]"
  }`;

/** The accent colours already used across the public site. */
const palette = [
  [43, 16, 67],
  [124, 58, 237],
  [66, 133, 244],
  [3, 105, 161],
  [5, 150, 105],
  [202, 138, 4],
  [180, 83, 9],
  [194, 65, 12],
  [220, 38, 38],
  [190, 24, 93],
  [71, 85, 105],
];

const toHex = (value: number[]) =>
  `#${value.map((n) => n.toString(16).padStart(2, "0")).join("")}`;
const fromHex = (value: string) =>
  [1, 3, 5].map((start) => parseInt(value.slice(start, start + 2), 16));

const readable = (key: string) =>
  key
    .replace(/^Purple|Icon$/g, "")
    .replace("Sheild", "Shield")
    .replace(/([a-z])([A-Z])/g, "$1 $2");

const statusDot: Record<string, string> = {
  upcoming: "#F97316",
  ongoing: "#22C55E",
  open: "#6A3FA0",
  past: "#5D5F5E",
};

// Nigeria is UTC+1 all year, so event times don't depend on the editor's device.
const LAGOS_OFFSET = 60 * 60 * 1000;
const toLocalInput = (value: unknown) => {
  const date = new Date(String(value ?? ""));
  return Number.isNaN(date.getTime())
    ? ""
    : new Date(date.getTime() + LAGOS_OFFSET).toISOString().slice(0, 16);
};
const fromLocalInput = (value: string) => (value ? `${value}:00+01:00` : "");

function IconGlyph({ field, name, color }: { field: FieldDef; name: string; color: string }) {
  if (field.iconSet === "content") {
    return createElement(getContentIcon(name), { color, width: "20", height: "20" });
  }
  const image =
    field.iconSet === "achievement" ? getAchievementIcon(name) : getContentImage(name);
  return <Image src={image} alt="" width={20} height={20} />;
}

function IconPicker({ field, value, onChange, accent }: FieldProps) {
  return (
    <div className="flex flex-wrap gap-2">
      {iconKeysFor[field.iconSet ?? "content"].map((name) => {
        const selected = value === name;
        // Bundled image icons have fixed colours, so they need a light tile.
        const solid = selected && field.iconSet === "content";
        return (
          <button
            key={name}
            type="button"
            aria-pressed={selected}
            aria-label={readable(name)}
            title={readable(name)}
            onClick={() => onChange(name)}
            style={solid ? { background: `rgb(${accent})` } : undefined}
            className={`flex h-11 w-11 cursor-pointer items-center justify-center rounded-[14px] transition-colors duration-200 ${focusRing} ${
              selected
                ? "ring-2 ring-[#2B1043] ring-offset-2"
                : "bg-[#2B10430F] hover:bg-[#2B104326]"
            } ${selected && !solid ? "bg-[#2B10431F]" : ""}`}
          >
            <IconGlyph field={field} name={name} color={solid ? "white" : "#2B1043"} />
          </button>
        );
      })}
    </div>
  );
}

function ColorPicker({ value, onChange }: FieldProps) {
  const current = Array.isArray(value) ? (value as number[]) : palette[0];
  const isCustom = !palette.some((option) => String(option) === String(current));

  return (
    <div className="flex flex-wrap items-center gap-2.5">
      {palette.map((option) => {
        const selected = String(option) === String(current);
        return (
          <button
            key={String(option)}
            type="button"
            aria-pressed={selected}
            aria-label={`Colour ${toHex(option)}`}
            onClick={() => onChange(option)}
            style={{ background: `rgb(${option})` }}
            className={`flex h-9 w-9 cursor-pointer items-center justify-center rounded-full ${focusRing} ${
              selected ? "ring-2 ring-[#2B1043] ring-offset-2" : ""
            }`}
          >
            {selected && <Check className="h-4 w-4 text-white" aria-hidden />}
          </button>
        );
      })}
      <label className={`${pill(isCustom)} relative focus-within:outline-2 focus-within:outline-offset-2 focus-within:outline-[#6A3FA0]`}>
        <span
          aria-hidden
          className="h-4 w-4 rounded-full border border-white"
          style={{
            background: isCustom
              ? `rgb(${current})`
              : "conic-gradient(#F97316, #FFB234, #059669, #4285F4, #7C3AED, #BE185D, #F97316)",
          }}
        />
        Custom
        <input
          type="color"
          aria-label="Custom colour"
          value={toHex(current)}
          onChange={(event) => onChange(fromHex(event.target.value))}
          className="absolute inset-0 h-full w-full cursor-pointer opacity-0"
        />
      </label>
    </div>
  );
}

function ImagePicker({ field, value, onChange, usedImages, error }: FieldProps) {
  const set = field.imageSet ?? "programmes";
  const options = imagesFor[set];
  const current = String(value ?? "");
  const [custom, setCustom] = useState(Boolean(current) && !options.includes(current));
  const shape = {
    team: "aspect-square rounded-full",
    programmes: "aspect-video rounded-[10px]",
    partners: "aspect-square rounded-[10px] bg-white p-2",
  }[set];

  return (
    <div>
      <div className={`grid gap-3 ${set === "programmes" ? "grid-cols-2 sm:grid-cols-4" : "grid-cols-4 sm:grid-cols-7"}`}>
        {options.map((path, index) => {
          const selected = path === current;
          const taken = set === "team" && !selected && usedImages.includes(path);
          return (
            <button
              key={path}
              type="button"
              disabled={taken}
              aria-pressed={selected}
              aria-label={`Image ${index + 1}${taken ? ", already used" : ""}`}
              title={taken ? "Already used by someone else" : undefined}
              onClick={() => {
                setCustom(false);
                onChange(path);
              }}
              className={`relative cursor-pointer border border-[#2B10431F] disabled:cursor-not-allowed disabled:opacity-30 ${shape} ${focusRing} ${
                selected ? "ring-2 ring-[#2B1043] ring-offset-2" : "hover:border-[#2B104366]"
              }`}
            >
              <Image
                src={path}
                alt=""
                width={160}
                height={160}
                className={`h-full w-full ${
                  set === "partners"
                    ? "object-contain"
                    : `object-cover ${set === "team" ? "rounded-full" : "rounded-[9px]"}`
                }`}
              />
              {selected && (
                <span className="absolute -right-1 -top-1 flex h-5 w-5 items-center justify-center rounded-full bg-[#2B1043] text-white">
                  <Check className="h-3 w-3" aria-hidden />
                </span>
              )}
            </button>
          );
        })}
      </div>

      {/* Team photos are bundled with the site, so other paths wouldn't load. */}
      {set !== "team" && (
        <div className="pt-3">
          {custom ? (
            <input
              aria-label="Image path"
              aria-invalid={Boolean(error)}
              value={current}
              placeholder={`/assets/images/external/${set}/file.jpg`}
              onChange={(event) => onChange(event.target.value)}
              className={`admin-input ${pop400}`}
            />
          ) : (
            <button
              type="button"
              onClick={() => setCustom(true)}
              className={`cursor-pointer rounded text-[13px] text-[#6A3FA0] underline-offset-4 hover:underline ${bai600} ${focusRing}`}
            >
              Use another image file
            </button>
          )}
        </div>
      )}
    </div>
  );
}

function TagInput({ field, value, onChange, accent }: FieldProps) {
  const tags = Array.isArray(value) ? (value as string[]) : [];
  const [draft, setDraft] = useState("");

  const add = () => {
    const next = draft.split(",").map((tag) => tag.trim()).filter(Boolean);
    if (next.length) onChange([...new Set([...tags, ...next])]);
    setDraft("");
  };

  const onKeyDown = (event: KeyboardEvent<HTMLInputElement>) => {
    if (event.key === "Enter" || event.key === ",") {
      event.preventDefault();
      add();
    } else if (event.key === "Backspace" && !draft && tags.length) {
      onChange(tags.slice(0, -1));
    }
  };

  return (
    <div className="admin-input !flex flex-wrap items-center gap-2 !p-2 focus-within:border-[#6A3FA0] focus-within:shadow-[0_0_0_3px_#6A3FA026]">
      {tags.map((tag) => (
        <span
          key={tag}
          style={{
            background: `rgba(${accent}, 0.07)`,
            borderColor: `rgba(${accent}, 0.2)`,
            color: `rgb(${accent})`,
          }}
          className={`inline-flex h-7 items-center gap-1 rounded-full border pl-3 pr-1 text-[12px] ${jet600}`}
        >
          {tag}
          <button
            type="button"
            aria-label={`Remove ${tag}`}
            onClick={() => onChange(tags.filter((item) => item !== tag))}
            className={`flex h-5 w-5 cursor-pointer items-center justify-center rounded-full hover:bg-[#2B104314] ${focusRing}`}
          >
            <X className="h-3 w-3" aria-hidden />
          </button>
        </span>
      ))}
      <input
        id={`field-${field.key}`}
        value={draft}
        onChange={(event) => setDraft(event.target.value)}
        onKeyDown={onKeyDown}
        onBlur={add}
        placeholder={tags.length ? "Add another" : "Add a tag"}
        className={`h-7 min-w-28 flex-1 bg-transparent px-2 text-[14px] outline-none placeholder:text-[#8A7BA3] ${pop400}`}
      />
    </div>
  );
}

const socialStarters = [
  { label: "LinkedIn", value: "https://www.linkedin.com/in/" },
  { label: "X", value: "https://x.com/" },
  { label: "Email", value: "mailto:" },
];

function SocialLinks({ value, onChange }: FieldProps) {
  const links = Array.isArray(value) ? (value as string[]) : [];

  return (
    <div className="space-y-2.5">
      {links.map((link, index) => (
        <div key={index} className="flex items-center gap-2.5">
          <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-[10px] bg-[#2B104312]">
            <Image src={getSocialIcon(link)} alt="" width={15} height={15} />
          </span>
          <input
            aria-label={`Link ${index + 1}`}
            value={link}
            onChange={(event) =>
              onChange(links.map((item, i) => (i === index ? event.target.value : item)))
            }
            className={`admin-input ${pop400}`}
          />
          <button
            type="button"
            aria-label={`Remove link ${index + 1}`}
            onClick={() => onChange(links.filter((_, i) => i !== index))}
            className={`flex h-11 w-11 shrink-0 cursor-pointer items-center justify-center rounded-[10px] text-[#6B5B8A] hover:bg-[#2B10430F] ${focusRing}`}
          >
            <X className="h-4 w-4" aria-hidden />
          </button>
        </div>
      ))}
      <div className="flex flex-wrap gap-2">
        {socialStarters.map((starter) => (
          <button
            key={starter.label}
            type="button"
            onClick={() => onChange([...links, starter.value])}
            className={pill(false)}
          >
            <Plus className="h-3.5 w-3.5" aria-hidden />
            {starter.label}
          </button>
        ))}
      </div>
    </div>
  );
}

function Control(props: FieldProps) {
  const { field, value, error, onChange } = props;
  const describedBy =
    [field.help && `help-${field.key}`, error && `error-${field.key}`]
      .filter(Boolean)
      .join(" ") || undefined;
  const shared = {
    id: `field-${field.key}`,
    "aria-invalid": Boolean(error),
    "aria-describedby": describedBy,
    placeholder: field.placeholder,
    className: `admin-input ${pop400}`,
  };

  switch (field.kind) {
    case "icon":
      return <IconPicker {...props} />;
    case "color":
      return <ColorPicker {...props} />;
    case "image":
      return <ImagePicker {...props} />;
    case "tags":
      return <TagInput {...props} />;
    case "socials":
      return <SocialLinks {...props} />;

    case "choice": {
      const current = String(value ?? "");
      const options = field.options ?? [];
      // Keep a value set outside the CMS selectable rather than dropping it.
      const all = current && !options.includes(current) ? [...options, current] : options;
      return (
        <div className="flex flex-wrap gap-2">
          {all.map((option) => {
            const dot = field.key === "status" ? statusDot[option.toLowerCase()] : undefined;
            return (
              <button
                key={option}
                type="button"
                aria-pressed={option === current}
                onClick={() => onChange(option)}
                className={`${pill(option === current)} capitalize`}
              >
                {dot && (
                  <span aria-hidden className="h-2 w-2 rounded-full" style={{ background: dot }} />
                )}
                {option}
              </button>
            );
          })}
        </div>
      );
    }

    case "textarea":
      return (
        <textarea
          {...shared}
          value={String(value ?? "")}
          onChange={(event) => onChange(event.target.value)}
        />
      );

    case "number":
      return (
        <input
          {...shared}
          type="number"
          min={0}
          step={1}
          value={String(value ?? "")}
          onChange={(event) => onChange(event.target.value)}
        />
      );

    case "datetime":
      return (
        <div className="flex items-center gap-2">
          <input
            {...shared}
            type="datetime-local"
            value={toLocalInput(value)}
            onChange={(event) => onChange(fromLocalInput(event.target.value))}
          />
          {Boolean(value) && (
            <button type="button" onClick={() => onChange("")} className={`${pill(false)} shrink-0`}>
              Clear
            </button>
          )}
        </div>
      );

    default:
      return (
        <>
          <input
            {...shared}
            type="text"
            value={String(value ?? "")}
            onChange={(event) => onChange(event.target.value)}
          />
          {field.options && (
            <div className="flex flex-wrap gap-2 pt-2.5">
              {field.options.map((option) => (
                <button
                  key={option}
                  type="button"
                  aria-pressed={option === value}
                  onClick={() => onChange(option)}
                  className={`${pill(option === value)} !h-8 !px-3 !text-[12px]`}
                >
                  {option}
                </button>
              ))}
            </div>
          )}
        </>
      );
  }
}

function ToggleField({ field, value, onChange }: FieldProps) {
  const on = value === true;
  return (
    <button
      type="button"
      role="switch"
      aria-checked={on}
      aria-describedby={field.help ? `help-${field.key}` : undefined}
      onClick={() => onChange(!on)}
      className={`flex w-full cursor-pointer items-center justify-between gap-5 rounded-[14px] border p-4 text-left transition-colors duration-200 ${focusRing} ${
        on ? "border-[#2B104333] bg-[#F5F0FF]" : "border-[#2B10431F] bg-white hover:bg-[#FBF9FE]"
      }`}
    >
      <span>
        <span className={`block text-[14px] text-[#2B1043] ${bai600}`}>{field.label}</span>
        {field.help && (
          <span id={`help-${field.key}`} className={`block pt-0.5 text-[12px] text-[#6B5B8A] ${pop400}`}>
            {field.help}
          </span>
        )}
      </span>
      <span
        aria-hidden
        className={`relative h-6 w-11 shrink-0 rounded-full transition-colors duration-200 ${on ? "bg-[#2B1043]" : "bg-[#C4B8D3]"}`}
      >
        <span
          className={`absolute left-0.5 top-0.5 h-5 w-5 rounded-full bg-white shadow transition-transform duration-200 ${on ? "translate-x-5" : ""}`}
        />
      </span>
    </button>
  );
}

const singleInputKinds = ["text", "textarea", "number", "datetime", "url", "tags"];

export default function Field(props: FieldProps) {
  const { field, error } = props;
  if (field.kind === "toggle") return <ToggleField {...props} />;

  const labelClass = `block pb-2 text-[13px] text-[#2B1043] ${bai600}`;
  const label = (
    <>
      {field.label}
      {!field.required && field.key !== "sort_order" && (
        <span className={`text-[#6B5B8A] ${pop400}`}> (optional)</span>
      )}
    </>
  );
  const messages: ReactNode = (
    <>
      {field.help && (
        <p id={`help-${field.key}`} className={`pt-1.5 text-[12px] text-[#6B5B8A] ${pop400}`}>
          {field.help}
        </p>
      )}
      {error && (
        <p id={`error-${field.key}`} className={`pt-1.5 text-[12px] text-[#B91C1C] ${pop400}`}>
          {error}
        </p>
      )}
    </>
  );

  return singleInputKinds.includes(field.kind) ? (
    <div data-field={field.key}>
      <label htmlFor={`field-${field.key}`} className={labelClass}>
        {label}
      </label>
      <Control {...props} />
      {messages}
    </div>
  ) : (
    <div data-field={field.key} role="group" aria-labelledby={`label-${field.key}`}>
      <span id={`label-${field.key}`} className={labelClass}>
        {label}
      </span>
      <Control {...props} />
      {messages}
    </div>
  );
}

