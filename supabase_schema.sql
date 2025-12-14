-- Create types
create type user_role as enum ('owner', 'admin');
create type verification_status as enum ('pending', 'active');
create type booking_status as enum ('pending', 'confirmed', 'cancelled');

-- Create tables
create table public.properties (
  id uuid primary key default gen_random_uuid(),
  name text not null
);

create table public.cottages (
  id uuid primary key default gen_random_uuid(),
  property_id uuid references public.properties(id) not null,
  name text not null
);

create table public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  role user_role default 'owner',
  property_id uuid references public.properties(id),
  verification_status verification_status default 'pending'
);

create table public.bookings (
  id uuid primary key default gen_random_uuid(),
  user_id uuid references auth.users(id) not null,
  cottage_id uuid references public.cottages(id) not null,
  start_date date not null,
  end_date date not null,
  status booking_status default 'pending',
  cost_breakdown jsonb,
  created_at timestamp with time zone default timezone('utc'::text, now()) not null
);

create table public.wallets (
  user_id uuid primary key references auth.users(id) on delete cascade,
  weekday_credits int default 0,
  weekend_credits int default 0,
  year int default extract(year from now())
);

-- Enable RLS
alter table public.properties enable row level security;
alter table public.cottages enable row level security;
alter table public.profiles enable row level security;
alter table public.bookings enable row level security;
alter table public.wallets enable row level security;

-- Policies

-- Profiles
create policy "Users can view own profile"
  on public.profiles for select
  using (auth.uid() = id);

-- Properties
create policy "Users can view linked property"
  on public.properties for select
  using (
    exists (
      select 1 from public.profiles
      where profiles.id = auth.uid()
      and profiles.property_id = properties.id
    )
  );

-- Cottages
create policy "Users can view linked cottages"
  on public.cottages for select
  using (
    exists (
      select 1 from public.profiles
      join public.properties on profiles.property_id = properties.id
      where profiles.id = auth.uid()
      and cottages.property_id = properties.id
    )
  );

-- Bookings
create policy "Users can view own bookings"
  on public.bookings for select
  using (auth.uid() = user_id);

create policy "Users can insert own bookings"
  on public.bookings for insert
  with check (auth.uid() = user_id);

-- Wallets
create policy "Users can view own wallet"
  on public.wallets for select
  using (auth.uid() = user_id);

create policy "Admins can update wallets"
  on public.wallets for update
  using (
    exists (
      select 1 from public.profiles
      where profiles.id = auth.uid()
      and profiles.role = 'admin'
    )
  );
