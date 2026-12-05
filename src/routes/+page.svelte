<script lang="ts">
	import { onMount } from 'svelte';
	import { browser, dev } from '$app/environment';
	import { goto } from '$app/navigation';
	import { appStore, getTodayStr, motionDuration } from '$lib/stores/app.svelte';
	import terasLogo from '$lib/assets/teras.png';
	import { fade } from 'svelte/transition';
	import { Eye, EyeOff, LogOut, Moon, Sun } from '@lucide/svelte';

	const today = getTodayStr();
	let email = $state('');
	let password = $state('');
	let showPassword = $state(false);
	let error = $state('');
	let submitting = $state(false);

	// Tampilan sesi aktif hanya dipakai saat aplikasi sudah di-hosting (production)
	let hasHostedSession = $derived(!dev && appStore.isLoggedIn);
	let greetingName = $derived((appStore.username || 'Mahasiswa').split(' ')[0]);

	async function handleLogout() {
		await appStore.logout();
	}

	let showIntro = $state(
		browser
			? !sessionStorage.getItem('teras_intro_seen') &&
					!window.matchMedia('(prefers-reduced-motion: reduce)').matches
			: true
	);
	let introLeaving = $state(false);

	function playIntroChime(type: 'in' | 'out') {
		if (!browser) return;
		try {
			const AudioCtx = window.AudioContext || (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
			if (!AudioCtx) return;
			const ctx = new AudioCtx();
			if (ctx.state === 'suspended') {
				void ctx.resume().catch(() => {});
			}

			const now = ctx.currentTime;
			const notes = type === 'in' ? [523.25, 659.25] : [659.25, 523.25];

			notes.forEach((freq, idx) => {
				const osc = ctx.createOscillator();
				const gain = ctx.createGain();
				osc.type = 'sine';
				osc.frequency.setValueAtTime(freq, now + idx * 0.09);

				gain.gain.setValueAtTime(0.0001, now + idx * 0.09);
				gain.gain.exponentialRampToValueAtTime(0.055, now + idx * 0.09 + 0.03);
				gain.gain.exponentialRampToValueAtTime(0.0001, now + idx * 0.09 + 0.36);

				osc.connect(gain);
				gain.connect(ctx.destination);
				osc.start(now + idx * 0.09);
				osc.stop(now + idx * 0.09 + 0.38);
			});

			setTimeout(() => {
				void ctx.close().catch(() => {});
			}, 700);
		} catch {
			// Abaikan jika browser memblokir autoplay audio
		}
	}

	onMount(() => {
		if (!showIntro) return;
		try {
			sessionStorage.setItem('teras_intro_seen', '1');
		} catch {
			// Ignore storage errors
		}

		playIntroChime('in');

		const leaveTimer = setTimeout(() => {
			introLeaving = true;
			playIntroChime('out');
		}, 1500);
		const doneTimer = setTimeout(() => {
			showIntro = false;
		}, 2200);

		return () => {
			clearTimeout(leaveTimer);
			clearTimeout(doneTimer);
		};
	});

	let upcomingDeadlines = $derived(
		appStore.tasks
			.filter((t) => !t.completed)
			.sort((a, b) => a.dueDate.localeCompare(b.dueDate))
			.slice(0, 3)
	);

	function formatDueLabel(dateStr: string): { text: string; tone: string } {
		const diff = Math.round(
			(new Date(dateStr + 'T00:00:00').getTime() - new Date(today + 'T00:00:00').getTime()) / 86400000
		);
		if (diff < 0) return { text: `Lewat ${Math.abs(diff)} hari`, tone: 'text-[#FCA5A5]' };
		if (diff === 0) return { text: 'Hari ini', tone: 'text-[#FCA5A5]' };
		if (diff === 1) return { text: 'Besok', tone: 'text-[#FCA5A5]' };
		return { text: `${diff} hari lagi`, tone: 'text-[#FCD34D]' };
	}

	async function handleSubmit(e: SubmitEvent) {
		e.preventDefault();
		if (!email.trim() || !password.trim()) {
			error = 'Isi alamat email dan kata sandi terlebih dahulu.';
			return;
		}
		error = '';
		submitting = true;
		const res = await appStore.login(email, password);
		submitting = false;
		if (!res.ok) {
			error = res.error ?? 'Gagal masuk. Coba periksa kembali akunmu.';
			return;
		}
		goto('/dashboard');
	}
</script>

<svelte:head>
	<title>Masuk - Teras</title>
</svelte:head>

{#if showIntro}
	<div
		aria-hidden="true"
		class="teras-intro-curtain fixed inset-0 z-50 flex items-center justify-center bg-[#1C1917] transition-opacity duration-700 ease-in-out {introLeaving
			? 'opacity-0 pointer-events-none'
			: 'opacity-100'}"
	>
		<img
			src={terasLogo}
			alt=""
			width="72"
			height="72"
			class="intro-logo w-18 h-18 rounded-xl object-cover shadow-lg"
		/>
	</div>
{/if}

<main class="min-h-screen grid lg:grid-cols-12 bg-[#F7F6F3] dark:bg-[#141413] text-[#1C1917] dark:text-[#F2F0EB]">
	<!-- Left Editorial Panel -->
	<div class="hidden lg:flex lg:col-span-6 xl:col-span-7 flex-col justify-between p-12 xl:p-16 bg-[#1C1917] text-[#F7F6F3] border-r border-[#2E2C28]">
		<div>
			<div class="flex items-center gap-3">
				<img src={terasLogo} alt="Logo Teras" width="32" height="32" class="w-8 h-8 rounded-md object-cover shrink-0" />
				<div class="flex items-baseline gap-2.5">
					<span class="font-heading text-xl font-extrabold tracking-tight text-white">Teras</span>
					<span class="text-xs text-[#A8A29E]">Catatan Tugas & Jadwal Kuliah</span>
				</div>
			</div>
		</div>

		<div class="max-w-lg space-y-8 my-auto py-8">
			<div class="space-y-4">
				<p class="slide-down-1 font-heading text-4xl xl:text-[42px] font-bold leading-[1.15] tracking-tight text-white">
					Jadwal rapi, tugas terkendali, kuliah lebih tenang.
				</p>
				<p class="slide-down-2 text-[15px] leading-relaxed text-[#D6D3CD]">
					Dirancang untuk mahasiswa yang ingin memantau tugas, membagi jam belajar, dan mencatat perkembangan harian tanpa gangguan tampilan yang ramai.
				</p>
			</div>

			<!-- Deadline Snapshot (Kosong bila belum ada tugas) -->
			<div class="slide-down-3 rounded-lg border border-[#2E2C28] bg-[#242220] p-6 space-y-4">
				<div class="flex items-center justify-between text-xs text-[#A8A29E] pb-3 border-b border-[#33302D]">
					<span class="font-semibold text-[#E7E5E4]">Deadline</span>
					<span class="font-mono">{upcomingDeadlines.length} tugas</span>
				</div>
				{#if upcomingDeadlines.length === 0}
					<div class="py-6 text-center space-y-1.5">
						<p class="text-sm font-medium text-[#E7E5E4]">Belum ada deadline tugas</p>
						<p class="text-xs text-[#A8A29E]">
							Daftar tenggat akan tampil di sini setelah kamu masuk dan menambahkan tugas.
						</p>
					</div>
				{:else}
					<div class="divide-y divide-[#33302D] text-sm">
						{#each upcomingDeadlines as task (task.id)}
							{@const due = formatDueLabel(task.dueDate)}
							<div class="py-3 first:pt-0 last:pb-0 flex items-center justify-between gap-4">
								<div class="min-w-0">
									<p class="font-medium text-white truncate">{task.title}</p>
									<p class="text-xs text-[#A8A29E] mt-0.5 truncate">{task.subject}</p>
								</div>
								<span class="font-mono text-xs {due.tone} shrink-0">{due.text}</span>
							</div>
						{/each}
					</div>
				{/if}
			</div>
		</div>

		<div class="flex items-center gap-8 text-xs text-[#A8A29E] pt-6 border-t border-[#2E2C28]">
			<span>Daftar Tugas & Prioritas</span>
			<span>•</span>
			<span>Jadwal Harian & Kalender</span>
			<span>•</span>
			<span>Jurnal & Ekspor Word</span>
		</div>
	</div>

	<!-- Right Form Panel -->
	<div class="lg:col-span-6 xl:col-span-5 flex flex-col justify-between p-6 sm:p-10 xl:p-16">
		<div class="flex items-center justify-between">
			<span class="lg:hidden font-heading text-lg font-extrabold text-[#1C1917] dark:text-[#F2F0EB]">Teras</span>
			<div class="hidden lg:block"></div>
			<button
				type="button"
				onclick={() => appStore.toggleTheme()}
				class="inline-flex items-center gap-2 min-h-11 px-3 py-2 rounded-md text-xs font-medium bg-[#FFFFFF] dark:bg-[#1D1C1A] border border-[#E5E2DC] dark:border-[#2E2C28] text-[#57534E] dark:text-[#A8A29E] hover:text-[#1C1917] dark:hover:text-[#F2F0EB] transition-colors"
			>
				{#if appStore.theme === 'dark'}
					<Sun class="w-3.5 h-3.5" aria-hidden="true" />
					<span>Mode Terang</span>
				{:else}
					<Moon class="w-3.5 h-3.5" aria-hidden="true" />
					<span>Mode Gelap</span>
				{/if}
			</button>
		</div>

		<div class="w-full max-w-md mx-auto my-auto py-8" in:fade={{ duration: motionDuration(200) }}>
			{#if hasHostedSession}
				<div class="space-y-6">
					<div class="space-y-2">
						<h1 class="font-heading text-2xl sm:text-3xl font-bold text-[#1C1917] dark:text-[#F2F0EB]">
							Selamat datang kembali, {greetingName}
						</h1>
						<p class="text-[15px] text-[#57534E] dark:text-[#A8A29E]">
							Sesi akunmu masih aktif{appStore.email ? ` (${appStore.email})` : ''}. Lanjutkan ke ruang belajarmu kapan saja.
						</p>
					</div>

					<div class="space-y-3 pt-2">
						<a
							href="/dashboard"
							class="w-full min-h-11 inline-flex items-center justify-center py-2.5 px-4 rounded-md text-[15px] font-semibold text-white bg-[#0F5132] hover:bg-[#0B3D26] transition-colors"
						>
							Masuk Kembali ke Teras
						</a>

						<button
							type="button"
							onclick={handleLogout}
							class="w-full min-h-11 inline-flex items-center justify-center gap-2 py-2.5 px-4 rounded-md text-sm font-medium border border-[#D6D3CD] dark:border-[#3A3834] text-[#57534E] dark:text-[#A8A29E] hover:text-[#1C1917] dark:hover:text-[#F2F0EB] transition-colors"
						>
							<LogOut class="w-4 h-4" aria-hidden="true" />
							<span>Keluar dan ganti akun</span>
						</button>
					</div>
				</div>
			{:else}
				<div class="mb-8 space-y-2">
					<h1 class="font-heading text-2xl sm:text-3xl font-bold text-[#1C1917] dark:text-[#F2F0EB]">
						Masuk ke Teras
					</h1>
					<p class="text-[15px] text-[#57534E] dark:text-[#A8A29E]">
						Catat tugas kuliah dan agenda harianmu.
					</p>
				</div>

				<form onsubmit={handleSubmit} class="space-y-4">
					<div class="space-y-2">
						<label for="login-email" class="block text-sm font-medium text-[#1C1917] dark:text-[#F2F0EB]">
							Alamat Email
						</label>
						<input
							id="login-email"
							name="email"
							type="email"
							autocomplete="email"
							bind:value={email}
							placeholder="Masukkan email"
							class="w-full px-3.5 py-2.5 text-[15px] rounded-md bg-[#FFFFFF] dark:bg-[#1D1C1A] border border-[#D6D3CD] dark:border-[#3A3834] focus-visible:border-[#0F5132] focus-visible:ring-2 focus-visible:ring-[#0F5132]/30 dark:focus-visible:border-[#75D1A1] dark:focus-visible:ring-[#75D1A1]/30 transition-colors"
						/>
					</div>

					<div class="space-y-2">
						<label for="login-password" class="block text-sm font-medium text-[#1C1917] dark:text-[#F2F0EB]">
							Kata Sandi
						</label>
						<div class="relative">
							<input
								id="login-password"
								name="password"
								type={showPassword ? 'text' : 'password'}
								autocomplete="current-password"
								bind:value={password}
								placeholder="Masukkan kata sandi"
								class="w-full pl-3.5 pr-12 py-2.5 text-[15px] rounded-md bg-[#FFFFFF] dark:bg-[#1D1C1A] border border-[#D6D3CD] dark:border-[#3A3834] focus-visible:border-[#0F5132] focus-visible:ring-2 focus-visible:ring-[#0F5132]/30 dark:focus-visible:border-[#75D1A1] dark:focus-visible:ring-[#75D1A1]/30 transition-colors"
							/>
							<button
								type="button"
								onclick={() => (showPassword = !showPassword)}
								class="absolute right-0.5 top-1/2 -translate-y-1/2 min-h-11 min-w-11 inline-flex items-center justify-center rounded-md text-[#57534E] hover:text-[#1C1917] dark:hover:text-[#F2F0EB]"
								aria-label="Tampilkan atau sembunyikan kata sandi"
							>
								{#if showPassword}
									<EyeOff class="w-4 h-4" aria-hidden="true" />
								{:else}
									<Eye class="w-4 h-4" aria-hidden="true" />
								{/if}
							</button>
						</div>
					</div>

					{#if error}
						<p class="text-sm text-[#B42318] bg-[#FEF3F2] dark:bg-[#2C1615] border border-[#FECDCA] dark:border-[#5C2623] rounded-md px-3.5 py-2.5">
							{error}
						</p>
					{/if}

					<button
						type="submit"
						disabled={submitting}
						class="w-full py-2.5 px-4 rounded-md text-[15px] font-semibold text-white bg-[#0F5132] hover:bg-[#0B3D26] disabled:opacity-60 transition-colors"
					>
						{submitting ? 'Memproses...' : 'Masuk'}
					</button>
				</form>

				<p class="text-sm text-[#57534E] dark:text-[#A8A29E] mt-6">
					Belum memiliki akun?
					<a href="/register" class="font-semibold text-[#0F5132] dark:text-[#75D1A1] hover:underline">Daftar di sini</a>
				</p>
			{/if}
		</div>

		<footer class="text-xs text-[#57534E] dark:text-[#A8A29E]">
			Teras - Pengelola Tugas Mahasiswa
		</footer>
	</div>
</main>
