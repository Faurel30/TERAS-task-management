import { json } from '@sveltejs/kit';
import { mapJournalRow, requireAuth, type JournalRow } from '$lib/server/api';
import type { RequestHandler } from './$types';

export const GET: RequestHandler = async ({ locals }) => {
	const auth = await requireAuth(locals);
	if ('errorResponse' in auth) return auth.errorResponse;

	const { supabase, user } = auth;
	const { data, error } = await supabase
		.from('journal_entries')
		.select('id, user_id, date, mood, content')
		.eq('user_id', user.id)
		.order('date', { ascending: false })
		.order('created_at', { ascending: false });

	if (error) {
		return json({ error: 'Gagal memuat catatan jurnal.' }, { status: 500 });
	}

	return json({ journalEntries: ((data ?? []) as JournalRow[]).map(mapJournalRow) });
};

export const POST: RequestHandler = async ({ request, locals }) => {
	const auth = await requireAuth(locals);
	if ('errorResponse' in auth) return auth.errorResponse;

	const body = (await request.json().catch(() => null)) as {
		date?: string;
		mood?: string;
		content?: string;
	} | null;

	const date = body?.date?.trim() ?? '';
	const mood = body?.mood?.trim() ?? '';
	const content = body?.content?.trim() ?? '';

	if (!date || !mood || !content) {
		return json({ error: 'Tanggal, kondisi harian, dan isi refleksi wajib diisi.' }, { status: 400 });
	}

	const { supabase, user } = auth;
	const { data, error } = await supabase
		.from('journal_entries')
		.insert({
			user_id: user.id,
			date,
			mood,
			content
		})
		.select('id, user_id, date, mood, content')
		.single();

	if (error || !data) {
		return json({ error: 'Gagal menyimpan catatan jurnal.' }, { status: 500 });
	}

	return json({ entry: mapJournalRow(data as JournalRow) }, { status: 201 });
};
