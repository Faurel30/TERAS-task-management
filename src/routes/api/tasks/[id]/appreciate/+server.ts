import { json } from '@sveltejs/kit';
import { requireAuth } from '$lib/server/api';
import type { RequestHandler } from './$types';

export const POST: RequestHandler = async ({ params, locals }) => {
	const auth = await requireAuth(locals);
	if ('errorResponse' in auth) return auth.errorResponse;

	const { supabase, user } = auth;

	const { data: existing } = await supabase
		.from('task_appreciations')
		.select('id')
		.eq('task_id', params.id)
		.eq('user_id', user.id)
		.maybeSingle();

	let appreciated = false;

	if (existing) {
		const { error } = await supabase
			.from('task_appreciations')
			.delete()
			.eq('id', existing.id)
			.eq('user_id', user.id);

		if (error) {
			console.error('[POST /api/tasks/appreciate] delete error:', error);
			return json({ error: `Gagal membatalkan apresiasi: ${error.message}` }, { status: 500 });
		}
		appreciated = false;
	} else {
		const { error } = await supabase.from('task_appreciations').insert({
			task_id: params.id,
			user_id: user.id
		});

		if (error) {
			console.error('[POST /api/tasks/appreciate] insert error:', error);
			return json({ error: `Gagal memberi apresiasi: ${error.message}` }, { status: 500 });
		}
		appreciated = true;
	}

	const { count } = await supabase
		.from('task_appreciations')
		.select('id', { count: 'exact', head: true })
		.eq('task_id', params.id);

	return json({ appreciated, count: count ?? 0 });
};
