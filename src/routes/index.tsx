import { useSuspenseQuery } from "@tanstack/react-query";
import { createFileRoute } from "@tanstack/react-router";
import { useState } from "react";

import { Hero } from "@/components/site/hero";
import { Journey } from "@/components/site/journey";
import { SiteLayout } from "@/components/site/layout";
import { RouteError, RouteNotFound } from "@/components/site/route-states";
import { About, Community, Events, FaqSection, FinalCta, Media, Philosophy, Testimonials, WhyJoin } from "@/components/site/sections";
import { pageMeta, siteQuery } from "@/lib/site-query";

export const Route = createFileRoute("/")({
  loader: ({ context }) => context.queryClient.ensureQueryData(siteQuery),
  head: () =>
    pageMeta(
      "The Becoming Book Club (TBBC) — Read. Reflect. Discuss. Become.",
      "Join The Becoming Book Club, a personal development reading community. 12 books, 12 months, a year of growth through reading, reflection and conversation.",
    ),
  component: Index,
  errorComponent: RouteError,
  notFoundComponent: RouteNotFound,
});

function Index() {
  const { data } = useSuspenseQuery(siteQuery);
  const [year, setYear] = useState(2027);
  const memberCount = data.settings["member_count"]?.trim() ?? "";
  return (
    <SiteLayout>
      <Hero books={data.books.filter((b) => b.year === 2027)} memberCount={memberCount} />
      <About settings={data.settings} />
      <Philosophy />
      <Journey books={data.books} year={year} onYearChange={setYear} />
      <Events events={data.events} />
      <Community memberCount={memberCount} photos={data.media.filter((m) => m.kind === "photo" && m.image_url)} />
      <WhyJoin />
      <Media media={data.media} />
      <Testimonials testimonials={data.testimonials} />
      <FaqSection faqs={data.faqs} />
      <FinalCta />
    </SiteLayout>
  );
}
