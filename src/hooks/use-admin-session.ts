import { useEffect, useState } from "react";

import { supabase } from "@/integrations/supabase/client";

export type AdminSession =
  | { status: "loading" }
  | { status: "signedOut" }
  | { status: "notAdmin"; email: string }
  | { status: "admin"; email: string };

/** Who is signed in and whether the database says they are an administrator. Access itself is enforced by the database. */
export function useAdminSession(): AdminSession {
  const [state, setState] = useState<AdminSession>({ status: "loading" });

  useEffect(() => {
    let cancelled = false;
    async function resolve(userId: string | undefined, email: string | undefined) {
      if (!userId) {
        if (!cancelled) setState({ status: "signedOut" });
        return;
      }
      const { data } = await supabase.rpc("has_role", { _user_id: userId, _role: "admin" });
      if (!cancelled) setState({ status: data === true ? "admin" : "notAdmin", email: email ?? "" });
    }
    void supabase.auth.getSession().then(({ data }) => resolve(data.session?.user.id, data.session?.user.email));
    const { data: sub } = supabase.auth.onAuthStateChange((_event, session) => {
      // Defer: calling the client inside this callback can deadlock it.
      setTimeout(() => void resolve(session?.user.id, session?.user.email), 0);
    });
    return () => {
      cancelled = true;
      sub.subscription.unsubscribe();
    };
  }, []);

  return state;
}
