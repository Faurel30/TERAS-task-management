import { json } from '@sveltejs/kit';
import { requireAuth } from '$lib/server/api';
import type { RequestHandler } from './$types';

export const DELETE: RequestHandler = async ({ params, locals }) => {
	const auth = await requireAuth(locals);
	if ('errorResponse' in auth) return auth.errorResponse;

	const { supabase, user } = auth;
	const { error } = await supabase
		.from('subjects')
		.delete()
		.eq('id', params.id)
		.eq('user_id', user.id);

	if (error) {
		console.error('[DELETE /api/subjects] Supabase error:', error);
		return json({ error: `Gagal menghapus mata kuliah: ${error.message}` }, { status: 500 });
	}

	return json({ ok: true });
};
