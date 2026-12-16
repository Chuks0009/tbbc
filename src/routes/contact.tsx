import { useSuspenseQuery } from "@tanstack/react-query";
import { createFileRoute } from "@tanstack/react-router";
import { useServerFn } from "@tanstack/react-start";
import { CheckCircle2, Loader2, Mail } from "lucide-react";
import { useState, type FormEvent } from "react";

import { useJoin } from "@/components/site/join";
import { PageHeader, SiteLayout } from "@/components/site/layout";
import { RouteError, RouteNotFound } from "@/components/site/route-states";
import { FaqSection } from "@/components/site/sections";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { contactSchema, fieldErrors } from "@/lib/schemas";
import { sendContactMessage } from "@/lib/site.functions";
import { pageMeta, siteQuery } from "@/lib/site-query";

export const Route = createFileRoute("/contact")({
  loader: ({ context }) => context.queryClient.ensureQueryData(siteQuery),
  head: () =>
    pageMeta(
      "Contact — The Becoming Book Club",
      "Have a question about The Becoming Book Club? Send us a message or read our frequently asked questions.",
    ),
  component: Page,
  errorComponent: RouteError,
  notFoundComponent: RouteNotFound,
});

function ContactForm() {
  const send = useServerFn(sendContactMessage);
  const [values, setValues] = useState({ name: "", email: "", message: "", trap: "" });
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [state, setState] = useState<"idle" | "sending" | "done">("idle");
  const [formError, setFormError] = useState("");

  async function onSubmit(e: FormEvent) {
    e.preventDefault();
    setFormError("");
    const parsed = contactSchema.safeParse(values);
    if (!parsed.success) {
      setErrors(fieldErrors(parsed.error));
      return;
    }
    setErrors({});
    setState("sending");
    try {
      const result = await send({ data: parsed.data });
      if (result.ok) setState("done");
      else {
        setState("idle");
        setFormError("We couldn't send your message. Please try again in a moment.");
      }
    } catch {
      setState("idle");
      setFormError("We couldn't send your message. Please try again in a moment.");
    }
  }

  if (state === "done") {
    return (
      <div className="rounded-3xl border border-border bg-card p-10 text-center shadow-soft">
        <CheckCircle2 className="mx-auto size-12 text-primary" />
        <h2 className="mt-4 text-3xl font-medium">Message received.</h2>
        <p className="mt-2 text-muted-foreground">Thank you for reaching out to The Becoming Book Club.</p>
      </div>
    );
  }

  return (
    <form onSubmit={onSubmit} noValidate className="space-y-5 rounded-3xl border border-border bg-card p-7 shadow-soft sm:p-9">
      <div className="grid gap-5 sm:grid-cols-2">
        <div className="space-y-1.5">
          <Label htmlFor="contact-name">Your name</Label>
          <Input id="contact-name" autoComplete="name" value={values.name} onChange={(e) => setValues({ ...values, name: e.target.value })} className="h-11 rounded-xl bg-background" />
          {errors["name"] ? <p className="text-sm text-destructive">{errors["name"]}</p> : null}
        </div>
        <div className="space-y-1.5">
          <Label htmlFor="contact-email">Email address</Label>
          <Input id="contact-email" type="email" autoComplete="email" value={values.email} onChange={(e) => setValues({ ...values, email: e.target.value })} className="h-11 rounded-xl bg-background" />
          {errors["email"] ? <p className="text-sm text-destructive">{errors["email"]}</p> : null}
        </div>
      </div>
      <div className="space-y-1.5">
        <Label htmlFor="contact-message">Message</Label>
        <Textarea id="contact-message" rows={6} value={values.message} onChange={(e) => setValues({ ...values, message: e.target.value })} className="rounded-xl bg-background" />
        {errors["message"] ? <p className="text-sm text-destructive">{errors["message"]}</p> : null}
      </div>
      <input type="text" tabIndex={-1} aria-hidden autoComplete="off" value={values.trap} onChange={(e) => setValues({ ...values, trap: e.target.value })} className="hidden" />
      {formError ? (
        <p role="alert" className="rounded-xl bg-destructive/10 px-4 py-3 text-sm text-destructive">
          {formError}
        </p>
      ) : null}
      <Button type="submit" variant="brand" size="xl" disabled={state === "sending"}>
        {state === "sending" ? <Loader2 className="animate-spin" /> : null}
        {state === "sending" ? "Sending…" : "Send message"}
      </Button>
    </form>
  );
}

function Page() {
  const { data } = useSuspenseQuery(siteQuery);
  const { openJoin } = useJoin();
  const email = data.settings["contact_email"]?.trim();
  return (
    <SiteLayout>
      <PageHeader eyebrow="Contact" title="We'd love to hear from you." text="Questions about membership, our reading list or upcoming sessions? Send us a message." />
      <section className="py-20 sm:py-28">
        <div className="mx-auto grid max-w-6xl gap-12 px-6 lg:grid-cols-[0.8fr_1.2fr]">
          <div>
            <h2 className="text-4xl font-medium">Get in touch</h2>
            <p className="mt-4 text-lg leading-relaxed text-muted-foreground">
              Find us on social media as <span className="font-semibold text-foreground">@TheBecomingBookClub</span>, or
              use the form and we will get back to you.
            </p>
            {email ? (
              <a href={`mailto:${email}`} className="mt-6 inline-flex items-center gap-2 font-semibold text-primary hover:underline">
                <Mail className="size-4" /> {email}
              </a>
            ) : null}
            <div className="mt-10 rounded-3xl bg-forest p-7 text-cream">
              <h3 className="text-2xl font-medium">Ready to join?</h3>
              <p className="mt-2 text-cream/75">Membership applications take less than a minute.</p>
              <Button variant="gold" className="mt-5 h-11 px-6" onClick={openJoin}>
                Join TBBC
              </Button>
            </div>
          </div>
          <ContactForm />
        </div>
      </section>
      <FaqSection faqs={data.faqs} />
    </SiteLayout>
  );
}
