import { json } from '@sveltejs/kit';
import { requireAuth } from '$lib/server/api';
import type { RequestHandler } from './$types';

type FriendshipRow = {
	id: string;
	requester_id: string;
	addressee_id: string;
	status: 'pending' | 'accepted';
	created_at: string;
};

type ProfileRow = {
	id: string;
	full_name: string;
	major: string;
	friend_code: string | null;
};

type SharedTaskRow = {
	id: string;
	user_id: string;
	title: string;
	subject: string;
	due_date: string;
	proof_image_url: string | null;
	updated_at: string;
};

type AppreciationRow = {
	task_id: string;
	user_id: string;
};

export const GET: RequestHandler = async ({ locals }) => {
	const auth = await requireAuth(locals);
	if ('errorResponse' in auth) return auth.errorResponse;

	const { supabase, user } = auth;

	const { data: myProfile, error: myProfileErr } = await supabase
		.from('profiles')
		.select('friend_code')
		.eq('id', user.id)
		.maybeSingle();

	if (myProfileErr) {
		console.error('[GET /api/friends] profile error:', myProfileErr);
		return json({ error: `Gagal memuat kode teman: ${myProfileErr.message}` }, { status: 500 });
	}

	const { data: friendshipsData, error: fErr } = await supabase
		.from('friendships')
		.select('id, requester_id, addressee_id, status, created_at')
		.or(`requester_id.eq.${user.id},addressee_id.eq.${user.id}`)
		.order('created_at', { ascending: false });

	if (fErr) {
		console.error('[GET /api/friends] friendships error:', fErr);
		return json({ error: `Gagal memuat daftar teman: ${fErr.message}` }, { status: 500 });
	}

	const friendships = (friendshipsData ?? []) as FriendshipRow[];
	const otherIds = Array.from(
		new Set(friendships.map((f) => (f.requester_id === user.id ? f.addressee_id : f.requester_id)))
	);

	let profilesMap = new Map<string, ProfileRow>();
	if (otherIds.length > 0) {
		const { data: profilesData } = await supabase
			.from('profiles')
			.select('id, full_name, major, friend_code')
			.in('id', otherIds);

		for (const p of (profilesData ?? []) as ProfileRow[]) {
			profilesMap.set(p.id, p);
		}
	}

	const acceptedFriendships = friendships.filter((f) => f.status === 'accepted');
	const acceptedFriendIds = acceptedFriendships.map((f) =>
		f.requester_id === user.id ? f.addressee_id : f.requester_id
	);

	let sharedTasks: SharedTaskRow[] = [];
	if (acceptedFriendIds.length > 0) {
		const { data: tasksData } = await supabase
			.from('tasks')
			.select('id, user_id, title, subject, due_date, proof_image_url, updated_at')
			.in('user_id', acceptedFriendIds)
			.eq('completed', true)
			.eq('is_shared', true)
			.order('updated_at', { ascending: false });

		sharedTasks = (tasksData ?? []) as SharedTaskRow[];
	}

	const sharedTaskIds = sharedTasks.map((t) => t.id);
	let appreciations: AppreciationRow[] = [];
	if (sharedTaskIds.length > 0) {
		const { data: appData } = await supabase
			.from('task_appreciations')
			.select('task_id, user_id')
			.in('task_id', sharedTaskIds);

		appreciations = (appData ?? []) as AppreciationRow[];
	}

	const appCountMap = new Map<string, number>();
	const appByMeSet = new Set<string>();
	for (const a of appreciations) {
		appCountMap.set(a.task_id, (appCountMap.get(a.task_id) ?? 0) + 1);
		if (a.user_id === user.id) {
			appByMeSet.add(a.task_id);
		}
	}

	const friends = acceptedFriendships.map((f) => {
		const friendId = f.requester_id === user.id ? f.addressee_id : f.requester_id;
		const profile = profilesMap.get(friendId);
		const friendTasks = sharedTasks
			.filter((t) => t.user_id === friendId)
			.map((t) => ({
				id: t.id,
				title: t.title,
				subject: t.subject,
				dueDate: t.due_date,
				proofImageUrl: t.proof_image_url,
				appreciationCount: appCountMap.get(t.id) ?? 0,
				appreciatedByMe: appByMeSet.has(t.id)
			}));

		return {
			friendshipId: f.id,
			userId: friendId,
			fullName: profile?.full_name || 'Mahasiswa',
			major: profile?.major || '',
			friendCode: profile?.friend_code || '',
			completedSharedCount: friendTasks.length,
			sharedTasks: friendTasks
		};
	});

	const incomingRequests = friendships
		.filter((f) => f.status === 'pending' && f.addressee_id === user.id)
		.map((f) => {
			const profile = profilesMap.get(f.requester_id);
			return {
				friendshipId: f.id,
				userId: f.requester_id,
				fullName: profile?.full_name || 'Mahasiswa',
				major: profile?.major || '',
				createdAt: f.created_at
			};
		});

	const outgoingRequests = friendships
		.filter((f) => f.status === 'pending' && f.requester_id === user.id)
		.map((f) => {
			const profile = profilesMap.get(f.addressee_id);
			return {
				friendshipId: f.id,
				userId: f.addressee_id,
				fullName: profile?.full_name || 'Mahasiswa',
				major: profile?.major || '',
				createdAt: f.created_at
			};
		});

	return json({
		myFriendCode: myProfile?.friend_code ?? '',
		friends,
		incomingRequests,
		outgoingRequests
	});
};
