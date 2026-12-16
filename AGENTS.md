<!-- LOVABLE:BEGIN -->
> [!IMPORTANT]
> This project is connected to [Lovable](https://lovable.dev). Avoid rewriting
> published git history — force pushing, or rebasing/amending/squashing commits
> that are already pushed — as it rewrites history on Lovable's side and the
> user will likely lose their project history.
>
> Commits you push to the connected branch sync back to Lovable and show up in
> the editor, so keep the branch in a working state.

## What Lovable manages

Rules outside this block are the project's own. Change the pieces below in
Lovable, not by hand. With the [Lovable MCP](https://mcp.lovable.dev)
connected, `send_message` asks Lovable to do it; otherwise ask the user to
use the editor.

- **Database.** Do not add or edit `supabase/migrations/` or `drizzle/`.
  Ask Lovable to change the schema.
- **Generated files.** Do not edit a file whose header says it is automatically
  generated.
- **AI gateway.** Keep model calls on Lovable's gateway, and keep
  `LOVABLE_API_KEY` out of browser code.
- **Connectors.** Lovable provides native connectors. `list_connectors` shows
  which are enabled; `get_connector_setup_url` only returns the dashboard link. When a
  connector is enabled, calls go through the connector gateway and need
  `LOVABLE_API_KEY`. When Lovable does not provide one, users can bring their
  own key and store it in Secrets.
- **Secrets.** Lovable manages them. Do not put secret values in the repo.
<!-- LOVABLE:END -->

## Project rules

- Public pages read all content through one server function (`getSiteData`, query key `["site"]`) so every page server-renders from the same cached payload; admin saves invalidate that key.
- Public forms (membership, newsletter, contact) write only through server functions in `src/lib/site.functions.ts` using the admin client after zod validation; visitors have no direct insert access. Why: validation and duplicate checks cannot be bypassed.
- The admin dashboard (`/admin`, `ssr: false`) talks to the database from the browser; authorisation is enforced by row-level security via `has_role(uid, 'admin')`, never by the UI gate alone.
- The first account ever created is made administrator by a database trigger; further admins are added in `user_roles`.
- The `media` storage bucket is private (workspace blocks public buckets): uploads store a long-lived signed URL in the row.
- Book covers and scene images are CDN assets (`src/assets/**/*.asset.json`); cover URLs are stored on `books.cover_url`.
- Design tokens (brand greens, teal, gold, cream, ink) live in `src/styles.css`; components use tokens and Button variants (`brand`, `gold`, `ink`, `soft`, `glass`), not raw colours. Exception: the Google button uses Google's mandated colours.
- Motion: use `Reveal`, `Tilt` from `src/components/site/motion.tsx`; all motion must respect reduced-motion.
