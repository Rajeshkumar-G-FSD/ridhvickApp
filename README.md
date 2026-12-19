# RIDHVICK APPARELS website

A Next.js 14 + Supabase starter for the RIDHVICK APPARELS six-brand B2B website.

## Included
- Responsive corporate homepage and shared navigation/footer.
- Brand pages for AVRO, PARQUE, REZON, WEAVORA, CREWON and VAYRO.
- Searchable catalogue with brand filter and PDF download.
- B2B enquiry form and server-side Supabase persistence.
- Single-master-admin login, product creation/deletion and enquiry status management.
- Supabase SQL schema with row-level security and public product image bucket.

## Run locally
1. Install Node.js 20 or newer.
2. Run `npm install`.
3. Copy `.env.example` to `.env.local` and fill in Supabase values.
4. Run the SQL in `supabase/schema.sql` in your Supabase project's SQL Editor.
5. In Supabase Authentication, create your master admin user (email/password).
6. Copy that user's UUID and run `insert into public.admin_users(user_id) values ('YOUR-UUID');` in SQL Editor.
7. Run `npm run dev`; open http://localhost:3000. Admin is at `/admin`.

## Deploy to Vercel
1. Create a GitHub repository and push this project.
2. Import the repository into Vercel; framework preset is Next.js.
3. Add `NEXT_PUBLIC_SUPABASE_URL`, `NEXT_PUBLIC_SUPABASE_ANON_KEY`, and `SUPABASE_SERVICE_ROLE_KEY` in Vercel Project Settings → Environment Variables. The service-role key is server-only; never prefix it with `NEXT_PUBLIC_` and never expose it in browser code.
4. Deploy. In Supabase Authentication → URL Configuration, set the Site URL to your production domain and add the Vercel preview/production redirect URLs if needed.
5. Connect your domain in Vercel → Project Settings → Domains and update the DNS records at your domain registrar as Vercel instructs.

## Important production setup
- Keep the Supabase service-role key private. Rotate it if it is ever exposed.
- Enable email confirmation / secure password policy as appropriate.
- Create exactly one master admin user and insert only that user's UUID into `admin_users`.
- Configure database backups and test enquiry submissions before launch.
- Replace illustrative stock photography with approved RIDHVICK product/factory photographs and confirm all product specifications, certifications, capacity claims and contact details before publishing.
- Product catalogue PDF is a starter overview; replace with approved brand-wise catalogues when available.

## Notes
- Public enquiry submission requires `SUPABASE_SERVICE_ROLE_KEY` in the server environment.
- Product data is seeded as illustrative category tiles in the UI; use Admin to add real product records. The catalogue shows those DB records alongside the starter category list until the starter data is replaced in a future content migration.
