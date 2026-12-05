import { json } from '@sveltejs/kit';
import { requireAuth } from '$lib/server/api';
import type { RequestHandler } from './$types';

const ALLOWED_TYPES = new Set(['image/jpeg', 'image/png', 'image/webp']);
const MAX_SIZE_BYTES = 3 * 1024 * 1024; // 3 MB

export const POST: RequestHandler = async ({ params, request, locals }) => {
	const auth = await requireAuth(locals);
	if ('errorResponse' in auth) return auth.errorResponse;

	const formData = await request.formData().catch(() => null);
	const file = formData?.get('file');

	if (!(file instanceof File)) {
		return json({ error: 'Pilih file gambar terlebih dahulu.' }, { status: 400 });
	}

	if (!ALLOWED_TYPES.has(file.type)) {
		return json({ error: 'Format gambar harus JPG, PNG, atau WebP.' }, { status: 400 });
	}

	if (file.size > MAX_SIZE_BYTES) {
		return json({ error: 'Ukuran gambar maksimal 3 MB.' }, { status: 400 });
	}

	const { supabase, user } = auth;
	const ext = file.type === 'image/png' ? 'png' : file.type === 'image/webp' ? 'webp' : 'jpg';
	const filePath = `${user.id}/${params.id}-${Date.now()}.${ext}`;

	const arrayBuffer = await file.arrayBuffer();
	const { error: uploadErr } = await supabase.storage
		.from('task-proofs')
		.upload(filePath, new Uint8Array(arrayBuffer), {
			contentType: file.type,
			upsert: true
		});

	if (uploadErr) {
		console.error('[POST /api/tasks/proof] upload error:', uploadErr);
		return json({ error: `Gagal mengunggah gambar bukti: ${uploadErr.message}` }, { status: 500 });
	}

	const {
		data: { publicUrl }
	} = supabase.storage.from('task-proofs').getPublicUrl(filePath);

	const { error: updateErr } = await supabase
		.from('tasks')
		.update({ proof_image_url: publicUrl })
		.eq('id', params.id)
		.eq('user_id', user.id);

	if (updateErr) {
		console.error('[POST /api/tasks/proof] db update error:', updateErr);
		return json({ error: `Gambar terunggah tetapi gagal menyimpan ke tugas: ${updateErr.message}` }, { status: 500 });
	}

	return json({ proofImageUrl: publicUrl }, { status: 201 });
};

export const DELETE: RequestHandler = async ({ params, locals }) => {
	const auth = await requireAuth(locals);
	if ('errorResponse' in auth) return auth.errorResponse;

	const { supabase, user } = auth;
	const { error } = await supabase
		.from('tasks')
		.update({ proof_image_url: null })
		.eq('id', params.id)
		.eq('user_id', user.id);

	if (error) {
		console.error('[DELETE /api/tasks/proof] error:', error);
		return json({ error: `Gagal menghapus bukti tugas: ${error.message}` }, { status: 500 });
	}

	return json({ ok: true });
};
