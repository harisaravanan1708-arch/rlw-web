-- Run in the Supabase SQL editor to confirm website_enquiries matches what the site inserts.
select column_name, data_type, is_nullable
from information_schema.columns
where table_schema = 'public' and table_name = 'website_enquiries'
order by ordinal_position;
-- Expected columns: id, created_at, customer_name, phone, car_model, car_segment, service_focus, finish, package_name, status

-- RLS: anonymous visitors should be able to INSERT only.
select policyname, cmd, roles from pg_policies where tablename = 'website_enquiries';

-- Smoke test (then delete it):
-- insert into public.website_enquiries (customer_name, phone, car_model, status)
-- values ('Test', '+91 98765 43210', 'Test Car', 'new');
