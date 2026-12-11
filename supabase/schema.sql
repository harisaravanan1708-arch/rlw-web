-- Raja Lining Works: website enquiries (callback requests from the quote form).
-- Idempotent: safe to run repeatedly in the Supabase SQL editor.

create table if not exists website_enquiries (
  id uuid default gen_random_uuid() primary key,
  created_at timestamptz default now(),
  customer_name text,
  phone text not null,
  car_model text,
  car_segment text,
  service_focus text,
  finish text,
  package_name text,
  status text default 'new'
);

alter table website_enquiries add column if not exists car_model text;

-- Public (anon key) may insert only; no select policy, so enquiries are not readable from the browser.
alter table website_enquiries enable row level security;
drop policy if exists "Allow public insert" on website_enquiries;
create policy "Allow public insert" on website_enquiries for insert with check (true);

-- Basic junk-row guards, enforced by the database regardless of the client.
alter table website_enquiries drop constraint if exists phone_format;
alter table website_enquiries drop constraint if exists name_len;
alter table website_enquiries
  add constraint phone_format check (phone ~ '^[0-9 +()-]{10,20}$'),
  add constraint name_len check (char_length(customer_name) <= 120);
