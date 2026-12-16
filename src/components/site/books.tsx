import { ArrowUpRight } from "lucide-react";
import { useMemo, useState } from "react";

import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogDescription, DialogTitle } from "@/components/ui/dialog";
import type { Book } from "@/lib/site.server";
import { cn } from "@/lib/utils";

import { useJoin } from "./join";
import { Reveal, Tilt } from "./motion";

export const pad = (n: number) => String(n).padStart(2, "0");

export function BookCover({ book, className, eager }: { book: Book; className?: string; eager?: boolean }) {
  if (book.cover_url) {
    return (
      <img
        src={book.cover_url}
        alt={`Cover of ${book.title}${book.author ? ` by ${book.author}` : ""}`}
        width={330}
        height={500}
        loading={eager ? "eager" : "lazy"}
        className={cn("aspect-[2/3] w-full rounded-md object-cover shadow-book", className)}
      />
    );
  }
  // No verified cover yet: a plain title panel, never a made-up cover.
  return (
    <div
      className={cn(
        "flex aspect-[2/3] w-full flex-col justify-between rounded-md border border-gold/40 bg-forest p-5 text-cream shadow-book",
        className,
      )}
    >
      <span className="eyebrow text-gold-soft">TBBC {book.year}</span>
      <span className="font-display text-xl leading-tight">{book.title}</span>
      <span className="text-xs text-cream/60">Cover image to be added</span>
    </div>
  );
}

function BookCard({ book, onOpen, index }: { book: Book; onOpen: () => void; index: number }) {
  return (
    <Reveal delay={(index % 4) * 0.06} className="h-full">
      <article className="group flex h-full flex-col">
        <button
          type="button"
          onClick={onOpen}
          aria-label={`View details for ${book.title}`}
          className="relative block rounded-2xl bg-secondary/70 px-7 pt-8 pb-7 text-left transition-colors hover:bg-accent/70 focus-visible:ring-2 focus-visible:ring-ring focus-visible:outline-hidden"
        >
          <span className="absolute top-3 left-4 font-display text-sm font-semibold text-gold">{pad(book.number)}</span>
          <Tilt>
            <BookCover book={book} />
          </Tilt>
        </button>
        <div className="flex flex-1 flex-col px-1 pt-4">
          {book.category ? <p className="text-[0.7rem] font-semibold tracking-wider text-teal uppercase">{book.category}</p> : null}
          <h3 className="mt-1.5 text-xl leading-snug font-medium">{book.title}</h3>
          {book.author ? <p className="mt-1 text-sm text-muted-foreground">{book.author}</p> : null}
          <div className="mt-auto pt-4">
            <Button variant="soft" size="sm" className="h-9 px-4" onClick={onOpen}>
              View Book Details <ArrowUpRight />
            </Button>
          </div>
        </div>
      </article>
    </Reveal>
  );
}

function BookDetails({ book, onClose }: { book: Book; onClose: () => void }) {
  const { openJoin } = useJoin();
  return (
    <div className="grid gap-8 p-7 sm:grid-cols-[220px_1fr] sm:p-9">
      <div className="mx-auto w-44 sm:w-full">
        <BookCover book={book} eager />
      </div>
      <div>
        <p className="eyebrow text-gold">
          {book.year} Reading Collection · Book {pad(book.number)}
        </p>
        <DialogTitle className="mt-3 font-display text-3xl leading-tight font-medium">{book.title}</DialogTitle>
        {book.subtitle ? <p className="mt-2 text-lg text-muted-foreground">{book.subtitle}</p> : null}
        <DialogDescription asChild>
          <dl className="mt-6 space-y-3 text-sm text-foreground">
            {book.author ? (
              <div className="flex gap-3">
                <dt className="w-24 shrink-0 text-muted-foreground">Author</dt>
                <dd className="font-medium">{book.author}</dd>
              </div>
            ) : null}
            {book.category ? (
              <div className="flex gap-3">
                <dt className="w-24 shrink-0 text-muted-foreground">Category</dt>
                <dd className="font-medium">{book.category}</dd>
              </div>
            ) : null}
            <div className="flex gap-3">
              <dt className="w-24 shrink-0 text-muted-foreground">Reading month</dt>
              <dd className="font-medium">{book.month?.trim() || "To be announced"}</dd>
            </div>
          </dl>
        </DialogDescription>
        {book.description ? <p className="mt-5 leading-relaxed text-muted-foreground">{book.description}</p> : null}
        <div className="mt-7 flex flex-wrap gap-3">
          <Button
            variant="brand"
            size="lg"
            onClick={() => {
              onClose();
              openJoin();
            }}
          >
            Read it with us
          </Button>
          <Button variant="soft" size="lg" onClick={onClose}>
            Close
          </Button>
        </div>
      </div>
    </div>
  );
}

export function ReadingCollection({
  books,
  year,
  onYearChange,
}: {
  books: Book[];
  year: number;
  onYearChange: (year: number) => void;
}) {
  const [openId, setOpenId] = useState<string | null>(null);
  const years = useMemo(() => [...new Set(books.map((b) => b.year))].sort((a, b) => b - a), [books]);
  const active = years.includes(year) ? year : (years[0] ?? year);
  const list = books.filter((b) => b.year === active);
  const groups = useMemo(() => {
    const out: { name: string | null; items: Book[] }[] = [];
    for (const b of list) {
      const last = out[out.length - 1];
      if (last && last.name === b.collection_group) last.items.push(b);
      else out.push({ name: b.collection_group, items: [b] });
    }
    return out;
  }, [list]);
  const opened = books.find((b) => b.id === openId) ?? null;

  return (
    <div>
      <div role="tablist" aria-label="Reading year" className="mx-auto flex w-fit gap-1 rounded-full border border-border bg-card p-1.5 shadow-soft">
        {years.map((y) => (
          <button
            key={y}
            role="tab"
            type="button"
            aria-selected={y === active}
            onClick={() => onYearChange(y)}
            className={cn(
              "rounded-full px-5 py-2.5 text-sm font-semibold transition-colors",
              y === active ? "bg-primary text-primary-foreground" : "text-muted-foreground hover:text-foreground",
            )}
          >
            {y} Reading Collection
          </button>
        ))}
      </div>

      {active === 2027 ? (
        <Reveal className="mx-auto mt-10 max-w-3xl rounded-3xl bg-forest px-6 py-7 text-center text-cream">
          <p className="eyebrow text-gold-soft">2027 Book Club Reading List</p>
          <p className="mt-3 font-display text-2xl sm:text-3xl">12 Books | 12 Months | A Year of Growth</p>
        </Reveal>
      ) : null}

      {list.length === 0 ? (
        <p className="mt-12 text-center text-muted-foreground">This collection will be published soon.</p>
      ) : null}

      {groups.map((g, gi) => (
        <div key={g.name ?? gi} className="mt-12">
          {g.name ? (
            <div className="mb-7 flex items-center gap-4">
              <h3 className="font-sans text-sm font-bold tracking-[0.18em] text-foreground uppercase">{g.name}</h3>
              <span className="h-px flex-1 bg-border" />
            </div>
          ) : null}
          <div className="grid grid-cols-2 gap-x-5 gap-y-10 md:grid-cols-3 lg:grid-cols-4">
            {g.items.map((b, i) => (
              <BookCard key={b.id} book={b} index={i} onOpen={() => setOpenId(b.id)} />
            ))}
          </div>
        </div>
      ))}

      <Dialog open={opened !== null} onOpenChange={(o) => !o && setOpenId(null)}>
        <DialogContent className="max-h-[92svh] overflow-y-auto rounded-3xl bg-card p-0 sm:max-w-2xl">
          {opened ? <BookDetails book={opened} onClose={() => setOpenId(null)} /> : null}
        </DialogContent>
      </Dialog>
    </div>
  );
}
