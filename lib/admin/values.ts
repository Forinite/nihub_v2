import {
  achievementIconKeys,
  contentImageKeys,
  teamImageOptions,
} from "@/lib/content-images";
import { contentIconKeys } from "@/lib/content-icons";
import type {
  AdminContentRow,
  FieldDef,
  IconSet,
  ImageSet,
  SectionDef,
} from "@/lib/admin/sections";

export const iconKeysFor: Record<IconSet, string[]> = {
  content: contentIconKeys,
  image: contentImageKeys,
  achievement: achievementIconKeys,
};

const external = "/assets/images/external";

/** Images already in the project. Add new files here to offer them in the CMS. */
export const imagesFor: Record<ImageSet, string[]> = {
  team: teamImageOptions,
  programmes: [1, 2, 3, 4].map((n) => `${external}/programmes/prog${n}.jpg`),
  partners: ["Huawei", "Cisco", "MS", "AWS", "GDC", "FUTMinna"].map(
    (name) => `${external}/partners/${name}.png`
  ),
};

/** Reads a column as text, whatever its type. */
export const text = (row: AdminContentRow | null | undefined, key: string) => {
  const value = row?.[key];
  return value === null || value === undefined ? "" : String(value);
};

export const list = (row: AdminContentRow | null | undefined, key: string) => {
  const value = row?.[key];
  return Array.isArray(value) ? value.map(String) : [];
};

const DEFAULT_RGB = [43, 16, 67];

export const rgb = (row: AdminContentRow | null | undefined, key = "color_rgb") => {
  const value = row?.[key];
  return isRgb(value) ? value : DEFAULT_RGB;
};

function isRgb(value: unknown): value is number[] {
  return (
    Array.isArray(value) &&
    value.length === 3 &&
    value.every((n) => Number.isInteger(n) && n >= 0 && n <= 255)
  );
}

export const slugify = (value: string) =>
  value
    .toLowerCase()
    .normalize("NFKD")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 80);

/** What the edit panel starts with, for a new or an existing item. */
export function getInitialValues(
  section: SectionDef,
  row: AdminContentRow | null,
  nextPosition: number
): AdminContentRow {
  return Object.fromEntries(
    section.fields.map((field) => {
      if (row) return [field.key, row[field.key] ?? emptyValue(field)];
      if (field.key === "sort_order") return [field.key, nextPosition];
      if (field.key === "year") return [field.key, new Date().getFullYear()];
      if (field.kind === "choice") return [field.key, field.options?.[0] ?? ""];
      if (field.kind === "color") return [field.key, DEFAULT_RGB];
      if (field.kind === "icon" && field.iconSet) {
        return [field.key, iconKeysFor[field.iconSet][0]];
      }
      return [field.key, emptyValue(field)];
    })
  );
}

function emptyValue(field: FieldDef) {
  if (field.kind === "toggle") return false;
  if (field.kind === "tags" || field.kind === "socials") return [];
  return "";
}

const isLink = (value: string) => /^(https?:\/\/|\/|#|mailto:|tel:)/i.test(value);

type Parsed = { value: unknown } | { error: string };

function parseField(field: FieldDef, raw: unknown): Parsed {
  const missing = { error: `${field.label} can’t be blank.` };

  switch (field.kind) {
    case "toggle":
      return { value: raw === true };

    case "number": {
      if (raw === "" || raw === null || raw === undefined) {
        if (field.nullable) return { value: null };
        return field.required ? missing : { value: 0 };
      }
      const value = Number(raw);
      return Number.isInteger(value) && value >= 0 && value <= 1_000_000
        ? { value }
        : { error: "Use a whole number, 0 or more." };
    }

    case "color":
      return isRgb(raw) ? { value: raw } : { error: "Choose a colour." };

    case "tags":
    case "socials": {
      const values = Array.isArray(raw)
        ? [...new Set(raw.map((item) => String(item).trim()).filter(Boolean))]
        : [];
      if (field.kind === "socials" && !values.every(isLink)) {
        return { error: "Links need to start with https://, mailto: or /." };
      }
      return { value: values };
    }

    case "datetime": {
      if (!raw) return { value: null };
      const date = new Date(String(raw));
      return Number.isNaN(date.getTime())
        ? { error: "Enter a full date and time." }
        : { value: date.toISOString() };
    }

    case "icon": {
      const allowed = iconKeysFor[field.iconSet ?? "content"];
      return allowed.includes(String(raw))
        ? { value: String(raw) }
        : { error: "Choose an icon." };
    }

    case "image": {
      const value = String(raw ?? "").trim();
      if (!value) return { error: `Choose a ${field.label.toLowerCase()}.` };
      // Team photos are bundled with the site, so only known ones will load.
      const valid =
        field.imageSet === "team"
          ? imagesFor.team.includes(value)
          : /^\/(?!\/)/.test(value);
      return valid
        ? { value }
        : { error: "Choose an image from the list, or a path starting with /." };
    }

    default: {
      const value = String(raw ?? "").trim();
      if (!value) {
        if (field.required) return missing;
        return { value: field.nullable ? null : "" };
      }
      if (field.kind === "url" && !isLink(value)) {
        return { error: "Links need to start with https://, mailto:, / or #." };
      }
      return { value };
    }
  }
}

/**
 * Checks an item before it is saved or published. Only fields listed for the
 * section are kept, so nothing else can be written through the CMS.
 */
export function parseSectionValues(section: SectionDef, values: AdminContentRow) {
  const record: AdminContentRow = { ...section.match };
  const fieldErrors: Record<string, string> = {};

  for (const field of section.fields) {
    const result = parseField(field, values[field.key]);
    if ("error" in result) fieldErrors[field.key] = result.error;
    else record[field.key] = result.value;
  }

  if ("slug" in record) {
    record.slug = slugify(String(record.slug || record[section.nameKey] || ""));
    if (!record.slug && !fieldErrors[section.nameKey]) {
      fieldErrors.slug = "Add a short name using letters or numbers.";
    }
  }

  return { record, fieldErrors, valid: Object.keys(fieldErrors).length === 0 };
}
