import { useQuery } from "@tanstack/react-query";
import { useServerFn } from "@tanstack/react-start";
import { CheckCircle2, Loader2 } from "lucide-react";
import { createContext, useCallback, useContext, useMemo, useState, type FormEvent, type ReactNode } from "react";

import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { applicationSchema, fieldErrors } from "@/lib/schemas";
import { submitApplication } from "@/lib/site.functions";
import { siteQuery } from "@/lib/site-query";

const JoinContext = createContext<{ openJoin: () => void }>({ openJoin: () => {} });
export const useJoin = () => useContext(JoinContext);

const empty = { full_name: "", email: "", phone: "", country: "", reason: "", trap: "" };

export function JoinProvider({ children }: { children: ReactNode }) {
  const [open, setOpen] = useState(false);
  const openJoin = useCallback(() => setOpen(true), []);
  const value = useMemo(() => ({ openJoin }), [openJoin]);
  return (
    <JoinContext.Provider value={value}>
      {children}
      <Dialog open={open} onOpenChange={setOpen}>
        <DialogContent className="max-h-[92svh] overflow-y-auto rounded-3xl border-border bg-card p-0 sm:max-w-lg">
          {open ? <JoinForm onClose={() => setOpen(false)} /> : null}
        </DialogContent>
      </Dialog>
    </JoinContext.Provider>
  );
}

function JoinForm({ onClose }: { onClose: () => void }) {
  const submit = useServerFn(submitApplication);
  const { data: site } = useQuery(siteQuery);
  const joinLink = site?.settings["join_link"]?.trim();
  const [values, setValues] = useState(empty);
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [state, setState] = useState<"idle" | "sending" | "done">("idle");
  const [formError, setFormError] = useState("");

  const set = (key: keyof typeof empty) => (e: { target: { value: string } }) =>
    setValues((v) => ({ ...v, [key]: e.target.value }));

  async function onSubmit(e: FormEvent) {
    e.preventDefault();
    setFormError("");
    const parsed = applicationSchema.safeParse(values);
    if (!parsed.success) {
      setErrors(fieldErrors(parsed.error));
      return;
    }
    setErrors({});
    setState("sending");
    try {
      const result = await submit({ data: parsed.data });
      if (result.ok) {
        setState("done");
        return;
      }
      setState("idle");
      if (result.reason === "duplicate") {
        setErrors({ email: "This email address has already applied to join TBBC." });
      } else {
        setFormError("We couldn't save your application. Please try again in a moment.");
      }
    } catch {
      setState("idle");
      setFormError("We couldn't save your application. Please check your details and try again.");
    }
  }

  if (state === "done") {
    return (
      <div className="p-8 text-center sm:p-10">
        <CheckCircle2 className="mx-auto size-14 text-primary" />
        <DialogHeader className="mt-5">
          <DialogTitle className="text-center font-display text-3xl font-medium">Welcome to the journey.</DialogTitle>
          <DialogDescription className="text-center text-base">
            Your application has been received. Thank you for choosing to grow with The Becoming Book Club.
          </DialogDescription>
        </DialogHeader>
        <div className="mt-7 flex flex-col items-center gap-3">
          {joinLink ? (
            <Button asChild variant="brand" size="xl">
              <a href={joinLink} target="_blank" rel="noreferrer">
                Join the community chat
              </a>
            </Button>
          ) : null}
          <Button variant="soft" size="xl" onClick={onClose}>
            Close
          </Button>
        </div>
      </div>
    );
  }

  const field = (key: "full_name" | "email" | "phone" | "country", label: string, type = "text", auto = "") => (
    <div className="space-y-1.5">
      <Label htmlFor={`join-${key}`}>{label}</Label>
      <Input
        id={`join-${key}`}
        type={type}
        autoComplete={auto}
        value={values[key]}
        onChange={set(key)}
        aria-invalid={Boolean(errors[key])}
        aria-describedby={errors[key] ? `join-${key}-error` : undefined}
        className="h-11 rounded-xl bg-background"
      />
      {errors[key] ? (
        <p id={`join-${key}-error`} className="text-sm text-destructive">
          {errors[key]}
        </p>
      ) : null}
    </div>
  );

  return (
    <form onSubmit={onSubmit} noValidate className="p-7 sm:p-9">
      <DialogHeader>
        <p className="eyebrow text-gold">Membership</p>
        <DialogTitle className="font-display text-3xl font-medium">Join The Becoming Book Club</DialogTitle>
        <DialogDescription className="text-base">
          Tell us a little about yourself and take the first step into a community of intentional readers.
        </DialogDescription>
      </DialogHeader>
      <div className="mt-6 grid gap-4 sm:grid-cols-2">
        <div className="sm:col-span-2">{field("full_name", "Full Name", "text", "name")}</div>
        {field("email", "Email Address", "email", "email")}
        {field("phone", "Phone Number", "tel", "tel")}
        <div className="sm:col-span-2">{field("country", "Country", "text", "country-name")}</div>
        <div className="space-y-1.5 sm:col-span-2">
          <Label htmlFor="join-reason">Why would you like to join TBBC?</Label>
          <Textarea
            id="join-reason"
            rows={3}
            value={values.reason}
            onChange={set("reason")}
            className="rounded-xl bg-background"
          />
          {errors["reason"] ? <p className="text-sm text-destructive">{errors["reason"]}</p> : null}
        </div>
        <input
          type="text"
          tabIndex={-1}
          autoComplete="off"
          aria-hidden
          value={values.trap}
          onChange={set("trap")}
          className="hidden"
        />
      </div>
      {formError ? (
        <p role="alert" className="mt-4 rounded-xl bg-destructive/10 px-4 py-3 text-sm text-destructive">
          {formError}
        </p>
      ) : null}
      <Button type="submit" variant="brand" size="xl" className="mt-6 w-full" disabled={state === "sending"}>
        {state === "sending" ? <Loader2 className="animate-spin" /> : null}
        {state === "sending" ? "Sending…" : "Submit application"}
      </Button>
    </form>
  );
}
