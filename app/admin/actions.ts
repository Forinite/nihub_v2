"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import {
  type AdminContentRow,
  getSection,
  type SectionDef,
} from "@/lib/admin/sections";
import { parseSectionValues } from "@/lib/admin/values";
import { requireAdmin } from "@/lib/supabase/admin-content";
import { createSupabaseAuthServerClient } from "@/lib/supabase/server";

export interface AdminActionState {
  message: string;
  success: boolean;
  /** Messages keyed by column, shown next to the matching field. */
  fieldErrors?: Record<string, string>;
}

const fail = (
  message: string,
  fieldErrors?: Record<string, string>
): AdminActionState => ({ message, success: false, fieldErrors });

const NOT_ALLOWED = "Your account isn't allowed to change content. Sign in again and retry.";
const GONE = "This item no longer exists. Refresh the page to see the latest content.";

export async function signInAction(
  _previousState: AdminActionState,
  formData: FormData
): Promise<AdminActionState> {
  const email = formData.get("email");
  const password = formData.get("password");

  if (typeof email !== "string" || typeof password !== "string" || !email || !password) {
    return { message: "Enter your email and password.", success: false };
  }

  const supabase = await createSupabaseAuthServerClient();
  const { error } = await supabase.auth.signInWithPassword({ email, password });

  if (error) {
    return { message: "Sign in failed. Check your credentials and try again.", success: false };
  }

  redirect("/admin");
}

export async function signOutAction() {
  const supabase = await createSupabaseAuthServerClient();
  const { error } = await supabase.auth.signOut();

  if (error) {
    throw new Error(`Failed to sign out: ${error.message}`);
  }

  redirect("/admin/login");
}

const capitalise = (value: string) => value.charAt(0).toUpperCase() + value.slice(1);

/** Turns a unique-constraint error into a message on the field that clashed. */
function duplicateError(section: SectionDef, detail: string): AdminActionState {
  const key = ["slug", "image_path"].find((column) => detail.includes(column)) ?? section.nameKey;
  return fail("Check the highlighted field.", {
    [key]: `Already used by another ${section.noun}.`,
  });
}

export async function saveRecordAction(
  sectionId: string,
  id: string | null,
  values: AdminContentRow
): Promise<AdminActionState> {
  const section = getSection(sectionId);
  if (!section || !values || typeof values !== "object") {
    return fail("That section doesn't exist. Refresh the page and try again.");
  }

  const { supabase, isAdmin } = await requireAdmin();
  if (!isAdmin) return fail(NOT_ALLOWED);

  const { record, fieldErrors, valid } = parseSectionValues(section, values);
  if (!valid) return fail("Check the highlighted fields.", fieldErrors);

  const { data, error } = await (id
    ? supabase.from(section.table).update(record).eq("id", id).select("id")
    : supabase.from(section.table).insert(record).select("id"));

  if (error) {
    return error.code === "23505"
      ? duplicateError(section, `${error.message} ${error.details ?? ""}`)
      : fail(`Couldn't save: ${error.message}`);
  }
  if (!data?.length) return fail(GONE);

  revalidatePath("/", "layout");
  return {
    message: id
      ? "Changes saved"
      : `${capitalise(section.noun)} added${record.is_published ? "" : " as a draft"}`,
    success: true,
  };
}

export async function setPublishedAction(
  sectionId: string,
  id: string,
  published: boolean
): Promise<AdminActionState> {
  const section = getSection(sectionId);
  if (!section || !id) return fail(GONE);

  const { supabase, isAdmin } = await requireAdmin();
  if (!isAdmin) return fail(NOT_ALLOWED);

  // An incomplete item can stop a public page from loading, so check it first.
  if (published) {
    const { data: row, error } = await supabase
      .from(section.table)
      .select("*")
      .eq("id", id)
      .maybeSingle();
    if (error) return fail(`Couldn't publish: ${error.message}`);
    if (!row) return fail(GONE);
    if (!parseSectionValues(section, row).valid) {
      return fail(`This ${section.noun} is incomplete. Edit it, then publish.`);
    }
  }

  const { data, error } = await supabase
    .from(section.table)
    .update({ is_published: published })
    .eq("id", id)
    .select("id");
  if (error) return fail(`Couldn't update: ${error.message}`);
  if (!data?.length) return fail(GONE);

  revalidatePath("/", "layout");
  return {
    message: published ? "Now showing on the website" : "Hidden from the website",
    success: true,
  };
}

export async function deleteRecordAction(
  sectionId: string,
  id: string
): Promise<AdminActionState> {
  const section = getSection(sectionId);
  if (!section || !id) return fail(GONE);

  const { supabase, isAdmin } = await requireAdmin();
  if (!isAdmin) return fail(NOT_ALLOWED);

  const { data, error } = await supabase
    .from(section.table)
    .delete()
    .eq("id", id)
    .select("id");
  if (error) return fail(`Couldn't delete: ${error.message}`);
  if (!data?.length) return fail(GONE);

  revalidatePath("/", "layout");
  return { message: `${capitalise(section.noun)} deleted`, success: true };
}
