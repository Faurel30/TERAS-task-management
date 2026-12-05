import { json } from '@sveltejs/kit';
import { requireAuth } from '$lib/server/api';
import type { RequestHandler } from './$types';

export const PATCH: RequestHandler = async ({ params, locals }) => {
	const auth = await requireAuth(locals);
	if ('errorResponse' in auth) return auth.errorResponse;

	const { supabase, user } = auth;
	const { error } = await supabase
		.from('friendships')
		.update({ status: 'accepted' })
		.eq('id', params.id)
		.eq('addressee_id', user.id);

	if (error) {
		console.error('[PATCH /api/friends] error:', error);
		return json({ error: `Gagal menyetujui permintaan: ${error.message}` }, { status: 500 });
	}

	return json({ ok: true });
};

export const DELETE: RequestHandler = async ({ params, locals }) => {
	const auth = await requireAuth(locals);
	if ('errorResponse' in auth) return auth.errorResponse;

	const { supabase, user } = auth;
	const { error } = await supabase
		.from('friendships')
		.delete()
		.eq('id', params.id)
		.or(`requester_id.eq.${user.id},addressee_id.eq.${user.id}`);

	if (error) {
		console.error('[DELETE /api/friends] error:', error);
		return json({ error: `Gagal menghapus relasi pertemanan: ${error.message}` }, { status: 500 });
	}

	return json({ ok: true });
};
