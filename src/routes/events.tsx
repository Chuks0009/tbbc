import { useSuspenseQuery } from "@tanstack/react-query";
import { createFileRoute } from "@tanstack/react-router";

import { PageHeader, SiteLayout } from "@/components/site/layout";
import { RouteError, RouteNotFound } from "@/components/site/route-states";
import { Events, FinalCta } from "@/components/site/sections";
import { pageMeta, siteQuery } from "@/lib/site-query";

export const Route = createFileRoute("/events")({
  loader: ({ context }) => context.queryClient.ensureQueryData(siteQuery),
  head: () => pageMeta("Events & Book Discussions — The Becoming Book Club", "Monthly book review sessions, virtual reading discussions, guest speakers and community events from The Becoming Book Club."),
  component: Page,
  errorComponent: RouteError,
  notFoundComponent: RouteNotFound,
});

function Page() {
  const { data } = useSuspenseQuery(siteQuery);
  return (
    <SiteLayout>
      <PageHeader eyebrow="Events" title="Great Books. Meaningful Conversations." text="Where the reading turns into conversation." />
      <Events events={data.events} />
      <FinalCta />
    </SiteLayout>
  );
}
