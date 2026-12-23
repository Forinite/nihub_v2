import Link from "next/link";
import { bai700, pop400 } from "@/components/fontAids/Fonts";

export default function AdminNotFound() {
  return (
    <div className="mx-auto max-w-[520px] px-6 py-32 text-center">
      <h1 className={`text-[32px] uppercase leading-10 tracking-[-0.5px] ${bai700}`}>
        Page not found
      </h1>
      <p className={`pb-8 pt-3 text-[15px] leading-[26px] text-[#6B5B8A] ${pop400}`}>
        There&apos;s no section at this address. Choose a page from the menu.
      </p>
      <Link
        href="/admin"
        className={`hover-btn inline-flex h-11 items-center rounded-[10px] px-6 text-[13px] text-white base-purple-bg link-shadow ${bai700}`}
      >
        Go to the overview
      </Link>
    </div>
  );
}
