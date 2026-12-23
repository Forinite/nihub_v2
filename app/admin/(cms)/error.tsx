"use client";

import { bai700, pop400 } from "@/components/fontAids/Fonts";

export default function AdminError({ reset }: { error: Error; reset: () => void }) {
  return (
    <div className="mx-auto max-w-[520px] px-6 py-32 text-center">
      <h1 className={`text-[32px] uppercase leading-10 tracking-[-0.5px] ${bai700}`}>
        Content didn&apos;t load
      </h1>
      <p className={`pb-8 pt-3 text-[15px] leading-[26px] text-[#6B5B8A] ${pop400}`}>
        The database didn&apos;t respond as expected. Nothing on the website has changed. Check your
        connection, then try again.
      </p>
      <button
        type="button"
        onClick={reset}
        className={`hover-btn h-11 cursor-pointer rounded-[10px] px-6 text-[13px] text-white base-purple-bg link-shadow ${bai700}`}
      >
        Try again
      </button>
    </div>
  );
}
