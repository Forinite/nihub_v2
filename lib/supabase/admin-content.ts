import "server-only";

import type { SupabaseClient } from "@supabase/supabase-js";
import { cache } from "react";
import {
  ADMIN_CONTENT_TABLES,
  type AdminContentRow,
  type AdminContentTable,
  type AdminPageId,
  getPageSections,
  rowBelongsTo,
  ADMIN_SECTIONS,
  type SectionId,
} from "@/lib/admin/sections";
import { createSupabaseAuthServerClient } from "@/lib/supabase/server";

export type SectionRows = Partial<Record<SectionId, AdminContentRow[]>>;

/** Cached per request, so the layout and the page share one check. */
export const requireAdmin = cache(async () => {
  const supabase = await createSupabaseAuthServerClient();
  const {
    data: { user },
    error: userError,
  } = await supabase.auth.getUser();

  if (userError || !user) {
    return { supabase, user: null, isAdmin: false };
  }

  const { data, error } = await supabase
    .from("admin_users")
    .select("user_id")
    .eq("user_id", user.id)
    .maybeSingle();

  if (error) {
    throw new Error(`Failed to verify CMS administrator access: ${error.message}`);
  }

  return { supabase, user, isAdmin: Boolean(data) };
});

/** Rows come back in the order visitors see them. */
async function getTableRows(supabase: SupabaseClient, table: AdminContentTable) {
  const { data, error } = await supabase
    .from(table)
    .select("*")
    .order("sort_order", { ascending: true })
    .order("created_at", { ascending: true })
    .limit(500);

  if (error) {
    throw new Error(`Failed to load ${table} in the CMS: ${error.message}`);
  }

  return (data ?? []) as AdminContentRow[];
}

async function loadSections(
  supabase: SupabaseClient,
  sections: typeof ADMIN_SECTIONS
): Promise<SectionRows> {
  const tables = ADMIN_CONTENT_TABLES.filter((table) =>
    sections.some((section) => section.table === table)
  );
  const rows = new Map(
    await Promise.all(
      tables.map(async (table) => [table, await getTableRows(supabase, table)] as const)
    )
  );

  return Object.fromEntries(
    sections.map((section) => [
      section.id,
      (rows.get(section.table) ?? []).filter((row) => rowBelongsTo(section, row)),
    ])
  );
}

export const getPageRows = (supabase: SupabaseClient, page: AdminPageId) =>
  loadSections(supabase, getPageSections(page));

export const getAllRows = (supabase: SupabaseClient) =>
  loadSections(supabase, ADMIN_SECTIONS);
