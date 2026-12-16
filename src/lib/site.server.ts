import { supabase } from "@/integrations/supabase/client";
import type { Tables } from "@/integrations/supabase/types";

export type Book = Tables<"books">;
export type EventItem = Tables<"events">;
export type Testimonial = Tables<"testimonials">;
export type MediaItem = Tables<"media_items">;
export type Faq = Tables<"faqs">;

export type SiteData = {
  books: Book[];
  events: EventItem[];
  testimonials: Testimonial[];
  media: MediaItem[];
  faqs: Faq[];
  settings: Record<string, string>;
};

// Public content only: runs with the publishable key, so row-level security hides unpublished rows.
export async function fetchSiteData(): Promise<SiteData> {
  const [books, events, testimonials, media, faqs, settings] = await Promise.all([
    supabase.from("books").select("*").eq("published", true).order("year", { ascending: false }).order("number"),
    supabase.from("events").select("*").eq("published", true).order("starts_at", { ascending: true, nullsFirst: false }),
    supabase.from("testimonials").select("*").eq("published", true).order("created_at", { ascending: false }),
    supabase.from("media_items").select("*").eq("published", true).order("created_at", { ascending: false }),
    supabase.from("faqs").select("*").eq("published", true).order("sort_order"),
    supabase.from("site_settings").select("key,value"),
  ]);
  const firstError = [books, events, testimonials, media, faqs, settings].find((r) => r.error)?.error;
  if (firstError) throw new Error(firstError.message);
  const map: Record<string, string> = {};
  for (const row of settings.data ?? []) map[row.key] = row.value;
  return {
    books: books.data ?? [],
    events: events.data ?? [],
    testimonials: testimonials.data ?? [],
    media: media.data ?? [],
    faqs: (faqs.data ?? []).filter((f) => f.answer.trim().length > 0),
    settings: map,
  };
}
