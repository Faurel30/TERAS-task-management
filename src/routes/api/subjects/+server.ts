import { json } from '@sveltejs/kit';
import { requireAuth } from '$lib/server/api';
import type { RequestHandler } from './$types';

type SubjectRow = {
	id: string;
	name: string;
};

export const GET: RequestHandler = async ({ locals }) => {
	const auth = await requireAuth(locals);
	if ('errorResponse' in auth) return auth.errorResponse;

	const { supabase, user } = auth;
	const { data, error } = await supabase
		.from('subjects')
		.select('id, name')
		.eq('user_id', user.id)
		.order('name', { ascending: true });

	if (error) {
		console.error('[GET /api/subjects] Supabase error:', error);
		return json({ error: `Gagal memuat daftar mata kuliah: ${error.message}` }, { status: 500 });
	}

	return json({ subjects: (data ?? []) as SubjectRow[] });
};

export const POST: RequestHandler = async ({ request, locals }) => {
	const auth = await requireAuth(locals);
	if ('errorResponse' in auth) return auth.errorResponse;

	const body = (await request.json().catch(() => null)) as { name?: string } | null;
	const name = body?.name?.trim() ?? '';

	if (!name) {
		return json({ error: 'Nama mata kuliah tidak boleh kosong.' }, { status: 400 });
	}

	const { supabase, user } = auth;

	// Cek apakah mata kuliah dengan nama sama sudah ada
	const { data: existing } = await supabase
		.from('subjects')
		.select('id, name')
		.eq('user_id', user.id)
		.ilike('name', name)
		.maybeSingle();

	if (existing) {
		return json({ subject: existing as SubjectRow }, { status: 200 });
	}

	const { data, error } = await supabase
		.from('subjects')
		.insert({ user_id: user.id, name })
		.select('id, name')
		.single();

	if (error || !data) {
		console.error('[POST /api/subjects] Supabase error:', error);
		return json({ error: `Gagal menyimpan mata kuliah: ${error?.message ?? 'Terjadi kesalahan'}` }, { status: 500 });
	}

	return json({ subject: data as SubjectRow }, { status: 201 });
};
