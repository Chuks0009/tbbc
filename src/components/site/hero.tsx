import { Link } from "@tanstack/react-router";
import { motion, useMotionValue, useReducedMotion, useScroll, useSpring, useTransform } from "motion/react";
import { ArrowRight } from "lucide-react";
import { useRef, type PointerEvent } from "react";

import heroScene from "@/assets/scene-hero.jpg.asset.json";
import { Button } from "@/components/ui/button";
import type { Book } from "@/lib/site.server";

import { BookCover } from "./books";
import { useJoin } from "./join";

const pillars = ["Read", "Reflect", "Discuss", "Become"];
const ease = [0.22, 1, 0.36, 1] as const;

export function Hero({ books, memberCount }: { books: Book[]; memberCount: string }) {
  const { openJoin } = useJoin();
  const reduce = useReducedMotion();
  const ref = useRef<HTMLElement>(null);
  const mx = useMotionValue(0);
  const my = useMotionValue(0);
  const sx = useSpring(mx, { stiffness: 60, damping: 18 });
  const sy = useSpring(my, { stiffness: 60, damping: 18 });
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start start", "end start"] });
  const sceneY = useTransform(scrollYProgress, [0, 1], ["0%", "12%"]);
  const sceneX = useTransform(sx, [-1, 1], [14, -14]);
  const sceneMy = useTransform(sy, [-1, 1], [10, -10]);
  const cardRy = useTransform(sx, [-1, 1], [-22, -6]);
  const cardRx = useTransform(sy, [-1, 1], [14, 2]);
  const cardX = useTransform(sx, [-1, 1], [-18, 18]);
  const chipsX = useTransform(sx, [-1, 1], [-28, 28]);

  function onMove(e: PointerEvent<HTMLElement>) {
    if (reduce || e.pointerType === "touch") return;
    const r = e.currentTarget.getBoundingClientRect();
    mx.set(((e.clientX - r.left) / r.width) * 2 - 1);
    my.set(((e.clientY - r.top) / r.height) * 2 - 1);
  }

  const fan = books.filter((b) => b.cover_url).slice(0, 3);
  const item = (i: number) => ({
    initial: reduce ? false : ({ opacity: 0, y: 26 } as const),
    animate: { opacity: 1, y: 0 },
    transition: { duration: 0.8, delay: 0.15 + i * 0.1, ease },
  });

  return (
    <section ref={ref} onPointerMove={onMove} className="relative isolate overflow-hidden lg:min-h-[100svh]">
      {/* 3D scene: full-bleed behind the copy on desktop, a rounded panel under it on phones */}
      <motion.div
        style={reduce ? {} : { y: sceneY }}
        className="absolute inset-x-4 bottom-4 -z-10 h-[46svh] overflow-hidden rounded-[2rem] lg:inset-0 lg:h-auto lg:rounded-none"
      >
        <motion.img
          src={heroScene.url}
          alt="A sunlit reading pavilion with an open book and a stack of green hardcovers"
          width={1536}
          height={960}
          fetchPriority="high"
          style={reduce ? {} : { x: sceneX, y: sceneMy }}
          className="size-full scale-[1.06] object-cover object-[78%_50%] lg:object-center"
        />
        <div aria-hidden className="absolute inset-0 hidden bg-linear-to-r from-background/85 via-background/35 to-transparent lg:block" />
      </motion.div>

      <div className="mx-auto grid max-w-6xl gap-10 px-6 pt-32 pb-[calc(46svh+3rem)] sm:pt-40 lg:min-h-[100svh] lg:grid-cols-[1.05fr_1fr] lg:items-center lg:pt-32 lg:pb-24">
        <div>
          <motion.p {...item(0)} className="eyebrow text-primary">
            Read. Reflect. Discuss. Become.
          </motion.p>
          <motion.h1
            {...item(1)}
            className="mt-6 text-[2.9rem] leading-[1.02] font-medium text-balance text-foreground sm:text-6xl xl:text-7xl"
          >
            Become More Than You Were <em className="text-primary">Yesterday.</em>
          </motion.h1>
          <motion.p {...item(2)} className="mt-6 max-w-xl text-lg leading-relaxed text-muted-foreground">
            At The Becoming Book Club, we believe that every book holds the potential to transform a mind, shape a
            perspective and inspire a better life. Join a community committed to reading, learning, growing and
            becoming.
          </motion.p>
          <motion.div {...item(3)} className="mt-9 flex flex-wrap gap-3">
            <Button variant="brand" size="xl" onClick={openJoin}>
              Join Our Community <ArrowRight />
            </Button>
            <Button asChild variant="soft" size="xl">
              <Link to="/reading-journey">Explore Our Reading Journey</Link>
            </Button>
          </motion.div>
          <motion.dl {...item(4)} className="mt-12 flex gap-8 divide-x divide-border">
            {[
              ...(memberCount ? [{ k: memberCount, v: "Members growing together" }] : []),
              { k: "12", v: "Books every year" },
              { k: "12", v: "Months of growth" },
            ].map((s, i) => (
              <div key={s.v} className={i > 0 ? "pl-8" : ""}>
                <dt className="font-display text-3xl font-semibold text-foreground">{s.k}</dt>
                <dd className="mt-1 text-sm text-muted-foreground">{s.v}</dd>
              </div>
            ))}
          </motion.dl>
        </div>

        {/* Floating 3D layer over the scene */}
        <div className="pointer-events-none relative hidden h-full min-h-[560px] [perspective:1200px] lg:block" aria-hidden>
          <motion.div
            style={reduce ? {} : { x: chipsX }}
            className="absolute top-16 right-0 flex flex-col gap-2.5 [transform:rotateX(18deg)_rotateY(-24deg)_rotateZ(3deg)] preserve-3d"
          >
            {pillars.map((p, i) => (
              <motion.span
                key={p}
                initial={reduce ? false : { opacity: 0, x: 40 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ duration: 0.7, delay: 0.7 + i * 0.12, ease }}
                className="rounded-full border border-white/70 bg-white/80 px-6 py-2.5 font-display text-lg text-foreground shadow-soft backdrop-blur-md"
                style={{ marginLeft: i * 10 }}
              >
                {p}
                <span className="text-gold">.</span>
              </motion.span>
            ))}
          </motion.div>

          {fan.length === 3 ? (
            <motion.div
              initial={reduce ? false : { opacity: 0, y: 60 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 1, delay: 0.9, ease }}
              style={reduce ? {} : { rotateY: cardRy, rotateX: cardRx, x: cardX }}
              className="absolute bottom-6 left-0 w-[19rem] rounded-3xl border border-white/70 bg-white/75 p-5 shadow-soft backdrop-blur-xl preserve-3d"
            >
              <p className="eyebrow text-primary">2027 Reading List</p>
              <div className="relative mt-4 h-40 preserve-3d">
                {fan.map((b, i) => (
                  <div
                    key={b.id}
                    className="animate-float absolute bottom-0 w-24"
                    style={{
                      left: `${i * 5.2}rem`,
                      animationDelay: `${i * -2.2}s`,
                      transform: `translateZ(${40 + i * 18}px)`,
                    }}
                  >
                    <div style={{ transform: `rotate(${(i - 1) * 7}deg)` }}>
                      <BookCover book={b} eager />
                    </div>
                  </div>
                ))}
              </div>
              <p className="mt-4 font-display text-lg text-foreground">12 Books · 12 Months · A Year of Growth</p>
            </motion.div>
          ) : null}
        </div>
      </div>
    </section>
  );
}

/** A slow 3D shelf of every cover in a collection. */
export function CoverShelf({ books }: { books: Book[] }) {
  const covers = books.filter((b) => b.cover_url);
  if (covers.length < 6) return null;
  const row = [...covers, ...covers];
  return (
    <div className="relative overflow-hidden py-10 [perspective:1400px]" aria-hidden>
      <div className="[transform:rotateX(14deg)_rotateZ(-3deg)] preserve-3d">
        <div className="animate-marquee flex w-max gap-6">
          {row.map((b, i) => (
            <div key={`${b.id}-${i}`} className="w-32 shrink-0 sm:w-40">
              <BookCover book={b} />
            </div>
          ))}
        </div>
      </div>
      <div className="pointer-events-none absolute inset-y-0 left-0 w-24 bg-linear-to-r from-background to-transparent" />
      <div className="pointer-events-none absolute inset-y-0 right-0 w-24 bg-linear-to-l from-background to-transparent" />
    </div>
  );
}
