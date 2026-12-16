import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { Link } from "@tanstack/react-router";
import { BookOpen, CalendarDays, Download, ExternalLink, LayoutDashboard, LogOut, Mail, MessageSquareQuote, PlayCircle, Settings, Users } from "lucide-react";
import { useEffect, useState, type FormEvent, type ReactNode } from "react";
import { toast } from "sonner";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Textarea } from "@/components/ui/textarea";
import { supabase } from "@/integrations/supabase/client";

import { db, invalidateAll, ResourceManager, type Resource, type Row } from "./resource";

const published = { name: "published", label: "Published on the website", type: "switch" } as const;

const resources: Record<string, Resource> = {
  books: {
    table: "books",
    singular: "Book",
    description: "Add books, upload covers, assign them to a reading year and — once the schedule is confirmed — to a month.",
    orderBy: [
      { column: "year", ascending: false },
      { column: "number", ascending: true },
    ],
    columns: ["cover_url", "title", "author", "year", "number", "month"],
    defaults: { year: new Date().getFullYear() + 1, number: 1, title: "", subtitle: "", author: "", category: "", collection_group: "", month: "", cover_url: "", description: "", published: true },
    fields: [
      { name: "title", label: "Title", type: "text", required: true },
      { name: "subtitle", label: "Subtitle", type: "text" },
      { name: "author", label: "Author", type: "text" },
      { name: "year", label: "Reading year", type: "number", required: true },
      { name: "number", label: "Book number", type: "number", required: true },
      { name: "category", label: "Category", type: "text" },
      { name: "collection_group", label: "Group heading", type: "text", help: "For example: Category A: Business, Leadership & Productivity" },
      { name: "month", label: "Reading month", type: "text", help: "Leave empty until the schedule is confirmed." },
      { name: "cover_url", label: "Book cover", type: "image" },
      { name: "description", label: "Description", type: "textarea" },
      published,
    ],
  },
  events: {
    table: "events",
    singular: "Event",
    description: "Create book review sessions, discussions and community events. Only published events appear on the website.",
    orderBy: [{ column: "created_at", ascending: false }],
    columns: ["title", "starts_at", "platform", "status"],
    defaults: { title: "", description: "", starts_at: "", image_url: "", platform: "", registration_url: "", status: "upcoming", published: false },
    fields: [
      { name: "title", label: "Event title", type: "text", required: true },
      { name: "description", label: "Description", type: "textarea" },
      { name: "starts_at", label: "Date and time", type: "datetime" },
      { name: "platform", label: "Meeting platform", type: "text" },
      { name: "registration_url", label: "Registration link", type: "text" },
      { name: "image_url", label: "Event image", type: "image" },
      {
        name: "status",
        label: "Status",
        type: "select",
        required: true,
        options: [
          { value: "upcoming", label: "Upcoming" },
          { value: "completed", label: "Completed" },
          { value: "cancelled", label: "Cancelled" },
        ],
      },
      published,
    ],
  },
  testimonials: {
    table: "testimonials",
    singular: "Testimonial",
    description: "Share genuine member feedback. Only published testimonials appear on the website.",
    orderBy: [{ column: "created_at", ascending: false }],
    columns: ["name", "quote"],
    defaults: { name: "", role: "", quote: "", published: false },
    fields: [
      { name: "name", label: "Member name", type: "text", required: true },
      { name: "role", label: "Short description (optional)", type: "text" },
      { name: "quote", label: "What they said", type: "textarea", required: true },
      published,
    ],
  },
  media_items: {
    table: "media_items",
    singular: "Media item",
    description: "Add YouTube book discussions, community photographs and articles or resources.",
    orderBy: [{ column: "created_at", ascending: false }],
    columns: ["image_url", "title", "kind"],
    defaults: { kind: "video", title: "", description: "", youtube_url: "", image_url: "", link_url: "", published: false },
    fields: [
      {
        name: "kind",
        label: "Type",
        type: "select",
        required: true,
        options: [
          { value: "video", label: "YouTube video" },
          { value: "photo", label: "Community photograph" },
          { value: "article", label: "Article or resource" },
        ],
      },
      { name: "title", label: "Title", type: "text", required: true },
      { name: "description", label: "Description", type: "textarea" },
      { name: "youtube_url", label: "YouTube link", type: "text" },
      { name: "image_url", label: "Picture or thumbnail", type: "image" },
      { name: "link_url", label: "Link to article or resource", type: "text" },
      published,
    ],
  },
  faqs: {
    table: "faqs",
    singular: "Question",
    description: "Edit the frequently asked questions. A question only shows on the website once it has an answer and is published.",
    orderBy: [{ column: "sort_order", ascending: true }],
    columns: ["sort_order", "question", "answer"],
    defaults: { question: "", answer: "", sort_order: 99, published: true },
    fields: [
      { name: "question", label: "Question", type: "text", required: true },
      { name: "answer", label: "Answer", type: "textarea" },
      { name: "sort_order", label: "Order", type: "number", required: true },
      published,
    ],
  },
};

function Stat({ icon, label, value }: { icon: ReactNode; label: string; value: number | undefined }) {
  return (
    <div className="rounded-2xl border border-border bg-card p-6">
      <div className="grid size-11 place-items-center rounded-xl bg-accent text-primary [&_svg]:size-5">{icon}</div>
      <p className="mt-4 font-display text-4xl font-medium">{value ?? "—"}</p>
      <p className="mt-1 text-sm text-muted-foreground">{label}</p>
    </div>
  );
}

function Overview() {
  const counts = useQuery({
    queryKey: ["admin", "counts"],
    queryFn: async () => {
      const count = async (table: string, filter?: (q: ReturnType<ReturnType<typeof db.from>["select"]>) => unknown) => {
        const base = db.from(table).select("*", { count: "exact", head: true });
        const res = (await (filter ? filter(base) : base)) as { count: number | null; error: { message: string } | null };
        if (res.error) throw new Error(res.error.message);
        return res.count ?? 0;
      };
      const [members, books, events, testimonials, media] = await Promise.all([
        count("member_applications"),
        count("books", (q) => q.eq("published", true)),
        count("events", (q) => q.eq("published", true).eq("status", "upcoming")),
        count("testimonials", (q) => q.eq("published", true)),
        count("media_items"),
      ]);
      return { members, books, events, testimonials, media };
    },
  });
  const c = counts.data;
  return (
    <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-5">
      <Stat icon={<Users />} label="Total registered members" value={c?.members} />
      <Stat icon={<BookOpen />} label="Total published books" value={c?.books} />
      <Stat icon={<CalendarDays />} label="Upcoming events" value={c?.events} />
      <Stat icon={<MessageSquareQuote />} label="Published reviews" value={c?.testimonials} />
      <Stat icon={<PlayCircle />} label="Total media resources" value={c?.media} />
    </div>
  );
}

const csvCell = (v: unknown) => `"${String(v ?? "").replace(/"/g, '""')}"`;

function Applications() {
  const qc = useQueryClient();
  const list = useQuery({
    queryKey: ["admin", "member_applications"],
    queryFn: async () => {
      const { data, error } = await db.from("member_applications").select("*").order("created_at", { ascending: false });
      if (error) throw new Error(error.message);
      return (data ?? []) as Row[];
    },
  });
  const setStatus = useMutation({
    mutationFn: async ({ id, status }: { id: string; status: string }) => {
      const { error } = await db.from("member_applications").update({ status }).eq("id", id);
      if (error) throw new Error(error.message);
    },
    onSuccess: () => invalidateAll(qc, "member_applications"),
    onError: () => toast.error("That change could not be saved."),
  });

  function exportCsv() {
    const cols = ["full_name", "email", "phone", "country", "reason", "status", "created_at"];
    const lines = [cols.join(","), ...(list.data ?? []).map((r) => cols.map((c) => csvCell(r[c])).join(","))];
    const url = URL.createObjectURL(new Blob(["\uFEFF" + lines.join("\r\n")], { type: "text/csv;charset=utf-8" }));
    const a = document.createElement("a");
    a.href = url;
    a.download = `tbbc-membership-applications-${new Date().toISOString().slice(0, 10)}.csv`;
    document.body.appendChild(a);
    a.click();
    a.remove();
    setTimeout(() => URL.revokeObjectURL(url), 1000);
  }

  const tone: Record<string, string> = { pending: "bg-accent text-foreground", approved: "bg-primary text-primary-foreground", rejected: "bg-destructive/10 text-destructive" };

  return (
    <div>
      <div className="flex flex-wrap items-end justify-between gap-4">
        <p className="max-w-2xl text-muted-foreground">Everyone who has applied to join TBBC, newest first.</p>
        <Button variant="soft" onClick={exportCsv} disabled={!list.data?.length}>
          <Download /> Export membership records
        </Button>
      </div>
      <div className="mt-6 overflow-x-auto rounded-2xl border border-border bg-card">
        <table className="w-full min-w-[760px] text-left text-sm">
          <thead className="border-b border-border bg-secondary/60 text-xs tracking-wider text-muted-foreground uppercase">
            <tr>
              {["Name", "Contact", "Country", "Why they want to join", "Applied", "Status", ""].map((h) => (
                <th key={h} className="px-4 py-3 font-semibold">
                  {h}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {(list.data ?? []).length === 0 ? (
              <tr>
                <td colSpan={7} className="px-4 py-10 text-center text-muted-foreground">
                  {list.isLoading ? "Loading…" : "No applications yet."}
                </td>
              </tr>
            ) : (
              list.data?.map((r) => (
                <tr key={r.id} className="border-b border-border align-top last:border-0">
                  <td className="px-4 py-3 font-medium">{String(r["full_name"])}</td>
                  <td className="px-4 py-3">
                    {String(r["email"])}
                    <br />
                    <span className="text-muted-foreground">{String(r["phone"])}</span>
                  </td>
                  <td className="px-4 py-3">{String(r["country"])}</td>
                  <td className="max-w-xs px-4 py-3 text-muted-foreground">{String(r["reason"] || "—")}</td>
                  <td className="px-4 py-3 whitespace-nowrap">{new Date(String(r["created_at"])).toLocaleDateString()}</td>
                  <td className="px-4 py-3">
                    <span className={`rounded-full px-2.5 py-1 text-xs font-semibold capitalize ${tone[String(r["status"])] ?? ""}`}>{String(r["status"])}</span>
                  </td>
                  <td className="px-4 py-3 text-right whitespace-nowrap">
                    <Button variant="ghost" size="sm" disabled={r["status"] === "approved"} onClick={() => setStatus.mutate({ id: r.id, status: "approved" })}>
                      Approve
                    </Button>
                    <Button variant="ghost" size="sm" disabled={r["status"] === "rejected"} onClick={() => setStatus.mutate({ id: r.id, status: "rejected" })}>
                      Reject
                    </Button>
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}

const settingFields: { key: string; label: string; long?: boolean; help?: string }[] = [
  { key: "announcement", label: "Homepage announcement", help: "Shown as a small banner on every page. Leave empty to hide it." },
  { key: "about_story", label: "About Us — Our Story", long: true },
  { key: "about_mission", label: "About Us — Our Mission", long: true },
  { key: "about_vision", label: "About Us — Our Vision", long: true },
  { key: "about_values", label: "About Us — Our Core Values", long: true, help: "One value per line." },
  { key: "member_count", label: "Community size shown on the website", help: "For example 800+. Leave empty to hide it." },
  { key: "join_link", label: "Community joining link", help: "For example your WhatsApp community invitation. Shown after someone applies." },
  { key: "contact_email", label: "Contact email address" },
  { key: "facebook_url", label: "Facebook link" },
  { key: "instagram_url", label: "Instagram link" },
  { key: "x_url", label: "X link" },
];

function SiteContent() {
  const qc = useQueryClient();
  const [values, setValues] = useState<Record<string, string>>({});
  const current = useQuery({
    queryKey: ["admin", "site_settings"],
    queryFn: async () => {
      const { data, error } = await supabase.from("site_settings").select("key,value");
      if (error) throw new Error(error.message);
      return Object.fromEntries((data ?? []).map((r) => [r.key, r.value])) as Record<string, string>;
    },
  });
  useEffect(() => {
    if (current.data) setValues(current.data);
  }, [current.data]);

  const save = useMutation({
    mutationFn: async () => {
      const rows = settingFields.map((f) => ({ key: f.key, value: (values[f.key] ?? "").trim(), updated_at: new Date().toISOString() }));
      const { error } = await supabase.from("site_settings").upsert(rows);
      if (error) throw new Error(error.message);
    },
    onSuccess: () => {
      toast.success("Website content saved");
      invalidateAll(qc, "site_settings");
    },
    onError: () => toast.error("Your changes could not be saved. Please try again."),
  });

  return (
    <form
      onSubmit={(e: FormEvent) => {
        e.preventDefault();
        save.mutate();
      }}
      className="max-w-3xl space-y-5 rounded-2xl border border-border bg-card p-6 sm:p-8"
    >
      {settingFields.map((f) => (
        <div key={f.key} className="space-y-1.5">
          <Label htmlFor={`setting-${f.key}`}>{f.label}</Label>
          {f.long ? (
            <Textarea id={`setting-${f.key}`} rows={4} value={values[f.key] ?? ""} onChange={(e) => setValues({ ...values, [f.key]: e.target.value })} />
          ) : (
            <Input id={`setting-${f.key}`} value={values[f.key] ?? ""} onChange={(e) => setValues({ ...values, [f.key]: e.target.value })} />
          )}
          {f.help ? <p className="text-xs text-muted-foreground">{f.help}</p> : null}
        </div>
      ))}
      <Button type="submit" variant="brand" disabled={save.isPending || current.isLoading}>
        Save website content
      </Button>
    </form>
  );
}

function Inbox() {
  const messages = useQuery({
    queryKey: ["admin", "contact_messages"],
    queryFn: async () => {
      const { data, error } = await supabase.from("contact_messages").select("*").order("created_at", { ascending: false });
      if (error) throw new Error(error.message);
      return data ?? [];
    },
  });
  const subscribers = useQuery({
    queryKey: ["admin", "newsletter_subscribers"],
    queryFn: async () => {
      const { data, error } = await supabase.from("newsletter_subscribers").select("*").order("created_at", { ascending: false });
      if (error) throw new Error(error.message);
      return data ?? [];
    },
  });
  return (
    <div className="grid gap-8 lg:grid-cols-[1.4fr_1fr]">
      <div>
        <h2 className="text-2xl font-medium">Contact messages</h2>
        <div className="mt-4 space-y-3">
          {(messages.data ?? []).length === 0 ? <p className="text-muted-foreground">No messages yet.</p> : null}
          {messages.data?.map((m) => (
            <article key={m.id} className="rounded-2xl border border-border bg-card p-5">
              <p className="font-medium">
                {m.name} · <a className="text-primary hover:underline" href={`mailto:${m.email}`}>{m.email}</a>
              </p>
              <p className="mt-2 whitespace-pre-wrap text-muted-foreground">{m.message}</p>
              <p className="mt-2 text-xs text-muted-foreground">{new Date(m.created_at).toLocaleString()}</p>
            </article>
          ))}
        </div>
      </div>
      <div>
        <h2 className="text-2xl font-medium">Newsletter sign-ups</h2>
        <ul className="mt-4 divide-y divide-border rounded-2xl border border-border bg-card">
          {(subscribers.data ?? []).length === 0 ? <li className="p-5 text-muted-foreground">No sign-ups yet.</li> : null}
          {subscribers.data?.map((s) => (
            <li key={s.id} className="flex justify-between gap-4 px-5 py-3 text-sm">
              <span>{s.email}</span>
              <span className="text-muted-foreground">{new Date(s.created_at).toLocaleDateString()}</span>
            </li>
          ))}
        </ul>
      </div>
    </div>
  );
}

const tabs = [
  { id: "overview", label: "Overview" },
  { id: "books", label: "Books" },
  { id: "events", label: "Events" },
  { id: "members", label: "Members" },
  { id: "testimonials", label: "Testimonials" },
  { id: "media_items", label: "Media" },
  { id: "faqs", label: "FAQs" },
  { id: "content", label: "Website content" },
  { id: "inbox", label: "Messages" },
];

export function AdminDashboard({ email }: { email: string }) {
  const groups = [
    { label: "Overview", items: [{ id: "overview", label: "Dashboard", icon: LayoutDashboard }] },
    {
      label: "Content",
      items: [
        { id: "books", label: "Reading list", icon: BookOpen },
        { id: "events", label: "Events", icon: CalendarDays },
        { id: "media_items", label: "Media", icon: PlayCircle },
        { id: "testimonials", label: "Testimonials", icon: MessageSquareQuote },
        { id: "faqs", label: "FAQs", icon: MessageSquareQuote },
      ],
    },
    {
      label: "Community",
      items: [
        { id: "members", label: "Membership applications", icon: Users },
        { id: "inbox", label: "Messages", icon: Mail },
      ],
    },
    { label: "System", items: [{ id: "content", label: "Website settings", icon: Settings }] },
  ];

  return (
    <div className="min-h-screen bg-background text-foreground">
      <Tabs defaultValue="overview" className="min-h-screen">
        <aside className="fixed inset-y-0 left-0 z-40 hidden w-64 flex-col border-r border-slate-800 bg-[#111827] text-slate-300 lg:flex">
          <div className="flex h-20 items-center gap-3 border-b border-white/10 px-6">
            <div className="grid size-10 place-items-center rounded-xl bg-primary text-primary-foreground font-display text-xl font-bold">T</div>
            <div>
              <p className="font-semibold tracking-tight text-white">TBBC</p>
              <p className="text-[10px] font-semibold uppercase tracking-[0.2em] text-slate-400">Admin portal</p>
            </div>
          </div>
          <TabsList className="flex h-auto flex-1 flex-col items-stretch justify-start gap-6 bg-transparent p-5">
            {groups.map((group) => (
              <div key={group.label} className="space-y-1">
                <p className="px-3 pb-2 text-[10px] font-bold uppercase tracking-[0.18em] text-slate-500">{group.label}</p>
                {group.items.map((item) => {
                  const Icon = item.icon;
                  return (
                    <TabsTrigger key={item.id} value={item.id} className="flex w-full items-center justify-start gap-3 rounded-lg px-3 py-2.5 text-sm font-medium text-slate-400 transition hover:bg-white/5 hover:text-white data-[state=active]:bg-primary data-[state=active]:text-white">
                      <Icon className="size-4" />
                      {item.label}
                    </TabsTrigger>
                  );
                })}
              </div>
            ))}
          </TabsList>
          <div className="border-t border-white/10 p-5">
            <div className="mb-4 flex items-center gap-3">
              <div className="grid size-9 place-items-center rounded-full bg-primary/20 text-xs font-bold text-primary-foreground">{email.slice(0, 2).toUpperCase()}</div>
              <div className="min-w-0">
                <p className="truncate text-sm font-medium text-white">Administrator</p>
                <p className="truncate text-xs text-slate-500">{email}</p>
              </div>
            </div>
            <Button variant="ghost" size="sm" className="w-full justify-start gap-2 text-slate-400 hover:bg-white/5 hover:text-white" onClick={() => supabase.auth.signOut()}>
              <LogOut className="size-4" /> Sign out
            </Button>
          </div>
        </aside>
        <div className="lg:pl-64">
          <header className="sticky top-0 z-30 flex h-20 items-center justify-between border-b border-border/70 bg-card/90 px-5 backdrop-blur-xl sm:px-8">
            <div>
              <p className="text-xs font-semibold uppercase tracking-[0.16em] text-primary">The Becoming Book Club</p>
              <h1 className="mt-1 text-xl font-semibold tracking-tight sm:text-2xl">Manage your website</h1>
            </div>
            <div className="flex items-center gap-2">
              <Button asChild variant="soft" size="sm" className="hidden h-9 px-4 sm:flex">
                <Link to="/"><ExternalLink /> View website</Link>
              </Button>
              <Button variant="ghost" size="icon" className="size-9 rounded-full" aria-label="Notifications"><Mail className="size-4" /></Button>
              <div className="grid size-9 place-items-center rounded-full bg-primary text-sm font-bold text-primary-foreground">{email.slice(0, 2).toUpperCase()}</div>
            </div>
          </header>
          <main className="mx-auto max-w-[1500px] px-5 py-8 sm:px-8 sm:py-10">
            <div className="mb-8 flex items-end justify-between gap-4">
              <div>
                <p className="text-sm text-muted-foreground">Welcome back, administrator.</p>
                <p className="mt-1 text-sm text-muted-foreground">Here’s what’s happening across your reading community.</p>
              </div>
              <Button asChild variant="brand" className="hidden sm:flex"><Link to="/reading-journey">View reading journey <ExternalLink /></Link></Button>
            </div>
            <div className="mb-8 overflow-x-auto lg:hidden">
              <TabsList className="inline-flex h-auto min-w-max gap-1 rounded-xl bg-card p-1 shadow-sm">
                {tabs.map((t) => <TabsTrigger key={t.id} value={t.id} className="px-3 py-2 text-xs">{t.label}</TabsTrigger>)}
              </TabsList>
            </div>
          <div>
            <TabsContent value="overview">
              <Overview />
            </TabsContent>
            {Object.entries(resources).map(([id, resource]) => (
              <TabsContent key={id} value={id}>
                <ResourceManager resource={resource} />
              </TabsContent>
            ))}
            <TabsContent value="members">
              <Applications />
            </TabsContent>
            <TabsContent value="content">
              <SiteContent />
            </TabsContent>
            <TabsContent value="inbox">
              <Inbox />
            </TabsContent>
          </div>
          </main>
        </div>
      </Tabs>
    </div>
  );
}
