import { json } from '@sveltejs/kit';
import { mapScheduleRow, requireAuth, type ScheduleRow } from '$lib/server/api';
import type { RequestHandler } from './$types';

export const GET: RequestHandler = async ({ locals }) => {
	const auth = await requireAuth(locals);
	if ('errorResponse' in auth) return auth.errorResponse;

	const { supabase, user } = auth;
	const { data, error } = await supabase
		.from('schedule_items')
		.select('id, user_id, date, time, activity, duration, location')
		.eq('user_id', user.id)
		.order('date', { ascending: true })
		.order('time', { ascending: true });

	if (error) {
		return json({ error: 'Gagal memuat jadwal harian.' }, { status: 500 });
	}

	return json({ scheduleItems: ((data ?? []) as ScheduleRow[]).map(mapScheduleRow) });
};

export const POST: RequestHandler = async ({ request, locals }) => {
	const auth = await requireAuth(locals);
	if ('errorResponse' in auth) return auth.errorResponse;

	const body = (await request.json().catch(() => null)) as {
		date?: string;
		time?: string;
		activity?: string;
		duration?: string;
		location?: string;
	} | null;

	const date = body?.date?.trim() ?? '';
	const time = body?.time?.trim() ?? '';
	const activity = body?.activity?.trim() ?? '';
	const duration = body?.duration?.trim() || '60 menit';
	const location = body?.location?.trim() || null;

	if (!date || !time || !activity) {
		return json({ error: 'Tanggal, waktu, dan nama kegiatan wajib diisi.' }, { status: 400 });
	}

	const { supabase, user } = auth;
	const { data, error } = await supabase
		.from('schedule_items')
		.insert({
			user_id: user.id,
			date,
			time,
			activity,
			duration,
			location
		})
		.select('id, user_id, date, time, activity, duration, location')
		.single();

	if (error || !data) {
		return json({ error: 'Gagal menyimpan jadwal baru.' }, { status: 500 });
	}

	return json({ item: mapScheduleRow(data as ScheduleRow) }, { status: 201 });
};
