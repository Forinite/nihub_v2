import { notFound, redirect } from "next/navigation";
import PageBoard from "@/components/admin/PageBoard";
import { getPage } from "@/lib/admin/sections";
import { getPageRows, requireAdmin } from "@/lib/supabase/admin-content";

export default async function AdminContentPage({
  params,
  searchParams,
}: {
  params: Promise<{ page: string }>;
  searchParams: Promise<{ edit?: string; add?: string }>;
}) {
  const { supabase, user, isAdmin } = await requireAdmin();
  if (!user) redirect("/admin/login");
  if (!isAdmin) return null; // The layout explains why.

  const page = getPage((await params).page);
  if (!page) notFound();

  const { edit, add } = await searchParams;
  const rows = await getPageRows(supabase, page.id);

  return <PageBoard key={page.id} page={page} rows={rows} edit={edit} add={add} />;
}
