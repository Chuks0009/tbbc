import { createServerFn } from "@tanstack/react-start";
import { notifyOwner } from "@lovable.dev/email-js";

import { applicationSchema, contactSchema, newsletterSchema, type SubmitResult } from "./schemas";
import { fetchSiteData } from "./site.server";

export const getSiteData = createServerFn({ method: "GET" }).handler(async () => fetchSiteData());

export const submitApplication = createServerFn({ method: "POST" })
  .inputValidator((d) => applicationSchema.parse(d))
  .handler(async ({ data }): Promise<SubmitResult> => {
    const { trap, ...row } = data;
    const id = crypto.randomUUID();
    const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
    const { error } = await supabaseAdmin.from("member_applications").insert({ id, ...row });
    if (error) {
      if (error.code === "23505") return { ok: false, reason: "duplicate" };
      console.error("member application insert failed", error.message);
      return { ok: false, reason: "failed" };
    }
    if (trap) return { ok: true };
    await notifyOwner(
      {
        subject: "New TBBC membership application",
        text: `Name: ${row.full_name}\nEmail: ${row.email}\nPhone: ${row.phone}\nCountry: ${row.country}\n\nWhy they want to join:\n${row.reason || "(not given)"}`,
        replyTo: row.email,
      },
      { apiKey: process.env["LOVABLE_API_KEY"], idempotencyKey: `application-${id}` },
    );
    return { ok: true };
  });

export const subscribeNewsletter = createServerFn({ method: "POST" })
  .inputValidator((d) => newsletterSchema.parse(d))
  .handler(async ({ data }): Promise<SubmitResult> => {
    if (data.trap) return { ok: true };
    const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
    const { error } = await supabaseAdmin.from("newsletter_subscribers").insert({ email: data.email });
    if (error) {
      if (error.code === "23505") return { ok: false, reason: "duplicate" };
      console.error("newsletter insert failed", error.message);
      return { ok: false, reason: "failed" };
    }
    return { ok: true };
  });

export const sendContactMessage = createServerFn({ method: "POST" })
  .inputValidator((d) => contactSchema.parse(d))
  .handler(async ({ data }): Promise<SubmitResult> => {
    const { trap, ...row } = data;
    const id = crypto.randomUUID();
    const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
    const { error } = await supabaseAdmin.from("contact_messages").insert({ id, ...row });
    if (error) {
      console.error("contact message insert failed", error.message);
      return { ok: false, reason: "failed" };
    }
    if (trap) return { ok: true };
    await notifyOwner(
      {
        subject: "New message from the TBBC website",
        text: `Name: ${row.name}\nEmail: ${row.email}\n\n${row.message}`,
        replyTo: row.email,
      },
      { apiKey: process.env["LOVABLE_API_KEY"], idempotencyKey: `contact-${id}` },
    );
    return { ok: true };
  });
