<script lang="ts">
	import { appStore, motionDuration } from '$lib/stores/app.svelte';
	import { fade } from 'svelte/transition';
	import { Copy, Moon, Sun, User } from '@lucide/svelte';

	let fullName = $state(appStore.username);
	let major = $state(appStore.major);
	let saving = $state(false);
	let error = $state('');

	async function copyFriendCode() {
		if (!appStore.friendCode) return;
		try {
			await navigator.clipboard.writeText(appStore.friendCode);
			appStore.pushToast('Kode disalin', `${appStore.friendCode} siap dikirim lewat WhatsApp.`, 'success');
		} catch {
			appStore.pushToast('Gagal menyalin', 'Salin kode secara manual.', 'warning');
		}
	}

	$effect(() => {
		fullName = appStore.username;
		major = appStore.major;
	});

	let totalTasks = $derived(appStore.tasks.length);
	let completedTasks = $derived(appStore.tasks.filter((t) => t.completed).length);
	let totalSchedule = $derived(appStore.scheduleItems.length);
	let totalJournals = $derived(appStore.journalEntries.length);

	async function handleSave(e: SubmitEvent) {
		e.preventDefault();
		if (!fullName.trim()) {
			error = 'Nama lengkap wajib diisi.';
			return;
		}
		error = '';
		saving = true;
		const res = await appStore.updateProfile({ fullName, major });
		saving = false;
		if (!res.ok) {
			error = res.error ?? 'Gagal menyimpan perubahan profil.';
		}
	}
</script>

<svelte:head>
	<title>Profil - Teras</title>
</svelte:head>

<div class="space-y-8" in:fade={{ duration: motionDuration(180) }}>
	<header class="pb-6 border-b border-[#E5E2DC] dark:border-[#2E2C28]">
		<h1 class="font-heading text-2xl sm:text-3xl font-bold text-[#1C1917] dark:text-[#F2F0EB]">Profil Saya</h1>
		<p class="text-[15px] text-[#57534E] dark:text-[#A8A29E] mt-1">
			Atur informasi akun mahasiswa dan preferensi tampilan ruang belajarmu.
		</p>
	</header>

	<div class="grid lg:grid-cols-12 gap-8 items-start">
		<!-- Form Profil (7/12) -->
		<form onsubmit={handleSave} class="lg:col-span-7 surface-card p-6 sm:p-8 space-y-6">
			<div class="flex items-center gap-4 pb-5 border-b border-[#E5E2DC] dark:border-[#2E2C28]">
				<div class="w-12 h-12 rounded-lg bg-[#ECF4EF] dark:bg-[#192B22] text-[#0F5132] dark:text-[#75D1A1] flex items-center justify-center shrink-0">
					<User class="w-6 h-6" aria-hidden="true" />
				</div>
				<div class="min-w-0">
					<p class="font-heading text-lg font-bold text-[#1C1917] dark:text-[#F2F0EB] truncate">
						{appStore.username || 'Mahasiswa'}
					</p>
					<p class="text-sm text-[#57534E] dark:text-[#A8A29E] truncate">
						{appStore.email || 'Belum ada email terdaftar'}
					</p>
				</div>
			</div>

			<div class="space-y-2">
				<label for="profile-name" class="block text-sm font-medium text-[#1C1917] dark:text-[#F2F0EB]">
					Nama Lengkap <span class="text-[#B42318]">*</span>
				</label>
				<input
					id="profile-name"
					type="text"
					autocomplete="name"
					bind:value={fullName}
					placeholder="Masukkan nama lengkap"
					class="w-full px-3.5 py-2.5 text-[15px] rounded-md bg-[#FFFFFF] dark:bg-[#141413] border border-[#D6D3CD] dark:border-[#3A3834] focus-visible:border-[#0F5132] focus-visible:ring-2 focus-visible:ring-[#0F5132]/30 dark:focus-visible:border-[#75D1A1] dark:focus-visible:ring-[#75D1A1]/30"
				/>
			</div>

			<div class="space-y-2">
				<label for="profile-major" class="block text-sm font-medium text-[#1C1917] dark:text-[#F2F0EB]">
					Jurusan / Semester
				</label>
				<input
					id="profile-major"
					type="text"
					autocomplete="off"
					bind:value={major}
					placeholder="Contoh: Teknik Informatika, Sem 4"
					class="w-full px-3.5 py-2.5 text-[15px] rounded-md bg-[#FFFFFF] dark:bg-[#141413] border border-[#D6D3CD] dark:border-[#3A3834] focus-visible:border-[#0F5132] focus-visible:ring-2 focus-visible:ring-[#0F5132]/30 dark:focus-visible:border-[#75D1A1] dark:focus-visible:ring-[#75D1A1]/30"
				/>
			</div>

			<div class="space-y-2">
				<label for="profile-email" class="block text-sm font-medium text-[#1C1917] dark:text-[#F2F0EB]">
					Alamat Email
				</label>
				<input
					id="profile-email"
					type="email"
					value={appStore.email}
					disabled
					class="w-full px-3.5 py-2.5 text-[15px] rounded-md bg-[#F7F6F3] dark:bg-[#141413]/70 border border-[#E5E2DC] dark:border-[#2E2C28] text-[#57534E] dark:text-[#A8A29E]"
				/>
				<p class="text-xs text-[#57534E] dark:text-[#A8A29E]">
					Email digunakan untuk masuk ke akun Teras dan tidak dapat diubah dari halaman ini.
				</p>
			</div>

			<div class="space-y-2 pt-2 border-t border-[#E5E2DC] dark:border-[#2E2C28]">
				<span class="block text-sm font-medium text-[#1C1917] dark:text-[#F2F0EB]">Preferensi Tema</span>
				<div class="grid grid-cols-2 gap-3">
					<button
						type="button"
						onclick={() => appStore.setTheme('light')}
						class="min-h-11 inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-md text-sm font-medium border transition-colors {appStore.theme === 'light'
							? 'bg-[#ECF4EF] border-[#0F5132] text-[#0F5132] font-semibold'
							: 'bg-[#FFFFFF] dark:bg-[#141413] border-[#E5E2DC] dark:border-[#2E2C28] text-[#57534E] dark:text-[#A8A29E] hover:border-[#1C1917]'}"
					>
						<Sun class="w-4 h-4" aria-hidden="true" />
						<span>Mode Terang</span>
					</button>
					<button
						type="button"
						onclick={() => appStore.setTheme('dark')}
						class="min-h-11 inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-md text-sm font-medium border transition-colors {appStore.theme === 'dark'
							? 'bg-[#192B22] border-[#75D1A1] text-[#75D1A1] font-semibold'
							: 'bg-[#FFFFFF] dark:bg-[#141413] border-[#E5E2DC] dark:border-[#2E2C28] text-[#57534E] dark:text-[#A8A29E] hover:border-[#1C1917]'}"
					>
						<Moon class="w-4 h-4" aria-hidden="true" />
						<span>Mode Gelap</span>
					</button>
				</div>
			</div>

			{#if error}
				<p class="text-sm text-[#B42318] bg-[#FEF3F2] dark:bg-[#2C1615] border border-[#FECDCA] dark:border-[#5C2623] rounded-md px-3.5 py-2.5">
					{error}
				</p>
			{/if}

			<div class="flex justify-end pt-2 border-t border-[#E5E2DC] dark:border-[#2E2C28]">
				<button
					type="submit"
					disabled={saving}
					class="min-h-11 px-5 py-2.5 rounded-md text-sm font-semibold text-white bg-[#0F5132] hover:bg-[#0B3D26] disabled:opacity-60 transition-colors"
				>
					{saving ? 'Menyimpan...' : 'Simpan Perubahan'}
				</button>
			</div>
		</form>

		<!-- Ringkasan Akun (5/12) -->
		<aside class="lg:col-span-5 surface-card p-6 space-y-5">
			<h2 class="font-heading text-base font-bold text-[#1C1917] dark:text-[#F2F0EB]">Ringkasan Catatanmu</h2>

			<div class="divide-y divide-[#E5E2DC] dark:divide-[#2E2C28]">
				<div class="py-3 first:pt-0 flex items-baseline justify-between gap-4">
					<span class="text-sm text-[#57534E] dark:text-[#A8A29E]">Tugas selesai</span>
					<span class="font-mono text-sm font-semibold text-[#1C1917] dark:text-[#F2F0EB] tabular-nums">
						{completedTasks} / {totalTasks}
					</span>
				</div>
				<div class="py-3 flex items-baseline justify-between gap-4">
					<span class="text-sm text-[#57534E] dark:text-[#A8A29E]">Jadwal tercatat</span>
					<span class="font-mono text-sm font-semibold text-[#1C1917] dark:text-[#F2F0EB] tabular-nums">
						{totalSchedule}
					</span>
				</div>
				<div class="py-3 last:pb-0 flex items-baseline justify-between gap-4">
					<span class="text-sm text-[#57534E] dark:text-[#A8A29E]">Entri jurnal</span>
					<span class="font-mono text-sm font-semibold text-[#1C1917] dark:text-[#F2F0EB] tabular-nums">
						{totalJournals}
					</span>
				</div>
			</div>

			<div class="pt-4 border-t border-[#E5E2DC] dark:border-[#2E2C28] space-y-2">
				<p class="text-xs font-semibold text-[#57534E] dark:text-[#A8A29E]">Kode Temanmu</p>
				<div class="flex items-center justify-between gap-2 rounded-md border border-[#E5E2DC] dark:border-[#2E2C28] bg-[#F7F6F3] dark:bg-[#141413] px-3 py-2">
					<span class="font-mono text-sm font-semibold text-[#1C1917] dark:text-[#F2F0EB]">
						{appStore.friendCode || 'Belum tersedia'}
					</span>
					{#if appStore.friendCode}
						<button
							type="button"
							onclick={copyFriendCode}
							class="inline-flex items-center gap-1.5 min-h-9 px-2.5 py-1 rounded text-xs font-semibold text-[#0F5132] dark:text-[#75D1A1] hover:bg-[#ECF4EF] dark:hover:bg-[#192B22] transition-colors"
						>
							<Copy class="w-3.5 h-3.5" aria-hidden="true" />
							<span>Salin</span>
						</button>
					{/if}
				</div>
				<p class="text-xs text-[#57534E] dark:text-[#A8A29E]">
					Bagikan kode ini ke temanmu agar mereka bisa mengirim permintaan pertemanan.
				</p>
			</div>

			<div class="pt-4 border-t border-[#E5E2DC] dark:border-[#2E2C28] text-xs text-[#57534E] dark:text-[#A8A29E]">
				Status penyimpanan:
				<strong class="text-[#1C1917] dark:text-[#F2F0EB] font-semibold">
					{appStore.supabaseConfigured ? 'Terhubung ke Supabase' : 'Mode Lokal Browser'}
				</strong>
			</div>
		</aside>
	</div>
</div>
