import { useSuspenseQuery } from "@tanstack/react-query";
import { createFileRoute } from "@tanstack/react-router";

import { PageHeader, SiteLayout } from "@/components/site/layout";
import { RouteError, RouteNotFound } from "@/components/site/route-states";
import { FinalCta, Media } from "@/components/site/sections";
import { pageMeta, siteQuery } from "@/lib/site-query";

export const Route = createFileRoute("/media")({
  loader: ({ context }) => context.queryClient.ensureQueryData(siteQuery),
  head: () => pageMeta("Media & Resources — The Becoming Book Club", "Book discussions, review sessions, reading reflections and learning resources from The Becoming Book Club."),
  component: Page,
  errorComponent: RouteError,
  notFoundComponent: RouteNotFound,
});

function Page() {
  const { data } = useSuspenseQuery(siteQuery);
  return (
    <SiteLayout>
      <PageHeader eyebrow="Media" title="Knowledge Worth Sharing." text="Watch, read and revisit conversations from the TBBC community." />
      <Media media={data.media} />
      <FinalCta />
    </SiteLayout>
  );
}
