import Footer from "@/components/Footer";
import { Bai_700, Pop_400 } from "@/components/fontAids/Fonts";
import Navbar from "@/components/Navbar";
import { LinkTemp1 } from "@/components/ui/LinkTemps";

export default function NotFound() {
  return (
    <>
      <Navbar />
      <main className="flex-grow bg-white px-6 pb-28 pt-44 text-center">
        <Bai_700
          text="Page not found"
          className="text-[40px] uppercase leading-[50px] tracking-[-0.5px] base-purple-text md:text-[56px] md:leading-[70px]"
        />
        <Pop_400
          text="The page may have moved, or the address may be mistyped."
          className="pb-8 pt-4 text-[16px] base-purple-text-100"
        />
        <LinkTemp1
          href="/"
          text="Go to the homepage"
          className="mx-auto w-fit rounded-[10px] px-6 py-3 text-[13px] text-white base-purple-bg link-shadow"
        />
      </main>
      <Footer />
    </>
  );
}
