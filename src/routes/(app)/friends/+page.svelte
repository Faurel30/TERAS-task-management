<script lang="ts">
	import { onMount } from 'svelte';
	import { appStore, motionDuration } from '$lib/stores/app.svelte';
	import { AlertDialog, Dialog, Tabs } from 'bits-ui';
	import { fade } from 'svelte/transition';
	import { Check, Copy, Image, ThumbsUp, Trash2, UserPlus, X } from '@lucide/svelte';

	type SharedTaskItem = {
		id: string;
		title: string;
		subject: string;
		dueDate: string;
		proofImageUrl: string | null;
		appreciationCount: number;
		appreciatedByMe: boolean;
	};

	type FriendItem = {
		friendshipId: string;
		userId: string;
		fullName: string;
		major: string;
		friendCode: string;
		completedSharedCount: number;
		sharedTasks: SharedTaskItem[];
	};

	type RequestItem = {
		friendshipId: string;
		userId: string;
		fullName: string;
		major: string;
		createdAt: string;
	};

	let activeTab = $state<'feed' | 'manage'>('feed');
	let loading = $state(true);
	let loadError = $state('');
	let myFriendCode = $state('');
	let friends = $state<FriendItem[]>([]);
	let incomingRequests = $state<RequestItem[]>([]);
	let outgoingRequests = $state<RequestItem[]>([]);

	let codeInput = $state('');
	let sendingRequest = $state(false);
	let requestError = $state('');
	let previewProof = $state<{ title: string; friendName: string; url: string } | null>(null);
	let pendingRemove = $state<FriendItem | null>(null);

	async function loadFriendsData() {
		if (!appStore.supabaseConfigured) {
			loading = false;
			return;
		}
		loading = true;
		loadError = '';
		try {
			const res = await fetch('/api/friends');
			const payload = (await res.json().catch(() => ({}))) as {
				myFriendCode?: string;
				friends?: FriendItem[];
				incomingRequests?: RequestItem[];
				outgoingRequests?: RequestItem[];
				error?: string;
			};

			if (!res.ok) {
				loadError = payload.error || 'Gagal memuat data pertemanan.';
			} else {
				myFriendCode = payload.myFriendCode || appStore.friendCode || '';
				friends = payload.friends ?? [];
				incomingRequests = payload.incomingRequests ?? [];
				outgoingRequests = payload.outgoingRequests ?? [];
			}
		} catch {
			loadError = 'Gagal terhubung ke server. Periksa koneksi internetmu.';
		} finally {
			loading = false;
		}
	}

	onMount(() => {
		loadFriendsData();
	});

	async function copyMyCode() {
		const code = myFriendCode || appStore.friendCode;
		if (!code) return;
		try {
			await navigator.clipboard.writeText(code);
			appStore.pushToast('Kode disalin', `${code} siap dikirim ke temanmu.`, 'success');
		} catch {
			appStore.pushToast('Gagal menyalin', 'Salin kode secara manual.', 'warning');
		}
	}

	async function handleSendRequest(e: SubmitEvent) {
		e.preventDefault();
		const trimmed = codeInput.trim().toUpperCase();
		if (!trimmed) {
			requestError = 'Masukkan kode teman terlebih dahulu.';
			return;
		}

		requestError = '';
		sendingRequest = true;
		try {
			const res = await fetch('/api/friends/request', {
				method: 'POST',
				headers: { 'Content-Type': 'application/json' },
				body: JSON.stringify({ friendCode: trimmed })
			});
			const payload = (await res.json().catch(() => ({}))) as { targetName?: string; error?: string };

			if (!res.ok) {
				requestError = payload.error || 'Gagal mengirim permintaan pertemanan.';
			} else {
				codeInput = '';
				appStore.pushToast(
					'Permintaan terkirim',
					`Menunggu persetujuan dari ${payload.targetName || 'temanmu'}.`,
					'success'
				);
				await loadFriendsData();
			}
		} catch {
			requestError = 'Gagal terhubung ke server.';
		} finally {
			sendingRequest = false;
		}
	}

	async function handleAccept(friendshipId: string) {
		const res = await fetch(`/api/friends/${friendshipId}`, { method: 'PATCH' });
		if (res.ok) {
			appStore.pushToast('Permintaan diterima', 'Kalian sekarang sudah berteman di Teras.', 'success');
			await loadFriendsData();
		} else {
			appStore.pushToast('Gagal menerima', 'Coba lagi beberapa saat.', 'warning');
		}
	}

	async function handleDeleteFriendship(friendshipId: string, toastTitle: string) {
		const res = await fetch(`/api/friends/${friendshipId}`, { method: 'DELETE' });
		if (res.ok) {
			appStore.pushToast(toastTitle, 'Daftar pertemanan telah diperbarui.', 'info');
			pendingRemove = null;
			await loadFriendsData();
		} else {
			appStore.pushToast('Gagal memperbarui', 'Coba lagi beberapa saat.', 'warning');
		}
	}

	async function handleAppreciate(friendIndex: number, taskIndex: number, taskId: string) {
		const target = friends[friendIndex]?.sharedTasks[taskIndex];
		if (!target) return;

		const prevAppreciated = target.appreciatedByMe;
		const prevCount = target.appreciationCount;

		// Optimistic update
		target.appreciatedByMe = !prevAppreciated;
		target.appreciationCount = prevAppreciated ? Math.max(0, prevCount - 1) : prevCount + 1;

		try {
			const res = await fetch(`/api/tasks/${taskId}/appreciate`, { method: 'POST' });
			const payload = (await res.json().catch(() => ({}))) as { appreciated?: boolean; count?: number; error?: string };
			if (!res.ok) {
				target.appreciatedByMe = prevAppreciated;
				target.appreciationCount = prevCount;
				appStore.pushToast('Gagal memberi apresiasi', payload.error || 'Coba lagi nanti.', 'warning');
			} else {
				target.appreciatedByMe = Boolean(payload.appreciated);
				target.appreciationCount = payload.count ?? target.appreciationCount;
			}
		} catch {
			target.appreciatedByMe = prevAppreciated;
			target.appreciationCount = prevCount;
		}
	}
</script>

<svelte:head>
	<title>Teman - Teras</title>
</svelte:head>

<div class="space-y-8" in:fade={{ duration: motionDuration(180) }}>
	<header class="pb-6 border-b border-[#E5E2DC] dark:border-[#2E2C28]">
		<h1 class="font-heading text-2xl sm:text-3xl font-bold text-[#1C1917] dark:text-[#F2F0EB]">Teman Belajar</h1>
		<p class="text-[15px] text-[#57534E] dark:text-[#A8A29E] mt-1">
			Saling pantau tugas yang selesai dibagikan dan beri apresiasi tanpa sistem peringkat.
		</p>
	</header>

	{#if !appStore.supabaseConfigured}
		<div class="surface-card p-8 text-center space-y-2">
			<p class="text-[15px] font-semibold text-[#1C1917] dark:text-[#F2F0EB]">
				Fitur pertemanan membutuhkan koneksi Supabase
			</p>
			<p class="text-sm text-[#57534E] dark:text-[#A8A29E]">
				Hubungkan project Supabase di file .env terlebih dahulu untuk menambah teman dan berbagi progres tugas.
			</p>
		</div>
	{:else}
		<!-- Top Asymmetric Strip: Kode Teman (5) + Tambah Teman (7) -->
		<section class="surface-card grid md:grid-cols-12 divide-y md:divide-y-0 md:divide-x divide-[#E5E2DC] dark:divide-[#2E2C28]">
			<div class="md:col-span-5 p-6 space-y-3">
				<p class="text-xs font-semibold text-[#57534E] dark:text-[#A8A29E]">Kode Temanmu</p>
				<div class="flex items-center justify-between gap-3 rounded-md border border-[#E5E2DC] dark:border-[#2E2C28] bg-[#F7F6F3] dark:bg-[#141413] px-3.5 py-2.5">
					<span class="font-mono text-base font-bold tracking-wide text-[#1C1917] dark:text-[#F2F0EB]">
						{myFriendCode || appStore.friendCode || '...'}
					</span>
					<button
						type="button"
						onclick={copyMyCode}
						class="inline-flex items-center gap-1.5 min-h-9 px-3 py-1.5 rounded text-xs font-semibold text-[#0F5132] dark:text-[#75D1A1] hover:bg-[#ECF4EF] dark:hover:bg-[#192B22] transition-colors"
					>
						<Copy class="w-3.5 h-3.5" aria-hidden="true" />
						<span>Salin Kode</span>
					</button>
				</div>
				<p class="text-xs text-[#57534E] dark:text-[#A8A29E]">
					Kirim kode ini lewat WhatsApp agar temanmu bisa menambahkanmu.
				</p>
			</div>

			<div class="md:col-span-7 p-6 space-y-3">
				<label for="friend-code-input" class="block text-xs font-semibold text-[#57534E] dark:text-[#A8A29E]">
					Tambah Teman dengan Kode
				</label>
				<form onsubmit={handleSendRequest} class="flex flex-col sm:flex-row gap-2.5">
					<input
						id="friend-code-input"
						type="text"
						autocomplete="off"
						bind:value={codeInput}
						placeholder="Contoh: TRS-4K9P"
						class="flex-1 px-3.5 py-2.5 text-sm font-mono uppercase rounded-md bg-[#FFFFFF] dark:bg-[#141413] border border-[#D6D3CD] dark:border-[#3A3834] focus-visible:border-[#0F5132] focus-visible:ring-2 focus-visible:ring-[#0F5132]/30 dark:focus-visible:border-[#75D1A1] dark:focus-visible:ring-[#75D1A1]/30"
					/>
					<button
						type="submit"
						disabled={sendingRequest}
						class="inline-flex items-center justify-center gap-2 min-h-11 px-4 py-2.5 rounded-md text-sm font-semibold text-white bg-[#0F5132] hover:bg-[#0B3D26] disabled:opacity-60 transition-colors shrink-0"
					>
						<UserPlus class="w-4 h-4" aria-hidden="true" />
						<span>{sendingRequest ? 'Mengirim...' : 'Kirim Permintaan'}</span>
					</button>
				</form>
				{#if requestError}
					<p class="text-xs text-[#B42318] dark:text-[#F87171]">{requestError}</p>
				{/if}
			</div>
		</section>

		<!-- Tabs -->
		<Tabs.Root value={activeTab} onValueChange={(v) => (activeTab = v as 'feed' | 'manage')}>
			<Tabs.List class="inline-flex border border-[#E5E2DC] dark:border-[#2E2C28] rounded-md p-0.5 bg-[#FFFFFF] dark:bg-[#1D1C1A]">
				<Tabs.Trigger
					value="feed"
					class="min-h-10 px-4 py-1.5 rounded text-sm font-medium transition-colors text-[#57534E] dark:text-[#A8A29E] data-[state=active]:bg-[#ECF4EF] dark:data-[state=active]:bg-[#192B22] data-[state=active]:text-[#0F5132] dark:data-[state=active]:text-[#75D1A1] data-[state=active]:font-semibold"
				>
					Aktivitas Teman ({friends.length})
				</Tabs.Trigger>
				<Tabs.Trigger
					value="manage"
					class="min-h-10 px-4 py-1.5 rounded text-sm font-medium transition-colors text-[#57534E] dark:text-[#A8A29E] data-[state=active]:bg-[#ECF4EF] dark:data-[state=active]:bg-[#192B22] data-[state=active]:text-[#0F5132] dark:data-[state=active]:text-[#75D1A1] data-[state=active]:font-semibold"
				>
					Kelola & Permintaan{incomingRequests.length > 0 ? ` (${incomingRequests.length})` : ''}
				</Tabs.Trigger>
			</Tabs.List>

			{#if loadError}
				<div
					role="alert"
					class="mt-6 rounded-md border border-[#FECDCA] dark:border-[#5C2623] bg-[#FEF3F2] dark:bg-[#2C1615] px-4 py-3 text-sm text-[#B42318] dark:text-[#FCA5A5]"
				>
					{loadError}
				</div>
			{:else if loading}
				<div role="status" aria-live="polite" class="mt-6 surface-card p-10 text-center">
					<p class="text-sm text-[#57534E] dark:text-[#A8A29E]">Memuat daftar teman...</p>
				</div>
			{:else}
				<Tabs.Content value="feed" class="mt-6 space-y-6">
					{#if friends.length === 0}
						<div class="surface-card p-12 text-center space-y-2">
							<p class="text-[15px] font-semibold text-[#1C1917] dark:text-[#F2F0EB]">Belum ada teman terhubung</p>
							<p class="text-sm text-[#57534E] dark:text-[#A8A29E] max-w-md mx-auto">
								Salin kode temanmu di atas lalu kirim ke teman kuliahmu, atau masukkan kode milik mereka untuk mulai saling menyemangati.
							</p>
						</div>
					{:else}
						<div class="space-y-6">
							{#each friends as friend, fIdx (friend.friendshipId)}
								<article class="surface-card overflow-hidden">
									<div class="px-6 py-4 border-b border-[#E5E2DC] dark:border-[#2E2C28] flex flex-wrap items-baseline justify-between gap-3">
										<div>
											<h2 class="font-heading text-base font-bold text-[#1C1917] dark:text-[#F2F0EB]">
												{friend.fullName}
											</h2>
											{#if friend.major}
												<p class="text-xs text-[#57534E] dark:text-[#A8A29E] mt-0.5">{friend.major}</p>
											{/if}
										</div>
										<span class="font-mono text-xs font-semibold text-[#0F5132] dark:text-[#75D1A1]">
											{friend.completedSharedCount} tugas selesai dibagikan
										</span>
									</div>

									{#if friend.sharedTasks.length === 0}
										<p class="px-6 py-5 text-sm text-[#57534E] dark:text-[#A8A29E]">
											Belum ada tugas selesai yang dibagikan oleh {friend.fullName.split(' ')[0]}.
										</p>
									{:else}
										<div class="divide-y divide-[#E5E2DC] dark:divide-[#2E2C28]">
											{#each friend.sharedTasks as task, tIdx (task.id)}
												<div class="px-6 py-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
													<div class="min-w-0">
														<p class="text-[15px] font-semibold text-[#1C1917] dark:text-[#F2F0EB]">
															{task.title}
														</p>
														<p class="text-xs text-[#57534E] dark:text-[#A8A29E] mt-0.5">
															{task.subject}
														</p>
													</div>

													<div class="flex flex-wrap items-center gap-2 shrink-0">
														{#if task.proofImageUrl}
															<button
																type="button"
																onclick={() =>
																	(previewProof = {
																		title: task.title,
																		friendName: friend.fullName,
																		url: task.proofImageUrl!
																	})}
																class="inline-flex items-center gap-1.5 min-h-10 px-3 py-1.5 rounded-md text-xs font-medium border border-[#D6D3CD] dark:border-[#3A3834] text-[#1C1917] dark:text-[#F2F0EB] hover:border-[#0F5132] transition-colors"
															>
																<Image class="w-3.5 h-3.5" aria-hidden="true" />
																<span>Lihat bukti</span>
															</button>
														{/if}

														<button
															type="button"
															onclick={() => handleAppreciate(fIdx, tIdx, task.id)}
															class="inline-flex items-center gap-1.5 min-h-10 px-3 py-1.5 rounded-md text-xs font-semibold border transition-colors {task.appreciatedByMe
																? 'bg-[#ECF4EF] dark:bg-[#192B22] border-[#0F5132]/40 text-[#0F5132] dark:text-[#75D1A1]'
																: 'border-[#D6D3CD] dark:border-[#3A3834] text-[#57534E] dark:text-[#A8A29E] hover:border-[#0F5132] hover:text-[#0F5132] dark:hover:text-[#75D1A1]'}"
															aria-pressed={task.appreciatedByMe}
														>
															<ThumbsUp class="w-3.5 h-3.5" aria-hidden="true" />
															<span>Apresiasi</span>
															{#if task.appreciationCount > 0}
																<span class="font-mono tabular-nums">({task.appreciationCount})</span>
															{/if}
														</button>
													</div>
												</div>
											{/each}
										</div>
									{/if}
								</article>
							{/each}
						</div>
					{/if}
				</Tabs.Content>

				<Tabs.Content value="manage" class="mt-6 space-y-6">
					<!-- Permintaan Masuk -->
					<section class="surface-card overflow-hidden">
						<div class="px-6 py-4 border-b border-[#E5E2DC] dark:border-[#2E2C28]">
							<h2 class="font-heading text-base font-bold text-[#1C1917] dark:text-[#F2F0EB]">
								Permintaan Masuk ({incomingRequests.length})
							</h2>
						</div>
						{#if incomingRequests.length === 0}
							<p class="px-6 py-5 text-sm text-[#57534E] dark:text-[#A8A29E]">
								Tidak ada permintaan pertemanan yang menunggu persetujuan.
							</p>
						{:else}
							<div class="divide-y divide-[#E5E2DC] dark:divide-[#2E2C28]">
								{#each incomingRequests as req (req.friendshipId)}
									<div class="px-6 py-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
										<div>
											<p class="text-[15px] font-semibold text-[#1C1917] dark:text-[#F2F0EB]">{req.fullName}</p>
											{#if req.major}
												<p class="text-xs text-[#57534E] dark:text-[#A8A29E] mt-0.5">{req.major}</p>
											{/if}
										</div>
										<div class="flex items-center gap-2">
											<button
												type="button"
												onclick={() => handleAccept(req.friendshipId)}
												class="inline-flex items-center gap-1.5 min-h-10 px-3.5 py-2 rounded-md text-xs font-semibold text-white bg-[#0F5132] hover:bg-[#0B3D26] transition-colors"
											>
												<Check class="w-3.5 h-3.5" aria-hidden="true" />
												<span>Terima</span>
											</button>
											<button
												type="button"
												onclick={() => handleDeleteFriendship(req.friendshipId, 'Permintaan ditolak')}
												class="min-h-10 px-3.5 py-2 rounded-md text-xs font-medium border border-[#D6D3CD] dark:border-[#3A3834] text-[#57534E] dark:text-[#A8A29E] hover:text-[#B42318] transition-colors"
											>
												Tolak
											</button>
										</div>
									</div>
								{/each}
							</div>
						{/if}
					</section>

					<!-- Permintaan Terkirim -->
					{#if outgoingRequests.length > 0}
						<section class="surface-card overflow-hidden">
							<div class="px-6 py-4 border-b border-[#E5E2DC] dark:border-[#2E2C28]">
								<h2 class="font-heading text-base font-bold text-[#1C1917] dark:text-[#F2F0EB]">
									Permintaan Terkirim ({outgoingRequests.length})
								</h2>
							</div>
							<div class="divide-y divide-[#E5E2DC] dark:divide-[#2E2C28]">
								{#each outgoingRequests as req (req.friendshipId)}
									<div class="px-6 py-4 flex items-center justify-between gap-3">
										<div>
											<p class="text-[15px] font-semibold text-[#1C1917] dark:text-[#F2F0EB]">{req.fullName}</p>
											<p class="text-xs text-[#57534E] dark:text-[#A8A29E] mt-0.5">Menunggu persetujuan</p>
										</div>
										<button
											type="button"
											onclick={() => handleDeleteFriendship(req.friendshipId, 'Permintaan dibatalkan')}
											class="min-h-10 px-3.5 py-2 rounded-md text-xs font-medium border border-[#D6D3CD] dark:border-[#3A3834] text-[#57534E] dark:text-[#A8A29E] hover:text-[#B42318] transition-colors"
										>
											Batalkan
										</button>
									</div>
								{/each}
							</div>
						</section>
					{/if}

					<!-- Daftar Teman Aktif -->
					<section class="surface-card overflow-hidden">
						<div class="px-6 py-4 border-b border-[#E5E2DC] dark:border-[#2E2C28]">
							<h2 class="font-heading text-base font-bold text-[#1C1917] dark:text-[#F2F0EB]">
								Daftar Teman ({friends.length})
							</h2>
						</div>
						{#if friends.length === 0}
							<p class="px-6 py-5 text-sm text-[#57534E] dark:text-[#A8A29E]">
								Belum ada teman di daftarmu.
							</p>
						{:else}
							<div class="divide-y divide-[#E5E2DC] dark:divide-[#2E2C28]">
								{#each friends as friend (friend.friendshipId)}
									<div class="px-6 py-4 flex items-center justify-between gap-3">
										<div class="min-w-0">
											<p class="text-[15px] font-semibold text-[#1C1917] dark:text-[#F2F0EB] truncate">
												{friend.fullName}
											</p>
											<p class="text-xs text-[#57534E] dark:text-[#A8A29E] mt-0.5 truncate">
												{friend.major || 'Mahasiswa'} · <span class="font-mono">{friend.friendCode}</span>
											</p>
										</div>
										<button
											type="button"
											onclick={() => (pendingRemove = friend)}
											class="min-h-11 min-w-11 sm:min-h-9 sm:min-w-9 inline-flex items-center justify-center rounded text-[#57534E] hover:text-[#B42318] transition-colors"
											title="Hapus teman"
											aria-label={`Hapus ${friend.fullName} dari daftar teman`}
										>
											<Trash2 class="w-4 h-4" aria-hidden="true" />
										</button>
									</div>
								{/each}
							</div>
						{/if}
					</section>
				</Tabs.Content>
			{/if}
		</Tabs.Root>
	{/if}

	<!-- Preview Proof Modal -->
	<Dialog.Root
		open={previewProof !== null}
		onOpenChange={(open) => {
			if (!open) previewProof = null;
		}}
	>
		<Dialog.Portal>
			<Dialog.Overlay class="fixed inset-0 z-50 bg-black/55" />
			<Dialog.Content class="fixed left-1/2 top-1/2 z-50 w-[calc(100vw-2rem)] max-w-2xl -translate-x-1/2 -translate-y-1/2 rounded-lg bg-[#FFFFFF] dark:bg-[#1D1C1A] border border-[#E5E2DC] dark:border-[#2E2C28] p-6 shadow-xl">
				{#if previewProof}
					<div class="flex items-start justify-between gap-4 pb-4 border-b border-[#E5E2DC] dark:border-[#2E2C28]">
						<div class="min-w-0">
							<Dialog.Title class="font-heading text-lg font-bold text-[#1C1917] dark:text-[#F2F0EB] truncate">
								{previewProof.title}
							</Dialog.Title>
							<Dialog.Description class="text-xs text-[#57534E] dark:text-[#A8A29E] mt-0.5">
								Bukti pengerjaan oleh {previewProof.friendName}
							</Dialog.Description>
						</div>
						<Dialog.Close
							class="min-h-11 min-w-11 -mr-2 -mt-2 inline-flex items-center justify-center rounded text-[#57534E] hover:text-[#1C1917] dark:hover:text-[#F2F0EB]"
							aria-label="Tutup pratinjau bukti"
						>
							<X class="w-5 h-5" aria-hidden="true" />
						</Dialog.Close>
					</div>
					<div class="mt-4 rounded-md overflow-hidden border border-[#E5E2DC] dark:border-[#2E2C28] bg-[#F7F6F3] dark:bg-[#141413]">
						<img
							src={previewProof.url}
							alt={`Bukti tugas ${previewProof.title}`}
							width="800"
							height="500"
							class="w-full max-h-[70vh] object-contain"
						/>
					</div>
				{/if}
			</Dialog.Content>
		</Dialog.Portal>
	</Dialog.Root>

	<!-- Confirm Remove Friend -->
	<AlertDialog.Root
		open={pendingRemove !== null}
		onOpenChange={(open) => {
			if (!open) pendingRemove = null;
		}}
	>
		<AlertDialog.Portal>
			<AlertDialog.Overlay class="fixed inset-0 z-50 bg-black/45" />
			<AlertDialog.Content class="fixed left-1/2 top-1/2 z-50 w-[calc(100vw-2rem)] max-w-md -translate-x-1/2 -translate-y-1/2 rounded-lg bg-[#FFFFFF] dark:bg-[#1D1C1A] border border-[#E5E2DC] dark:border-[#2E2C28] p-6 shadow-xl">
				<AlertDialog.Title class="font-heading text-lg font-bold">Hapus teman ini?</AlertDialog.Title>
				<AlertDialog.Description class="text-sm text-[#57534E] dark:text-[#A8A29E] mt-2 leading-relaxed">
					<strong class="text-[#1C1917] dark:text-[#F2F0EB]">{pendingRemove?.fullName}</strong> akan dihapus dari daftar temanmu dan tidak lagi dapat melihat tugas yang kamu bagikan.
				</AlertDialog.Description>
				<div class="flex justify-end gap-3 mt-6">
					<AlertDialog.Cancel class="px-4 py-2 rounded-md text-sm font-medium border border-[#D6D3CD] dark:border-[#3A3834]">
						Batal
					</AlertDialog.Cancel>
					<AlertDialog.Action
						onclick={() => pendingRemove && handleDeleteFriendship(pendingRemove.friendshipId, 'Teman dihapus')}
						class="px-4 py-2 rounded-md text-sm font-semibold text-white bg-[#B42318] hover:bg-[#912018]"
					>
						Ya, Hapus
					</AlertDialog.Action>
				</div>
			</AlertDialog.Content>
		</AlertDialog.Portal>
	</AlertDialog.Root>
</div>
