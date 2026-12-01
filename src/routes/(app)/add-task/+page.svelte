<script lang="ts">
	import { goto } from '$app/navigation';
	import { appStore, getTodayStr, type Difficulty } from '$lib/stores/app.svelte';
	import { Select } from 'bits-ui';
	import { fade } from 'svelte/transition';
	import { ArrowLeft, Check, ChevronDown } from '@lucide/svelte';

	const subjects = [
		'Kalkulus II',
		'Kimia Dasar I',
		'Pengantar Ilmu Politik',
		'Sejarah Indonesia Modern',
		'Ekonomi Makro',
		'Bahasa Indonesia Akademik',
		'Statistika Dasar',
		'Sosiologi',
		'Algoritma & Pemrograman',
		'Lainnya'
	];

	const difficulties: { value: Difficulty; label: string; desc: string; dot: string; activeBorder: string }[] = [
		{
			value: 'easy',
			label: 'Mudah',
			desc: 'Perkiraan 1–2 jam',
			dot: 'bg-[#0F5132]',
			activeBorder: 'border-[#0F5132] bg-[#ECF4EF] dark:bg-[#192B22]'
		},
		{
			value: 'medium',
			label: 'Sedang',
			desc: 'Perkiraan 3–5 jam',
			dot: 'bg-[#B54708]',
			activeBorder: 'border-[#B54708] bg-[#FFF8F1] dark:bg-[#2B2014]'
		},
		{
			value: 'hard',
			label: 'Sulit',
			desc: 'Perlu riset, 5+ jam',
			dot: 'bg-[#B42318]',
			activeBorder: 'border-[#B42318] bg-[#FEF3F2] dark:bg-[#2C1615]'
		}
	];

	let title = $state('');
	let subject = $state('Pengantar Ilmu Politik');
	let customSubject = $state('');
	let difficulty = $state<Difficulty>('medium');
	let dueDate = $state(getTodayStr());
	let description = $state('');
	let error = $state('');

	let resolvedSubject = $derived(subject === 'Lainnya' ? customSubject.trim() || 'Lainnya' : subject);
	let activeDiff = $derived(difficulties.find((d) => d.value === difficulty) ?? difficulties[1]);

	function handleSubmit(e: SubmitEvent) {
		e.preventDefault();
		if (!title.trim() || !resolvedSubject || !dueDate) {
			error = 'Judul tugas, mata kuliah, dan tanggal tenggat wajib diisi.';
			return;
		}
		error = '';
		appStore.addTask({
			title: title.trim(),
			subject: resolvedSubject,
			difficulty,
			dueDate,
			description: description.trim()
		});
		goto('/dashboard');
	}
</script>

<div class="space-y-8" in:fade={{ duration: 180 }}>
	<header class="pb-6 border-b border-[#E5E2DC] dark:border-[#2E2C28]">
		<a
			href="/dashboard"
			class="inline-flex items-center gap-1.5 text-sm text-[#57534E] dark:text-[#A8A29E] hover:text-[#1C1917] dark:hover:text-[#F2F0EB] mb-3"
		>
			<ArrowLeft class="w-4 h-4" />
			<span>Kembali ke Ringkasan</span>
		</a>
		<h1 class="font-heading text-2xl sm:text-3xl font-bold text-[#1C1917] dark:text-[#F2F0EB]">Tambah Tugas Baru</h1>
		<p class="text-[15px] text-[#57534E] dark:text-[#A8A29E] mt-1">
			Catat detail tugas beserta tanggal pengumpulan agar mudah dipantau.
		</p>
	</header>

	<div class="grid lg:grid-cols-12 gap-8 items-start">
		<form onsubmit={handleSubmit} class="lg:col-span-7 surface-card p-6 sm:p-8 space-y-6">
			<div class="space-y-2">
				<label for="task-title" class="block text-sm font-medium">
					Judul Tugas <span class="text-[#B42318]">*</span>
				</label>
				<input
					id="task-title"
					type="text"
					bind:value={title}
					placeholder="Contoh: Makalah Dampak Urbanisasi di Jabodetabek"
					class="w-full px-3.5 py-2.5 text-[15px] rounded-md bg-[#FFFFFF] dark:bg-[#141413] border border-[#D6D3CD] dark:border-[#3A3834] focus:border-[#0F5132] focus:outline-none"
				/>
			</div>

			<div class="grid sm:grid-cols-2 gap-4">
				<div class="space-y-2">
					<span class="block text-sm font-medium">
						Mata Kuliah <span class="text-[#B42318]">*</span>
					</span>
					<Select.Root type="single" bind:value={subject}>
						<Select.Trigger
							class="w-full flex items-center justify-between px-3.5 py-2.5 text-[15px] rounded-md bg-[#FFFFFF] dark:bg-[#141413] border border-[#D6D3CD] dark:border-[#3A3834] hover:border-[#0F5132] focus:border-[#0F5132] focus:outline-none cursor-pointer"
						>
							<span class="truncate">{subject || 'Pilih mata kuliah'}</span>
							<ChevronDown class="w-4 h-4 text-[#57534E] shrink-0" />
						</Select.Trigger>
						<Select.Portal>
							<Select.Content
								sideOffset={4}
								class="z-50 max-h-64 w-[var(--bits-select-anchor-width)] overflow-y-auto rounded-md bg-[#FFFFFF] dark:bg-[#1D1C1A] border border-[#D6D3CD] dark:border-[#3A3834] p-1 shadow-lg"
							>
								{#each subjects as s}
									<Select.Item
										value={s}
										label={s}
										class="flex items-center justify-between px-3 py-2 text-sm rounded cursor-pointer text-[#1C1917] dark:text-[#F2F0EB] data-[highlighted]:bg-[#ECF4EF] dark:data-[highlighted]:bg-[#192B22] data-[highlighted]:text-[#0F5132] dark:data-[highlighted]:text-[#75D1A1] outline-none"
									>
										{#snippet children({ selected })}
											<span>{s}</span>
											{#if selected}
												<Check class="w-4 h-4 text-[#0F5132] dark:text-[#75D1A1]" />
											{/if}
										{/snippet}
									</Select.Item>
								{/each}
							</Select.Content>
						</Select.Portal>
					</Select.Root>

					{#if subject === 'Lainnya'}
						<input
							type="text"
							bind:value={customSubject}
							placeholder="Tulis nama mata kuliah..."
							class="w-full mt-2 px-3.5 py-2 text-sm rounded-md bg-[#FFFFFF] dark:bg-[#141413] border border-[#D6D3CD] dark:border-[#3A3834] focus:border-[#0F5132] focus:outline-none"
						/>
					{/if}
				</div>

				<div class="space-y-2">
					<label for="task-due" class="block text-sm font-medium">
						Tanggal Tenggat <span class="text-[#B42318]">*</span>
					</label>
					<input
						id="task-due"
						type="date"
						bind:value={dueDate}
						class="w-full px-3.5 py-2.5 text-[15px] rounded-md bg-[#FFFFFF] dark:bg-[#141413] border border-[#D6D3CD] dark:border-[#3A3834] focus:border-[#0F5132] focus:outline-none"
					/>
				</div>
			</div>

			<div class="space-y-2">
				<span class="block text-sm font-medium">Tingkat Kesulitan</span>
				<div class="grid sm:grid-cols-3 gap-3">
					{#each difficulties as d}
						<button
							type="button"
							onclick={() => (difficulty = d.value)}
							class="text-left p-3.5 rounded-md border transition-colors cursor-pointer {difficulty === d.value
								? d.activeBorder
								: 'border-[#E5E2DC] dark:border-[#2E2C28] bg-[#FFFFFF] dark:bg-[#141413] hover:border-[#A8A29E]'}"
						>
							<div class="flex items-center gap-2">
								<span class="w-2 h-2 rounded-full {d.dot}"></span>
								<span class="text-sm font-semibold">{d.label}</span>
							</div>
							<p class="text-xs text-[#57534E] dark:text-[#A8A29E] mt-1">{d.desc}</p>
						</button>
					{/each}
				</div>
			</div>

			<div class="space-y-2">
				<label for="task-desc" class="block text-sm font-medium">Catatan Tambahan</label>
				<textarea
					id="task-desc"
					rows="4"
					bind:value={description}
					placeholder="Tulis ketentuan pengumpulan, jumlah halaman, atau daftar referensi..."
					class="w-full px-3.5 py-2.5 text-[15px] rounded-md bg-[#FFFFFF] dark:bg-[#141413] border border-[#D6D3CD] dark:border-[#3A3834] focus:border-[#0F5132] focus:outline-none resize-none"
				></textarea>
			</div>

			{#if error}
				<p class="text-sm text-[#B42318] bg-[#FEF3F2] dark:bg-[#2C1615] border border-[#FECDCA] dark:border-[#5C2623] rounded-md px-3.5 py-2.5">
					{error}
				</p>
			{/if}

			<div class="flex items-center justify-end gap-3 pt-2 border-t border-[#E5E2DC] dark:border-[#2E2C28]">
				<a
					href="/dashboard"
					class="px-4 py-2.5 rounded-md text-sm font-medium text-[#57534E] dark:text-[#A8A29E] hover:text-[#1C1917] dark:hover:text-[#F2F0EB]"
				>
					Batal
				</a>
				<button
					type="submit"
					class="px-5 py-2.5 rounded-md text-sm font-semibold text-white bg-[#0F5132] hover:bg-[#0B3D26] transition-colors cursor-pointer"
				>
					Simpan Tugas
				</button>
			</div>
		</form>

		<!-- Live Preview -->
		<aside class="lg:col-span-5 surface-card p-6 space-y-4">
			<p class="text-xs font-semibold uppercase tracking-wider text-[#57534E] dark:text-[#A8A29E]">
				Pratinjau di Daftar Tugas
			</p>
			<div class="p-4 rounded-md border border-[#E5E2DC] dark:border-[#2E2C28] bg-[#F7F6F3] dark:bg-[#141413] space-y-2">
				<div class="flex items-baseline justify-between gap-3">
					<p class="text-[15px] font-semibold text-[#1C1917] dark:text-[#F2F0EB]">
						{title.trim() || 'Judul tugas akan muncul di sini'}
					</p>
					<span class="font-mono text-xs text-[#57534E] dark:text-[#A8A29E] shrink-0">
						{dueDate || 'YYYY-MM-DD'}
					</span>
				</div>
				<p class="text-sm text-[#57534E] dark:text-[#A8A29E]">
					{description.trim() || 'Catatan singkat atau ketentuan tugas akan tampil di bagian ini.'}
				</p>
				<div class="flex items-center gap-3 pt-2 text-xs text-[#57534E] dark:text-[#A8A29E]">
					<span class="font-medium text-[#1C1917] dark:text-[#D6D3CD]">{resolvedSubject}</span>
					<span>•</span>
					<span class="inline-flex items-center gap-1.5 font-medium">
						<span class="w-1.5 h-1.5 rounded-full {activeDiff.dot}"></span>
						{activeDiff.label}
					</span>
				</div>
			</div>
		</aside>
	</div>
</div>
