<script lang="ts">
	import { goto } from '$app/navigation';
	import { appStore } from '$lib/stores/app.svelte';
	import { fade } from 'svelte/transition';
	import { Eye, EyeOff, Moon, Sun } from '@lucide/svelte';

	let email = $state('');
	let password = $state('');
	let showPassword = $state(false);
	let error = $state('');

	function handleSubmit(e: SubmitEvent) {
		e.preventDefault();
		if (!email.trim() || !password.trim()) {
			error = 'Isi alamat email dan kata sandi terlebih dahulu.';
			return;
		}
		error = '';
		appStore.login(email);
		goto('/dashboard');
	}
</script>

<div class="min-h-screen grid lg:grid-cols-12 bg-[#F7F6F3] dark:bg-[#141413] text-[#1C1917] dark:text-[#F2F0EB]">
	<!-- Left Editorial Panel -->
	<div class="hidden lg:flex lg:col-span-6 xl:col-span-7 flex-col justify-between p-12 xl:p-16 bg-[#1C1917] text-[#F7F6F3] border-r border-[#2E2C28]">
		<div>
			<div class="flex items-baseline gap-2.5">
				<span class="font-heading text-xl font-extrabold tracking-tight text-white">Teras</span>
				<span class="text-xs text-[#A8A29E]">Catatan Tugas & Jadwal Kuliah</span>
			</div>
		</div>

		<div class="max-w-lg space-y-8 my-auto py-8">
			<div class="space-y-4">
				<h1 class="font-heading text-4xl xl:text-[42px] font-bold leading-[1.15] tracking-tight text-white">
					Jadwal rapi, tugas terkendali, kuliah lebih tenang.
				</h1>
				<p class="text-[15px] leading-relaxed text-[#D6D3CD]">
					Dirancang untuk mahasiswa yang ingin memantau tugas, membagi jam belajar, dan mencatat perkembangan harian tanpa gangguan tampilan yang ramai.
				</p>
			</div>

			<!-- Clean Realistic Schedule/Task Snapshot -->
			<div class="rounded-lg border border-[#2E2C28] bg-[#242220] p-6 space-y-4">
				<div class="flex items-center justify-between text-xs text-[#A8A29E] pb-3 border-b border-[#33302D]">
					<span class="font-semibold uppercase tracking-wider text-[#E7E5E4]">Contoh Daftar Tenggat</span>
					<span class="font-mono">Semester Genap</span>
				</div>
				<div class="divide-y divide-[#33302D] text-sm">
					<div class="py-3 flex items-center justify-between gap-4">
						<div>
							<p class="font-medium text-white">Esai Kebijakan Transportasi Umum</p>
							<p class="text-xs text-[#A8A29E] mt-0.5">Pengantar Ilmu Politik</p>
						</div>
						<span class="font-mono text-xs text-[#FCA5A5] shrink-0">Besok</span>
					</div>
					<div class="py-3 flex items-center justify-between gap-4">
						<div>
							<p class="font-medium text-white">Laporan Praktikum Titrasi Asam-Basa</p>
							<p class="text-xs text-[#A8A29E] mt-0.5">Kimia Dasar I</p>
						</div>
						<span class="font-mono text-xs text-[#FCD34D] shrink-0">2 hari lagi</span>
					</div>
					<div class="pt-3 flex items-center justify-between gap-4">
						<div>
							<p class="font-medium text-[#A8A29E] line-through">Latihan Soal Integral Substitusi Bab 3</p>
							<p class="text-xs text-[#78716C] mt-0.5">Kalkulus II</p>
						</div>
						<span class="font-mono text-xs text-[#86EFAC] shrink-0">Selesai</span>
					</div>
				</div>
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
				class="inline-flex items-center gap-2 px-3 py-2 rounded-md text-xs font-medium bg-[#FFFFFF] dark:bg-[#1D1C1A] border border-[#E5E2DC] dark:border-[#2E2C28] text-[#57534E] dark:text-[#A8A29E] hover:text-[#1C1917] dark:hover:text-[#F2F0EB] transition-colors cursor-pointer"
			>
				{#if appStore.theme === 'dark'}
					<Sun class="w-3.5 h-3.5" />
					<span>Mode Terang</span>
				{:else}
					<Moon class="w-3.5 h-3.5" />
					<span>Mode Gelap</span>
				{/if}
			</button>
		</div>

		<div class="w-full max-w-md mx-auto my-auto py-8" in:fade={{ duration: 200 }}>
			<div class="mb-8 space-y-2">
				<h2 class="font-heading text-2xl sm:text-3xl font-bold text-[#1C1917] dark:text-[#F2F0EB]">
					Masuk ke Teras
				</h2>
				<p class="text-[15px] text-[#57534E] dark:text-[#A8A29E]">
					Lanjutkan pencatatan tugas kuliah dan agenda belajarmu.
				</p>
			</div>

			<form onsubmit={handleSubmit} class="space-y-4">
				<div class="space-y-2">
					<label for="login-email" class="block text-sm font-medium text-[#1C1917] dark:text-[#F2F0EB]">
						Alamat Email
					</label>
					<input
						id="login-email"
						type="email"
						bind:value={email}
						placeholder="Masukkan email"
						class="w-full px-3.5 py-2.5 text-[15px] rounded-md bg-[#FFFFFF] dark:bg-[#1D1C1A] border border-[#D6D3CD] dark:border-[#3A3834] focus:border-[#0F5132] focus:outline-none transition-colors"
					/>
				</div>

				<div class="space-y-2">
					<label for="login-password" class="block text-sm font-medium text-[#1C1917] dark:text-[#F2F0EB]">
						Kata Sandi
					</label>
					<div class="relative">
						<input
							id="login-password"
							type={showPassword ? 'text' : 'password'}
							bind:value={password}
							placeholder="Masukkan kata sandi"
							class="w-full pl-3.5 pr-10 py-2.5 text-[15px] rounded-md bg-[#FFFFFF] dark:bg-[#1D1C1A] border border-[#D6D3CD] dark:border-[#3A3834] focus:border-[#0F5132] focus:outline-none transition-colors"
						/>
						<button
							type="button"
							onclick={() => (showPassword = !showPassword)}
							class="absolute right-3 top-1/2 -translate-y-1/2 text-[#57534E] hover:text-[#1C1917] dark:hover:text-[#F2F0EB] cursor-pointer"
							aria-label="Tampilkan atau sembunyikan kata sandi"
						>
							{#if showPassword}
								<EyeOff class="w-4 h-4" />
							{:else}
								<Eye class="w-4 h-4" />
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
					class="w-full py-2.5 px-4 rounded-md text-[15px] font-semibold text-white bg-[#0F5132] hover:bg-[#0B3D26] transition-colors cursor-pointer"
				>
					Masuk
				</button>
			</form>

			<p class="text-sm text-[#57534E] dark:text-[#A8A29E] mt-6">
				Belum memiliki akun?
				<a href="/register" class="font-semibold text-[#0F5132] dark:text-[#75D1A1] hover:underline">Daftar di sini</a>
			</p>
		</div>

		<p class="text-xs text-[#57534E] dark:text-[#A8A29E]">
			Teras — Pengelola Tugas Mahasiswa
		</p>
	</div>
</div>
