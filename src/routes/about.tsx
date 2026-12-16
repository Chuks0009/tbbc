import { useSuspenseQuery } from "@tanstack/react-query";
import { createFileRoute } from "@tanstack/react-router";

import { PageHeader, SiteLayout } from "@/components/site/layout";
import { RouteError, RouteNotFound } from "@/components/site/route-states";
import { About, FinalCta, Philosophy } from "@/components/site/sections";
import { pageMeta, siteQuery } from "@/lib/site-query";

export const Route = createFileRoute("/about")({
  loader: ({ context }) => context.queryClient.ensureQueryData(siteQuery),
  head: () => pageMeta("About Us — The Becoming Book Club", "Our story, mission, vision and core values: a community of intentional readers and lifelong learners on a journey of becoming."),
  component: Page,
  errorComponent: RouteError,
  notFoundComponent: RouteNotFound,
});

function Page() {
  const { data } = useSuspenseQuery(siteQuery);
  return (
    <SiteLayout>
      <PageHeader eyebrow="About Us" title="A community built around becoming." text="Who we are, what we believe and why we read together." />
      <About settings={data.settings} full />
      <Philosophy />
      <FinalCta />
    </SiteLayout>
  );
}
