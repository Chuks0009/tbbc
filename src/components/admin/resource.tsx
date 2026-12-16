import type { SupabaseClient } from "@supabase/supabase-js";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { Loader2, Pencil, Plus, Trash2, Upload } from "lucide-react";
import { useState, type FormEvent } from "react";
import { toast } from "sonner";

import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Switch } from "@/components/ui/switch";
import { Textarea } from "@/components/ui/textarea";
import { supabase } from "@/integrations/supabase/client";

// The admin screens are driven by table name, so they use the client without per-table types.
export const db = supabase as unknown as SupabaseClient;
export type Row = Record<string, unknown> & { id: string };

export type Field = {
  name: string;
  label: string;
  type: "text" | "textarea" | "number" | "select" | "switch" | "image" | "datetime";
  options?: { value: string; label: string }[];
  required?: boolean;
  help?: string;
};

export type Resource = {
  table: string;
  singular: string;
  description: string;
  orderBy: { column: string; ascending: boolean }[];
  fields: Field[];
  columns: string[];
  defaults: Record<string, unknown>;
};

/** Uploads a picture to the private media store and returns a long-lived link to it. */
export async function uploadImage(file: File): Promise<string> {
  const ext = file.name.split(".").pop()?.toLowerCase() ?? "jpg";
  const path = `${crypto.randomUUID()}.${ext}`;
  const { error } = await supabase.storage.from("media").upload(path, file, { contentType: file.type });
  if (error) throw new Error(error.message);
  const { data, error: signError } = await supabase.storage.from("media").createSignedUrl(path, 60 * 60 * 24 * 365 * 10);
  if (signError || !data) throw new Error(signError?.message ?? "Could not create image link");
  return data.signedUrl;
}

const toLocal = (iso: unknown) => {
  if (typeof iso !== "string" || !iso) return "";
  const d = new Date(iso);
  return new Date(d.getTime() - d.getTimezoneOffset() * 60000).toISOString().slice(0, 16);
};

export function invalidateAll(qc: ReturnType<typeof useQueryClient>, table: string) {
  void qc.invalidateQueries({ queryKey: ["admin", table] });
  void qc.invalidateQueries({ queryKey: ["admin", "counts"] });
  void qc.invalidateQueries({ queryKey: ["site"] });
}

function FieldInput({ field, value, onChange }: { field: Field; value: unknown; onChange: (v: unknown) => void }) {
  const id = `field-${field.name}`;
  const [uploading, setUploading] = useState(false);
  if (field.type === "switch") {
    return (
      <div className="flex items-center justify-between rounded-xl border border-border px-4 py-3">
        <Label htmlFor={id}>{field.label}</Label>
        <Switch id={id} checked={value === true} onCheckedChange={onChange} />
      </div>
    );
  }
  return (
    <div className="space-y-1.5">
      <Label htmlFor={id}>{field.label}</Label>
      {field.type === "textarea" ? (
        <Textarea id={id} rows={4} value={String(value ?? "")} onChange={(e) => onChange(e.target.value)} />
      ) : field.type === "select" ? (
        <Select value={String(value ?? "")} onValueChange={onChange}>
          <SelectTrigger id={id}>
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            {field.options?.map((o) => (
              <SelectItem key={o.value} value={o.value}>
                {o.label}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      ) : field.type === "image" ? (
        <div className="flex items-center gap-4">
          {typeof value === "string" && value ? <img src={value} alt="" className="h-20 w-16 rounded-md object-cover" /> : null}
          <div className="flex-1 space-y-2">
            <label className="inline-flex cursor-pointer items-center gap-2 rounded-full border border-border px-4 py-2 text-sm font-medium hover:bg-secondary">
              {uploading ? <Loader2 className="size-4 animate-spin" /> : <Upload className="size-4" />}
              {uploading ? "Uploading…" : "Upload picture"}
              <input
                id={id}
                type="file"
                accept="image/*"
                className="sr-only"
                onChange={async (e) => {
                  const file = e.target.files?.[0];
                  if (!file) return;
                  setUploading(true);
                  try {
                    onChange(await uploadImage(file));
                  } catch {
                    toast.error("The picture could not be uploaded. Please try again.");
                  } finally {
                    setUploading(false);
                  }
                }}
              />
            </label>
            {typeof value === "string" && value ? (
              <button type="button" className="ml-3 text-sm text-muted-foreground hover:underline" onClick={() => onChange("")}>
                Remove
              </button>
            ) : null}
          </div>
        </div>
      ) : field.type === "datetime" ? (
        <Input id={id} type="datetime-local" value={toLocal(value)} onChange={(e) => onChange(e.target.value ? new Date(e.target.value).toISOString() : "")} />
      ) : (
        <Input
          id={id}
          type={field.type === "number" ? "number" : "text"}
          value={String(value ?? "")}
          onChange={(e) => onChange(field.type === "number" ? (e.target.value === "" ? "" : Number(e.target.value)) : e.target.value)}
        />
      )}
      {field.help ? <p className="text-xs text-muted-foreground">{field.help}</p> : null}
    </div>
  );
}

function cell(row: Row, field: Field | undefined, name: string) {
  const v = row[name];
  if (field?.type === "image") return typeof v === "string" && v ? <img src={v} alt="" className="h-14 w-10 rounded object-cover" /> : <span className="text-muted-foreground">—</span>;
  if (field?.type === "datetime") return typeof v === "string" && v ? new Date(v).toLocaleString() : "—";
  if (v === null || v === undefined || v === "") return <span className="text-muted-foreground">—</span>;
  const s = String(v);
  return s.length > 70 ? `${s.slice(0, 70)}…` : s;
}

export function ResourceManager({ resource }: { resource: Resource }) {
  const qc = useQueryClient();
  const [editing, setEditing] = useState<Record<string, unknown> | null>(null);
  const hasPublished = resource.fields.some((f) => f.name === "published");

  const list = useQuery({
    queryKey: ["admin", resource.table],
    queryFn: async () => {
      let q = db.from(resource.table).select("*");
      for (const o of resource.orderBy) q = q.order(o.column, { ascending: o.ascending });
      const { data, error } = await q;
      if (error) throw new Error(error.message);
      return (data ?? []) as Row[];
    },
  });

  const save = useMutation({
    mutationFn: async (values: Record<string, unknown>) => {
      const payload: Record<string, unknown> = {};
      for (const f of resource.fields) {
        const v = values[f.name];
        payload[f.name] = v === "" && !f.required ? (f.type === "textarea" && f.name === "answer" ? "" : null) : v;
      }
      const id = values["id"];
      const res = typeof id === "string" ? await db.from(resource.table).update(payload).eq("id", id) : await db.from(resource.table).insert(payload);
      if (res.error) throw new Error(res.error.message);
    },
    onSuccess: () => {
      toast.success(`${resource.singular} saved`);
      setEditing(null);
      invalidateAll(qc, resource.table);
    },
    onError: () => toast.error("Your changes could not be saved. Please check the form and try again."),
  });

  const patch = useMutation({
    mutationFn: async ({ id, values }: { id: string; values: Record<string, unknown> }) => {
      const { error } = await db.from(resource.table).update(values).eq("id", id);
      if (error) throw new Error(error.message);
    },
    onSuccess: () => invalidateAll(qc, resource.table),
    onError: () => toast.error("That change could not be saved."),
  });

  const remove = useMutation({
    mutationFn: async (id: string) => {
      const { error } = await db.from(resource.table).delete().eq("id", id);
      if (error) throw new Error(error.message);
    },
    onSuccess: () => {
      toast.success(`${resource.singular} deleted`);
      invalidateAll(qc, resource.table);
    },
    onError: () => toast.error("That item could not be deleted."),
  });

  function onSubmit(e: FormEvent) {
    e.preventDefault();
    if (!editing) return;
    const missing = resource.fields.find((f) => f.required && (editing[f.name] === "" || editing[f.name] === null || editing[f.name] === undefined));
    if (missing) {
      toast.error(`Please fill in "${missing.label}".`);
      return;
    }
    save.mutate(editing);
  }

  const fieldOf = (name: string) => resource.fields.find((f) => f.name === name);

  return (
    <div>
      <div className="flex flex-wrap items-end justify-between gap-4">
        <p className="max-w-2xl text-muted-foreground">{resource.description}</p>
        <Button variant="brand" onClick={() => setEditing({ ...resource.defaults })}>
          <Plus /> Add {resource.singular.toLowerCase()}
        </Button>
      </div>

      <div className="mt-6 overflow-x-auto rounded-2xl border border-border bg-card">
        <table className="w-full min-w-[640px] text-left text-sm">
          <thead className="border-b border-border bg-secondary/60 text-xs tracking-wider text-muted-foreground uppercase">
            <tr>
              {resource.columns.map((c) => (
                <th key={c} className="px-4 py-3 font-semibold">
                  {fieldOf(c)?.label ?? c}
                </th>
              ))}
              {hasPublished ? <th className="px-4 py-3 font-semibold">Published</th> : null}
              <th className="px-4 py-3" />
            </tr>
          </thead>
          <tbody>
            {list.isLoading ? (
              <tr>
                <td colSpan={99} className="px-4 py-10 text-center text-muted-foreground">
                  Loading…
                </td>
              </tr>
            ) : list.isError ? (
              <tr>
                <td colSpan={99} className="px-4 py-10 text-center text-destructive">
                  This list could not be loaded. Please refresh the page.
                </td>
              </tr>
            ) : (list.data ?? []).length === 0 ? (
              <tr>
                <td colSpan={99} className="px-4 py-10 text-center text-muted-foreground">
                  Nothing here yet. Use “Add {resource.singular.toLowerCase()}” to create the first one.
                </td>
              </tr>
            ) : (
              list.data?.map((row) => (
                <tr key={row.id} className="border-b border-border last:border-0">
                  {resource.columns.map((c) => (
                    <td key={c} className="px-4 py-3 align-middle">
                      {cell(row, fieldOf(c), c)}
                    </td>
                  ))}
                  {hasPublished ? (
                    <td className="px-4 py-3">
                      <Switch
                        aria-label={`Published: ${String(row[resource.columns[1] ?? "id"] ?? row.id)}`}
                        checked={row["published"] === true}
                        onCheckedChange={(v) => patch.mutate({ id: row.id, values: { published: v } })}
                      />
                    </td>
                  ) : null}
                  <td className="px-4 py-3 text-right whitespace-nowrap">
                    <Button variant="ghost" size="icon" aria-label="Edit" onClick={() => setEditing({ ...row })}>
                      <Pencil />
                    </Button>
                    <Button
                      variant="ghost"
                      size="icon"
                      aria-label="Delete"
                      onClick={() => {
                        if (window.confirm(`Delete this ${resource.singular.toLowerCase()}? This cannot be undone.`)) remove.mutate(row.id);
                      }}
                    >
                      <Trash2 className="text-destructive" />
                    </Button>
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>

      <Dialog open={editing !== null} onOpenChange={(o) => !o && setEditing(null)}>
        <DialogContent className="max-h-[92svh] overflow-y-auto sm:max-w-xl">
          <DialogHeader>
            <DialogTitle className="font-display text-2xl">
              {editing?.["id"] ? "Edit" : "Add"} {resource.singular.toLowerCase()}
            </DialogTitle>
            <DialogDescription>Changes appear on the website as soon as you save.</DialogDescription>
          </DialogHeader>
          {editing ? (
            <form onSubmit={onSubmit} className="space-y-4">
              {resource.fields.map((f) => (
                <FieldInput key={f.name} field={f} value={editing[f.name]} onChange={(v) => setEditing((prev) => (prev ? { ...prev, [f.name]: v } : prev))} />
              ))}
              <div className="flex justify-end gap-2 pt-2">
                <Button type="button" variant="soft" onClick={() => setEditing(null)}>
                  Cancel
                </Button>
                <Button type="submit" variant="brand" disabled={save.isPending}>
                  {save.isPending ? <Loader2 className="animate-spin" /> : null} Save
                </Button>
              </div>
            </form>
          ) : null}
        </DialogContent>
      </Dialog>
    </div>
  );
}
