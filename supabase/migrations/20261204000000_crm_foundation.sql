-- Supabase supplies auth.users, auth.uid(), anon, and authenticated.
create type public.workspace_role as enum ('owner', 'field_executive', 'showroom_sales', 'billing', 'inventory');
create type public.lead_stage as enum ('captured', 'qualified', 'quoted', 'won', 'lost');

create table public.workspaces (
  id uuid primary key default gen_random_uuid(),
  slug text not null unique check (slug ~ '^[a-z0-9]+(-[a-z0-9]+)*$'),
  name text not null check (length(trim(name)) > 0),
  created_at timestamptz not null default now()
);

create table public.workspace_members (
  workspace_id uuid not null references public.workspaces (id) on delete cascade,
  user_id uuid not null references auth.users (id) on delete cascade,
  role public.workspace_role not null,
  primary key (workspace_id, user_id)
);

create index workspace_members_user_idx on public.workspace_members (user_id, workspace_id);

create table public.customers (
  workspace_id uuid not null references public.workspaces (id),
  id uuid not null default gen_random_uuid(),
  name text not null check (length(trim(name)) > 0),
  phone text,
  created_at timestamptz not null default now(),
  primary key (workspace_id, id)
);

create table public.projects (
  workspace_id uuid not null,
  id uuid not null default gen_random_uuid(),
  customer_id uuid not null,
  name text not null check (length(trim(name)) > 0),
  site_address text,
  created_at timestamptz not null default now(),
  primary key (workspace_id, id),
  unique (workspace_id, customer_id, id),
  foreign key (workspace_id, customer_id) references public.customers (workspace_id, id)
);

create table public.leads (
  workspace_id uuid not null,
  id uuid not null default gen_random_uuid(),
  customer_id uuid not null,
  project_id uuid,
  assigned_to uuid,
  title text not null check (length(trim(title)) > 0),
  source text,
  stage public.lead_stage not null default 'captured',
  next_action_at timestamptz,
  created_at timestamptz not null default now(),
  primary key (workspace_id, id),
  foreign key (workspace_id, customer_id) references public.customers (workspace_id, id),
  foreign key (workspace_id, customer_id, project_id) references public.projects (workspace_id, customer_id, id),
  foreign key (workspace_id, assigned_to) references public.workspace_members (workspace_id, user_id)
    on delete set null (assigned_to)
);

create index leads_customer_idx on public.leads (workspace_id, customer_id, project_id);
create index leads_assignee_idx on public.leads (workspace_id, assigned_to);
create index leads_next_action_idx on public.leads (workspace_id, next_action_at) where next_action_at is not null;

alter table public.workspaces enable row level security;
alter table public.workspace_members enable row level security;
alter table public.customers enable row level security;
alter table public.projects enable row level security;
alter table public.leads enable row level security;

-- Start with read access only. Workspace provisioning and live mutations need
-- their own authorization rules before the app exposes them.
revoke all on public.workspaces, public.workspace_members, public.customers,
  public.projects, public.leads from public, anon, authenticated;
grant select on public.workspaces, public.workspace_members, public.customers,
  public.projects, public.leads to authenticated;

create policy read_own_memberships on public.workspace_members for select to authenticated
  using (user_id = (select auth.uid()));

create policy read_member_workspaces on public.workspaces for select to authenticated
  using (id in (select workspace_id from public.workspace_members));

create policy read_workspace_customers on public.customers for select to authenticated
  using (workspace_id in (select workspace_id from public.workspace_members));

create policy read_workspace_projects on public.projects for select to authenticated
  using (workspace_id in (select workspace_id from public.workspace_members));

create policy read_workspace_leads on public.leads for select to authenticated
  using (workspace_id in (select workspace_id from public.workspace_members));
