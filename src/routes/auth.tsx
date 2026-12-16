import { LovableMark } from "@lovable.dev/cloud-auth-js/react";
import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { Loader2 } from "lucide-react";
import { useEffect, useState, type FormEvent } from "react";

import logo from "@/assets/tbbc-logo.png.asset.json";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { useAdminSession } from "@/hooks/use-admin-session";
import { lovable } from "@/integrations/lovable/index";
import { supabase } from "@/integrations/supabase/client";

export const Route = createFileRoute("/auth")({
  head: () => ({
    meta: [
      { title: "Administrator sign in — The Becoming Book Club" },
      { name: "description", content: "Sign in to manage The Becoming Book Club website." },
      { name: "robots", content: "noindex" },
      { property: "og:title", content: "Administrator sign in — The Becoming Book Club" },
      { property: "og:description", content: "Sign in to manage The Becoming Book Club website." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
    ],
  }),
  component: AuthPage,
});

type Mode = "signin" | "signup" | "forgot";

function AuthPage() {
  const session = useAdminSession();
  const navigate = useNavigate();
  const [mode, setMode] = useState<Mode>("signin");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");

  useEffect(() => {
    if (session.status === "admin" || session.status === "notAdmin") void navigate({ to: "/admin" });
  }, [session.status, navigate]);

  async function onSubmit(e: FormEvent) {
    e.preventDefault();
    setError("");
    setNotice("");
    setBusy(true);
    try {
      if (mode === "signin") {
        const { error: err } = await supabase.auth.signInWithPassword({ email, password });
        if (err) setError("That email and password don't match. Please try again.");
      } else if (mode === "signup") {
        if (password.length < 8) {
          setError("Please choose a password of at least 8 characters.");
          return;
        }
        const { data, error: err } = await supabase.auth.signUp({ email, password, options: { emailRedirectTo: window.location.origin + "/auth" } });
        if (err) setError(err.message);
        else if (!data.session) setNotice("Check your email and click the confirmation link, then sign in here.");
      } else {
        const { error: err } = await supabase.auth.resetPasswordForEmail(email, { redirectTo: `${window.location.origin}/reset-password` });
        if (err) setError(err.message);
        else setNotice("If that email has an account, a password reset link is on its way.");
      }
    } finally {
      setBusy(false);
    }
  }

  async function oauth(provider: "google" | "lovable") {
    setError("");
    const result = await lovable.auth.signInWithOAuth(provider, { redirect_uri: `${window.location.origin}/auth` });
    if (result.error) setError("We couldn't sign you in. Please try again.");
  }

  const providerClass = "h-11 w-full rounded-full text-sm font-medium";

  return (
    <div className="grid min-h-screen place-items-center bg-background px-4 py-12">
      <div className="w-full max-w-md rounded-3xl border border-border bg-card p-8 shadow-soft sm:p-10">
        <Link to="/" className="inline-flex" aria-label="Back to the website">
          <img src={logo.url} alt="The Becoming Book Club" width={294} height={105} className="h-14 w-auto" />
        </Link>
        <h1 className="mt-6 text-3xl font-medium">
          {mode === "signin" ? "Administrator sign in" : mode === "signup" ? "Create administrator account" : "Reset your password"}
        </h1>
        <p className="mt-2 text-sm text-muted-foreground">This area is for the TBBC team to manage the website.</p>

        <form onSubmit={onSubmit} className="mt-6 space-y-4">
          <div className="space-y-1.5">
            <Label htmlFor="auth-email">Email</Label>
            <Input id="auth-email" type="email" autoComplete="email" required value={email} onChange={(e) => setEmail(e.target.value)} className="h-11 rounded-xl bg-background" />
          </div>
          {mode !== "forgot" ? (
            <div className="space-y-1.5">
              <Label htmlFor="auth-password">Password</Label>
              <Input id="auth-password" type="password" autoComplete={mode === "signin" ? "current-password" : "new-password"} required value={password} onChange={(e) => setPassword(e.target.value)} className="h-11 rounded-xl bg-background" />
            </div>
          ) : null}
          {error ? (
            <p role="alert" className="rounded-xl bg-destructive/10 px-4 py-3 text-sm text-destructive">
              {error}
            </p>
          ) : null}
          {notice ? (
            <p role="status" className="rounded-xl bg-accent px-4 py-3 text-sm text-foreground">
              {notice}
            </p>
          ) : null}
          <Button type="submit" variant="brand" className="h-11 w-full" disabled={busy}>
            {busy ? <Loader2 className="animate-spin" /> : null}
            {mode === "signin" ? "Sign in" : mode === "signup" ? "Create account" : "Send reset link"}
          </Button>
        </form>

        {mode !== "forgot" ? (
          <>
            <div className="my-6 flex items-center gap-3 text-xs text-muted-foreground">
              <span className="h-px flex-1 bg-border" /> or <span className="h-px flex-1 bg-border" />
            </div>
            <div className="space-y-3">
              <Button
                type="button"
                variant="outline"
                onClick={() => oauth("google")}
                className={`${providerClass} gap-2.5 border-[#747775] bg-white px-3 text-[#1F1F1F] hover:bg-white/90 hover:text-[#1F1F1F]`}
              >
                <svg aria-hidden="true" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" className="!size-[18px]">
                  <path fill="#4285F4" d="M23.49 12.27c0-.79-.07-1.54-.19-2.27H12v4.51h6.47c-.29 1.48-1.14 2.73-2.4 3.58v3h3.86c2.26-2.09 3.56-5.17 3.56-8.82z" />
                  <path fill="#34A853" d="M12 24c3.24 0 5.95-1.08 7.93-2.91l-3.86-3c-1.08.72-2.45 1.16-4.07 1.16-3.13 0-5.78-2.11-6.73-4.96H1.29v3.09C3.26 21.3 7.31 24 12 24z" />
                  <path fill="#FBBC05" d="M5.27 14.29c-.25-.72-.38-1.49-.38-2.29s.14-1.57.38-2.29V6.62H1.29C.47 8.24 0 10.06 0 12s.47 3.76 1.29 5.38l3.98-3.09z" />
                  <path fill="#EA4335" d="M12 4.75c1.77 0 3.35.61 4.6 1.8l3.42-3.42C17.95 1.19 15.24 0 12 0 7.31 0 3.26 2.7 1.29 6.62l3.98 3.09c.95-2.85 3.6-4.96 6.73-4.96z" />
                </svg>
                Continue with Google
              </Button>
              <Button type="button" variant="outline" onClick={() => oauth("lovable")} className={`${providerClass} gap-2.5`}>
                <LovableMark className="!size-[18px]" />
                Continue with Lovable
              </Button>
            </div>
          </>
        ) : null}

        <div className="mt-6 flex flex-wrap justify-between gap-2 text-sm">
          {mode === "signin" ? (
            <>
              <button type="button" className="font-medium text-primary hover:underline" onClick={() => setMode("signup")}>
                Create an account
              </button>
              <button type="button" className="text-muted-foreground hover:underline" onClick={() => setMode("forgot")}>
                Forgot password?
              </button>
            </>
          ) : (
            <button type="button" className="font-medium text-primary hover:underline" onClick={() => setMode("signin")}>
              Back to sign in
            </button>
          )}
        </div>
      </div>
    </div>
  );
}
