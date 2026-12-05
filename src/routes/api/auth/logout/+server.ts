import { json } from '@sveltejs/kit';
import type { RequestHandler } from './$types';

export const POST: RequestHandler = async ({ locals }) => {
	if (locals.supabase) {
		await locals.supabase.auth.signOut();
	}
	return json({ ok: true });
};
