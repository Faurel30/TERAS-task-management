<script lang="ts">
	import { goto } from '$app/navigation';
	import { appStore, motionDuration } from '$lib/stores/app.svelte';
	import { fade } from 'svelte/transition';
	import { ArrowLeft, Moon, Sun } from '@lucide/svelte';

	let name = $state('');
	let email = $state('');
	let major = $state('');
	let password = $state('');
	let confirmPassword = $state('');
	let error = $state('');
	let info = $state('');
	let submitting = $state(false);

	async function handleRegister(e: SubmitEvent) {
		e.preventDefault();
		if (!name.trim() || !email.trim() || !password.trim()) {
			error = 'Nama lengkap, alamat email, dan kata sandi wajib diisi.';
			return;
		}
		if (password.length < 6) {
			error = 'Kata sandi minimal 6 karakter.';
			return;
		}
		if (password !== confirmPassword) {
			error = 'Konfirmasi kata sandi tidak sama.';
			return;
		}
		error = '';
		info = '';
		submitting = true;
		const res = await appStore.register(name, major, email, password);
		submitting = false;

		if (!res.ok) {
			error = res.error ?? 'Gagal mendaftar. Coba lagi.';
			return;
		}

		if (res.needsEmailConfirmation) {
			info = 'Akun berhasil dibuat. Periksa kotak masuk emailmu untuk konfirmasi sebelum masuk.';
			return;
		}

		goto('/dashboard');
	}
</script>

<svelte:head>
	<title>Daftar Akun - Teras</title>
</svelte:head>

<div class="min-h-screen flex flex-col bg-[#F7F6F3] dark:bg-[#141413] text-[#1C1917] dark:text-[#F2F0EB]">
	<header class="flex items-center justify-between px-6 sm:px-10 py-6 max-w-5xl w-full mx-auto">
		<a
			href="/"
			class="inline-flex items-center gap-2 min-h-11 text-sm font-medium text-[#57534E] dark:text-[#A8A29E] hover:text-[#1C1917] dark:hover:text-[#F2F0EB] transition-colors"
		>
			<ArrowLeft class="w-4 h-4" aria-hidden="true" />
			<span>Kembali ke halaman masuk</span>
		</a>
		<button
			type="button"
			onclick={() => appStore.toggleTheme()}
			class="min-h-11 min-w-11 inline-flex items-center justify-center rounded-md bg-[#FFFFFF] dark:bg-[#1D1C1A] border border-[#E5E2DC] dark:border-[#2E2C28] text-[#57534E] dark:text-[#A8A29E] hover:text-[#1C1917] dark:hover:text-[#F2F0EB] transition-colors"
			aria-label="Ubah tema"
		>
			{#if appStore.theme === 'dark'}
				<Sun class="w-4 h-4" aria-hidden="true" />
			{:else}
				<Moon class="w-4 h-4" aria-hidden="true" />
			{/if}
		</button>
	</header>

	<main class="flex-1 flex items-center justify-center px-4 py-8">
		<div in:fade={{ duration: motionDuration(200) }} class="w-full max-w-lg surface-card p-6 sm:p-8">
			<div class="mb-6 space-y-1">
				<h1 class="font-heading text-2xl font-bold text-[#1C1917] dark:text-[#F2F0EB]">Buat Akun Teras</h1>
				<p class="text-[15px] text-[#57534E] dark:text-[#A8A29E]">
					Isi data singkat untuk mulai mencatat tugas dan jadwal kuliahmu.
				</p>
			</div>

			<form onsubmit={handleRegister} autocomplete="off" class="space-y-4">
				<div class="grid sm:grid-cols-2 gap-4">
					<div class="space-y-1.5">
						<label for="reg-name" class="block text-sm font-medium">Nama Lengkap *</label>
						<input
							id="reg-name"
							name="full-name"
							type="text"
							autocomplete="name"
							bind:value={name}
							placeholder="Masukkan nama lengkap"
							class="w-full px-3.5 py-2.5 text-[15px] rounded-md bg-[#FFFFFF] dark:bg-[#141413] border border-[#D6D3CD] dark:border-[#3A3834] focus-visible:border-[#0F5132] focus-visible:ring-2 focus-visible:ring-[#0F5132]/30 dark:focus-visible:border-[#75D1A1] dark:focus-visible:ring-[#75D1A1]/30"
						/>
					</div>

					<div class="space-y-1.5">
						<label for="reg-major" class="block text-sm font-medium">Jurusan / Semester</label>
						<input
							id="reg-major"
							name="major"
							type="text"
							autocomplete="off"
							bind:value={major}
							placeholder="Contoh: Teknik Informatika, Sem 4"
							class="w-full px-3.5 py-2.5 text-[15px] rounded-md bg-[#FFFFFF] dark:bg-[#141413] border border-[#D6D3CD] dark:border-[#3A3834] focus-visible:border-[#0F5132] focus-visible:ring-2 focus-visible:ring-[#0F5132]/30 dark:focus-visible:border-[#75D1A1] dark:focus-visible:ring-[#75D1A1]/30"
						/>
					</div>
				</div>

				<div class="space-y-1.5">
					<label for="reg-email" class="block text-sm font-medium">Alamat Email *</label>
					<input
						id="reg-email"
						name="email"
						type="email"
						autocomplete="email"
						bind:value={email}
						placeholder="nama@mahasiswa.ac.id"
						class="w-full px-3.5 py-2.5 text-[15px] rounded-md bg-[#FFFFFF] dark:bg-[#141413] border border-[#D6D3CD] dark:border-[#3A3834] focus-visible:border-[#0F5132] focus-visible:ring-2 focus-visible:ring-[#0F5132]/30 dark:focus-visible:border-[#75D1A1] dark:focus-visible:ring-[#75D1A1]/30"
					/>
				</div>

				<div class="grid sm:grid-cols-2 gap-4">
					<div class="space-y-1.5">
						<label for="reg-pass" class="block text-sm font-medium">Kata Sandi *</label>
						<input
							id="reg-pass"
							name="new-password"
							type="password"
							autocomplete="new-password"
							bind:value={password}
							placeholder="Minimal 6 karakter"
							class="w-full px-3.5 py-2.5 text-[15px] rounded-md bg-[#FFFFFF] dark:bg-[#141413] border border-[#D6D3CD] dark:border-[#3A3834] focus-visible:border-[#0F5132] focus-visible:ring-2 focus-visible:ring-[#0F5132]/30 dark:focus-visible:border-[#75D1A1] dark:focus-visible:ring-[#75D1A1]/30"
						/>
					</div>

					<div class="space-y-1.5">
						<label for="reg-confirm" class="block text-sm font-medium">Ulangi Kata Sandi *</label>
						<input
							id="reg-confirm"
							name="confirm-password"
							type="password"
							autocomplete="new-password"
							bind:value={confirmPassword}
							placeholder="Ketik ulang kata sandi"
							class="w-full px-3.5 py-2.5 text-[15px] rounded-md bg-[#FFFFFF] dark:bg-[#141413] border border-[#D6D3CD] dark:border-[#3A3834] focus-visible:border-[#0F5132] focus-visible:ring-2 focus-visible:ring-[#0F5132]/30 dark:focus-visible:border-[#75D1A1] dark:focus-visible:ring-[#75D1A1]/30"
						/>
					</div>
				</div>

				{#if error}
					<p class="text-sm text-[#B42318] bg-[#FEF3F2] dark:bg-[#2C1615] border border-[#FECDCA] dark:border-[#5C2623] rounded-md px-3.5 py-2.5">
						{error}
					</p>
				{/if}

				{#if info}
					<p class="text-sm text-[#0F5132] dark:text-[#75D1A1] bg-[#ECF4EF] dark:bg-[#192B22] border border-[#0F5132]/30 rounded-md px-3.5 py-2.5">
						{info}
					</p>
				{/if}

				<button
					type="submit"
					disabled={submitting}
					class="w-full py-2.5 px-4 rounded-md text-[15px] font-semibold text-white bg-[#0F5132] hover:bg-[#0B3D26] disabled:opacity-60 transition-colors"
				>
					{submitting ? 'Mendaftarkan...' : 'Daftar dan Masuk'}
				</button>
			</form>

			<p class="text-sm text-[#57534E] dark:text-[#A8A29E] mt-6">
				Sudah punya akun?
				<a href="/" class="font-semibold text-[#0F5132] dark:text-[#75D1A1] hover:underline">Masuk sekarang</a>
			</p>
		</div>
	</main>
</div>
