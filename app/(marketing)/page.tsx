import type { Metadata } from "next";
import { JsonLd } from "@/components/JsonLd";
import { StickyCta } from "@/components/home/StickyCta";
import { EventsSection } from "@/components/sections/EventsSection";
import { FaqSection } from "@/components/sections/FaqSection";
import { About, Band, Contact, HomeHero, Logos, Services, Steps, Stories, StudentCard } from "@/components/bl/Home";
import { getPage } from "@/lib/content";

export const metadata: Metadata = {
  title: { absolute: "IvyIn: College consulting, from students who just went through it" },
  description:
    "Private, one-on-one college application help from advisors who recently went through the process. Essays, applications, testing, activities and deadlines in one private place.",
  alternates: { canonical: "/" },
};

export default async function Home({
  searchParams,
}: {
  searchParams: Promise<{ month?: string; sent?: string; error?: string }>;
}) {
  const sp = await searchParams;
  return (
    <>
      {/* Smooth scrolling for the menu links, off when the visitor prefers reduced motion. */}
      <style href="smooth-scroll" precedence="default">{`@media (prefers-reduced-motion: no-preference){html{scroll-behavior:smooth}}`}</style>
      <JsonLd
        data={{
          "@context": "https://schema.org",
          "@type": "Organization",
          name: "IvyIn",
          url: process.env.NEXT_PUBLIC_SITE_URL ?? "https://ivy-in.com",
          logo: `${process.env.NEXT_PUBLIC_SITE_URL ?? "https://ivy-in.com"}/brand/logo-header.jpg`,
          description: "America's Premier College Consulting Group. Private, one-on-one college application help from advisors who recently went through the process.",
        }}
      />
      <HomeHero c={await getPage("home")} />
      <Band />
      <StudentCard />
      <Logos />
      <Steps />
      <div style={{ height: 64 }} />
      <Services />
      <About />
      <Stories />
      <EventsSection monthParam={sp.month} />
      <FaqSection />
      <StickyCta />
      <Contact />
    </>
  );
}
