import { Link } from "@tanstack/react-router";
import {
  ArrowRight,
  BookOpen,
  BookOpenCheck,
  Brain,
  CalendarDays,
  Compass,
  Eye,
  Feather,
  Gem,
  Globe2,
  HeartHandshake,
  Lightbulb,
  MessagesSquare,
  MonitorPlay,
  PlayCircle,
  Quote,
  Sprout,
  Target,
  Users,
} from "lucide-react";
import type { ReactNode } from "react";

import aboutScene from "@/assets/scene-about.jpg.asset.json";
import chapterScene from "@/assets/scene-chapter.jpg.asset.json";
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from "@/components/ui/accordion";
import { Button } from "@/components/ui/button";
import { Carousel, CarouselContent, CarouselItem, CarouselNext, CarouselPrevious } from "@/components/ui/carousel";
import type { EventItem, Faq, MediaItem, Testimonial } from "@/lib/site.server";
import { cn } from "@/lib/utils";

import { useJoin } from "./join";
import { Reveal, SectionHeading, Tilt } from "./motion";

const shell = "mx-auto max-w-6xl px-6";

function EmptyState({ icon, title, text }: { icon: ReactNode; title: string; text: string }) {
  return (
    <Reveal className="mx-auto mt-12 max-w-xl rounded-3xl border border-dashed border-border bg-card/60 px-8 py-12 text-center">
      <div className="mx-auto grid size-14 place-items-center rounded-full bg-accent text-primary [&_svg]:size-6">{icon}</div>
      <h3 className="mt-5 text-2xl font-medium">{title}</h3>
      <p className="mt-2 text-muted-foreground">{text}</p>
    </Reveal>
  );
}

/* ───────────── About ───────────── */
export function About({ settings, full = false }: { settings: Record<string, string>; full?: boolean }) {
  const values = (settings["about_values"] ?? "").split("\n").map((v) => v.trim()).filter(Boolean);
  const cards = [
    { icon: <Feather />, title: "Our Story", text: settings["about_story"] },
    { icon: <Target />, title: "Our Mission", text: settings["about_mission"] },
    { icon: <Eye />, title: "Our Vision", text: settings["about_vision"] },
  ].filter((c) => c.text?.trim());
  return (
    <section id="about" className="py-24 sm:py-32">
      <div className={cn(shell, "grid items-center gap-14 lg:grid-cols-[0.9fr_1.1fr]")}>
        <Reveal className="relative mx-auto w-full max-w-md lg:max-w-none">
          <Tilt max={5} className="group">
            <img
              src={aboutScene.url}
              alt="An open book resting on a stack of green hardcover books beside a cup of tea"
              width={1152}
              height={1440}
              loading="lazy"
              className="aspect-[4/5] w-full rounded-[2.5rem] object-cover shadow-soft"
            />
          </Tilt>
          <div className="animate-float absolute -right-3 -bottom-6 max-w-[15rem] rounded-3xl bg-forest p-6 text-cream shadow-soft sm:-right-8">
            <Quote className="size-6 text-gold" />
            <p className="mt-3 font-display text-xl leading-snug">Personal growth begins with a willingness to learn.</p>
          </div>
        </Reveal>
        <div>
          <SectionHeading align="left" eyebrow="About TBBC" title="More Than a Book Club. A Journey of Becoming." />
          <Reveal delay={0.1} className="mt-6 space-y-4 text-lg leading-relaxed text-muted-foreground">
            <p>
              The Becoming Book Club is a community of intentional readers and lifelong learners who believe that
              personal growth begins with a willingness to learn.
            </p>
            <p>
              Through carefully selected books, meaningful discussions and shared experiences, we create an
              environment where individuals can challenge their thinking, develop new perspectives and translate
              knowledge into meaningful action.
            </p>
          </Reveal>
          {!full ? (
            <Reveal delay={0.2} className="mt-8">
              <Button asChild variant="brand" size="xl">
                <Link to="/about">
                  Discover our story <ArrowRight />
                </Link>
              </Button>
            </Reveal>
          ) : null}
        </div>
      </div>
      <div className={cn(shell, "mt-20 grid gap-5 md:grid-cols-2 lg:grid-cols-4")}>
        {cards.map((c, i) => (
          <Reveal key={c.title} delay={i * 0.08} className="h-full">
            <article className="h-full rounded-3xl border border-border bg-card p-7 shadow-soft transition-transform duration-300 hover:-translate-y-1.5">
              <div className="grid size-12 place-items-center rounded-2xl bg-accent text-primary [&_svg]:size-5">{c.icon}</div>
              <h3 className="mt-5 text-2xl font-medium">{c.title}</h3>
              <p className="mt-3 leading-relaxed text-muted-foreground">{c.text}</p>
            </article>
          </Reveal>
        ))}
        {values.length > 0 ? (
          <Reveal delay={0.24} className="h-full">
            <article className="h-full rounded-3xl bg-forest p-7 text-cream shadow-soft transition-transform duration-300 hover:-translate-y-1.5">
              <div className="grid size-12 place-items-center rounded-2xl bg-cream/10 text-gold [&_svg]:size-5">
                <Gem />
              </div>
              <h3 className="mt-5 text-2xl font-medium">Our Core Values</h3>
              <ul className="mt-4 space-y-2.5">
                {values.map((v) => (
                  <li key={v} className="flex items-center gap-3 text-cream/85">
                    <span className="size-1.5 rounded-full bg-gold" />
                    {v}
                  </li>
                ))}
              </ul>
            </article>
          </Reveal>
        ) : null}
      </div>
    </section>
  );
}

/* ───────────── Philosophy ───────────── */
const pillars = [
  { icon: <BookOpen />, name: "Read", text: "Discover knowledge, ideas and perspectives through carefully selected books." },
  { icon: <Lightbulb />, name: "Reflect", text: "Take time to understand, question and internalise what you learn." },
  { icon: <MessagesSquare />, name: "Discuss", text: "Share insights, exchange perspectives and learn from others." },
  { icon: <Sprout />, name: "Become", text: "Translate knowledge into action and experience meaningful personal growth." },
];

export function Philosophy() {
  return (
    <section className="relative isolate overflow-hidden bg-forest py-24 sm:py-32">
      <div aria-hidden className="absolute -top-32 left-1/2 -z-10 size-[38rem] -translate-x-1/2 rounded-full bg-teal/35 blur-3xl" />
      <div className={shell}>
        <SectionHeading tone="dark" eyebrow="Our Philosophy" title="Read. Reflect. Discuss. Become." />
        <div className="relative mt-16 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
          <div aria-hidden className="absolute top-14 right-[12%] left-[12%] hidden h-px bg-linear-to-r from-transparent via-gold/70 to-transparent lg:block" />
          {pillars.map((p, i) => (
            <Reveal key={p.name} delay={i * 0.1} className="h-full">
              <Tilt max={9} className="group h-full">
                <article className="relative h-full rounded-3xl border border-cream/15 bg-cream/[0.07] p-7 text-cream backdrop-blur-sm">
                  <div className="flex items-center justify-between">
                    <div className="grid size-14 place-items-center rounded-2xl bg-gold text-ink shadow-soft [&_svg]:size-6">{p.icon}</div>
                    <span className="font-display text-4xl text-cream/20">0{i + 1}</span>
                  </div>
                  <h3 className="mt-7 text-3xl font-medium tracking-wide uppercase">{p.name}</h3>
                  <p className="mt-3 leading-relaxed text-cream/75">{p.text}</p>
                </article>
              </Tilt>
            </Reveal>
          ))}
        </div>
      </div>
    </section>
  );
}

/* ───────────── Events ───────────── */
const statusStyle: Record<string, string> = {
  upcoming: "bg-primary text-primary-foreground",
  completed: "bg-secondary text-foreground",
  cancelled: "bg-destructive/10 text-destructive",
};

function formatWhen(iso: string | null) {
  if (!iso) return "Date to be announced";
  return new Intl.DateTimeFormat("en-GB", { dateStyle: "full", timeStyle: "short", timeZone: "Africa/Lagos" }).format(new Date(iso)) + " (WAT)";
}

export function Events({ events }: { events: EventItem[] }) {
  return (
    <section id="events" className="bg-secondary/60 py-24 sm:py-32">
      <div className={shell}>
        <SectionHeading
          eyebrow="Events & Book Discussions"
          title="Great Books. Meaningful Conversations."
          text="Monthly book review sessions, virtual reading discussions, guest speaker sessions, special community events and learning and development sessions."
        />
        {events.length === 0 ? (
          <EmptyState
            icon={<CalendarDays />}
            title="Our next gathering is being planned"
            text="New sessions will be announced here as soon as they are confirmed. Join the community to be the first to know."
          />
        ) : (
          <div className="mt-14 grid gap-6 md:grid-cols-2 lg:grid-cols-3">
            {events.map((e, i) => (
              <Reveal key={e.id} delay={(i % 3) * 0.08} className="h-full">
                <article className="flex h-full flex-col overflow-hidden rounded-3xl border border-border bg-card shadow-soft transition-transform duration-300 hover:-translate-y-1.5">
                  {e.image_url ? (
                    <img src={e.image_url} alt="" loading="lazy" className="aspect-[16/10] w-full object-cover" />
                  ) : (
                    <div className="grid aspect-[16/10] w-full place-items-center bg-forest text-gold">
                      <BookOpenCheck className="size-10" />
                    </div>
                  )}
                  <div className="flex flex-1 flex-col p-6">
                    <span className={cn("w-fit rounded-full px-3 py-1 text-xs font-semibold capitalize", statusStyle[e.status])}>{e.status}</span>
                    <h3 className="mt-4 text-2xl leading-snug font-medium">{e.title}</h3>
                    {e.description ? <p className="mt-2 leading-relaxed text-muted-foreground">{e.description}</p> : null}
                    <dl className="mt-5 space-y-2 text-sm text-foreground">
                      <div className="flex gap-2">
                        <CalendarDays className="mt-0.5 size-4 shrink-0 text-gold" />
                        <dd>{formatWhen(e.starts_at)}</dd>
                      </div>
                      {e.platform ? (
                        <div className="flex gap-2">
                          <MonitorPlay className="mt-0.5 size-4 shrink-0 text-gold" />
                          <dd>{e.platform}</dd>
                        </div>
                      ) : null}
                    </dl>
                    {e.status === "upcoming" && e.registration_url ? (
                      <Button asChild variant="brand" className="mt-6 h-11 w-fit px-6">
                        <a href={e.registration_url} target="_blank" rel="noreferrer">
                          Register <ArrowRight />
                        </a>
                      </Button>
                    ) : null}
                  </div>
                </article>
              </Reveal>
            ))}
          </div>
        )}
      </div>
    </section>
  );
}

/* ───────────── Community + Why join ───────────── */
const benefits = [
  { icon: <BookOpen />, title: "Build a consistent reading habit", text: "One book a month, read alongside people who keep you going." },
  { icon: <Brain />, title: "Develop critical thinking", text: "Question ideas, test assumptions and sharpen how you reason." },
  { icon: <MessagesSquare />, title: "Improve communication and expression", text: "Practise putting your thoughts into words in every discussion." },
  { icon: <Compass />, title: "Gain new perspectives", text: "See familiar subjects from angles you had not considered." },
  { icon: <Globe2 />, title: "Learn from different experiences", text: "Hear how others apply the same book to very different lives." },
  { icon: <HeartHandshake />, title: "Build meaningful relationships", text: "Connect with people who care about growth as much as you do." },
  { icon: <Sprout />, title: "Become more intentional about personal development", text: "Turn what you read into deliberate, practical next steps." },
];

export function Community({ memberCount, photos }: { memberCount: string; photos: MediaItem[] }) {
  return (
    <section id="community" className="py-24 sm:py-32">
      <div className={cn(shell, "grid items-center gap-12 lg:grid-cols-2")}>
        <div>
          <SectionHeading align="left" eyebrow="Our Community" title="Growing Together, One Book at a Time." />
          <Reveal delay={0.1} className="mt-6 space-y-4 text-lg leading-relaxed text-muted-foreground">
            <p>
              TBBC is a culture of learning and personal transformation. We read with intention, we talk honestly
              about what we are learning, and we hold one another to the practice of becoming better.
            </p>
          </Reveal>
        </div>
        <Reveal delay={0.15}>
          <div className="grid gap-5 sm:grid-cols-2">
            {memberCount ? (
              <div className="rounded-3xl bg-forest p-8 text-cream shadow-soft">
                <Users className="size-7 text-gold" />
                <p className="mt-6 font-display text-6xl font-medium">{memberCount}</p>
                <p className="mt-2 text-cream/75">members reading, reflecting and growing together</p>
              </div>
            ) : null}
            <div className="rounded-3xl border border-border bg-card p-8 shadow-soft">
              <BookOpenCheck className="size-7 text-gold" />
              <p className="mt-6 font-display text-6xl font-medium">12</p>
              <p className="mt-2 text-muted-foreground">carefully selected books, read and discussed every year</p>
            </div>
          </div>
        </Reveal>
      </div>
      {photos.length > 0 ? (
        <div className={cn(shell, "mt-16 grid grid-cols-2 gap-4 md:grid-cols-4")}>
          {photos.slice(0, 8).map((p, i) => (
            <Reveal key={p.id} delay={(i % 4) * 0.06}>
              <figure>
                <img src={p.image_url ?? ""} alt={p.title} loading="lazy" className="aspect-square w-full rounded-3xl object-cover shadow-soft" />
                <figcaption className="mt-2 text-sm text-muted-foreground">{p.title}</figcaption>
              </figure>
            </Reveal>
          ))}
        </div>
      ) : null}
    </section>
  );
}

export function WhyJoin() {
  const { openJoin } = useJoin();
  return (
    <section className="bg-secondary/60 py-24 sm:py-32">
      <div className={shell}>
        <SectionHeading eyebrow="Why Join TBBC?" title="What becoming looks like, month after month." />
        <div className="mt-14 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
          {benefits.map((b, i) => (
            <Reveal key={b.title} delay={(i % 4) * 0.07} className="h-full">
              <article className="group h-full rounded-3xl border border-border bg-card p-6 transition-all duration-300 hover:-translate-y-1.5 hover:shadow-soft">
                <div className="grid size-12 place-items-center rounded-2xl bg-accent text-primary transition-colors group-hover:bg-primary group-hover:text-primary-foreground [&_svg]:size-5">
                  {b.icon}
                </div>
                <h3 className="mt-5 font-sans text-lg leading-snug font-semibold tracking-normal">{b.title}</h3>
                <p className="mt-2 text-sm leading-relaxed text-muted-foreground">{b.text}</p>
              </article>
            </Reveal>
          ))}
          <Reveal delay={0.21} className="h-full">
            <article className="flex h-full flex-col justify-between rounded-3xl bg-gold p-6 text-ink">
              <h3 className="text-2xl leading-tight font-medium">Ready to begin your own journey of becoming?</h3>
              <Button variant="ink" className="mt-6 h-11 w-fit px-6" onClick={openJoin}>
                Join TBBC <ArrowRight />
              </Button>
            </article>
          </Reveal>
        </div>
      </div>
    </section>
  );
}

/* ───────────── Media ───────────── */
function youtubeId(url: string | null) {
  if (!url) return null;
  const m = /(?:youtu\.be\/|v=|embed\/|shorts\/|live\/)([\w-]{11})/.exec(url);
  return m?.[1] ?? null;
}

export function Media({ media }: { media: MediaItem[] }) {
  const items = media.filter((m) => m.kind !== "photo");
  return (
    <section id="media" className="py-24 sm:py-32">
      <div className={shell}>
        <SectionHeading
          eyebrow="Media & Resources"
          title="Knowledge Worth Sharing."
          text="Book discussions, review sessions, reading reflections and learning resources from the TBBC community."
        />
        {items.length === 0 ? (
          <EmptyState
            icon={<PlayCircle />}
            title="Our library of conversations is on its way"
            text="Recorded book discussions, reflections and resources will be shared here as they are published."
          />
        ) : (
          <div className="mt-14 grid gap-6 md:grid-cols-2 lg:grid-cols-3">
            {items.map((m, i) => {
              const yt = youtubeId(m.youtube_url);
              return (
                <Reveal key={m.id} delay={(i % 3) * 0.08} className="h-full">
                  <article className="flex h-full flex-col overflow-hidden rounded-3xl border border-border bg-card shadow-soft">
                    {yt ? (
                      <iframe
                        src={`https://www.youtube-nocookie.com/embed/${yt}`}
                        title={m.title}
                        loading="lazy"
                        allow="accelerometer; encrypted-media; picture-in-picture"
                        allowFullScreen
                        className="aspect-video w-full"
                      />
                    ) : m.image_url ? (
                      <img src={m.image_url} alt="" loading="lazy" className="aspect-video w-full object-cover" />
                    ) : null}
                    <div className="flex flex-1 flex-col p-6">
                      <p className="eyebrow text-gold">{m.kind === "video" ? "Book discussion" : "Article"}</p>
                      <h3 className="mt-3 text-xl leading-snug font-medium">{m.title}</h3>
                      {m.description ? <p className="mt-2 text-sm leading-relaxed text-muted-foreground">{m.description}</p> : null}
                      {m.link_url ? (
                        <a href={m.link_url} target="_blank" rel="noreferrer" className="mt-4 inline-flex items-center gap-1.5 text-sm font-semibold text-primary hover:underline">
                          Read more <ArrowRight className="size-4" />
                        </a>
                      ) : null}
                    </div>
                  </article>
                </Reveal>
              );
            })}
          </div>
        )}
      </div>
    </section>
  );
}

/* ───────────── Testimonials ───────────── */
export function Testimonials({ testimonials }: { testimonials: Testimonial[] }) {
  return (
    <section className="bg-forest py-24 sm:py-32">
      <div className={shell}>
        <SectionHeading tone="dark" eyebrow="Testimonials" title="What Our Members Are Saying." />
        {testimonials.length === 0 ? (
          <Reveal className="mx-auto mt-12 max-w-xl rounded-3xl border border-dashed border-cream/25 px-8 py-12 text-center text-cream">
            <Quote className="mx-auto size-8 text-gold" />
            <p className="mt-4 font-display text-2xl">Member stories are being gathered.</p>
            <p className="mt-2 text-cream/70">Reflections from our readers will be shared here in their own words.</p>
          </Reveal>
        ) : (
          <Reveal className="mx-auto mt-14 max-w-4xl px-12">
            <Carousel opts={{ loop: testimonials.length > 1 }} aria-label="Member testimonials">
              <CarouselContent>
                {testimonials.map((t) => (
                  <CarouselItem key={t.id}>
                    <figure className="rounded-3xl bg-cream p-8 text-center text-ink sm:p-12">
                      <Quote className="mx-auto size-8 text-gold" />
                      <blockquote className="mt-5 font-display text-2xl leading-snug sm:text-3xl">“{t.quote}”</blockquote>
                      <figcaption className="mt-6 text-sm">
                        <span className="font-semibold">{t.name}</span>
                        {t.role ? <span className="text-muted-foreground"> · {t.role}</span> : null}
                      </figcaption>
                    </figure>
                  </CarouselItem>
                ))}
              </CarouselContent>
              {testimonials.length > 1 ? (
                <>
                  <CarouselPrevious className="border-cream/30 bg-cream/10 text-cream hover:bg-cream hover:text-ink" />
                  <CarouselNext className="border-cream/30 bg-cream/10 text-cream hover:bg-cream hover:text-ink" />
                </>
              ) : null}
            </Carousel>
          </Reveal>
        )}
      </div>
    </section>
  );
}

/* ───────────── FAQ ───────────── */
export function FaqSection({ faqs }: { faqs: Faq[] }) {
  if (faqs.length === 0) return null;
  return (
    <section id="faq" className="py-24 sm:py-32">
      <div className={cn(shell, "grid gap-12 lg:grid-cols-[0.8fr_1.2fr]")}>
        <SectionHeading align="left" eyebrow="Questions" title="Frequently Asked Questions" text="Everything you need to know before you join us." />
        <Reveal delay={0.1}>
          <Accordion type="single" collapsible className="space-y-3">
            {faqs.map((f) => (
              <AccordionItem key={f.id} value={f.id} className="rounded-2xl border border-border bg-card px-6">
                <AccordionTrigger className="py-5 text-left font-display text-xl font-medium hover:no-underline">{f.question}</AccordionTrigger>
                <AccordionContent className="pb-5 text-base leading-relaxed text-muted-foreground">{f.answer}</AccordionContent>
              </AccordionItem>
            ))}
          </Accordion>
        </Reveal>
      </div>
    </section>
  );
}

/* ───────────── Final call to action ───────────── */
export function FinalCta() {
  const { openJoin } = useJoin();
  return (
    <section className="px-4 pb-6 sm:px-6">
      <div className="relative isolate mx-auto max-w-7xl overflow-hidden rounded-[2.5rem] bg-forest">
        <img
          src={chapterScene.url}
          alt=""
          width={1792}
          height={1008}
          loading="lazy"
          className="absolute inset-0 -z-10 size-full object-cover object-right"
        />
        <div aria-hidden className="absolute inset-0 -z-10 bg-linear-to-r from-forest via-forest/70 to-transparent" />
        <Reveal className="max-w-2xl px-8 py-24 text-cream sm:px-16 sm:py-32">
          <p className="eyebrow text-gold-soft">Become a member</p>
          <h2 className="mt-4 text-5xl leading-[1.05] font-medium text-balance sm:text-6xl">Your Next Chapter Begins Here.</h2>
          <p className="mt-6 text-lg leading-relaxed text-cream/80">
            Growth is intentional. Becoming is a journey. Take the next step and join a community that believes in
            the power of knowledge, conversations and continuous improvement.
          </p>
          <div className="mt-9 flex flex-wrap gap-3">
            <Button variant="gold" size="xl" onClick={openJoin}>
              Become a Member <ArrowRight />
            </Button>
            <Button asChild variant="glass" size="xl">
              <Link to="/reading-journey">Explore Our Books</Link>
            </Button>
          </div>
        </Reveal>
      </div>
    </section>
  );
}
