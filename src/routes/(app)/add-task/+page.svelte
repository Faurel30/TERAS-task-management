<script lang="ts">
	import { goto } from '$app/navigation';
	import { appStore, getTodayStr, motionDuration, type Difficulty } from '$lib/stores/app.svelte';
	import { Select } from 'bits-ui';
	import { fade } from 'svelte/transition';
	import { ArrowLeft, Check, ChevronDown, Plus, Trash2 } from '@lucide/svelte';

	const ADD_NEW_VALUE = '__add_new__';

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
	let subject = $state('');
	let newSubjectInput = $state('');
	let addingNewSubject = $state(false);
	let savingSubject = $state(false);
	let difficulty = $state<Difficulty>('medium');
	let dueDate = $state(getTodayStr());
	let description = $state('');
	let error = $state('');
	let submitting = $state(false);

	let savedSubjects = $derived(appStore.subjects);
	let showNewSubjectBox = $derived(addingNewSubject || savedSubjects.length === 0);
	let resolvedSubject = $derived(
		subject && subject !== ADD_NEW_VALUE ? subject : newSubjectInput.trim()
	);
	let activeDiff = $derived(difficulties.find((d) => d.value === difficulty) ?? difficulties[1]);

	async function handleAddSubject() {
		const trimmed = newSubjectInput.trim();
		if (!trimmed) {
			error = 'Tulis nama mata kuliah terlebih dahulu.';
			return;
		}
		error = '';
		savingSubject = true;
		const res = await appStore.addSubject(trimmed);
		savingSubject = false;
		if (!res.ok || !res.subject) {
			error = res.error ?? 'Gagal menyimpan mata kuliah.';
			return;
		}
		subject = res.subject.name;
		newSubjectInput = '';
		addingNewSubject = false;
	}

	async function handleDeleteSubject(id: string, name: string) {
		const res = await appStore.deleteSubject(id);
		if (res.ok && subject === name) {
			subject = '';
		}
	}

	async function handleSubmit(e: SubmitEvent) {
		e.preventDefault();
		if (!title.trim() || !resolvedSubject || !dueDate) {
			error = 'Judul tugas, mata kuliah, dan tanggal tenggat wajib diisi.';
			return;
		}
		error = '';
		submitting = true;

		// Pastikan mata kuliah yang baru diketik juga tersimpan ke daftar pribadi
		const alreadySaved = savedSubjects.some((s) => s.name.toLowerCase() === resolvedSubject.toLowerCase());
		if (!alreadySaved) {
			await appStore.addSubject(resolvedSubject);
		}

		const res = await appStore.addTask({
			title: title.trim(),
			subject: resolvedSubject,
			difficulty,
			dueDate,
			description: description.trim()
		});
		submitting = false;
		if (!res.ok) {
			error = res.error ?? 'Gagal menyimpan tugas.';
			return;
		}
		goto('/dashboard');
	}
</script>

<svelte:head>
	<title>Tambah Tugas - Teras</title>
</svelte:head>

<div class="space-y-8" in:fade={{ duration: motionDuration(180) }}>
	<header class="pb-6 border-b border-[#E5E2DC] dark:border-[#2E2C28]">
		<a
			href="/dashboard"
			class="inline-flex items-center gap-1.5 min-h-11 text-sm text-[#57534E] dark:text-[#A8A29E] hover:text-[#1C1917] dark:hover:text-[#F2F0EB] mb-3"
		>
			<ArrowLeft class="w-4 h-4" aria-hidden="true" />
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
					class="w-full px-3.5 py-2.5 text-[15px] rounded-md bg-[#FFFFFF] dark:bg-[#141413] border border-[#D6D3CD] dark:border-[#3A3834] focus-visible:border-[#0F5132] focus-visible:ring-2 focus-visible:ring-[#0F5132]/30 dark:focus-visible:border-[#75D1A1] dark:focus-visible:ring-[#75D1A1]/30"
				/>
			</div>

			<div class="grid sm:grid-cols-2 gap-4">
				<div class="space-y-2">
					<label for="task-subject" class="block text-sm font-medium">
						Mata Kuliah <span class="text-[#B42318]">*</span>
					</label>
					<Select.Root
						type="single"
						value={subject}
						onValueChange={(val) => {
							if (val === ADD_NEW_VALUE) {
								addingNewSubject = true;
								subject = '';
							} else {
								subject = val;
								addingNewSubject = false;
							}
						}}
					>
						<Select.Trigger
							id="task-subject"
							class="w-full flex items-center justify-between px-3.5 py-2.5 text-[15px] rounded-md bg-[#FFFFFF] dark:bg-[#141413] border border-[#D6D3CD] dark:border-[#3A3834] hover:border-[#0F5132] focus-visible:border-[#0F5132] focus-visible:ring-2 focus-visible:ring-[#0F5132]/30 dark:focus-visible:border-[#75D1A1] dark:focus-visible:ring-[#75D1A1]/30"
						>
							<span class="truncate {subject ? '' : 'text-[#57534E] dark:text-[#A8A29E]'}">
								{subject || (savedSubjects.length === 0 ? 'Belum ada mata kuliah' : 'Pilih mata kuliah')}
							</span>
							<ChevronDown class="w-4 h-4 text-[#57534E] shrink-0" aria-hidden="true" />
						</Select.Trigger>
						<Select.Portal>
							<Select.Content
								sideOffset={4}
								class="z-50 max-h-64 w-[var(--bits-select-anchor-width)] overflow-y-auto rounded-md bg-[#FFFFFF] dark:bg-[#1D1C1A] border border-[#D6D3CD] dark:border-[#3A3834] p-1 shadow-lg"
							>
								{#if savedSubjects.length === 0}
									<p class="px-3 py-2 text-xs text-[#57534E] dark:text-[#A8A29E]">
										Belum ada mata kuliah tersimpan.
									</p>
								{:else}
									{#each savedSubjects as s (s.id)}
										<Select.Item
											value={s.name}
											label={s.name}
											class="flex items-center justify-between px-3 py-2 text-sm rounded cursor-pointer text-[#1C1917] dark:text-[#F2F0EB] data-[highlighted]:bg-[#ECF4EF] dark:data-[highlighted]:bg-[#192B22] data-[highlighted]:text-[#0F5132] dark:data-[highlighted]:text-[#75D1A1] outline-none"
										>
											{#snippet children({ selected })}
												<span>{s.name}</span>
												{#if selected}
													<Check class="w-4 h-4 text-[#0F5132] dark:text-[#75D1A1]" aria-hidden="true" />
												{/if}
											{/snippet}
										</Select.Item>
									{/each}
								{/if}

								<div class="my-1 border-t border-[#E5E2DC] dark:border-[#2E2C28]"></div>
								<Select.Item
									value={ADD_NEW_VALUE}
									label="Tambah mata kuliah baru"
									class="flex items-center gap-2 px-3 py-2 text-sm font-medium rounded cursor-pointer text-[#0F5132] dark:text-[#75D1A1] data-[highlighted]:bg-[#ECF4EF] dark:data-[highlighted]:bg-[#192B22] outline-none"
								>
									<Plus class="w-4 h-4" aria-hidden="true" />
									<span>Tambah mata kuliah baru</span>
								</Select.Item>
							</Select.Content>
						</Select.Portal>
					</Select.Root>

					{#if showNewSubjectBox}
						<div class="flex items-center gap-2 mt-2">
							<label for="task-custom-subject" class="sr-only">Nama mata kuliah baru</label>
							<input
								id="task-custom-subject"
								type="text"
								bind:value={newSubjectInput}
								onkeydown={(e) => {
									if (e.key === 'Enter') {
										e.preventDefault();
										handleAddSubject();
									}
								}}
								placeholder="Tulis nama mata kuliah..."
								class="flex-1 min-w-0 px-3.5 py-2 text-sm rounded-md bg-[#FFFFFF] dark:bg-[#141413] border border-[#D6D3CD] dark:border-[#3A3834] focus-visible:border-[#0F5132] focus-visible:ring-2 focus-visible:ring-[#0F5132]/30 dark:focus-visible:border-[#75D1A1] dark:focus-visible:ring-[#75D1A1]/30"
							/>
							<button
								type="button"
								onclick={handleAddSubject}
								disabled={savingSubject}
								class="min-h-10 px-3 py-2 rounded-md text-xs font-semibold text-white bg-[#0F5132] hover:bg-[#0B3D26] disabled:opacity-60 transition-colors shrink-0"
							>
								{savingSubject ? '...' : 'Simpan'}
							</button>
						</div>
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
						class="w-full px-3.5 py-2.5 text-[15px] rounded-md bg-[#FFFFFF] dark:bg-[#141413] border border-[#D6D3CD] dark:border-[#3A3834] focus-visible:border-[#0F5132] focus-visible:ring-2 focus-visible:ring-[#0F5132]/30 dark:focus-visible:border-[#75D1A1] dark:focus-visible:ring-[#75D1A1]/30"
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
					class="w-full px-3.5 py-2.5 text-[15px] rounded-md bg-[#FFFFFF] dark:bg-[#141413] border border-[#D6D3CD] dark:border-[#3A3834] focus-visible:border-[#0F5132] focus-visible:ring-2 focus-visible:ring-[#0F5132]/30 dark:focus-visible:border-[#75D1A1] dark:focus-visible:ring-[#75D1A1]/30 resize-none"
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
					disabled={submitting}
					class="px-5 py-2.5 rounded-md text-sm font-semibold text-white bg-[#0F5132] hover:bg-[#0B3D26] disabled:opacity-60 transition-colors"
				>
					{submitting ? 'Menyimpan...' : 'Simpan Tugas'}
				</button>
			</div>
		</form>

		<!-- Live Preview & Kelola Mata Kuliah -->
		<aside class="lg:col-span-5 space-y-6">
			<div class="surface-card p-6 space-y-4">
				<p class="text-xs font-semibold text-[#57534E] dark:text-[#A8A29E]">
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
						<span class="font-medium text-[#1C1917] dark:text-[#D6D3CD]">{resolvedSubject || 'Mata kuliah'}</span>
						<span>•</span>
						<span class="inline-flex items-center gap-1.5 font-medium">
							<span class="w-1.5 h-1.5 rounded-full {activeDiff.dot}"></span>
							{activeDiff.label}
						</span>
					</div>
				</div>
			</div>

			<div class="surface-card p-6 space-y-4">
				<div class="flex items-center justify-between">
					<h2 class="font-heading text-sm font-bold text-[#1C1917] dark:text-[#F2F0EB]">
						Daftar Mata Kuliah ({savedSubjects.length})
					</h2>
					<button
						type="button"
						onclick={() => (addingNewSubject = true)}
						class="text-xs font-semibold text-[#0F5132] dark:text-[#75D1A1] hover:underline"
					>
						+ Tambah
					</button>
				</div>

				{#if savedSubjects.length === 0}
					<p class="text-sm text-[#57534E] dark:text-[#A8A29E]">
						Belum ada mata kuliah tersimpan. Tambahkan mata kuliah pertamamu di kolom sebelah kiri.
					</p>
				{:else}
					<div class="divide-y divide-[#E5E2DC] dark:divide-[#2E2C28]">
						{#each savedSubjects as s (s.id)}
							<div class="py-2.5 first:pt-0 last:pb-0 flex items-center justify-between gap-3">
								<button
									type="button"
									onclick={() => {
										subject = s.name;
										addingNewSubject = false;
									}}
									class="text-left text-sm font-medium truncate flex-1 {subject === s.name
										? 'text-[#0F5132] dark:text-[#75D1A1] font-semibold'
										: 'text-[#1C1917] dark:text-[#F2F0EB] hover:text-[#0F5132] dark:hover:text-[#75D1A1]'}"
								>
									{s.name}
								</button>
								<button
									type="button"
									onclick={() => handleDeleteSubject(s.id, s.name)}
									class="min-h-11 min-w-11 sm:min-h-8 sm:min-w-8 inline-flex items-center justify-center rounded text-[#57534E] hover:text-[#B42318] transition-colors shrink-0"
									title={`Hapus ${s.name}`}
									aria-label={`Hapus mata kuliah ${s.name}`}
								>
									<Trash2 class="w-4 h-4" aria-hidden="true" />
								</button>
							</div>
						{/each}
					</div>
				{/if}
			</div>
		</aside>
	</div>
</div>
