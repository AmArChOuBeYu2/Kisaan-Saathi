-- Kisan Saathi Database Migration
-- Version: 20261017000000_initial_kisan_saathi.sql

-- Enable UUID extension
create extension if not exists "uuid-ossp";

-- 1. Farmer Profiles
create table if not exists public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  full_name text not null,
  preferred_language text default 'en' check (preferred_language in ('en', 'hi')),
  state text,
  district text,
  village text,
  farm_size numeric,
  farm_size_unit text default 'acres' check (farm_size_unit in ('acres', 'bigha', 'hectares', 'guntha')),
  crops jsonb default '[]'::jsonb,
  irrigation_method text,
  soil_type text,
  equipment_budget numeric,
  created_at timestamptz default timezone('utc'::text, now()) not null,
  updated_at timestamptz default timezone('utc'::text, now()) not null
);

-- 2. Conversations
create table if not exists public.conversations (
  id uuid primary key default gen_random_uuid(),
  user_id uuid references auth.users(id) on delete cascade not null,
  title text not null default 'New Conversation',
  created_at timestamptz default timezone('utc'::text, now()) not null,
  updated_at timestamptz default timezone('utc'::text, now()) not null
);

-- 3. Messages
create table if not exists public.messages (
  id uuid primary key default gen_random_uuid(),
  conversation_id uuid references public.conversations(id) on delete cascade not null,
  sender text not null check (sender in ('user', 'assistant')),
  content text not null,
  structured_response jsonb,
  image_url text,
  created_at timestamptz default timezone('utc'::text, now()) not null
);

-- 4. Crop Scans
create table if not exists public.crop_scans (
  id uuid primary key default gen_random_uuid(),
  user_id uuid references auth.users(id) on delete cascade not null,
  crop_name text not null,
  symptoms text not null,
  image_url text,
  suspected_issue text,
  category text,
  confidence_score numeric,
  assessment jsonb not null default '{}'::jsonb,
  created_at timestamptz default timezone('utc'::text, now()) not null
);

-- 5. Weather Advisories History
create table if not exists public.weather_advisories (
  id uuid primary key default gen_random_uuid(),
  user_id uuid references auth.users(id) on delete cascade not null,
  location_name text not null,
  weather_snapshot jsonb not null,
  advisories jsonb not null default '[]'::jsonb,
  created_at timestamptz default timezone('utc'::text, now()) not null
);

-- 6. Saved Technologies
create table if not exists public.saved_technologies (
  id uuid primary key default gen_random_uuid(),
  user_id uuid references auth.users(id) on delete cascade not null,
  technology_id text not null,
  technology_name text not null,
  notes text,
  created_at timestamptz default timezone('utc'::text, now()) not null,
  unique(user_id, technology_id)
);

-- 7. Economic Calculations
create table if not exists public.economic_calculations (
  id uuid primary key default gen_random_uuid(),
  user_id uuid references auth.users(id) on delete cascade not null,
  equipment_name text not null,
  input_data jsonb not null,
  result_data jsonb not null,
  created_at timestamptz default timezone('utc'::text, now()) not null
);

-- Indexes for performance
create index if not exists idx_profiles_user on public.profiles(id);
create index if not exists idx_conversations_user on public.conversations(user_id);
create index if not exists idx_messages_conv on public.messages(conversation_id);
create index if not exists idx_scans_user on public.crop_scans(user_id);
create index if not exists idx_weather_user on public.weather_advisories(user_id);
create index if not exists idx_saved_tech_user on public.saved_technologies(user_id);
create index if not exists idx_economics_user on public.economic_calculations(user_id);

-- Enable Row Level Security (RLS)
alter table public.profiles enable row level security;
alter table public.conversations enable row level security;
alter table public.messages enable row level security;
alter table public.crop_scans enable row level security;
alter table public.weather_advisories enable row level security;
alter table public.saved_technologies enable row level security;
alter table public.economic_calculations enable row level security;

-- Profiles Policies
create policy "Users can view own profile" 
  on public.profiles for select 
  using (auth.uid() = id);

create policy "Users can update own profile" 
  on public.profiles for update 
  using (auth.uid() = id);

create policy "Users can insert own profile" 
  on public.profiles for insert 
  with check (auth.uid() = id);

-- Conversations Policies
create policy "Users can view own conversations" 
  on public.conversations for select 
  using (auth.uid() = user_id);

create policy "Users can insert own conversations" 
  on public.conversations for insert 
  with check (auth.uid() = user_id);

create policy "Users can delete own conversations" 
  on public.conversations for delete 
  using (auth.uid() = user_id);

-- Messages Policies
create policy "Users can view messages from own conversations" 
  on public.messages for select 
  using (exists (
    select 1 from public.conversations 
    where conversations.id = messages.conversation_id 
    and conversations.user_id = auth.uid()
  ));

create policy "Users can insert messages into own conversations" 
  on public.messages for insert 
  with check (exists (
    select 1 from public.conversations 
    where conversations.id = messages.conversation_id 
    and conversations.user_id = auth.uid()
  ));

-- Crop Scans Policies
create policy "Users can view own crop scans" 
  on public.crop_scans for select 
  using (auth.uid() = user_id);

create policy "Users can insert own crop scans" 
  on public.crop_scans for insert 
  with check (auth.uid() = user_id);

create policy "Users can delete own crop scans" 
  on public.crop_scans for delete 
  using (auth.uid() = user_id);

-- Weather Advisories Policies
create policy "Users can view own weather advisories" 
  on public.weather_advisories for select 
  using (auth.uid() = user_id);

create policy "Users can insert own weather advisories" 
  on public.weather_advisories for insert 
  with check (auth.uid() = user_id);

create policy "Users can delete own weather advisories" 
  on public.weather_advisories for delete 
  using (auth.uid() = user_id);

-- Saved Technologies Policies
create policy "Users can view own saved technologies" 
  on public.saved_technologies for select 
  using (auth.uid() = user_id);

create policy "Users can insert own saved technologies" 
  on public.saved_technologies for insert 
  with check (auth.uid() = user_id);

create policy "Users can delete own saved technologies" 
  on public.saved_technologies for delete 
  using (auth.uid() = user_id);

-- Economic Calculations Policies
create policy "Users can view own economic calculations" 
  on public.economic_calculations for select 
  using (auth.uid() = user_id);

create policy "Users can insert own economic calculations" 
  on public.economic_calculations for insert 
  with check (auth.uid() = user_id);

create policy "Users can delete own economic calculations" 
  on public.economic_calculations for delete 
  using (auth.uid() = user_id);

-- Storage bucket configuration script for Supabase Storage (run in SQL editor)
-- insert into storage.buckets (id, name, public) values ('crop-images', 'crop-images', false);
-- create policy "Users can upload their own crop images"
--   on storage.objects for insert
--   with check (bucket_id = 'crop-images' and auth.uid()::text = (storage.foldername(name))[1]);
-- create policy "Users can view their own crop images"
--   on storage.objects for select
--   using (bucket_id = 'crop-images' and auth.uid()::text = (storage.foldername(name))[1]);
