/**
 * The CMS is organised the way visitors see the site: by page, then by section.
 * Each section below says which rows it owns and which fields an editor can
 * change. The sidebar, the page boards, the edit panel and the server actions
 * all read from this file, so adding a field here adds it everywhere.
 */

export const ADMIN_CONTENT_TABLES = [
  "site_stats",
  "communities",
  "events",
  "trainings",
  "services",
  "team_members",
  "achievements",
  "home_programs",
  "testimonials",
  "partners",
  "content_items",
] as const;

export type AdminContentTable = (typeof ADMIN_CONTENT_TABLES)[number];
export type AdminContentRow = Record<string, unknown>;

export type FieldKind =
  | "text"
  | "textarea"
  | "number"
  | "choice"
  | "icon"
  | "color"
  | "image"
  | "tags"
  | "datetime"
  | "url"
  | "socials"
  | "toggle";

export type FieldGroup =
  | "Content"
  | "Look"
  | "Date and place"
  | "Links"
  | "Placement";

export type IconSet = "content" | "image" | "achievement";
export type ImageSet = "team" | "programmes" | "partners";

export interface FieldDef {
  key: string;
  label: string;
  kind: FieldKind;
  group: FieldGroup;
  help?: string;
  placeholder?: string;
  /** Must be filled in before the item can be saved. */
  required?: boolean;
  /** Saved as null, rather than an empty string, when left blank. */
  nullable?: boolean;
  /** Takes half the width of the form on larger screens. */
  half?: boolean;
  /** Fixed choices (kind "choice") or quick-fill suggestions (kind "text"). */
  options?: string[];
  iconSet?: IconSet;
  imageSet?: ImageSet;
}

export type AdminPageId = "home" | "about" | "communities" | "services" | "events";

export type SectionId =
  | "home-stats"
  | "pillars"
  | "programmes"
  | "home-impact"
  | "awards"
  | "partners"
  | "testimonials"
  | "statements"
  | "achievements"
  | "team"
  | "community-stats"
  | "communities"
  | "community-impact"
  | "process"
  | "services"
  | "benefits"
  | "accreditors"
  | "event-stats"
  | "events"
  | "trainings"
  | "event-impact";

export interface SectionDef {
  id: SectionId;
  page: AdminPageId;
  table: AdminContentTable;
  /** Column values that every row in this section shares. */
  match: Record<string, string>;
  /** Short name used in the sidebar. */
  label: string;
  /** Heading shown above the section, matching the public page. */
  title: string;
  /** What one item is called, e.g. "event". */
  noun: string;
  /** The column that names an item. */
  nameKey: string;
  /** Background, matching the public page. */
  band: "white" | "grey" | "lilac";
  fields: FieldDef[];
}

export interface AdminPageDef {
  id: AdminPageId;
  label: string;
  publicPath: string;
}

export const ADMIN_PAGES: AdminPageDef[] = [
  { id: "home", label: "Home", publicPath: "/" },
  { id: "about", label: "About us", publicPath: "/about" },
  { id: "communities", label: "Communities", publicPath: "/communities" },
  { id: "services", label: "Services", publicPath: "/services" },
  { id: "events", label: "Events and training", publicPath: "/events" },
];

const PLACEMENT: FieldDef[] = [
  {
    key: "sort_order",
    label: "Position",
    kind: "number",
    group: "Placement",
    help: "Lower numbers show first.",
  },
  {
    key: "is_published",
    label: "Show on the website",
    kind: "toggle",
    group: "Placement",
    help: "Turn this off to keep it as a draft only admins can see.",
  },
];

const slugField = (from: string): FieldDef => ({
  key: "slug",
  label: "Short name",
  kind: "text",
  group: "Links",
  help: `A unique ID for this item. Leave it blank to create one from the ${from}.`,
});

const url = (key: string, label: string): FieldDef => ({
  key,
  label,
  kind: "url",
  group: "Links",
  required: true,
  half: true,
  placeholder: "https://… or /page",
});

const icon = (iconSet: IconSet): FieldDef => ({
  key: "icon_key",
  label: "Icon",
  kind: "icon",
  group: "Look",
  required: true,
  iconSet,
});

const color: FieldDef = {
  key: "color_rgb",
  label: "Colour",
  kind: "color",
  group: "Look",
  required: true,
};

const keywords: FieldDef = {
  key: "keywords",
  label: "Tags",
  kind: "tags",
  group: "Content",
  help: "Press Enter after each one.",
};

const partnerLabel: FieldDef = {
  key: "partner_label",
  label: "Partner badge",
  kind: "text",
  group: "Content",
  nullable: true,
  half: true,
  placeholder: "Google Partner",
};

const statFields = (withNote: boolean): FieldDef[] => [
  {
    key: "value",
    label: "Number",
    kind: "text",
    group: "Content",
    required: true,
    half: true,
    placeholder: "1000+",
  },
  {
    key: "label",
    label: "What it counts",
    kind: "text",
    group: "Content",
    required: true,
    half: true,
    placeholder: "Individuals Trained",
  },
  ...(withNote
    ? [
        {
          key: "note",
          label: "Small note",
          kind: "text",
          group: "Content",
          nullable: true,
          placeholder: "Across all bootcamps",
        } satisfies FieldDef,
      ]
    : []),
  ...PLACEMENT,
];

const editorialFields = (iconSet: IconSet): FieldDef[] => [
  { key: "title", label: "Title", kind: "text", group: "Content", required: true },
  { key: "description", label: "Description", kind: "textarea", group: "Content", required: true },
  icon(iconSet),
  ...PLACEMENT,
];

export const ADMIN_SECTIONS: SectionDef[] = [
  /* ------------------------------------------------------------- Home */
  {
    id: "home-stats",
    page: "home",
    table: "site_stats",
    match: { section: "home_hero" },
    label: "Headline numbers",
    title: "Headline numbers",
    noun: "number",
    nameKey: "label",
    band: "white",
    fields: statFields(false),
  },
  {
    id: "pillars",
    page: "home",
    table: "content_items",
    match: { section: "core_pillars" },
    label: "Core pillars",
    title: "What we offer",
    noun: "pillar",
    nameKey: "title",
    band: "grey",
    fields: editorialFields("image"),
  },
  {
    id: "programmes",
    page: "home",
    table: "home_programs",
    match: {},
    label: "Trainings",
    title: "Featured programmes",
    noun: "programme",
    nameKey: "title",
    band: "white",
    fields: [
      { key: "title", label: "Title", kind: "text", group: "Content", required: true },
      { key: "description", label: "Description", kind: "textarea", group: "Content", required: true },
      {
        key: "image_path",
        label: "Photo",
        kind: "image",
        group: "Look",
        required: true,
        imageSet: "programmes",
      },
      {
        key: "status",
        label: "Status",
        kind: "choice",
        group: "Date and place",
        required: true,
        options: ["upcoming", "ongoing", "past"],
      },
      { key: "date_label", label: "Dates", kind: "text", group: "Date and place", required: true, half: true, placeholder: "Jan – Feb 2026" },
      { key: "venue", label: "Venue", kind: "text", group: "Date and place", required: true, half: true, placeholder: "NIHUB Lab, FUTMinna" },
      { ...url("link", "Join Now button"), half: false },
      ...PLACEMENT,
    ],
  },
  {
    id: "home-impact",
    page: "home",
    table: "site_stats",
    match: { section: "home_impact" },
    label: "Impact",
    title: "Our impact in numbers",
    noun: "number",
    nameKey: "label",
    band: "lilac",
    fields: statFields(false),
  },
  {
    id: "awards",
    page: "home",
    table: "content_items",
    match: { section: "awards" },
    label: "Recognition",
    title: "Recognised for innovation",
    noun: "award",
    nameKey: "title",
    band: "grey",
    fields: [
      { key: "title", label: "Award", kind: "text", group: "Content", required: true, placeholder: "Huawei Awards" },
      ...PLACEMENT,
    ],
  },
  {
    id: "partners",
    page: "home",
    table: "partners",
    match: { partner_type: "general" },
    label: "Partners",
    title: "Trusted partners & sponsors",
    noun: "partner",
    nameKey: "name",
    band: "white",
    fields: [
      { key: "name", label: "Name", kind: "text", group: "Content", required: true },
      {
        key: "image_path",
        label: "Logo",
        kind: "image",
        group: "Look",
        required: true,
        imageSet: "partners",
      },
      ...PLACEMENT,
    ],
  },
  {
    id: "testimonials",
    page: "home",
    table: "testimonials",
    match: {},
    label: "Community stories",
    title: "What our community says",
    noun: "story",
    nameKey: "name",
    band: "grey",
    fields: [
      { key: "quote", label: "Quote", kind: "textarea", group: "Content", required: true },
      { key: "name", label: "Name", kind: "text", group: "Content", required: true, half: true },
      { key: "title", label: "Job or role", kind: "text", group: "Content", required: true, half: true, placeholder: "Software Engineer, Lagos" },
      ...PLACEMENT,
    ],
  },

  /* ------------------------------------------------------------ About */
  {
    id: "statements",
    page: "about",
    table: "content_items",
    match: { section: "about_statements" },
    label: "Mission and values",
    title: "Mission, vision & values",
    noun: "statement",
    nameKey: "title",
    band: "white",
    fields: editorialFields("image"),
  },
  {
    id: "achievements",
    page: "about",
    table: "achievements",
    match: {},
    label: "Achievements",
    title: "A record of excellence",
    noun: "achievement",
    nameKey: "title",
    band: "lilac",
    fields: [
      { key: "title", label: "Title", kind: "text", group: "Content", required: true },
      { key: "description", label: "Description", kind: "textarea", group: "Content", required: true },
      { key: "year", label: "Year", kind: "number", group: "Content", required: true, half: true },
      icon("achievement"),
      ...PLACEMENT,
    ],
  },
  {
    id: "team",
    page: "about",
    table: "team_members",
    match: {},
    label: "The team",
    title: "Meet the people behind NIHUB",
    noun: "team member",
    nameKey: "name",
    band: "white",
    fields: [
      { key: "name", label: "Name", kind: "text", group: "Content", required: true, half: true },
      { key: "role", label: "Role", kind: "text", group: "Content", required: true, half: true },
      { key: "statement", label: "Short bio", kind: "textarea", group: "Content", required: true },
      {
        key: "image_path",
        label: "Photo",
        kind: "image",
        group: "Look",
        required: true,
        imageSet: "team",
        help: "Each photo can only be used by one person.",
      },
      { key: "social_links", label: "Contact links", kind: "socials", group: "Links" },
      ...PLACEMENT,
    ],
  },

  /* ------------------------------------------------------ Communities */
  {
    id: "community-stats",
    page: "communities",
    table: "site_stats",
    match: { section: "community_hero" },
    label: "Headline numbers",
    title: "Headline numbers",
    noun: "number",
    nameKey: "label",
    band: "white",
    fields: statFields(false),
  },
  {
    id: "communities",
    page: "communities",
    table: "communities",
    match: {},
    label: "Communities",
    title: "Find where you belong",
    noun: "community",
    nameKey: "name",
    band: "lilac",
    fields: [
      { key: "name", label: "Name", kind: "text", group: "Content", required: true },
      { key: "abbreviation", label: "Abbreviation", kind: "text", group: "Content", required: true, half: true, placeholder: "GDSC" },
      {
        key: "main_concept",
        label: "Topic",
        kind: "text",
        group: "Content",
        required: true,
        help: "Visitors can filter communities by topic.",
        options: ["Development", "AI/ML", "Security", "Networking", "Blockchain", "Cloud", "Internship", "Community"],
      },
      { key: "catch_phrase", label: "Catchphrase", kind: "text", group: "Content", required: true },
      { key: "description", label: "Description", kind: "textarea", group: "Content", required: true },
      keywords,
      { key: "member_count", label: "Members", kind: "text", group: "Content", required: true, half: true, placeholder: "320+" },
      { key: "meeting_frequency", label: "Meets", kind: "text", group: "Content", required: true, half: true, placeholder: "Weekly" },
      partnerLabel,
      icon("content"),
      url("join_url", "Join Community button"),
      url("details_url", "Learn more link"),
      slugField("name"),
      {
        key: "is_featured",
        label: "Feature at the top of the page",
        kind: "toggle",
        group: "Placement",
        help: "Featured communities get the large card.",
      },
      ...PLACEMENT,
    ],
  },
  {
    id: "community-impact",
    page: "communities",
    table: "site_stats",
    match: { section: "community_impact" },
    label: "Impact",
    title: "Strength in numbers",
    noun: "number",
    nameKey: "label",
    band: "white",
    fields: statFields(true),
  },

  /* --------------------------------------------------------- Services */
  {
    id: "process",
    page: "services",
    table: "content_items",
    match: { section: "service_process" },
    label: "The process",
    title: "Simple to start, built to scale",
    noun: "step",
    nameKey: "title",
    band: "lilac",
    fields: editorialFields("content"),
  },
  {
    id: "services",
    page: "services",
    table: "services",
    match: {},
    label: "All services",
    title: "Everything you need to grow",
    noun: "service",
    nameKey: "label",
    band: "white",
    fields: [
      { key: "label", label: "Name", kind: "text", group: "Content", required: true, half: true },
      { key: "main_concept", label: "Category", kind: "text", group: "Content", required: true, half: true, placeholder: "Training" },
      { key: "catch_phrase", label: "Catchphrase", kind: "text", group: "Content", required: true },
      { key: "description", label: "Description", kind: "textarea", group: "Content", required: true },
      keywords,
      icon("content"),
      color,
      { key: "apply_label", label: "Button text", kind: "text", group: "Links", required: true, half: true, placeholder: "Apply Now" },
      url("apply_url", "Button link"),
      { ...url("details_url", "Details link"), half: false },
      slugField("name"),
      ...PLACEMENT,
    ],
  },
  {
    id: "benefits",
    page: "services",
    table: "content_items",
    match: { section: "service_benefits" },
    label: "Why NIHUB",
    title: "The standard others measure against",
    noun: "reason",
    nameKey: "title",
    band: "lilac",
    fields: editorialFields("content"),
  },
  {
    id: "accreditors",
    page: "services",
    table: "partners",
    match: { partner_type: "service" },
    label: "Accreditors",
    title: "Service partners & accreditors",
    noun: "accreditor",
    nameKey: "name",
    band: "white",
    fields: [
      { key: "name", label: "Name", kind: "text", group: "Content", required: true },
      ...PLACEMENT,
    ],
  },

  /* ----------------------------------------------- Events and training */
  {
    id: "event-stats",
    page: "events",
    table: "site_stats",
    match: { section: "events_hero" },
    label: "Headline numbers",
    title: "Headline numbers",
    noun: "number",
    nameKey: "label",
    band: "white",
    fields: statFields(false),
  },
  {
    id: "events",
    page: "events",
    table: "events",
    match: {},
    label: "Events",
    title: "What's on",
    noun: "event",
    nameKey: "name",
    band: "lilac",
    fields: [
      { key: "name", label: "Name", kind: "text", group: "Content", required: true },
      {
        key: "event_type",
        label: "Type",
        kind: "choice",
        group: "Content",
        required: true,
        options: ["Hackathon", "Workshop", "Talk", "Conference", "Competition", "Training"],
      },
      { key: "description", label: "Description", kind: "textarea", group: "Content", required: true },
      keywords,
      icon("content"),
      color,
      {
        key: "status",
        label: "Status",
        kind: "choice",
        group: "Date and place",
        required: true,
        options: ["Upcoming", "Open", "Ongoing", "Past"],
      },
      { key: "date_label", label: "Date shown", kind: "text", group: "Date and place", required: true, half: true, placeholder: "Aug 11 – 15, 2026" },
      { key: "starts_label", label: "Time shown", kind: "text", group: "Date and place", required: true, half: true, placeholder: "9:00 AM daily" },
      {
        key: "starts_at",
        label: "Countdown ends at",
        kind: "datetime",
        group: "Date and place",
        nullable: true,
        help: "Nigerian time. Used by the countdown when this event is on the homepage.",
      },
      { key: "venue", label: "Venue", kind: "text", group: "Date and place", required: true, half: true, placeholder: "NIHUB Lab, FUTMinna" },
      { key: "seats", label: "Seats", kind: "number", group: "Date and place", nullable: true, half: true },
      url("registration_url", "Register Now button"),
      url("details_url", "Learn more link"),
      slugField("name"),
      {
        key: "is_featured",
        label: "Put on the homepage with a countdown",
        kind: "toggle",
        group: "Placement",
        help: "Only one shows. If several are on, the lowest position wins.",
      },
      {
        key: "is_headline",
        label: "Make it a headline event",
        kind: "toggle",
        group: "Placement",
        help: "Headline events get the large card at the top of the Events page.",
      },
      ...PLACEMENT,
    ],
  },
  {
    id: "trainings",
    page: "events",
    table: "trainings",
    match: {},
    label: "Bootcamps",
    title: "Structured programmes",
    noun: "bootcamp",
    nameKey: "name",
    band: "white",
    fields: [
      { key: "name", label: "Name", kind: "text", group: "Content", required: true },
      { key: "description", label: "Description", kind: "textarea", group: "Content", required: true },
      { key: "cost", label: "Cost", kind: "text", group: "Content", required: true, half: true, help: "“Free” shows a green badge." },
      partnerLabel,
      icon("content"),
      color,
      {
        key: "status",
        label: "Status",
        kind: "choice",
        group: "Date and place",
        required: true,
        options: ["Upcoming", "Ongoing", "Open"],
      },
      { key: "date_label", label: "Dates", kind: "text", group: "Date and place", required: true, half: true },
      { key: "duration", label: "Length", kind: "text", group: "Date and place", required: true, half: true, placeholder: "6 weeks" },
      { key: "venue", label: "Venue", kind: "text", group: "Date and place", required: true },
      url("apply_url", "Apply Now button"),
      url("details_url", "Topics link"),
      slugField("name"),
      ...PLACEMENT,
    ],
  },
  {
    id: "event-impact",
    page: "events",
    table: "site_stats",
    match: { section: "events_impact" },
    label: "Impact",
    title: "Five years of building together",
    noun: "number",
    nameKey: "label",
    band: "white",
    fields: statFields(true),
  },
];

export const getSection = (id: string) =>
  ADMIN_SECTIONS.find((section) => section.id === id);

export const getPage = (id: string) => ADMIN_PAGES.find((page) => page.id === id);

export const getPageSections = (id: AdminPageId) =>
  ADMIN_SECTIONS.filter((section) => section.page === id);

export const rowBelongsTo = (section: SectionDef, row: AdminContentRow) =>
  Object.entries(section.match).every(([key, value]) => row[key] === value);
