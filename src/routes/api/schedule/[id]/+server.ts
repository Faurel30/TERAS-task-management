import { json } from '@sveltejs/kit';
import { requireAuth } from '$lib/server/api';
import type { RequestHandler } from './$types';

export const DELETE: RequestHandler = async ({ params, locals }) => {
	const auth = await requireAuth(locals);
	if ('errorResponse' in auth) return auth.errorResponse;

	const { supabase, user } = auth;
	const { error } = await supabase
		.from('schedule_items')
		.delete()
		.eq('id', params.id)
		.eq('user_id', user.id);

	if (error) {
		return json({ error: 'Gagal menghapus kegiatan jadwal.' }, { status: 500 });
	}

	return json({ ok: true });
};
