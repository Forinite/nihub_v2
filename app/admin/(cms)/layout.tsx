import type { Metadata } from "next";
import { redirect } from "next/navigation";
import type { ReactNode } from "react";
import { signOutAction } from "@/app/admin/actions";
import AuthScreen from "@/components/admin/AuthScreen";
import Sidebar from "@/components/admin/Sidebar";
import { bai700 } from "@/components/fontAids/Fonts";
import { requireAdmin } from "@/lib/supabase/admin-content";

export const metadata: Metadata = {
  title: "Content manager | NIHUB",
  robots: { index: false, follow: false },
};

export default async function AdminLayout({ children }: { children: ReactNode }) {
  const { user, isAdmin } = await requireAdmin();
  if (!user) redirect("/admin/login");

  if (!isAdmin) {
    return (
      <AuthScreen
        title="No access yet"
        text={`${user.email} is signed in but can't manage NIHUB content. Ask an administrator to add this account to the admin list.`}
      >
        <form action={signOutAction}>
          <button
            className={`h-12 w-full cursor-pointer rounded-[10px] text-[14px] text-white base-purple-bg link-shadow hover-btn ${bai700}`}
          >
            Sign out
          </button>
        </form>
      </AuthScreen>
    );
  }

  return (
    <div className="min-h-screen bg-white text-[#2B1043]">
      <Sidebar email={user.email ?? "Admin"} />
      <main className="lg:pl-[264px]">{children}</main>
    </div>
  );
}
