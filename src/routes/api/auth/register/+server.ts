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

	const body = (await request.json().catch(() => null)) as {
		fullName?: string;
		major?: string;
		email?: string;
		password?: string;
	} | null;

	const fullName = body?.fullName?.trim() ?? '';
	const major = body?.major?.trim() ?? '';
	const email = body?.email?.trim() ?? '';
	const password = body?.password ?? '';

	if (!fullName || !email || !password) {
		return json({ error: 'Nama lengkap, email, dan kata sandi wajib diisi.' }, { status: 400 });
	}

	if (password.length < 6) {
		return json({ error: 'Kata sandi minimal 6 karakter.' }, { status: 400 });
	}

	const { data, error } = await locals.supabase.auth.signUp({
		email,
		password,
		options: {
			data: {
				full_name: fullName,
				major
			}
		}
	});

	if (error) {
		return json({ error: error.message }, { status: 400 });
	}

	return json(
		{
			user: data.user ? { id: data.user.id, email: data.user.email ?? email } : null,
			needsEmailConfirmation: !data.session
		},
		{ status: 201 }
	);
};
