-- ReviewGen Database Schema
-- Run this in your Supabase SQL editor

-- Enable required extensions
create extension if not exists "uuid-ossp";

-- ============================================================
-- Organizations (each client business)
-- ============================================================
create table public.organizations (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  industry text not null check (industry in ('dealership', 'hvac', 'moving', 'insurance', 'other')),
  slug text unique not null,
  google_place_id text,
  yelp_url text,
  facebook_url text,
  plan text not null default 'starter' check (plan in ('starter', 'growth', 'agency')),
  sms_credits integer not null default 50,
  stripe_customer_id text,
  stripe_subscription_id text,
  created_at timestamptz not null default now()
);

alter table public.organizations enable row level security;

-- ============================================================
-- Org members (users linked to orgs)
-- ============================================================
create table public.org_members (
  id uuid primary key default gen_random_uuid(),
  org_id uuid not null references public.organizations(id) on delete cascade,
  user_id uuid not null references auth.users(id) on delete cascade,
  role text not null default 'member' check (role in ('owner', 'admin', 'member')),
  created_at timestamptz not null default now(),
  unique(org_id, user_id)
);

alter table public.org_members enable row level security;

-- ============================================================
-- Customers (end customers of the business)
-- ============================================================
create table public.customers (
  id uuid primary key default gen_random_uuid(),
  org_id uuid not null references public.organizations(id) on delete cascade,
  name text not null,
  phone text,
  email text,
  tags text[] not null default '{}',
  created_at timestamptz not null default now(),
  -- prevent duplicate customers per org by phone
  unique nulls not distinct (org_id, phone)
);

alter table public.customers enable row level security;

create index customers_org_id_idx on public.customers(org_id);

-- ============================================================
-- Review requests
-- ============================================================
create table public.review_requests (
  id uuid primary key default gen_random_uuid(),
  org_id uuid not null references public.organizations(id) on delete cascade,
  customer_id uuid references public.customers(id) on delete set null,
  token text unique not null,
  channel text not null check (channel in ('sms', 'email')),
  status text not null default 'sent' check (status in ('sent', 'clicked', 'completed', 'failed')),
  platform_clicked text check (platform_clicked in ('google', 'yelp', 'facebook')),
  sent_at timestamptz not null default now(),
  clicked_at timestamptz,
  completed_at timestamptz
);

alter table public.review_requests enable row level security;

create index review_requests_org_id_idx on public.review_requests(org_id);
create index review_requests_token_idx on public.review_requests(token);
create index review_requests_sent_at_idx on public.review_requests(org_id, sent_at desc);

-- ============================================================
-- Row Level Security Policies
-- ============================================================

-- Organizations: members can read their org
create policy "Members can view their organization"
  on public.organizations for select
  using (
    exists (
      select 1 from public.org_members
      where org_members.org_id = organizations.id
        and org_members.user_id = auth.uid()
    )
  );

-- Org members: users can view memberships in their orgs
create policy "Users can view org memberships"
  on public.org_members for select
  using (user_id = auth.uid());

-- Customers: org members can CRUD
create policy "Org members can view customers"
  on public.customers for select
  using (
    exists (
      select 1 from public.org_members
      where org_members.org_id = customers.org_id
        and org_members.user_id = auth.uid()
    )
  );

create policy "Org members can insert customers"
  on public.customers for insert
  with check (
    exists (
      select 1 from public.org_members
      where org_members.org_id = customers.org_id
        and org_members.user_id = auth.uid()
    )
  );

-- Review requests: org members can CRUD
create policy "Org members can view review requests"
  on public.review_requests for select
  using (
    exists (
      select 1 from public.org_members
      where org_members.org_id = review_requests.org_id
        and org_members.user_id = auth.uid()
    )
  );

create policy "Org members can insert review requests"
  on public.review_requests for insert
  with check (
    exists (
      select 1 from public.org_members
      where org_members.org_id = review_requests.org_id
        and org_members.user_id = auth.uid()
    )
  );

-- ============================================================
-- Trigger: Auto-create org and org_member on user signup
-- ============================================================
create or replace function public.handle_new_user()
returns trigger as $$
declare
  v_org_id uuid;
  v_business_name text;
  v_industry text;
  v_slug text;
begin
  v_business_name := coalesce(new.raw_user_meta_data->>'business_name', 'My Business');
  v_industry := coalesce(new.raw_user_meta_data->>'industry', 'other');
  v_slug := lower(regexp_replace(v_business_name, '[^a-zA-Z0-9]', '-', 'g'))
    || '-' || substr(gen_random_uuid()::text, 1, 8);

  insert into public.organizations (name, industry, slug)
  values (v_business_name, v_industry, v_slug)
  returning id into v_org_id;

  insert into public.org_members (org_id, user_id, role)
  values (v_org_id, new.id, 'owner');

  return new;
end;
$$ language plpgsql security definer;

create trigger on_auth_user_created
  after insert on auth.users
  for each row execute procedure public.handle_new_user();

-- ============================================================
-- Service role policies (for API routes using service key)
-- ============================================================

-- Allow service role to read/write all tables
create policy "Service role full access to organizations"
  on public.organizations for all
  using (auth.role() = 'service_role')
  with check (auth.role() = 'service_role');

create policy "Service role full access to customers"
  on public.customers for all
  using (auth.role() = 'service_role')
  with check (auth.role() = 'service_role');

create policy "Service role full access to review_requests"
  on public.review_requests for all
  using (auth.role() = 'service_role')
  with check (auth.role() = 'service_role');

create policy "Service role full access to org_members"
  on public.org_members for all
  using (auth.role() = 'service_role')
  with check (auth.role() = 'service_role');
