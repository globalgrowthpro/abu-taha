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

## Project rules
- Dashboard tables use `RecordControls` + `useCloudShop`; records live in `shop_*` tables (jsonb payload) and only `has_role(gm)` can write. Delete means `archived=true` so order history stays intact.
- Keep `applicationVisible` separate from website `visible`; use `isProductApplicationVisible` for future app consumers so application settings never filter website products.
- Customer product views use `visibleProducts` from the store; admin views keep `products`, so hidden items remain manageable without appearing in the storefront.
- Shop data (products, branches, coupons, sample orders) lives in `src/lib/data.ts`; cart/favorites/orders/admin edits persist in browser storage via `src/lib/store.tsx` — single place to swap for a real backend later.
- `/admin/*` renders without the shop header/footer (switch in `__root.tsx`); admin menu visibility is driven by the role list in `src/routes/admin.tsx`.
