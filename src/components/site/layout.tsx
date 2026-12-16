import { useSuspenseQuery } from "@tanstack/react-query";
import { Link } from "@tanstack/react-router";
import { useServerFn } from "@tanstack/react-start";
import { ArrowRight, Loader2, Menu } from "lucide-react";
import { useState, type FormEvent, type ReactNode } from "react";

import logo from "@/assets/tbbc-logo.png.asset.json";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Sheet, SheetContent, SheetTitle, SheetTrigger } from "@/components/ui/sheet";
import { newsletterSchema } from "@/lib/schemas";
import { subscribeNewsletter } from "@/lib/site.functions";
import { siteQuery } from "@/lib/site-query";

import { useJoin } from "./join";

const links = [
  { to: "/", label: "Home" },
  { to: "/about", label: "About Us" },
  { to: "/reading-journey", label: "Reading Journey" },
  { to: "/events", label: "Events" },
  { to: "/community", label: "Community" },
  { to: "/media", label: "Media" },
  { to: "/contact", label: "Contact" },
] as const;

export function Wordmark({ tone = "dark" }: { tone?: "dark" | "light" }) {
  // The supplied logo is used untouched; on dark areas it sits on a light plate so it stays legible.
  return (
    <Link
      to="/"
      aria-label="The Becoming Book Club — home"
      className={tone === "light" ? "inline-flex rounded-2xl bg-cream px-4 py-3" : "inline-flex shrink-0"}
    >
      <img src={logo.url} alt="The Becoming Book Club" width={294} height={105} className={tone === "light" ? "h-14 w-auto" : "h-12 w-auto"} />
    </Link>
  );
}

function Nav() {
  const { openJoin } = useJoin();
  const [open, setOpen] = useState(false);
  return (
    <header className="fixed inset-x-0 top-0 z-40 px-0 sm:px-5 sm:pt-4">
      <div className="mx-auto flex h-16 max-w-7xl items-center justify-between gap-4 border-b border-border/70 bg-card/95 px-5 shadow-sm backdrop-blur-xl sm:rounded-2xl sm:border sm:px-6">
        <Wordmark />
        <nav aria-label="Main" className="hidden items-center gap-1 lg:flex">
          {links.map((l) => (
            <Link
              key={l.to}
              to={l.to}
              activeOptions={{ exact: true }}
              className="rounded-lg px-3 py-2 text-sm font-medium text-muted-foreground transition-colors hover:bg-secondary hover:text-foreground data-[status=active]:bg-secondary data-[status=active]:text-foreground"
            >
              {l.label}
            </Link>
          ))}
        </nav>
        <div className="flex items-center gap-2">
          <Button variant="ink" className="h-11 px-5" onClick={openJoin}>
            Join TBBC <ArrowRight className="text-gold" />
          </Button>
          <Sheet open={open} onOpenChange={setOpen}>
            <SheetTrigger asChild>
              <Button variant="soft" size="icon" className="size-11 lg:hidden" aria-label="Open menu">
                <Menu />
              </Button>
            </SheetTrigger>
            <SheetContent side="right" className="w-72 bg-card p-6">
              <SheetTitle className="font-display text-2xl">Menu</SheetTitle>
              <nav aria-label="Mobile" className="mt-6 flex flex-col gap-1">
                {links.map((l) => (
                  <Link
                    key={l.to}
                    to={l.to}
                    activeOptions={{ exact: true }}
                    onClick={() => setOpen(false)}
                    className="rounded-xl px-3 py-3 text-base font-medium text-foreground transition-colors hover:bg-secondary data-[status=active]:bg-secondary"
                  >
                    {l.label}
                  </Link>
                ))}
              </nav>
            </SheetContent>
          </Sheet>
        </div>
      </div>
    </header>
  );
}

const socialPaths = {
  facebook_url: {
    label: "Facebook",
    d: "M13.5 21v-7.5h2.6l.4-3h-3V8.6c0-.9.3-1.5 1.6-1.5h1.5V4.4c-.3 0-1.2-.1-2.3-.1-2.3 0-3.8 1.4-3.8 3.9v2.3H8v3h2.5V21h3z",
  },
  instagram_url: {
    label: "Instagram",
    d: "M12 7.3a4.7 4.7 0 1 0 0 9.4 4.7 4.7 0 0 0 0-9.4zm0 7.7a3 3 0 1 1 0-6 3 3 0 0 1 0 6zm6-7.9a1.1 1.1 0 1 1-2.2 0 1.1 1.1 0 0 1 2.2 0zM21 8.2c-.1-1.4-.4-2.7-1.4-3.7S17.3 3.1 15.8 3c-1.5-.1-6-.1-7.5 0-1.4.1-2.7.4-3.7 1.400S3.1 6.7 3 8.200c-.1 1.5-.1 6 0 7.5.1 1.4.4 2.7 1.4 3.700s2.3 1.4 3.7 1.400c1.5.1 6 .1 7.5 0 1.4-.1 2.7-.4 3.7-1.400s1.4-2.3 1.4-3.700c.1-1.5.1-6 0-7.500zm-2 9.100a3 3 0 0 1-1.7 1.700c-1.2.5-4 .4-5.3.4s-4.1.1-5.3-.4A3 3 0 0 1 5 17.300c-.5-1.2-.4-4-.4-5.300s-.1-4.1.4-5.300A3 3 0 0 1 6.7 5c1.2-.5 4-.4 5.3-.4s4.1-.1 5.3.4A3 3 0 0 1 19 6.700c.5 1.2.4 4 .4 5.300s.1 4.1-.4 5.300z",
  },
  x_url: {
    label: "X",
    d: "M17.8 3.500h3l-6.6 7.5 7.8 10.300h-6.100l-4.8-6.2-5.4 6.200h-3l7-8.100L2.2 3.500h6.200l4.3 5.7 5.1-5.700zm-1.1 16h1.700L7.4 5.200H5.600l11.1 14.300z",
  },
} as const;

function Newsletter() {
  const subscribe = useServerFn(subscribeNewsletter);
  const [email, setEmail] = useState("");
  const [trap, setTrap] = useState("");
  const [state, setState] = useState<"idle" | "sending" | "done">("idle");
  const [message, setMessage] = useState("");

  async function onSubmit(e: FormEvent) {
    e.preventDefault();
    const parsed = newsletterSchema.safeParse({ email, trap });
    if (!parsed.success) {
      setMessage("Please enter a valid email address.");
      return;
    }
    setState("sending");
    setMessage("");
    try {
      const result = await subscribe({ data: parsed.data });
      if (result.ok || result.reason === "duplicate") {
        setState("done");
        setMessage(result.ok ? "You're subscribed. Thank you!" : "You're already subscribed. Thank you!");
      } else {
        setState("idle");
        setMessage("We couldn't subscribe you. Please try again.");
      }
    } catch {
      setState("idle");
      setMessage("We couldn't subscribe you. Please try again.");
    }
  }

  return (
    <form onSubmit={onSubmit} noValidate>
      <label htmlFor="newsletter-email" className="text-sm text-cream/70">
        Reading notes and community news, straight to your inbox.
      </label>
      <div className="mt-3 flex gap-2">
        <Input
          id="newsletter-email"
          type="email"
          placeholder="Your email address"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          disabled={state === "done"}
          className="h-11 rounded-full border-cream/20 bg-cream/10 px-4 text-cream placeholder:text-cream/50"
        />
        <input type="text" tabIndex={-1} aria-hidden autoComplete="off" value={trap} onChange={(e) => setTrap(e.target.value)} className="hidden" />
        <Button type="submit" variant="gold" className="h-11 shrink-0 px-5" disabled={state !== "idle"}>
          {state === "sending" ? <Loader2 className="animate-spin" /> : "Subscribe"}
        </Button>
      </div>
      <p role="status" className="mt-2 min-h-5 text-sm text-gold-soft">
        {message}
      </p>
    </form>
  );
}

function Footer() {
  const { data } = useSuspenseQuery(siteQuery);
  const s = data.settings;
  const email = s["contact_email"]?.trim();
  const socials = (Object.keys(socialPaths) as (keyof typeof socialPaths)[]).filter((k) => s[k]?.trim());
  return (
    <footer className="bg-ink text-cream">
      <div className="mx-auto max-w-6xl px-6 pt-16 pb-8">
        <div className="grid gap-12 lg:grid-cols-[1.3fr_1fr_1fr_1.4fr]">
          <div>
            <Wordmark tone="light" />
            <p className="mt-4 max-w-xs text-sm leading-relaxed text-cream/70">
              A personal development and growth-focused reading community. Read. Reflect. Discuss. Become.
            </p>
            <p className="mt-5 text-sm font-medium text-gold-soft">@TheBecomingBookClub</p>
            {socials.length > 0 ? (
              <div className="mt-3 flex gap-2">
                {socials.map((k) => (
                  <a
                    key={k}
                    href={s[k]}
                    target="_blank"
                    rel="noreferrer"
                    aria-label={socialPaths[k].label}
                    className="grid size-10 place-items-center rounded-full border border-cream/20 text-cream transition-colors hover:bg-gold hover:text-ink"
                  >
                    <svg viewBox="0 0 24 24" className="size-4.5" fill="currentColor" aria-hidden>
                      <path d={socialPaths[k].d} />
                    </svg>
                  </a>
                ))}
              </div>
            ) : null}
          </div>
          <div>
            <h3 className="font-sans text-sm font-semibold tracking-widest text-gold-soft uppercase">Explore</h3>
            <ul className="mt-4 space-y-2.5 text-sm text-cream/75">
              {links.map((l) => (
                <li key={l.to}>
                  <Link to={l.to} className="transition-colors hover:text-cream">
                    {l.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>
          <div>
            <h3 className="font-sans text-sm font-semibold tracking-widest text-gold-soft uppercase">Reading Journey</h3>
            <ul className="mt-4 space-y-2.5 text-sm text-cream/75">
              <li>
                <Link to="/reading-journey" search={{ year: 2027 }} className="transition-colors hover:text-cream">
                  2027 Reading Collection
                </Link>
              </li>
              <li>
                <Link to="/reading-journey" search={{ year: 2026 }} className="transition-colors hover:text-cream">
                  2026 Reading Collection
                </Link>
              </li>
            </ul>
            <h3 className="mt-8 font-sans text-sm font-semibold tracking-widest text-gold-soft uppercase">Contact</h3>
            <ul className="mt-4 space-y-2.5 text-sm text-cream/75">
              {email ? (
                <li>
                  <a href={`mailto:${email}`} className="transition-colors hover:text-cream">
                    {email}
                  </a>
                </li>
              ) : null}
              <li>
                <Link to="/contact" className="transition-colors hover:text-cream">
                  Send us a message
                </Link>
              </li>
            </ul>
          </div>
          <div>
            <h3 className="font-sans text-sm font-semibold tracking-widest text-gold-soft uppercase">Newsletter</h3>
            <div className="mt-4">
              <Newsletter />
            </div>
          </div>
        </div>
        <div className="mt-14 flex flex-col gap-3 border-t border-cream/15 pt-6 text-xs text-cream/55 sm:flex-row sm:items-center sm:justify-between">
          <p>© {new Date().getFullYear()} The Becoming Book Club. All rights reserved.</p>
          <Link to="/auth" className="transition-colors hover:text-cream">
            Administrator sign in
          </Link>
        </div>
      </div>
    </footer>
  );
}

export function SiteLayout({ children }: { children: ReactNode }) {
  const { data } = useSuspenseQuery(siteQuery);
  const announcement = data.settings["announcement"]?.trim();
  return (
    <div className="min-h-screen overflow-x-clip bg-background">
      <Nav />
      <main>
        {children}
        {announcement ? (
          <div className="pointer-events-none fixed inset-x-0 bottom-4 z-30 flex justify-center px-4">
            <p className="pointer-events-auto max-w-xl rounded-full border border-gold/40 bg-ink/95 px-5 py-2.5 text-center text-sm text-cream shadow-soft backdrop-blur">
              {announcement}
            </p>
          </div>
        ) : null}
      </main>
      <Footer />
    </div>
  );
}

export function PageHeader({ eyebrow, title, text }: { eyebrow: string; title: string; text?: string }) {
  return (
    <section className="relative isolate overflow-hidden bg-forest pt-36 pb-16 text-cream sm:pt-44 sm:pb-20">
      <div aria-hidden className="absolute -top-24 -right-24 -z-10 size-96 rounded-full bg-teal/40 blur-3xl" />
      <div aria-hidden className="absolute -bottom-40 -left-20 -z-10 size-96 rounded-full bg-gold/15 blur-3xl" />
      <div className="mx-auto max-w-6xl px-6">
        <p className="eyebrow text-gold-soft">{eyebrow}</p>
        <h1 className="mt-4 max-w-3xl text-5xl leading-[1.05] font-medium text-balance sm:text-6xl">{title}</h1>
        {text ? <p className="mt-5 max-w-2xl text-lg leading-relaxed text-cream/75">{text}</p> : null}
      </div>
    </section>
  );
}
