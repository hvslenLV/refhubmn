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
  which are enabled; `add_connector` only returns the dashboard link. When a
  connector is enabled, calls go through the connector gateway and need
  `LOVABLE_API_KEY`. When Lovable does not provide one, users can bring their
  own key and store it in Secrets.
- **Secrets.** Lovable manages them. Do not put secret values in the repo.
<!-- LOVABLE:END -->

## RefHub architecture
- Keep onboarding instructions and participation guidance on a public guide route linked from shared navigation; explain existing payment flows without introducing financial policy through copy.
- Keep all public content at top-level routes and business workspace pages under the pathless authenticated layout, because browser sessions cannot gate SSR.
- Use generated Cloud clients and owner-scoped database functions for workspace aggregation and status transitions, because totals and payouts must remain accurate beyond Data API pagination.
- Keep profile fields separate from roles and enforce organization ownership in database policies, because editable profile data must never confer business access.
- Conversion ingestion uses a campaign-scoped secret key in a public server endpoint; keep it off storefront code and load privileged clients only after verifying that key, because browser-submitted sales can be forged.
- Keep Clipping capabilities, campaigns, submissions and financial records in separate clipping-prefixed tables and authenticated routes; reuse profiles and admin membership without changing Affiliate roles, because both products must coexist.
- Clipping financial mutations go through authenticated server functions to clipping_action_secure; the internal clipping_action RPC is not executable by users, because normalization and final-closure guards must not be bypassed. Campaign/profile locks, batch keys and immutable ledgers serialize financial changes.
- Clipping financial tests execute the applied migrations in isolated PGlite PostgreSQL; never seed fake financial activity in the shared Cloud database, because tests must not pollute user balances or immutable audit records.
- Clipping snapshots redact membership-only source fields and direct campaign reads are column-restricted, because hiding source links in the UI cannot protect private media.
- Clipping files use a private Storage bucket with owner/member/admin-scoped signed URLs, because source media, evidence and banking information must not leak through public assets.
