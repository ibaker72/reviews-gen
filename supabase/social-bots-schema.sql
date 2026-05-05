-- Social Bots Schema
-- Run this after the base schema.sql

-- ============================================================
-- Bot Personas (custom AI personalities per org)
-- ============================================================
create table public.bot_personas (
  id uuid primary key default gen_random_uuid(),
  org_id uuid not null references public.organizations(id) on delete cascade,
  name text not null,
  tone text not null default 'friendly' check (tone in ('friendly', 'professional', 'casual', 'witty', 'empathetic')),
  instructions text not null default '',
  avatar_url text,
  is_active boolean not null default true,
  created_at timestamptz not null default now()
);

alter table public.bot_personas enable row level security;

create index bot_personas_org_id_idx on public.bot_personas(org_id);

-- ============================================================
-- Social Accounts (connected platform accounts per org)
-- ============================================================
create table public.social_accounts (
  id uuid primary key default gen_random_uuid(),
  org_id uuid not null references public.organizations(id) on delete cascade,
  platform text not null check (platform in ('instagram', 'twitter', 'facebook', 'tiktok', 'linkedin')),
  handle text not null,
  platform_user_id text not null,
  access_token text not null,
  refresh_token text,
  token_expires_at timestamptz,
  is_active boolean not null default true,
  reply_to_comments boolean not null default true,
  reply_to_mentions boolean not null default true,
  comment_on_others boolean not null default false,
  reply_to_dms boolean not null default true,
  created_at timestamptz not null default now(),
  unique(org_id, platform, platform_user_id)
);

alter table public.social_accounts enable row level security;

create index social_accounts_org_id_idx on public.social_accounts(org_id);

-- ============================================================
-- Social Interactions (log of all bot activity)
-- ============================================================
create table public.social_interactions (
  id uuid primary key default gen_random_uuid(),
  org_id uuid not null references public.organizations(id) on delete cascade,
  social_account_id uuid references public.social_accounts(id) on delete set null,
  persona_id uuid references public.bot_personas(id) on delete set null,
  platform text not null check (platform in ('instagram', 'twitter', 'facebook', 'tiktok', 'linkedin')),
  interaction_type text not null check (interaction_type in ('comment_reply', 'mention_reply', 'post_comment', 'dm_reply')),
  external_post_id text not null,
  external_comment_id text,
  author_handle text not null,
  original_content text not null,
  bot_response text,
  status text not null default 'pending' check (status in ('pending', 'sent', 'failed', 'skipped')),
  error_message text,
  created_at timestamptz not null default now()
);

alter table public.social_interactions enable row level security;

create index social_interactions_org_id_idx on public.social_interactions(org_id);
create index social_interactions_created_at_idx on public.social_interactions(org_id, created_at desc);

-- ============================================================
-- Row Level Security Policies
-- ============================================================

-- Bot personas
create policy "Org members can view bot personas"
  on public.bot_personas for select
  using (
    exists (
      select 1 from public.org_members
      where org_members.org_id = bot_personas.org_id
        and org_members.user_id = auth.uid()
    )
  );

create policy "Org members can insert bot personas"
  on public.bot_personas for insert
  with check (
    exists (
      select 1 from public.org_members
      where org_members.org_id = bot_personas.org_id
        and org_members.user_id = auth.uid()
    )
  );

create policy "Org members can update bot personas"
  on public.bot_personas for update
  using (
    exists (
      select 1 from public.org_members
      where org_members.org_id = bot_personas.org_id
        and org_members.user_id = auth.uid()
    )
  );

create policy "Org members can delete bot personas"
  on public.bot_personas for delete
  using (
    exists (
      select 1 from public.org_members
      where org_members.org_id = bot_personas.org_id
        and org_members.user_id = auth.uid()
    )
  );

-- Social accounts
create policy "Org members can view social accounts"
  on public.social_accounts for select
  using (
    exists (
      select 1 from public.org_members
      where org_members.org_id = social_accounts.org_id
        and org_members.user_id = auth.uid()
    )
  );

create policy "Org members can insert social accounts"
  on public.social_accounts for insert
  with check (
    exists (
      select 1 from public.org_members
      where org_members.org_id = social_accounts.org_id
        and org_members.user_id = auth.uid()
    )
  );

create policy "Org members can update social accounts"
  on public.social_accounts for update
  using (
    exists (
      select 1 from public.org_members
      where org_members.org_id = social_accounts.org_id
        and org_members.user_id = auth.uid()
    )
  );

create policy "Org members can delete social accounts"
  on public.social_accounts for delete
  using (
    exists (
      select 1 from public.org_members
      where org_members.org_id = social_accounts.org_id
        and org_members.user_id = auth.uid()
    )
  );

-- Social interactions
create policy "Org members can view social interactions"
  on public.social_interactions for select
  using (
    exists (
      select 1 from public.org_members
      where org_members.org_id = social_interactions.org_id
        and org_members.user_id = auth.uid()
    )
  );

-- ============================================================
-- Service role policies
-- ============================================================

create policy "Service role full access to bot_personas"
  on public.bot_personas for all
  using (auth.role() = 'service_role')
  with check (auth.role() = 'service_role');

create policy "Service role full access to social_accounts"
  on public.social_accounts for all
  using (auth.role() = 'service_role')
  with check (auth.role() = 'service_role');

create policy "Service role full access to social_interactions"
  on public.social_interactions for all
  using (auth.role() = 'service_role')
  with check (auth.role() = 'service_role');
