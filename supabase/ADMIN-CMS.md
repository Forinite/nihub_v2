# NIHUB Admin CMS guide

The CMS is available at `/admin`. It uses Supabase Auth email/password
sign-in. Only authenticated users listed in `public.admin_users` can access
drafts or change content. The CMS uses the publishable key and the user's
session; it does not use a service-role key.

## Enable administrator access

1. Apply all migrations in `migrations/` in filename order, then run the seed
   scripts listed in [`README.md`](./README.md).
2. In Supabase Dashboard, open **Authentication → Users** and create an
   administrator account with email and password.
3. Copy that account's user UUID and add it to the allowlist in the SQL Editor:

   ```sql
   insert into public.admin_users (user_id)
   values ('<auth-user-uuid>');
   ```

4. Visit `/admin/login` and sign in with that account.

To revoke CMS access, delete that user's row from `public.admin_users`. The
account remains available for other Supabase Auth uses.

## Editing and publishing content

The CMS follows the public site. The sidebar lists its pages (Home, About us,
Communities, Services, Events and training), and each page shows its sections in
order, using the same cards visitors see.

- The **pencil** on a card opens the edit panel, with a live preview beside the
  form.
- The **eye** hides a published item or publishes a draft. Drafts have a dashed
  outline and a Draft label.
- **Add** in a section heading creates an item. New items start as drafts.
- **Delete** is in the edit panel and is permanent.

`/admin` itself is an overview: the event on the homepage, items that need
attention (ended countdowns, drafts, placeholder `#` links) and recent edits.

Saving revalidates the site's cached routes. Every save is checked on the server
first, so an item with a missing field or an unknown icon can't be published.
Saves remain subject to database constraints and RLS.

### Changing what can be edited

`lib/admin/sections.ts` lists every section and its fields. Add a field there
and it appears in the edit panel and is accepted by the server. Image choices
are listed in `lib/admin/values.ts`, icon choices in `lib/content-icons.ts` and
`lib/content-images.ts`, and the card used for each section in
`components/admin/RecordPreview.tsx`.

Lower **Position** (`sort_order`) values appear first.
Events marked `is_featured` are eligible for the homepage and Events page
featured-event cards; mark only the intended event as featured. A featured
event's `starts_at` timestamp controls its countdown. `date_label` remains the
human-readable date shown on the cards.

Partner records have a `partner_type`, which the CMS sets from the section you
add them in (Home → Partners, or Services → Accreditors):

- `general` is used for homepage partner/sponsor logos. Supply an `image_path`
  for the image asset.
- `service` is used for the text-only service partner/accreditor list. The
  `image_path` can be left blank.

The public site only reads published records. Most public pages are revalidated
every 60 seconds; successful CMS saves also invalidate the site cache.
