-- ============================================================
-- Teras: Skema Database PostgreSQL untuk Supabase
-- Jalankan file ini di Supabase Dashboard > SQL Editor
-- ============================================================

-- 1. Tabel Profil Mahasiswa
create table if not exists public.profiles (
	id uuid primary key references auth.users (id) on delete cascade,
	full_name text not null default '',
	major text not null default '',
	theme text not null default 'light' check (theme in ('light', 'dark')),
	created_at timestamptz not null default now(),
	updated_at timestamptz not null default now()
);

-- 2. Tabel Daftar Tugas Kuliah
create table if not exists public.tasks (
	id uuid primary key default gen_random_uuid(),
	user_id uuid not null references auth.users (id) on delete cascade,
	title text not null,
	subject text not null,
	difficulty text not null default 'medium' check (difficulty in ('easy', 'medium', 'hard')),
	due_date date not null,
	description text not null default '',
	completed boolean not null default false,
	created_at timestamptz not null default now(),
	updated_at timestamptz not null default now()
);

-- 3. Tabel Jadwal Harian
create table if not exists public.schedule_items (
	id uuid primary key default gen_random_uuid(),
	user_id uuid not null references auth.users (id) on delete cascade,
	date date not null,
	time text not null,
	activity text not null,
	duration text not null default '60 menit',
	location text,
	created_at timestamptz not null default now()
);

-- 4. Tabel Jurnal Refleksi Harian
create table if not exists public.journal_entries (
	id uuid primary key default gen_random_uuid(),
	user_id uuid not null references auth.users (id) on delete cascade,
	date date not null,
	mood text not null,
	content text not null,
	created_at timestamptz not null default now()
);

-- 5. Tabel Daftar Mata Kuliah Pribadi Mahasiswa
create table if not exists public.subjects (
	id uuid primary key default gen_random_uuid(),
	user_id uuid not null references auth.users (id) on delete cascade,
	name text not null,
	created_at timestamptz not null default now(),
	unique (user_id, name)
);

-- Index untuk mempercepat pencarian data per pengguna
create index if not exists idx_tasks_user_due on public.tasks (user_id, due_date);
create index if not exists idx_schedule_user_date on public.schedule_items (user_id, date, time);
create index if not exists idx_journal_user_date on public.journal_entries (user_id, date desc);
create index if not exists idx_subjects_user_name on public.subjects (user_id, name);

-- ============================================================
-- Function & Trigger Otomatis
-- ============================================================

-- Catat waktu perubahan terakhir secara otomatis
create or replace function public.set_updated_at()
returns trigger
language plpgsql
as $$
begin
	new.updated_at = now();
	return new;
end;
$$;

drop trigger if exists trg_profiles_updated_at on public.profiles;
create trigger trg_profiles_updated_at
	before update on public.profiles
	for each row
	execute function public.set_updated_at();

drop trigger if exists trg_tasks_updated_at on public.tasks;
create trigger trg_tasks_updated_at
	before update on public.tasks
	for each row
	execute function public.set_updated_at();

-- Buat baris profil otomatis setiap kali mahasiswa mendaftar akun baru
create or replace function public.handle_new_user()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
begin
	insert into public.profiles (id, full_name, major)
	values (
		new.id,
		coalesce(new.raw_user_meta_data ->> 'full_name', ''),
		coalesce(new.raw_user_meta_data ->> 'major', '')
	)
	on conflict (id) do nothing;
	return new;
end;
$$;

drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created
	after insert on auth.users
	for each row
	execute function public.handle_new_user();

-- ============================================================
-- Row Level Security (RLS): Kunci Loker Pribadi per Mahasiswa
-- ============================================================

alter table public.profiles enable row level security;
alter table public.tasks enable row level security;
alter table public.schedule_items enable row level security;
alter table public.journal_entries enable row level security;
alter table public.subjects enable row level security;

-- Berikan hak akses dasar tabel ke role authenticated (wajib bersama RLS)
grant usage on schema public to authenticated;
grant select, insert, update, delete on table public.profiles to authenticated;
grant select, insert, update, delete on table public.tasks to authenticated;
grant select, insert, update, delete on table public.schedule_items to authenticated;
grant select, insert, update, delete on table public.journal_entries to authenticated;
grant select, insert, update, delete on table public.subjects to authenticated;

-- Policies: profiles
drop policy if exists "profiles_select_own" on public.profiles;
create policy "profiles_select_own"
	on public.profiles for select
	to authenticated
	using (auth.uid() = id);

drop policy if exists "profiles_insert_own" on public.profiles;
create policy "profiles_insert_own"
	on public.profiles for insert
	to authenticated
	with check (auth.uid() = id);

drop policy if exists "profiles_update_own" on public.profiles;
create policy "profiles_update_own"
	on public.profiles for update
	to authenticated
	using (auth.uid() = id)
	with check (auth.uid() = id);

-- Policies: tasks
drop policy if exists "tasks_select_own" on public.tasks;
create policy "tasks_select_own"
	on public.tasks for select
	to authenticated
	using (auth.uid() = user_id);

drop policy if exists "tasks_insert_own" on public.tasks;
create policy "tasks_insert_own"
	on public.tasks for insert
	to authenticated
	with check (auth.uid() = user_id);

drop policy if exists "tasks_update_own" on public.tasks;
create policy "tasks_update_own"
	on public.tasks for update
	to authenticated
	using (auth.uid() = user_id)
	with check (auth.uid() = user_id);

drop policy if exists "tasks_delete_own" on public.tasks;
create policy "tasks_delete_own"
	on public.tasks for delete
	to authenticated
	using (auth.uid() = user_id);

-- Policies: schedule_items
drop policy if exists "schedule_select_own" on public.schedule_items;
create policy "schedule_select_own"
	on public.schedule_items for select
	to authenticated
	using (auth.uid() = user_id);

drop policy if exists "schedule_insert_own" on public.schedule_items;
create policy "schedule_insert_own"
	on public.schedule_items for insert
	to authenticated
	with check (auth.uid() = user_id);

drop policy if exists "schedule_update_own" on public.schedule_items;
create policy "schedule_update_own"
	on public.schedule_items for update
	to authenticated
	using (auth.uid() = user_id)
	with check (auth.uid() = user_id);

drop policy if exists "schedule_delete_own" on public.schedule_items;
create policy "schedule_delete_own"
	on public.schedule_items for delete
	to authenticated
	using (auth.uid() = user_id);

-- Policies: journal_entries
drop policy if exists "journal_select_own" on public.journal_entries;
create policy "journal_select_own"
	on public.journal_entries for select
	to authenticated
	using (auth.uid() = user_id);

drop policy if exists "journal_insert_own" on public.journal_entries;
create policy "journal_insert_own"
	on public.journal_entries for insert
	to authenticated
	with check (auth.uid() = user_id);

drop policy if exists "journal_update_own" on public.journal_entries;
create policy "journal_update_own"
	on public.journal_entries for update
	to authenticated
	using (auth.uid() = user_id)
	with check (auth.uid() = user_id);

drop policy if exists "journal_delete_own" on public.journal_entries;
create policy "journal_delete_own"
	on public.journal_entries for delete
	to authenticated
	using (auth.uid() = user_id);

-- Policies: subjects
drop policy if exists "subjects_select_own" on public.subjects;
create policy "subjects_select_own"
	on public.subjects for select
	to authenticated
	using (auth.uid() = user_id);

drop policy if exists "subjects_insert_own" on public.subjects;
create policy "subjects_insert_own"
	on public.subjects for insert
	to authenticated
	with check (auth.uid() = user_id);

drop policy if exists "subjects_delete_own" on public.subjects;
create policy "subjects_delete_own"
	on public.subjects for delete
	to authenticated
	using (auth.uid() = user_id);
