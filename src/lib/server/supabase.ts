import { createServerClient } from '@supabase/ssr';
import { env } from '$env/dynamic/public';
import type { Cookies } from '@sveltejs/kit';

function getSupabaseKey(): string {
	return env.PUBLIC_SUPABASE_PUBLISHABLE_KEY?.trim() || env.PUBLIC_SUPABASE_ANON_KEY?.trim() || '';
}

export function isSupabaseConfigured(): boolean {
	return Boolean(env.PUBLIC_SUPABASE_URL?.trim() && getSupabaseKey());
}

export function createSupabaseServerClient(cookies: Cookies) {
	if (!isSupabaseConfigured()) {
		return null;
	}

	return createServerClient(env.PUBLIC_SUPABASE_URL!, getSupabaseKey(), {
		cookies: {
			getAll: () => cookies.getAll(),
			setAll: (cookiesToSet) => {
				for (const { name, value, options } of cookiesToSet) {
					cookies.set(name, value, { ...options, path: '/' });
				}
			}
		}
	});
}
