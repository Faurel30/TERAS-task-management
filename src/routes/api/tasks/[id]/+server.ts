import { json } from '@sveltejs/kit';
import { mapTaskRow, requireAuth, type TaskRow } from '$lib/server/api';
import type { RequestHandler } from './$types';

export const PATCH: RequestHandler = async ({ params, request, locals }) => {
	const auth = await requireAuth(locals);
	if ('errorResponse' in auth) return auth.errorResponse;

	const body = (await request.json().catch(() => null)) as {
		completed?: boolean;
		isShared?: boolean;
		title?: string;
		subject?: string;
		difficulty?: 'easy' | 'medium' | 'hard';
		dueDate?: string;
		description?: string;
	} | null;

	const updates: Record<string, unknown> = {};
	if (typeof body?.completed === 'boolean') {
		updates.completed = body.completed;
		if (!body.completed) {
			updates.is_shared = false;
		}
	}
	if (typeof body?.isShared === 'boolean') updates.is_shared = body.isShared;
	if (typeof body?.title === 'string' && body.title.trim()) updates.title = body.title.trim();
	if (typeof body?.subject === 'string' && body.subject.trim()) updates.subject = body.subject.trim();
	if (body?.difficulty && ['easy', 'medium', 'hard'].includes(body.difficulty)) {
		updates.difficulty = body.difficulty;
	}
	if (typeof body?.dueDate === 'string' && body.dueDate.trim()) updates.due_date = body.dueDate.trim();
	if (typeof body?.description === 'string') updates.description = body.description.trim();

	if (Object.keys(updates).length === 0) {
		return json({ error: 'Tidak ada data tugas yang diperbarui.' }, { status: 400 });
	}

	const { supabase, user } = auth;
	const { data, error } = await supabase
		.from('tasks')
		.update(updates)
		.eq('id', params.id)
		.eq('user_id', user.id)
		.select('id, user_id, title, subject, difficulty, due_date, description, completed, is_shared, proof_image_url')
		.single();

	if (error || !data) {
		return json({ error: 'Gagal memperbarui tugas.' }, { status: 500 });
	}

	return json({ task: mapTaskRow(data as TaskRow) });
};

export const DELETE: RequestHandler = async ({ params, locals }) => {
	const auth = await requireAuth(locals);
	if ('errorResponse' in auth) return auth.errorResponse;

	const { supabase, user } = auth;
	const { error } = await supabase.from('tasks').delete().eq('id', params.id).eq('user_id', user.id);

	if (error) {
		return json({ error: 'Gagal menghapus tugas.' }, { status: 500 });
	}

	return json({ ok: true });
};
