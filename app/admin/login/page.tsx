"use client";

import { useActionState } from "react";
import { type AdminActionState, signInAction } from "@/app/admin/actions";
import AuthScreen from "@/components/admin/AuthScreen";
import { bai600, bai700, pop400 } from "@/components/fontAids/Fonts";

const initialState: AdminActionState = { message: "", success: false };

export default function AdminLoginPage() {
  const [state, formAction, pending] = useActionState(signInAction, initialState);

  return (
    <AuthScreen
      title="Content manager"
      text="Sign in with your administrator account to update the NIHUB website."
    >
      <form action={formAction} className="space-y-5">
        <label className={`block text-[13px] ${bai600}`}>
          Email
          <input
            required
            autoComplete="username"
            type="email"
            name="email"
            className={`admin-input mt-2 ${pop400}`}
          />
        </label>
        <label className={`block text-[13px] ${bai600}`}>
          Password
          <input
            required
            autoComplete="current-password"
            type="password"
            name="password"
            className={`admin-input mt-2 ${pop400}`}
          />
        </label>
        {state.message && (
          <p role="alert" className={`text-[13px] text-[#B91C1C] ${pop400}`}>
            {state.message}
          </p>
        )}
        <button
          disabled={pending}
          className={`hover-btn h-12 w-full cursor-pointer rounded-[10px] text-[14px] text-white base-purple-bg link-shadow disabled:opacity-60 ${bai700}`}
        >
          {pending ? "Signing in…" : "Sign in"}
        </button>
      </form>
    </AuthScreen>
  );
}
