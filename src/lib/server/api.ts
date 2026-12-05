import { json } from '@sveltejs/kit';
import type { SupabaseClient, User } from '@supabase/supabase-js';

export type TaskRow = {
	id: string;
	user_id: string;
	title: string;
	subject: string;
	difficulty: 'easy' | 'medium' | 'hard';
	due_date: string;
	description: string;
	completed: boolean;
	is_shared?: boolean;
	proof_image_url?: string | null;
};

export type ScheduleRow = {
	id: string;
	user_id: string;
	date: string;
	time: string;
	activity: string;
	duration: string;
	location: string | null;
};

export type JournalRow = {
	id: string;
	user_id: string;
	date: string;
	mood: string;
	content: string;
};

export function mapTaskRow(row: TaskRow) {
	return {
		id: row.id,
		title: row.title,
		subject: row.subject,
		difficulty: row.difficulty,
		dueDate: row.due_date,
		description: row.description ?? '',
		completed: row.completed,
		isShared: Boolean(row.is_shared),
		proofImageUrl: row.proof_image_url ?? null
	};
}

export function mapScheduleRow(row: ScheduleRow) {
	return {
		id: row.id,
		date: row.date,
		time: row.time,
		activity: row.activity,
		duration: row.duration,
		location: row.location ?? undefined
	};
}

export function mapJournalRow(row: JournalRow) {
	return {
		id: row.id,
		date: row.date,
		mood: row.mood,
		content: row.content
	};
}

export async function requireAuth(
	locals: App.Locals
): Promise<{ supabase: SupabaseClient; user: User } | { errorResponse: Response }> {
	if (!locals.supabaseConfigured || !locals.supabase) {
		return {
			errorResponse: json(
				{
					error: 'Supabase belum dikonfigurasi. Isi PUBLIC_SUPABASE_URL dan PUBLIC_SUPABASE_ANON_KEY di file .env.'
				},
				{ status: 503 }
			)
		};
	}

	const { user } = await locals.safeGetSession();
	if (!user) {
		return {
			errorResponse: json({ error: 'Sesi tidak ditemukan. Silakan masuk terlebih dahulu.' }, { status: 401 })
		};
	}

	return { supabase: locals.supabase, user };
}
