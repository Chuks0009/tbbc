import type { Book } from "@/lib/site.server";

import { ReadingCollection } from "./books";
import { CoverShelf } from "./hero";
import { SectionHeading } from "./motion";

export function Journey({
  books,
  year,
  onYearChange,
  heading = true,
}: {
  books: Book[];
  year: number;
  onYearChange: (year: number) => void;
  heading?: boolean;
}) {
  return (
    <section id="reading-journey" className="py-24 sm:py-32">
      {heading ? (
        <div className="mx-auto max-w-6xl px-6">
          <SectionHeading
            eyebrow="Our Reading Journey"
            title="One Year. Twelve Books. Endless Possibilities."
            text="Every year, we curate a collection of books designed to challenge our thinking, expand our knowledge and inspire intentional growth."
          />
        </div>
      ) : null}
      <CoverShelf books={books.filter((b) => b.year === year)} />
      <div className="mx-auto mt-6 max-w-6xl px-6">
        <ReadingCollection books={books} year={year} onYearChange={onYearChange} />
      </div>
    </section>
  );
}
