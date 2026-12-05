import type { LayoutServerLoad } from './$types';

export const load: LayoutServerLoad = async ({ locals }) => {
	const { user } = await locals.safeGetSession();

	return {
		supabaseConfigured: locals.supabaseConfigured,
		sessionUser: user ? { id: user.id, email: user.email ?? '' } : null
	};
};
