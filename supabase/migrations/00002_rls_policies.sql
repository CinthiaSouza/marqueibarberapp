-- ═══════════════════════════════════════════════════════════════
-- Row Level Security — Marquei Barber
-- ═══════════════════════════════════════════════════════════════

alter table profiles            enable row level security;
alter table barbershops         enable row level security;
alter table barbers             enable row level security;
alter table services            enable row level security;
alter table working_hours       enable row level security;
alter table appointments        enable row level security;
alter table barbershop_clients  enable row level security;
alter table subscription_plans  enable row level security;
alter table subscriptions       enable row level security;
alter table rewards             enable row level security;
alter table reward_events       enable row level security;

-- Helper: retorna o barbershop_id vinculado ao usuário autenticado (owner)
create or replace function my_barbershop_id()
returns uuid as $$
  select id from barbershops
  where owner_id = (select id from profiles where user_id = auth.uid())
  limit 1;
$$ language sql security definer stable;

-- ───────────────────────────────────────────────────────────────
-- PROFILES
-- ───────────────────────────────────────────────────────────────
create policy "profiles: dono lê o próprio" on profiles
  for select using (user_id = auth.uid());

create policy "profiles: dono edita o próprio" on profiles
  for update using (user_id = auth.uid());

-- ───────────────────────────────────────────────────────────────
-- BARBERSHOPS
-- ───────────────────────────────────────────────────────────────
create policy "barbershops: leitura pública" on barbershops
  for select using (true);

create policy "barbershops: owner insere" on barbershops
  for insert with check (
    owner_id = (select id from profiles where user_id = auth.uid())
  );

create policy "barbershops: owner edita" on barbershops
  for update using (
    owner_id = (select id from profiles where user_id = auth.uid())
  );

create policy "barbershops: owner deleta" on barbershops
  for delete using (
    owner_id = (select id from profiles where user_id = auth.uid())
  );

-- ───────────────────────────────────────────────────────────────
-- BARBERS
-- ───────────────────────────────────────────────────────────────
create policy "barbers: leitura pública" on barbers
  for select using (true);

create policy "barbers: owner gerencia" on barbers
  for all using (barbershop_id = my_barbershop_id());

-- ───────────────────────────────────────────────────────────────
-- SERVICES
-- ───────────────────────────────────────────────────────────────
create policy "services: leitura pública" on services
  for select using (true);

create policy "services: owner gerencia" on services
  for all using (barbershop_id = my_barbershop_id());

-- ───────────────────────────────────────────────────────────────
-- WORKING HOURS
-- ───────────────────────────────────────────────────────────────
create policy "working_hours: leitura pública" on working_hours
  for select using (true);

create policy "working_hours: owner gerencia" on working_hours
  for all using (barbershop_id = my_barbershop_id());

-- ───────────────────────────────────────────────────────────────
-- BARBERSHOP CLIENTS
-- Qualquer um pode criar (booking de convidado) e a barbearia gerencia os seus
-- ───────────────────────────────────────────────────────────────
create policy "barbershop_clients: inserção pública" on barbershop_clients
  for insert with check (true);

create policy "barbershop_clients: owner gerencia" on barbershop_clients
  for all using (barbershop_id = my_barbershop_id());

-- ───────────────────────────────────────────────────────────────
-- APPOINTMENTS
-- Qualquer um pode criar (booking de convidado); barbearia lê/atualiza os seus
-- ───────────────────────────────────────────────────────────────
create policy "appointments: inserção pública" on appointments
  for insert with check (true);

create policy "appointments: barbearia lê os seus" on appointments
  for select using (barbershop_id = my_barbershop_id());

create policy "appointments: barbearia atualiza" on appointments
  for update using (barbershop_id = my_barbershop_id());

-- ───────────────────────────────────────────────────────────────
-- SUBSCRIPTION PLANS
-- ───────────────────────────────────────────────────────────────
create policy "subscription_plans: leitura pública" on subscription_plans
  for select using (true);

create policy "subscription_plans: owner gerencia" on subscription_plans
  for all using (barbershop_id = my_barbershop_id());

-- ───────────────────────────────────────────────────────────────
-- SUBSCRIPTIONS
-- ───────────────────────────────────────────────────────────────
create policy "subscriptions: client lê as próprias" on subscriptions
  for select using (
    client_id = (select id from profiles where user_id = auth.uid())
  );

-- ───────────────────────────────────────────────────────────────
-- REWARDS
-- ───────────────────────────────────────────────────────────────
create policy "rewards: client lê os próprios" on rewards
  for select using (user_id = auth.uid());

create policy "reward_events: client lê os próprios" on reward_events
  for select using (user_id = auth.uid());
