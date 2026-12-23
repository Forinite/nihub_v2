import Image from "next/image";
import Link from "next/link";
import type { ReactNode } from "react";
import { bai700, pop400 } from "@/components/fontAids/Fonts";
import DotGridBG from "@/components/homeSections/bg/DotGridBG";

/** Split screen for signing in, and for accounts without access. */
export default function AuthScreen({
  title,
  text,
  children,
}: {
  title: string;
  text: string;
  children: ReactNode;
}) {
  return (
    <main className="grid min-h-screen bg-white text-[#2B1043] lg:grid-cols-2">
      <div className="relative hidden overflow-hidden base-purple-bg lg:block">
        <div className="absolute inset-0 scale-[180%] opacity-15">
          <DotGridBG />
        </div>
        <div
          className="absolute inset-0"
          style={{
            background:
              "radial-gradient(60% 60% at 100% 100%, rgba(255, 178, 52, 0.18) 0%, rgba(255, 178, 52, 0) 100%)",
          }}
        />
        <div className="relative flex h-full flex-col justify-between p-14">
          <Link href="/" className="w-fit">
            <Image
              src="/assets/images/nihub-logo-light.png"
              alt="NIHUB website"
              width={186}
              height={42}
              priority
            />
          </Link>
          <p
            className={`max-w-[480px] text-[56px] uppercase leading-[62px] tracking-[-1px] text-white ${bai700}`}
          >
            We give <span className="clarity-text-gradient">clarity</span> to ideas
          </p>
        </div>
      </div>

      <div className="flex items-center justify-center px-6 py-16">
        <div className="w-full max-w-[400px]">
          <Image
            src="/assets/images/nihub-logo-dark.png"
            alt="NIHUB"
            width={160}
            height={36}
            className="mb-12 lg:hidden"
          />
          <h1 className={`text-[36px] uppercase leading-[45px] tracking-[-0.5px] ${bai700}`}>
            {title}
          </h1>
          <p className={`pb-9 pt-2 text-[15px] leading-[26px] text-[#6B5B8A] ${pop400}`}>{text}</p>
          {children}
        </div>
      </div>
    </main>
  );
}
