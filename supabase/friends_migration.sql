-- ============================================================
-- Teras: Migrasi Fitur Pertemanan, Bukti Tugas & Apresiasi
-- Jalankan file ini di Supabase Dashboard > SQL Editor
-- ============================================================

-- 1. Function pembuat Kode Teman unik (contoh: TRS-4K9P)
create or replace function public.generate_friend_code()
returns text
language plpgsql
as $$
declare
	chars text := 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
	code text := 'TRS-';
	i int;
begin
	for i in 1..4 loop
		code := code || substr(chars, floor(random() * length(chars) + 1)::int, 1);
	end loop;
	return code;
end;
$$;

-- 2. Tambah kolom friend_code pada tabel profiles
alter table public.profiles
	add column if not exists friend_code text unique;

-- Isi friend_code untuk semua akun lama yang belum punya
update public.profiles
set friend_code = public.generate_friend_code()
where friend_code is null;

alter table public.profiles
	alter column friend_code set default public.generate_friend_code();

-- Perbarui trigger pendaftaran agar otomatis membuat friend_code
create or replace function public.handle_new_user()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
begin
	insert into public.profiles (id, full_name, major, friend_code)
	values (
		new.id,
		coalesce(new.raw_user_meta_data ->> 'full_name', ''),
		coalesce(new.raw_user_meta_data ->> 'major', ''),
		public.generate_friend_code()
	)
	on conflict (id) do nothing;
	return new;
end;
$$;

-- 3. Tambah kolom is_shared (default false) & proof_image_url pada tabel tasks
alter table public.tasks
	add column if not exists is_shared boolean not null default false,
	add column if not exists proof_image_url text;

-- 4. Tabel Pertemanan (friendships)
create table if not exists public.friendships (
	id uuid primary key default gen_random_uuid(),
	requester_id uuid not null references auth.users (id) on delete cascade,
	addressee_id uuid not null references auth.users (id) on delete cascade,
	status text not null default 'pending' check (status in ('pending', 'accepted')),
	created_at timestamptz not null default now(),
	unique (requester_id, addressee_id),
	check (requester_id <> addressee_id)
);

create index if not exists idx_friendships_requester on public.friendships (requester_id, status);
create index if not exists idx_friendships_addressee on public.friendships (addressee_id, status);

-- 5. Tabel Apresiasi Tugas (task_appreciations)
create table if not exists public.task_appreciations (
	id uuid primary key default gen_random_uuid(),
	task_id uuid not null references public.tasks (id) on delete cascade,
	user_id uuid not null references auth.users (id) on delete cascade,
	created_at timestamptz not null default now(),
	unique (task_id, user_id)
);

create index if not exists idx_appreciations_task on public.task_appreciations (task_id);

-- ============================================================
-- Helper Functions (Security Definer untuk cek pertemanan & cari kode)
-- ============================================================

create or replace function public.are_friends(uid_a uuid, uid_b uuid)
returns boolean
language sql
security definer
stable
set search_path = public
as $$
	select exists (
		select 1
		from public.friendships
		where status = 'accepted'
		  and (
			(requester_id = uid_a and addressee_id = uid_b)
			or (requester_id = uid_b and addressee_id = uid_a)
		  )
	);
$$;

create or replace function public.has_friendship_relation(uid_a uuid, uid_b uuid)
returns boolean
language sql
security definer
stable
set search_path = public
as $$
	select exists (
		select 1
		from public.friendships
		where (requester_id = uid_a and addressee_id = uid_b)
		   or (requester_id = uid_b and addressee_id = uid_a)
	);
$$;

create or replace function public.find_profile_by_friend_code(input_code text)
returns table (id uuid, full_name text, major text, friend_code text)
language sql
security definer
stable
set search_path = public
as $$
	select p.id, p.full_name, p.major, p.friend_code
	from public.profiles p
	where upper(trim(p.friend_code)) = upper(trim(input_code))
	limit 1;
$$;

grant execute on function public.are_friends(uuid, uuid) to authenticated;
grant execute on function public.has_friendship_relation(uuid, uuid) to authenticated;
grant execute on function public.find_profile_by_friend_code(text) to authenticated;

-- ============================================================
-- Row Level Security (RLS) & Grant Tabel Baru
-- ============================================================

alter table public.friendships enable row level security;
alter table public.task_appreciations enable row level security;

grant select, insert, update, delete on table public.friendships to authenticated;
grant select, insert, delete on table public.task_appreciations to authenticated;

-- Profiles: boleh baca profil sendiri atau user yang terhubung pertemanan (pending/accepted)
drop policy if exists "profiles_select_friends" on public.profiles;
create policy "profiles_select_friends"
	on public.profiles for select
	to authenticated
	using (auth.uid() = id or public.has_friendship_relation(auth.uid(), id));

-- Tasks: boleh baca tugas teman yang SUDAH SELESAI dan DIBAGIKAN (is_shared = true)
drop policy if exists "tasks_select_shared_friends" on public.tasks;
create policy "tasks_select_shared_friends"
	on public.tasks for select
	to authenticated
	using (
		completed = true
		and is_shared = true
		and public.are_friends(auth.uid(), user_id)
	);

-- Friendships policies
drop policy if exists "friendships_select_own" on public.friendships;
create policy "friendships_select_own"
	on public.friendships for select
	to authenticated
	using (auth.uid() = requester_id or auth.uid() = addressee_id);

drop policy if exists "friendships_insert_own" on public.friendships;
create policy "friendships_insert_own"
	on public.friendships for insert
	to authenticated
	with check (auth.uid() = requester_id and status = 'pending');

drop policy if exists "friendships_update_addressee" on public.friendships;
create policy "friendships_update_addressee"
	on public.friendships for update
	to authenticated
	using (auth.uid() = addressee_id)
	with check (auth.uid() = addressee_id and status = 'accepted');

drop policy if exists "friendships_delete_own" on public.friendships;
create policy "friendships_delete_own"
	on public.friendships for delete
	to authenticated
	using (auth.uid() = requester_id or auth.uid() = addressee_id);

-- Task Appreciations policies
drop policy if exists "appreciations_select_visible" on public.task_appreciations;
create policy "appreciations_select_visible"
	on public.task_appreciations for select
	to authenticated
	using (
		exists (
			select 1 from public.tasks t
			where t.id = task_id
			  and (
				t.user_id = auth.uid()
				or (t.completed = true and t.is_shared = true and public.are_friends(auth.uid(), t.user_id))
			  )
		)
	);

drop policy if exists "appreciations_insert_friend" on public.task_appreciations;
create policy "appreciations_insert_friend"
	on public.task_appreciations for insert
	to authenticated
	with check (
		auth.uid() = user_id
		and exists (
			select 1 from public.tasks t
			where t.id = task_id
			  and t.completed = true
			  and t.is_shared = true
			  and public.are_friends(auth.uid(), t.user_id)
		)
	);

drop policy if exists "appreciations_delete_own" on public.task_appreciations;
create policy "appreciations_delete_own"
	on public.task_appreciations for delete
	to authenticated
	using (auth.uid() = user_id);

-- ============================================================
-- Supabase Storage: Bucket Bukti Tugas (task-proofs)
-- ============================================================

insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values (
	'task-proofs',
	'task-proofs',
	true,
	3145728,
	array['image/jpeg', 'image/png', 'image/webp']
)
on conflict (id) do nothing;

drop policy if exists "task_proofs_public_read" on storage.objects;
create policy "task_proofs_public_read"
	on storage.objects for select
	to public
	using (bucket_id = 'task-proofs');

drop policy if exists "task_proofs_insert_own" on storage.objects;
create policy "task_proofs_insert_own"
	on storage.objects for insert
	to authenticated
	with check (
		bucket_id = 'task-proofs'
		and (storage.foldername(name))[1] = auth.uid()::text
	);

drop policy if exists "task_proofs_update_own" on storage.objects;
create policy "task_proofs_update_own"
	on storage.objects for update
	to authenticated
	using (
		bucket_id = 'task-proofs'
		and (storage.foldername(name))[1] = auth.uid()::text
	);

drop policy if exists "task_proofs_delete_own" on storage.objects;
create policy "task_proofs_delete_own"
	on storage.objects for delete
	to authenticated
	using (
		bucket_id = 'task-proofs'
		and (storage.foldername(name))[1] = auth.uid()::text
	);
