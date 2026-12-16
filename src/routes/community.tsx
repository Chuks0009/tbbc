import { useSuspenseQuery } from "@tanstack/react-query";
import { createFileRoute } from "@tanstack/react-router";

import { PageHeader, SiteLayout } from "@/components/site/layout";
import { RouteError, RouteNotFound } from "@/components/site/route-states";
import { Community, FinalCta, Testimonials, WhyJoin } from "@/components/site/sections";
import { pageMeta, siteQuery } from "@/lib/site-query";

export const Route = createFileRoute("/community")({
  loader: ({ context }) => context.queryClient.ensureQueryData(siteQuery),
  head: () => pageMeta("Our Community — The Becoming Book Club", "Meet the TBBC community: readers growing together, one book at a time. See why members join and what they say."),
  component: Page,
  errorComponent: RouteError,
  notFoundComponent: RouteNotFound,
});

function Page() {
  const { data } = useSuspenseQuery(siteQuery);
  return (
    <SiteLayout>
      <PageHeader eyebrow="Community" title="Growing Together, One Book at a Time." text="A culture of learning, honest conversation and personal transformation." />
      <Community memberCount={data.settings["member_count"]?.trim() ?? ""} photos={data.media.filter((m) => m.kind === "photo" && m.image_url)} />
      <WhyJoin />
      <Testimonials testimonials={data.testimonials} />
      <FinalCta />
    </SiteLayout>
  );
}
