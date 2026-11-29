-- ============================================================================
-- DeliverEase — Complete Supabase PostgreSQL Schema, RLS Policies & RPCs
-- Run this script in your Supabase project's SQL Editor.
-- ============================================================================

-- Extensions
create extension if not exists "pgcrypto";

-- ============================================================================
-- 1. PROFILES
-- ============================================================================
create table if not exists public.profiles (
  id uuid primary key references auth.users (id) on delete cascade,
  full_name text not null,
  email text not null,
  phone text not null check (phone ~ '^[0-9]{10}$'),
  preferred_slot_category text not null default 'Morning'
    check (preferred_slot_category in ('Morning', 'Afternoon', 'Evening')),
  notification_preferences jsonb not null default '{
    "parcelUpdates": true,
    "bookingAlerts": true,
    "deliveryReminders": true,
    "promotions": false
  }'::jsonb,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

-- ============================================================================
-- 2. PARCELS
-- ============================================================================
create table if not exists public.parcels (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.profiles (id) on delete cascade,
  parcel_code text not null,
  tracking_number text not null unique,
  description text not null,
  parcel_type text not null,
  sender_name text not null,
  sender_address text not null,
  sender_phone text not null,
  receiver_name text not null,
  receiver_phone text not null,
  delivery_address text not null,
  weight text not null,
  dimensions text not null,
  status text not null default 'Pending Slot'
    check (status in ('Pending Slot', 'In Transit', 'Out for Delivery', 'Delivered')),
  estimated_delivery date not null,
  scheduled_date date,
  scheduled_slot_label text,
  scheduled_slot_time text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index if not exists idx_parcels_user_id on public.parcels (user_id);
create index if not exists idx_parcels_tracking on public.parcels (tracking_number);

-- ============================================================================
-- 3. PARCEL TRACKING EVENTS
-- ============================================================================
create table if not exists public.parcel_tracking_events (
  id uuid primary key default gen_random_uuid(),
  parcel_id uuid not null references public.parcels (id) on delete cascade,
  stage text not null check (
    stage in (
      'Order Confirmed',
      'Picked Up',
      'Sorting Facility',
      'In Transit',
      'Out for Delivery',
      'Delivered'
    )
  ),
  stage_order integer not null check (stage_order between 1 and 6),
  completed boolean not null default false,
  event_timestamp text,
  location text,
  description text,
  created_at timestamptz not null default now(),
  unique (parcel_id, stage_order)
);

create index if not exists idx_tracking_parcel_id on public.parcel_tracking_events (parcel_id);

-- ============================================================================
-- 4. DELIVERY SLOTS
-- ============================================================================
create table if not exists public.delivery_slots (
  id text primary key,
  label text not null,
  category text not null check (category in ('Morning', 'Afternoon', 'Evening')),
  max_capacity integer not null default 8 check (max_capacity > 0),
  sort_order integer not null,
  is_active boolean not null default true,
  created_at timestamptz not null default now()
);

insert into public.delivery_slots (id, label, category, max_capacity, sort_order)
values
  ('slot_1', '8 AM – 11 AM',  'Morning',   8, 1),
  ('slot_2', '11 AM – 2 PM',  'Afternoon', 8, 2),
  ('slot_3', '2 PM – 5 PM',   'Afternoon', 8, 3),
  ('slot_4', '5 PM – 8 PM',   'Evening',   8, 4)
on conflict (id) do nothing;

-- ============================================================================
-- 5. DELIVERY BOOKINGS
-- ============================================================================
create table if not exists public.delivery_bookings (
  id uuid primary key default gen_random_uuid(),
  booking_ref text not null unique,
  user_id uuid not null references public.profiles (id) on delete cascade,
  parcel_id uuid not null references public.parcels (id) on delete cascade,
  slot_id text not null references public.delivery_slots (id),
  delivery_date date not null,
  status text not null default 'confirmed'
    check (status in ('confirmed', 'cancelled')),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  cancelled_at timestamptz
);

-- Prevent duplicate active bookings for the same parcel
create unique index if not exists unique_active_booking_per_parcel
  on public.delivery_bookings (parcel_id)
  where status = 'confirmed';

create index if not exists idx_bookings_user_id on public.delivery_bookings (user_id);
create index if not exists idx_bookings_date_slot on public.delivery_bookings (delivery_date, slot_id)
  where status = 'confirmed';

-- ============================================================================
-- 6. ADDRESSES
-- ============================================================================
create table if not exists public.addresses (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.profiles (id) on delete cascade,
  full_name text not null,
  phone text not null check (phone ~ '^[0-9]{10}$'),
  house_number text not null,
  street text not null,
  locality text not null,
  city text not null,
  state text not null,
  pin_code text not null check (pin_code ~ '^[1-9][0-9]{5}$'),
  is_default boolean not null default false,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index if not exists idx_addresses_user_id on public.addresses (user_id);

-- ============================================================================
-- 7. NOTIFICATIONS
-- ============================================================================
create table if not exists public.notifications (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.profiles (id) on delete cascade,
  parcel_id uuid references public.parcels (id) on delete set null,
  type text not null check (
    type in (
      'picked_up',
      'in_transit',
      'out_for_delivery',
      'booking_confirmed',
      'booking_rescheduled',
      'booking_cancelled',
      'delivered'
    )
  ),
  title text not null,
  message text not null,
  read boolean not null default false,
  created_at timestamptz not null default now()
);

create index if not exists idx_notifications_user_id on public.notifications (user_id, created_at desc);

-- ============================================================================
-- UPDATED_AT TRIGGER
-- ============================================================================
create or replace function public.set_updated_at()
returns trigger
language plpgsql
as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

drop trigger if exists trg_profiles_updated on public.profiles;
create trigger trg_profiles_updated before update on public.profiles
  for each row execute function public.set_updated_at();

drop trigger if exists trg_parcels_updated on public.parcels;
create trigger trg_parcels_updated before update on public.parcels
  for each row execute function public.set_updated_at();

drop trigger if exists trg_bookings_updated on public.delivery_bookings;
create trigger trg_bookings_updated before update on public.delivery_bookings
  for each row execute function public.set_updated_at();

drop trigger if exists trg_addresses_updated on public.addresses;
create trigger trg_addresses_updated before update on public.addresses
  for each row execute function public.set_updated_at();

-- ============================================================================
-- AUTO-CREATE PROFILE ON AUTH SIGNUP
-- ============================================================================
create or replace function public.handle_new_user()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
begin
  insert into public.profiles (id, full_name, email, phone)
  values (
    new.id,
    coalesce(new.raw_user_meta_data ->> 'full_name', split_part(new.email, '@', 1)),
    new.email,
    coalesce(new.raw_user_meta_data ->> 'phone', '9876543210')
  )
  on conflict (id) do nothing;
  return new;
end;
$$;

drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created
  after insert on auth.users
  for each row execute function public.handle_new_user();

-- ============================================================================
-- ROW LEVEL SECURITY (RLS)
-- ============================================================================
alter table public.profiles enable row level security;
alter table public.parcels enable row level security;
alter table public.parcel_tracking_events enable row level security;
alter table public.delivery_slots enable row level security;
alter table public.delivery_bookings enable row level security;
alter table public.addresses enable row level security;
alter table public.notifications enable row level security;

-- Profiles
create policy "Users can view own profile"
  on public.profiles for select using (auth.uid() = id);
create policy "Users can update own profile"
  on public.profiles for update using (auth.uid() = id);
create policy "Users can insert own profile"
  on public.profiles for insert with check (auth.uid() = id);

-- Parcels
create policy "Users can view own parcels"
  on public.parcels for select using (auth.uid() = user_id);
create policy "Users can update own parcels"
  on public.parcels for update using (auth.uid() = user_id);

-- Parcel Tracking Events
create policy "Users can view tracking events for own parcels"
  on public.parcel_tracking_events for select
  using (
    exists (
      select 1 from public.parcels p
      where p.id = parcel_tracking_events.parcel_id
        and p.user_id = auth.uid()
    )
  );

-- Delivery Slots (read-only for authenticated users)
create policy "Authenticated users can view active delivery slots"
  on public.delivery_slots for select
  to authenticated
  using (is_active = true);

-- Delivery Bookings
create policy "Users can view own bookings"
  on public.delivery_bookings for select using (auth.uid() = user_id);
create policy "Users can insert own bookings"
  on public.delivery_bookings for insert with check (auth.uid() = user_id);
create policy "Users can update own bookings"
  on public.delivery_bookings for update using (auth.uid() = user_id);

-- Addresses
create policy "Users can view own addresses"
  on public.addresses for select using (auth.uid() = user_id);
create policy "Users can insert own addresses"
  on public.addresses for insert with check (auth.uid() = user_id);
create policy "Users can update own addresses"
  on public.addresses for update using (auth.uid() = user_id);
create policy "Users can delete own addresses"
  on public.addresses for delete using (auth.uid() = user_id);

-- Notifications
create policy "Users can view own notifications"
  on public.notifications for select using (auth.uid() = user_id);
create policy "Users can insert own notifications"
  on public.notifications for insert with check (auth.uid() = user_id);
create policy "Users can update own notifications"
  on public.notifications for update using (auth.uid() = user_id);

-- ============================================================================
-- TRANSACTIONAL RPCs (PREVENT OVERBOOKING & DUPLICATE BOOKINGS)
-- ============================================================================

-- 1. Get remaining slot capacity for a date (bypasses per-user RLS safely to count all bookings)
create or replace function public.get_slot_availability_for_date(
  p_date date,
  p_exclude_parcel_id uuid default null
)
returns table (
  slot_id text,
  label text,
  category text,
  max_capacity integer,
  remaining_capacity integer
)
language sql
security definer
set search_path = public
as $$
  select
    s.id as slot_id,
    s.label,
    s.category,
    s.max_capacity,
    greatest(
      0,
      s.max_capacity - count(b.id)::integer
    ) as remaining_capacity
  from public.delivery_slots s
  left join public.delivery_bookings b
    on b.slot_id = s.id
   and b.delivery_date = p_date
   and b.status = 'confirmed'
   and (p_exclude_parcel_id is null or b.parcel_id <> p_exclude_parcel_id)
  where s.is_active = true
  group by s.id, s.label, s.category, s.max_capacity, s.sort_order
  order by s.sort_order;
$$;

-- 2. Book delivery slot atomically
create or replace function public.book_delivery_slot(
  p_parcel_id uuid,
  p_slot_id text,
  p_delivery_date date
)
returns public.delivery_bookings
language plpgsql
security definer
set search_path = public
as $$
declare
  v_user_id uuid := auth.uid();
  v_parcel public.parcels%rowtype;
  v_slot public.delivery_slots%rowtype;
  v_booked_count integer;
  v_ref text;
  v_booking public.delivery_bookings%rowtype;
begin
  if v_user_id is null then
    raise exception 'Not authenticated';
  end if;

  -- Lock parcel row
  select * into v_parcel
  from public.parcels
  where id = p_parcel_id and user_id = v_user_id
  for update;

  if not found then
    raise exception 'Parcel not found';
  end if;

  if v_parcel.status = 'Delivered' then
    raise exception 'Cannot book a slot for an already delivered parcel';
  end if;

  if p_delivery_date < current_date then
    raise exception 'Cannot book a past delivery date';
  end if;

  -- Lock slot row
  select * into v_slot
  from public.delivery_slots
  where id = p_slot_id and is_active = true
  for update;

  if not found then
    raise exception 'Delivery slot not found';
  end if;

  -- Check capacity
  select count(*)::integer into v_booked_count
  from public.delivery_bookings
  where delivery_date = p_delivery_date
    and slot_id = p_slot_id
    and status = 'confirmed';

  if v_booked_count >= v_slot.max_capacity then
    raise exception 'This time slot is fully booked';
  end if;

  v_ref := 'BK-' || upper(substr(md5(random()::text || clock_timestamp()::text), 1, 6));

  insert into public.delivery_bookings (
    booking_ref, user_id, parcel_id, slot_id, delivery_date, status
  )
  values (
    v_ref, v_user_id, p_parcel_id, p_slot_id, p_delivery_date, 'confirmed'
  )
  returning * into v_booking;

  -- Update parcel schedule & status
  update public.parcels
  set
    scheduled_date = p_delivery_date,
    scheduled_slot_label = v_slot.category || ' Slot',
    scheduled_slot_time = v_slot.label,
    status = case when status = 'Pending Slot' then 'In Transit' else status end
  where id = p_parcel_id;

  -- Insert notification
  insert into public.notifications (user_id, parcel_id, type, title, message)
  values (
    v_user_id,
    p_parcel_id,
    'booking_confirmed',
    'Delivery Slot Confirmed',
    v_parcel.description || ' (' || v_parcel.tracking_number || ') scheduled for ' ||
      to_char(p_delivery_date, 'Dy, DD Mon YYYY') || ' · ' || v_slot.label || ' (Ref: ' || v_ref || ').'
  );

  return v_booking;
end;
$$;

-- 3. Reschedule delivery slot atomically (updates existing booking in-place)
create or replace function public.reschedule_delivery_slot(
  p_parcel_id uuid,
  p_slot_id text,
  p_delivery_date date
)
returns public.delivery_bookings
language plpgsql
security definer
set search_path = public
as $$
declare
  v_user_id uuid := auth.uid();
  v_parcel public.parcels%rowtype;
  v_slot public.delivery_slots%rowtype;
  v_existing public.delivery_bookings%rowtype;
  v_booked_count integer;
  v_booking public.delivery_bookings%rowtype;
begin
  if v_user_id is null then
    raise exception 'Not authenticated';
  end if;

  select * into v_parcel
  from public.parcels
  where id = p_parcel_id and user_id = v_user_id
  for update;

  if not found then
    raise exception 'Parcel not found';
  end if;

  if v_parcel.status = 'Delivered' then
    raise exception 'Delivered parcels cannot be rescheduled';
  end if;

  if p_delivery_date < current_date then
    raise exception 'Cannot reschedule to a past date';
  end if;

  select * into v_slot
  from public.delivery_slots
  where id = p_slot_id and is_active = true
  for update;

  if not found then
    raise exception 'Delivery slot not found';
  end if;

  -- Check capacity excluding current parcel's active booking
  select count(*)::integer into v_booked_count
  from public.delivery_bookings
  where delivery_date = p_delivery_date
    and slot_id = p_slot_id
    and status = 'confirmed'
    and parcel_id <> p_parcel_id;

  if v_booked_count >= v_slot.max_capacity then
    raise exception 'Selected time slot is fully booked';
  end if;

  select * into v_existing
  from public.delivery_bookings
  where parcel_id = p_parcel_id and user_id = v_user_id and status = 'confirmed'
  for update;

  if found then
    update public.delivery_bookings
    set slot_id = p_slot_id,
        delivery_date = p_delivery_date
    where id = v_existing.id
    returning * into v_booking;
  else
    insert into public.delivery_bookings (
      booking_ref, user_id, parcel_id, slot_id, delivery_date, status
    )
    values (
      'BK-' || upper(substr(md5(random()::text || clock_timestamp()::text), 1, 6)),
      v_user_id, p_parcel_id, p_slot_id, p_delivery_date, 'confirmed'
    )
    returning * into v_booking;
  end if;

  update public.parcels
  set
    scheduled_date = p_delivery_date,
    scheduled_slot_label = v_slot.category || ' Slot',
    scheduled_slot_time = v_slot.label
  where id = p_parcel_id;

  insert into public.notifications (user_id, parcel_id, type, title, message)
  values (
    v_user_id,
    p_parcel_id,
    'booking_rescheduled',
    'Delivery Rescheduled',
    v_parcel.description || ' (' || v_parcel.tracking_number || ') rescheduled to ' ||
      to_char(p_delivery_date, 'Dy, DD Mon YYYY') || ' · ' || v_slot.label || ' (Ref: ' || v_booking.booking_ref || ').'
  );

  return v_booking;
end;
$$;

-- 4. Cancel delivery booking atomically
create or replace function public.cancel_delivery_booking(
  p_parcel_id uuid
)
returns public.delivery_bookings
language plpgsql
security definer
set search_path = public
as $$
declare
  v_user_id uuid := auth.uid();
  v_parcel public.parcels%rowtype;
  v_booking public.delivery_bookings%rowtype;
begin
  if v_user_id is null then
    raise exception 'Not authenticated';
  end if;

  select * into v_parcel
  from public.parcels
  where id = p_parcel_id and user_id = v_user_id
  for update;

  if not found then
    raise exception 'Parcel not found';
  end if;

  if v_parcel.status = 'Delivered' then
    raise exception 'Delivered parcels cannot be cancelled';
  end if;

  update public.delivery_bookings
  set status = 'cancelled',
      cancelled_at = now()
  where parcel_id = p_parcel_id
    and user_id = v_user_id
    and status = 'confirmed'
  returning * into v_booking;

  if not found then
    raise exception 'No active booking found for this parcel';
  end if;

  update public.parcels
  set
    scheduled_date = null,
    scheduled_slot_label = null,
    scheduled_slot_time = null
  where id = p_parcel_id;

  insert into public.notifications (user_id, parcel_id, type, title, message)
  values (
    v_user_id,
    p_parcel_id,
    'booking_cancelled',
    'Booking Cancelled',
    'Delivery slot ' || v_booking.booking_ref || ' for ' || v_parcel.description || ' (' || v_parcel.tracking_number || ') was cancelled.'
  );

  return v_booking;
end;
$$;

-- ============================================================================
-- 5. SEED DEMO DATA FOR NEWLY SIGNED-UP USER (called once if user has 0 parcels)
-- ============================================================================
create or replace function public.seed_demo_data_for_user()
returns void
language plpgsql
security definer
set search_path = public
as $$
declare
  v_user_id uuid := auth.uid();
  v_profile public.profiles%rowtype;
  v_count integer;
  v_p1 uuid;
  v_p2 uuid;
  v_p3 uuid;
  v_p4 uuid;
  v_p5 uuid;
  v_suffix text;
begin
  if v_user_id is null then return; end if;

  select count(*)::integer into v_count from public.parcels where user_id = v_user_id;
  if v_count > 0 then return; end if;

  select * into v_profile from public.profiles where id = v_user_id;
  v_suffix := upper(substr(replace(v_user_id::text, '-', ''), 1, 4));

  insert into public.parcels (
    user_id, parcel_code, tracking_number, description, parcel_type,
    sender_name, sender_address, sender_phone,
    receiver_name, receiver_phone, delivery_address,
    weight, dimensions, status, estimated_delivery
  ) values (
    v_user_id, 'PKG-001', 'AMZ' || v_suffix || '1001', 'Wireless Headphones', 'Electronics',
    'Amazon India', 'Bhiwandi Fulfilment Centre, MH', '1800-419-7355',
    coalesce(v_profile.full_name, 'DeliverEase User'), coalesce(v_profile.phone, '9876543210'),
    '42 Maple Street, Andheri West, Mumbai, MH 400053',
    '0.8 kg', '25 x 20 x 10 cm', 'Out for Delivery', current_date
  ) returning id into v_p1;

  insert into public.parcels (
    user_id, parcel_code, tracking_number, description, parcel_type,
    sender_name, sender_address, sender_phone,
    receiver_name, receiver_phone, delivery_address,
    weight, dimensions, status, estimated_delivery
  ) values (
    v_user_id, 'PKG-002', 'FK' || v_suffix || '2002', 'Running Shoes', 'Apparel',
    'Flipkart Hub', 'Chakan Warehouse, Pune, MH', '1800-202-9898',
    coalesce(v_profile.full_name, 'DeliverEase User'), coalesce(v_profile.phone, '9876543210'),
    '42 Maple Street, Andheri West, Mumbai, MH 400053',
    '1.2 kg', '35 x 25 x 15 cm', 'In Transit', current_date + 1
  ) returning id into v_p2;

  insert into public.parcels (
    user_id, parcel_code, tracking_number, description, parcel_type,
    sender_name, sender_address, sender_phone,
    receiver_name, receiver_phone, delivery_address,
    weight, dimensions, status, estimated_delivery
  ) values (
    v_user_id, 'PKG-003', 'MYN' || v_suffix || '3003', 'Formal Shirt', 'Apparel',
    'Myntra Studio', 'Marol Logistics Park, Mumbai, MH', '080-6156-1999',
    coalesce(v_profile.full_name, 'DeliverEase User'), coalesce(v_profile.phone, '9876543210'),
    '42 Maple Street, Andheri West, Mumbai, MH 400053',
    '0.4 kg', '30 x 22 x 5 cm', 'Pending Slot', current_date + 2
  ) returning id into v_p3;

  insert into public.parcels (
    user_id, parcel_code, tracking_number, description, parcel_type,
    sender_name, sender_address, sender_phone,
    receiver_name, receiver_phone, delivery_address,
    weight, dimensions, status, estimated_delivery,
    scheduled_date, scheduled_slot_label, scheduled_slot_time
  ) values (
    v_user_id, 'PKG-004', 'NKA' || v_suffix || '4004', 'Office Chair', 'Furniture',
    'Nilkamal Direct', 'Kalyan Distribution Hub, MH', '1800-121-9000',
    coalesce(v_profile.full_name, 'DeliverEase User'), coalesce(v_profile.phone, '9876543210'),
    '42 Maple Street, Andheri West, Mumbai, MH 400053',
    '14.5 kg', '70 x 65 x 110 cm', 'Delivered', current_date - 3,
    current_date - 3, 'Afternoon Slot', '2 PM – 5 PM'
  ) returning id into v_p4;

  insert into public.parcels (
    user_id, parcel_code, tracking_number, description, parcel_type,
    sender_name, sender_address, sender_phone,
    receiver_name, receiver_phone, delivery_address,
    weight, dimensions, status, estimated_delivery
  ) values (
    v_user_id, 'PKG-005', 'AJO' || v_suffix || '5005', 'Skincare Kit', 'Personal Care',
    'Ajio Warehouse', 'Panvel Hub, Navi Mumbai, MH', '1800-889-9991',
    coalesce(v_profile.full_name, 'DeliverEase User'), coalesce(v_profile.phone, '9876543210'),
    '42 Maple Street, Andheri West, Mumbai, MH 400053',
    '0.6 kg', '20 x 15 x 10 cm', 'In Transit', current_date + 1
  ) returning id into v_p5;

  -- Tracking events for PKG-001 (Out for Delivery)
  insert into public.parcel_tracking_events (parcel_id, stage, stage_order, completed, event_timestamp, location, description) values
    (v_p1, 'Order Confirmed',  1, true,  '3 days ago · 10:30 AM', 'Mumbai, MH', 'Order placed and confirmed.'),
    (v_p1, 'Picked Up',        2, true,  '2 days ago · 08:15 AM', 'Bhiwandi, MH', 'Picked up by courier.'),
    (v_p1, 'Sorting Facility', 3, true,  '2 days ago · 03:40 PM', 'Bhiwandi Hub', 'Sorted for Mumbai dispatch.'),
    (v_p1, 'In Transit',       4, true,  'Yesterday · 11:20 PM',  'Mumbai Hub', 'Arrived at local facility.'),
    (v_p1, 'Out for Delivery', 5, true,  'Today · 07:45 AM',      'Andheri West', 'With delivery executive.'),
    (v_p1, 'Delivered',        6, false, null, null, null);

  -- Tracking events for PKG-002 (In Transit)
  insert into public.parcel_tracking_events (parcel_id, stage, stage_order, completed, event_timestamp, location, description) values
    (v_p2, 'Order Confirmed',  1, true,  '2 days ago · 02:10 PM', 'Pune, MH', 'Order confirmed.'),
    (v_p2, 'Picked Up',        2, true,  'Yesterday · 09:00 AM',  'Chakan, Pune', 'Picked up from seller.'),
    (v_p2, 'Sorting Facility', 3, true,  'Yesterday · 05:30 PM',  'Pune Hub', 'Sorted for intercity transit.'),
    (v_p2, 'In Transit',       4, true,  'Today · 06:00 AM',      'Mumbai Expressway', 'In transit to Mumbai.'),
    (v_p2, 'Out for Delivery', 5, false, null, null, null),
    (v_p2, 'Delivered',        6, false, null, null, null);

  -- Tracking events for PKG-003 (Pending Slot)
  insert into public.parcel_tracking_events (parcel_id, stage, stage_order, completed, event_timestamp, location, description) values
    (v_p3, 'Order Confirmed',  1, true,  'Yesterday · 04:00 PM', 'Mumbai, MH', 'Order confirmed.'),
    (v_p3, 'Picked Up',        2, true,  'Today · 09:30 AM',     'Marol, Mumbai', 'Picked up by courier.'),
    (v_p3, 'Sorting Facility', 3, false, null, null, null),
    (v_p3, 'In Transit',       4, false, null, null, null),
    (v_p3, 'Out for Delivery', 5, false, null, null, null),
    (v_p3, 'Delivered',        6, false, null, null, null);

  -- Tracking events for PKG-004 (Delivered)
  insert into public.parcel_tracking_events (parcel_id, stage, stage_order, completed, event_timestamp, location, description) values
    (v_p4, 'Order Confirmed',  1, true, '6 days ago · 11:00 AM', 'Mumbai, MH', 'Order confirmed.'),
    (v_p4, 'Picked Up',        2, true, '5 days ago · 10:00 AM', 'Kalyan, MH', 'Picked up.'),
    (v_p4, 'Sorting Facility', 3, true, '5 days ago · 06:00 PM', 'Mumbai Hub', 'Sorted.'),
    (v_p4, 'In Transit',       4, true, '4 days ago · 08:00 AM', 'Andheri Hub', 'Arrived at local hub.'),
    (v_p4, 'Out for Delivery', 5, true, '3 days ago · 09:15 AM', 'Andheri West', 'Out for delivery.'),
    (v_p4, 'Delivered',        6, true, '3 days ago · 03:20 PM', 'Andheri West', 'Delivered to recipient.');

  -- Tracking events for PKG-005 (In Transit)
  insert into public.parcel_tracking_events (parcel_id, stage, stage_order, completed, event_timestamp, location, description) values
    (v_p5, 'Order Confirmed',  1, true,  '2 days ago · 06:00 PM', 'Navi Mumbai', 'Order confirmed.'),
    (v_p5, 'Picked Up',        2, true,  'Yesterday · 11:30 AM',  'Panvel, MH', 'Picked up.'),
    (v_p5, 'Sorting Facility', 3, true,  'Yesterday · 07:00 PM',  'Panvel Hub', 'Sorted.'),
    (v_p5, 'In Transit',       4, true,  'Today · 05:00 AM',      'Vashi Bridge', 'In transit.'),
    (v_p5, 'Out for Delivery', 5, false, null, null, null),
    (v_p5, 'Delivered',        6, false, null, null, null);

  -- Default address
  insert into public.addresses (
    user_id, full_name, phone, house_number, street, locality, city, state, pin_code, is_default
  ) values (
    v_user_id,
    coalesce(v_profile.full_name, 'DeliverEase User'),
    coalesce(v_profile.phone, '9876543210'),
    '42', 'Maple Street', 'Andheri West', 'Mumbai', 'Maharashtra', '400053', true
  );

  -- Initial notifications
  insert into public.notifications (user_id, parcel_id, type, title, message, read) values
    (v_user_id, v_p1, 'out_for_delivery', 'Out for Delivery', 'Wireless Headphones is out for delivery today.', false),
    (v_user_id, v_p5, 'in_transit', 'Parcel In Transit', 'Skincare Kit is on its way to Mumbai.', false),
    (v_user_id, v_p2, 'picked_up', 'Parcel Picked Up', 'Running Shoes has been picked up from seller.', true),
    (v_user_id, v_p4, 'delivered', 'Parcel Delivered', 'Office Chair was delivered successfully.', true);
end;
$$;
