import { json } from '@sveltejs/kit';
import { mapTaskRow, requireAuth, type TaskRow } from '$lib/server/api';
import type { RequestHandler } from './$types';

export const GET: RequestHandler = async ({ locals }) => {
	const auth = await requireAuth(locals);
	if ('errorResponse' in auth) return auth.errorResponse;

	const { supabase, user } = auth;
	const { data, error } = await supabase
		.from('tasks')
		.select('id, user_id, title, subject, difficulty, due_date, description, completed, is_shared, proof_image_url')
		.eq('user_id', user.id)
		.order('created_at', { ascending: false });

	if (error) {
		return json({ error: 'Gagal memuat daftar tugas.' }, { status: 500 });
	}

	return json({ tasks: ((data ?? []) as TaskRow[]).map(mapTaskRow) });
};

export const POST: RequestHandler = async ({ request, locals }) => {
	const auth = await requireAuth(locals);
	if ('errorResponse' in auth) return auth.errorResponse;

	const body = (await request.json().catch(() => null)) as {
		title?: string;
		subject?: string;
		difficulty?: 'easy' | 'medium' | 'hard';
		dueDate?: string;
		description?: string;
	} | null;

	const title = body?.title?.trim() ?? '';
	const subject = body?.subject?.trim() ?? '';
	const difficulty = body?.difficulty ?? 'medium';
	const dueDate = body?.dueDate?.trim() ?? '';
	const description = body?.description?.trim() ?? '';

	if (!title || !subject || !dueDate) {
		return json({ error: 'Judul tugas, mata kuliah, dan tanggal tenggat wajib diisi.' }, { status: 400 });
	}

	if (!['easy', 'medium', 'hard'].includes(difficulty)) {
		return json({ error: 'Tingkat kesulitan tidak valid.' }, { status: 400 });
	}

	const { supabase, user } = auth;
	const { data, error } = await supabase
		.from('tasks')
		.insert({
			user_id: user.id,
			title,
			subject,
			difficulty,
			due_date: dueDate,
			description,
			completed: false,
			is_shared: false
		})
		.select('id, user_id, title, subject, difficulty, due_date, description, completed, is_shared, proof_image_url')
		.single();

	if (error || !data) {
		return json({ error: 'Gagal menyimpan tugas baru.' }, { status: 500 });
	}

	return json({ task: mapTaskRow(data as TaskRow) }, { status: 201 });
};
