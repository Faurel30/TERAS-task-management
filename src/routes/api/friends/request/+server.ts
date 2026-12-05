import { json } from '@sveltejs/kit';
import { requireAuth } from '$lib/server/api';
import type { RequestHandler } from './$types';

export const POST: RequestHandler = async ({ request, locals }) => {
	const auth = await requireAuth(locals);
	if ('errorResponse' in auth) return auth.errorResponse;

	const body = (await request.json().catch(() => null)) as { friendCode?: string } | null;
	const code = body?.friendCode?.trim().toUpperCase() ?? '';

	if (!code) {
		return json({ error: 'Masukkan kode teman terlebih dahulu.' }, { status: 400 });
	}

	const { supabase, user } = auth;

	const { data: matches, error: findErr } = await supabase.rpc('find_profile_by_friend_code', {
		input_code: code
	});

	if (findErr) {
		console.error('[POST /api/friends/request] lookup error:', findErr);
		return json({ error: `Gagal mencari kode teman: ${findErr.message}` }, { status: 500 });
	}

	const target = Array.isArray(matches) ? matches[0] : null;
	if (!target) {
		return json({ error: 'Kode teman tidak ditemukan. Periksa kembali kodenya.' }, { status: 404 });
	}

	if (target.id === user.id) {
		return json({ error: 'Kamu tidak bisa menambahkan kodemu sendiri.' }, { status: 400 });
	}

	const { data: existing } = await supabase
		.from('friendships')
		.select('id, status')
		.or(
			`and(requester_id.eq.${user.id},addressee_id.eq.${target.id}),and(requester_id.eq.${target.id},addressee_id.eq.${user.id})`
		)
		.maybeSingle();

	if (existing) {
		return json(
			{
				error:
					existing.status === 'accepted'
						? 'Kamu sudah berteman dengan pengguna ini.'
						: 'Permintaan pertemanan sudah ada dan menunggu persetujuan.'
			},
			{ status: 409 }
		);
	}

	const { error: insertErr } = await supabase.from('friendships').insert({
		requester_id: user.id,
		addressee_id: target.id,
		status: 'pending'
	});

	if (insertErr) {
		console.error('[POST /api/friends/request] insert error:', insertErr);
		return json({ error: `Gagal mengirim permintaan pertemanan: ${insertErr.message}` }, { status: 500 });
	}

	return json(
		{
			ok: true,
			targetName: target.full_name || 'Mahasiswa'
		},
		{ status: 201 }
	);
};
