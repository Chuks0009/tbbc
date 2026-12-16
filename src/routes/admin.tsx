import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { Loader2 } from "lucide-react";
import { useEffect } from "react";

import { AdminDashboard } from "@/components/admin/dashboard";
import { Button } from "@/components/ui/button";
import { useAdminSession } from "@/hooks/use-admin-session";
import { supabase } from "@/integrations/supabase/client";

export const Route = createFileRoute("/admin")({
  // The session lives in the browser, so this page renders there only. The database enforces who may read or change anything.
  ssr: false,
  head: () => ({
    meta: [
      { title: "Dashboard — The Becoming Book Club" },
      { name: "description", content: "Manage The Becoming Book Club website." },
      { name: "robots", content: "noindex" },
      { property: "og:title", content: "Dashboard — The Becoming Book Club" },
      { property: "og:description", content: "Manage The Becoming Book Club website." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
    ],
  }),
  component: AdminPage,
});

function AdminPage() {
  const session = useAdminSession();
  const navigate = useNavigate();

  useEffect(() => {
    if (session.status === "signedOut") void navigate({ to: "/auth" });
  }, [session.status, navigate]);

  if (session.status === "loading" || session.status === "signedOut") {
    return (
      <div className="grid min-h-screen place-items-center bg-background">
        <Loader2 className="size-8 animate-spin text-primary" aria-label="Loading" />
      </div>
    );
  }

  if (session.status === "notAdmin") {
    return (
      <div className="grid min-h-screen place-items-center bg-background px-6 text-center">
        <div className="max-w-md">
          <h1 className="text-3xl font-medium">You don't have administrator access</h1>
          <p className="mt-3 text-muted-foreground">
            {session.email} is signed in, but this account has not been given permission to manage the website.
          </p>
          <div className="mt-6 flex justify-center gap-3">
            <Button variant="brand" onClick={() => supabase.auth.signOut()}>
              Sign out
            </Button>
            <Button asChild variant="soft">
              <Link to="/">Back to the website</Link>
            </Button>
          </div>
        </div>
      </div>
    );
  }

  return <AdminDashboard email={session.email} />;
}
