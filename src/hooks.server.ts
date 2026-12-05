import { redirect, type Handle } from '@sveltejs/kit';
import { createSupabaseServerClient, isSupabaseConfigured } from '$lib/server/supabase';

const PROTECTED_PREFIXES = ['/dashboard', '/add-task', '/schedule', '/calendar', '/journal', '/profile', '/friends'];

export const handle: Handle = async ({ event, resolve }) => {
	const configured = isSupabaseConfigured();
	event.locals.supabaseConfigured = configured;
	event.locals.supabase = createSupabaseServerClient(event.cookies);

	event.locals.safeGetSession = async () => {
		if (!event.locals.supabase) {
			return { session: null, user: null };
		}

		const {
			data: { user },
			error
		} = await event.locals.supabase.auth.getUser();

		if (error || !user) {
			return { session: null, user: null };
		}

		const {
			data: { session }
		} = await event.locals.supabase.auth.getSession();

		return { session, user };
	};

	const isProtectedRoute = PROTECTED_PREFIXES.some(
		(prefix) => event.url.pathname === prefix || event.url.pathname.startsWith(`${prefix}/`)
	);

	if (configured && isProtectedRoute) {
		const { user } = await event.locals.safeGetSession();
		if (!user) {
			throw redirect(303, '/');
		}
	}

	return resolve(event, {
		filterSerializedResponseHeaders(name) {
			return name === 'content-range' || name === 'x-supabase-api-version';
		}
	});
};
