import { useSuspenseQuery } from "@tanstack/react-query";
import { createFileRoute } from "@tanstack/react-router";

import { Journey } from "@/components/site/journey";
import { PageHeader, SiteLayout } from "@/components/site/layout";
import { RouteError, RouteNotFound } from "@/components/site/route-states";
import { FinalCta } from "@/components/site/sections";
import { pageMeta, siteQuery } from "@/lib/site-query";

export const Route = createFileRoute("/reading-journey")({
  validateSearch: (search: Record<string, unknown>): { year?: number } => {
    const year = Number(search["year"]);
    return Number.isInteger(year) && year > 2000 && year < 2100 ? { year } : {};
  },
  loader: ({ context }) => context.queryClient.ensureQueryData(siteQuery),
  head: () =>
    pageMeta(
      "Reading Journey — The Becoming Book Club 2027 & 2026 Book Lists",
      "One year, twelve books, endless possibilities. Browse the official TBBC 2027 reading list and the 2026 reading collection.",
    ),
  component: Page,
  errorComponent: RouteError,
  notFoundComponent: RouteNotFound,
});

function Page() {
  const { data } = useSuspenseQuery(siteQuery);
  const { year } = Route.useSearch();
  const navigate = Route.useNavigate();
  return (
    <SiteLayout>
      <PageHeader
        eyebrow="Our Reading Journey"
        title="One Year. Twelve Books. Endless Possibilities."
        text="Every year, we curate a collection of books designed to challenge our thinking, expand our knowledge and inspire intentional growth."
      />
      <Journey
        heading={false}
        books={data.books}
        year={year ?? 2027}
        onYearChange={(y) => navigate({ to: ".", search: { year: y }, resetScroll: false })}
      />
      <FinalCta />
    </SiteLayout>
  );
}
