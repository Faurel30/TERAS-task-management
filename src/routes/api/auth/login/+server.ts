import { json } from '@sveltejs/kit';
import type { RequestHandler } from './$types';

export const POST: RequestHandler = async ({ request, locals }) => {
	if (!locals.supabaseConfigured || !locals.supabase) {
		return json(
			{
				error: 'Supabase belum dikonfigurasi. Isi PUBLIC_SUPABASE_URL dan PUBLIC_SUPABASE_ANON_KEY di file .env.'
			},
			{ status: 503 }
		);
	}

	const body = (await request.json().catch(() => null)) as { email?: string; password?: string } | null;
	const email = body?.email?.trim() ?? '';
	const password = body?.password ?? '';

	if (!email || !password) {
		return json({ error: 'Alamat email dan kata sandi wajib diisi.' }, { status: 400 });
	}

	const { data, error } = await locals.supabase.auth.signInWithPassword({ email, password });

	if (error || !data.user) {
		return json({ error: 'Email atau kata sandi salah, atau akun belum terverifikasi.' }, { status: 401 });
	}

	return json({
		user: {
			id: data.user.id,
			email: data.user.email ?? email
		}
	});
};
