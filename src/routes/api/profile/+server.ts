import { json } from '@sveltejs/kit';
import { requireAuth } from '$lib/server/api';
import type { RequestHandler } from './$types';

export const GET: RequestHandler = async ({ locals }) => {
	const auth = await requireAuth(locals);
	if ('errorResponse' in auth) return auth.errorResponse;

	const { supabase, user } = auth;
	const { data, error } = await supabase
		.from('profiles')
		.select('full_name, major, theme, friend_code')
		.eq('id', user.id)
		.maybeSingle();

	if (error) {
		console.error('[GET /api/profile] Supabase error:', error);
		return json({ error: `Gagal memuat profil pengguna: ${error.message}` }, { status: 500 });
	}

	return json({
		profile: {
			id: user.id,
			email: user.email ?? '',
			fullName: data?.full_name || user.user_metadata?.full_name || user.email?.split('@')[0] || 'Mahasiswa',
			major: data?.major || user.user_metadata?.major || '',
			theme: data?.theme === 'dark' ? 'dark' : 'light',
			friendCode: data?.friend_code ?? ''
		}
	});
};

export const PATCH: RequestHandler = async ({ request, locals }) => {
	const auth = await requireAuth(locals);
	if ('errorResponse' in auth) return auth.errorResponse;

	const body = (await request.json().catch(() => null)) as {
		fullName?: string;
		major?: string;
		theme?: 'light' | 'dark';
	} | null;

	const updates: Record<string, string> = {};
	if (typeof body?.fullName === 'string') updates.full_name = body.fullName.trim();
	if (typeof body?.major === 'string') updates.major = body.major.trim();
	if (body?.theme === 'light' || body?.theme === 'dark') updates.theme = body.theme;

	if (Object.keys(updates).length === 0) {
		return json({ error: 'Tidak ada data profil yang diubah.' }, { status: 400 });
	}

	const { supabase, user } = auth;
	const { error } = await supabase
		.from('profiles')
		.upsert({ id: user.id, ...updates }, { onConflict: 'id' });

	if (error) {
		console.error('[PATCH /api/profile] Supabase error:', error);
		return json({ error: `Gagal menyimpan perubahan profil: ${error.message}` }, { status: 500 });
	}

	return json({ ok: true });
};
