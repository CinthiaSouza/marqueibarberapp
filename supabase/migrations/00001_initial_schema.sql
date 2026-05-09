-- ═══════════════════════════════════════════════════════════════
-- Marquei Barber — Schema inicial
-- ═══════════════════════════════════════════════════════════════

-- Extensões
create extension if not exists "uuid-ossp";
create extension if not exists "pg_trgm";

-- ───────────────────────────────────────────────────────────────
-- PROFILES
-- ───────────────────────────────────────────────────────────────
create type user_role as enum ('client', 'owner', 'barber');

create table profiles (
  id          uuid primary key default uuid_generate_v4(),
  user_id     uuid not null references auth.users(id) on delete cascade,
  name        text not null,
  phone       text,
  avatar_url  text,
  role        user_role not null default 'client',
  created_at  timestamptz not null default now(),
  updated_at  timestamptz not null default now(),
  unique(user_id)
);

-- ───────────────────────────────────────────────────────────────
-- BARBERSHOPS
-- ───────────────────────────────────────────────────────────────
create table barbershops (
  id                  uuid primary key default uuid_generate_v4(),
  slug                text not null unique,
  name                text not null,
  owner_id            uuid not null references profiles(id) on delete cascade,
  city                text,
  color_palette       text not null default 'classic',
  logo_url            text,
  cover_url           text,
  cnpj                text,
  razao_social        text,
  address             jsonb,
  phone               text,
  onboarding_step     int not null default 1,
  onboarding_done_at  timestamptz,
  created_at          timestamptz not null default now(),
  updated_at          timestamptz not null default now()
);

create index barbershops_slug_idx on barbershops(slug);
create index barbershops_owner_idx on barbershops(owner_id);

-- ───────────────────────────────────────────────────────────────
-- BARBERS (equipe de uma barbearia)
-- ───────────────────────────────────────────────────────────────
create type barber_role as enum ('barber', 'admin');
create type invite_status as enum ('pending', 'accepted');

create table barbers (
  id              uuid primary key default uuid_generate_v4(),
  barbershop_id   uuid not null references barbershops(id) on delete cascade,
  user_id         uuid references auth.users(id) on delete set null,
  name            text not null,
  phone           text,
  email           text,
  role            barber_role not null default 'barber',
  services        text[] not null default '{}',
  invite_token    text unique,
  invite_status   invite_status not null default 'pending',
  created_at      timestamptz not null default now()
);

create index barbers_barbershop_idx on barbers(barbershop_id);
create index barbers_user_idx on barbers(user_id);

-- ───────────────────────────────────────────────────────────────
-- SERVICES (cardápio)
-- ───────────────────────────────────────────────────────────────
create table services (
  id              uuid primary key default uuid_generate_v4(),
  barbershop_id   uuid not null references barbershops(id) on delete cascade,
  name            text not null,
  category        text not null,
  price           numeric(10,2) not null,
  duration_min    int not null,
  active          boolean not null default true,
  created_at      timestamptz not null default now()
);

create index services_barbershop_idx on services(barbershop_id);

-- ───────────────────────────────────────────────────────────────
-- WORKING HOURS (funcionamento)
-- ───────────────────────────────────────────────────────────────
create table working_hours (
  id              uuid primary key default uuid_generate_v4(),
  barbershop_id   uuid not null references barbershops(id) on delete cascade,
  barber_id       uuid references barbers(id) on delete cascade,
  day_of_week     int not null check (day_of_week between 0 and 6),
  open_time       time not null,
  close_time      time not null,
  break_start     time,
  break_end       time,
  is_open         boolean not null default true,
  unique(barbershop_id, barber_id, day_of_week)
);

create index working_hours_barbershop_idx on working_hours(barbershop_id);

-- ───────────────────────────────────────────────────────────────
-- BARBERSHOP CLIENTS (base de clientes — criada ANTES de appointments)
-- ───────────────────────────────────────────────────────────────
create type client_source as enum ('import', 'manual', 'booking');

create table barbershop_clients (
  id              uuid primary key default uuid_generate_v4(),
  barbershop_id   uuid not null references barbershops(id) on delete cascade,
  user_id         uuid references auth.users(id) on delete set null,
  name            text not null,
  phone           text not null,
  birthday        date,
  source          client_source not null default 'manual',
  created_at      timestamptz not null default now(),
  unique(barbershop_id, phone)
);

create index barbershop_clients_barbershop_idx on barbershop_clients(barbershop_id);
create index barbershop_clients_phone_idx on barbershop_clients(barbershop_id, phone);

-- ───────────────────────────────────────────────────────────────
-- APPOINTMENTS (client_id → barbershop_clients)
-- ───────────────────────────────────────────────────────────────
create type appointment_status as enum ('pending', 'confirmed', 'done', 'cancelled');

create table appointments (
  id              uuid primary key default uuid_generate_v4(),
  barbershop_id   uuid not null references barbershops(id) on delete cascade,
  client_id       uuid not null references barbershop_clients(id),
  barber_id       uuid references barbers(id) on delete set null,
  service_id      uuid not null references services(id),
  scheduled_at    timestamptz not null,
  status          appointment_status not null default 'pending',
  notes           text,
  created_at      timestamptz not null default now(),
  updated_at      timestamptz not null default now()
);

create index appointments_barbershop_idx on appointments(barbershop_id);
create index appointments_client_idx on appointments(client_id);
create index appointments_scheduled_at_idx on appointments(scheduled_at);

-- ───────────────────────────────────────────────────────────────
-- SUBSCRIPTION PLANS (clube)
-- ───────────────────────────────────────────────────────────────
create type credit_policy as enum ('expire', 'accumulate');

create table subscription_plans (
  id                    uuid primary key default uuid_generate_v4(),
  barbershop_id         uuid not null references barbershops(id) on delete cascade,
  name                  text not null,
  description           text,
  price                 numeric(10,2) not null,
  frequency_per_month   int not null default 2,
  services              text[] not null default '{}',
  credit_policy         credit_policy not null default 'expire',
  active                boolean not null default true,
  created_at            timestamptz not null default now()
);

-- ───────────────────────────────────────────────────────────────
-- SUBSCRIPTIONS
-- ───────────────────────────────────────────────────────────────
create type subscription_status as enum ('active', 'cancelled');

create table subscriptions (
  id          uuid primary key default uuid_generate_v4(),
  client_id   uuid not null references profiles(id),
  plan_id     uuid not null references subscription_plans(id),
  started_at  timestamptz not null default now(),
  status      subscription_status not null default 'active',
  created_at  timestamptz not null default now()
);

-- ───────────────────────────────────────────────────────────────
-- REWARDS
-- ───────────────────────────────────────────────────────────────
create type reward_level as enum ('bronze', 'prata', 'ouro', 'platina');

create table rewards (
  id          uuid primary key default uuid_generate_v4(),
  user_id     uuid not null references auth.users(id) on delete cascade unique,
  points      int not null default 0,
  level       reward_level not null default 'bronze',
  updated_at  timestamptz not null default now()
);

create table reward_events (
  id           uuid primary key default uuid_generate_v4(),
  user_id      uuid not null references auth.users(id) on delete cascade,
  points_delta int not null,
  reason       text not null,
  created_at   timestamptz not null default now()
);

create index reward_events_user_idx on reward_events(user_id);

-- ───────────────────────────────────────────────────────────────
-- TRIGGERS
-- ───────────────────────────────────────────────────────────────

create or replace function set_updated_at()
returns trigger as $$
begin
  new.updated_at = now();
  return new;
end;
$$ language plpgsql;

create trigger trg_profiles_updated_at
  before update on profiles
  for each row execute function set_updated_at();

create trigger trg_barbershops_updated_at
  before update on barbershops
  for each row execute function set_updated_at();

create trigger trg_appointments_updated_at
  before update on appointments
  for each row execute function set_updated_at();

-- Cria profile e rewards ao criar usuário no Supabase Auth
create or replace function handle_new_user()
returns trigger as $$
begin
  insert into profiles (user_id, name, role)
  values (
    new.id,
    coalesce(new.raw_user_meta_data->>'full_name', split_part(new.email, '@', 1)),
    coalesce(new.raw_user_meta_data->>'role', 'client')::user_role
  );

  insert into rewards (user_id, points, level)
  values (new.id, 0, 'bronze');

  return new;
end;
$$ language plpgsql security definer;

create trigger trg_on_auth_user_created
  after insert on auth.users
  for each row execute function handle_new_user();

-- Atualiza nível de recompensas ao mudar pontos
create or replace function update_reward_level()
returns trigger as $$
begin
  new.level = case
    when new.points >= 2000 then 'platina'::reward_level
    when new.points >= 1000 then 'ouro'::reward_level
    when new.points >= 300  then 'prata'::reward_level
    else 'bronze'::reward_level
  end;
  new.updated_at = now();
  return new;
end;
$$ language plpgsql;

create trigger trg_rewards_level
  before update of points on rewards
  for each row execute function update_reward_level();
