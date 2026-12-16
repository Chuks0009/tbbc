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

const fallbackSiteData: SiteData = {
  books: [
    {
      id: "fallback-book-1",
      year: 2027,
      number: 1,
      title: "The Year of Becoming",
      subtitle: "A year of intentional growth",
      author: "TBBC Reading Team",
      category: "Personal growth",
      collection_group: "2027 Reading Journey",
      month: "January",
      cover_url: null,
      description: "Begin the year with a thoughtful reading practice and a community to keep you moving.",
      published: true,
      created_at: new Date().toISOString(),
    },
    {
      id: "fallback-book-2",
      year: 2027,
      number: 2,
      title: "Ideas That Move Us",
      subtitle: "Read widely. Think deeply.",
      author: "TBBC Reading Team",
      category: "Leadership",
      collection_group: "2027 Reading Journey",
      month: "February",
      cover_url: null,
      description: "A conversation starter for readers who want to turn good ideas into meaningful action.",
      published: true,
      created_at: new Date().toISOString(),
    },
  ],
  events: [
    {
      id: "fallback-event-1",
      title: "Monthly book review session",
      description: "Join fellow readers for a warm, practical conversation about the book of the month.",
      starts_at: "2027-01-30T17:00:00.000Z",
      platform: "Online",
      registration_url: null,
      image_url: null,
      status: "upcoming",
      published: true,
      created_at: new Date().toISOString(),
    },
  ],
  testimonials: [
    {
      id: "fallback-testimonial-1",
      name: "A TBBC reader",
      role: "Community member",
      quote: "Reading with TBBC has helped me stay consistent, reflect honestly and learn from perspectives beyond my own.",
      published: true,
      created_at: new Date().toISOString(),
    },
  ],
  media: [],
  faqs: [
    {
      id: "fallback-faq-1",
      question: "What is The Becoming Book Club?",
      answer: "TBBC is a personal development reading community. We read intentionally, discuss meaningfully and support one another as we grow.",
      sort_order: 1,
      published: true,
      created_at: new Date().toISOString(),
    },
  ],
  settings: {
    about_story: "The Becoming Book Club began with a simple belief: every book holds the potential to transform a mind, shape a perspective and inspire a better life.",
    about_mission: "To help people become better versions of themselves through intentional reading, meaningful conversations, shared experiences and practical application.",
    about_vision: "A community of lifelong learners whose growth is visible in how they think, lead, relate and live.",
    about_values: "Intentionality\nCuriosity\nCommunity\nGrowth",
    member_count: "800+",
  },
};

// Public content only: runs with the publishable key, so row-level security hides unpublished rows.
export async function fetchSiteData(): Promise<SiteData> {
  try {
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
  } catch (error) {
    console.warn("TBBC content service unavailable; rendering the public fallback content.", error);
    return fallbackSiteData;
  }
}
