<script lang="ts">
	import { appStore, getTodayStr, motionDuration, type ScheduleItem } from '$lib/stores/app.svelte';
	import { AlertDialog, Dialog } from 'bits-ui';
	import { fade } from 'svelte/transition';
	import { flip } from 'svelte/animate';
	import { Plus, Trash2, X } from '@lucide/svelte';

	const today = getTodayStr();
	let selectedDate = $state(today);
	let modalOpen = $state(false);
	let pendingDelete = $state<ScheduleItem | null>(null);

	let time = $state('09:00');
	let activity = $state('');
	let duration = $state('60 menit');
	let location = $state('');
	let error = $state('');
	let submitting = $state(false);

	function buildWeekStrip() {
		const res: { dateStr: string; dayShort: string; dayNum: number }[] = [];
		const base = new Date();
		for (let offset = -1; offset <= 5; offset++) {
			const d = new Date(base);
			d.setDate(base.getDate() + offset);
			const y = d.getFullYear();
			const m = String(d.getMonth() + 1).padStart(2, '0');
			const day = String(d.getDate()).padStart(2, '0');
			res.push({
				dateStr: `${y}-${m}-${day}`,
				dayShort: d.toLocaleDateString('id-ID', { weekday: 'short' }),
				dayNum: d.getDate()
			});
		}
		return res;
	}

	const weekStrip = buildWeekStrip();

	let filtered = $derived(
		appStore.scheduleItems
			.filter((s) => s.date === selectedDate)
			.sort((a, b) => a.time.localeCompare(b.time))
	);

	function formatLongDate(d: string) {
		return new Date(d + 'T00:00:00').toLocaleDateString('id-ID', {
			weekday: 'long',
			day: 'numeric',
			month: 'long',
			year: 'numeric'
		});
	}

	async function handleAdd(e: SubmitEvent) {
		e.preventDefault();
		if (!time || !activity.trim()) {
			error = 'Waktu dan nama kegiatan wajib diisi.';
			return;
		}
		submitting = true;
		const res = await appStore.addScheduleItem({
			date: selectedDate,
			time,
			activity: activity.trim(),
			duration: duration.trim() || '60 menit',
			location: location.trim() || undefined
		});
		submitting = false;
		if (!res.ok) {
			error = res.error ?? 'Gagal menyimpan jadwal.';
			return;
		}
		activity = '';
		duration = '60 menit';
		location = '';
		error = '';
		modalOpen = false;
	}

	function confirmDelete() {
		if (pendingDelete) {
			appStore.deleteScheduleItem(pendingDelete.id);
			pendingDelete = null;
		}
	}
</script>

<svelte:head>
	<title>Jadwal Harian - Teras</title>
</svelte:head>

<div class="space-y-8 max-w-4xl" in:fade={{ duration: motionDuration(180) }}>
	<header class="flex flex-col sm:flex-row sm:items-end justify-between gap-4 pb-6 border-b border-[#E5E2DC] dark:border-[#2E2C28]">
		<div>
			<h1 class="font-heading text-2xl sm:text-3xl font-bold text-[#1C1917] dark:text-[#F2F0EB]">Jadwal Harian</h1>
			<p class="text-[15px] text-[#57534E] dark:text-[#A8A29E] mt-1">
				Susun jam kuliah, waktu belajar mandiri, dan diskusi kelompok per hari.
			</p>
		</div>

		<Dialog.Root bind:open={modalOpen}>
			<Dialog.Trigger
				class="inline-flex items-center justify-center gap-2 min-h-11 px-4 py-2.5 rounded-md text-sm font-semibold text-white bg-[#0F5132] hover:bg-[#0B3D26] active:bg-[#082E1C] transition-colors self-start sm:self-auto"
			>
				<Plus class="w-4 h-4" aria-hidden="true" />
				<span>Tambah Kegiatan</span>
			</Dialog.Trigger>

			<Dialog.Portal>
				<Dialog.Overlay class="fixed inset-0 z-50 bg-black/45" />
				<Dialog.Content class="fixed left-1/2 top-1/2 z-50 w-[calc(100vw-2rem)] max-w-md -translate-x-1/2 -translate-y-1/2 rounded-lg bg-[#FFFFFF] dark:bg-[#1D1C1A] border border-[#E5E2DC] dark:border-[#2E2C28] p-6 shadow-xl">
					<div class="flex items-start justify-between gap-4 mb-5">
						<div>
							<Dialog.Title class="font-heading text-lg font-bold">Tambah Kegiatan</Dialog.Title>
							<Dialog.Description class="text-xs text-[#57534E] dark:text-[#A8A29E] mt-0.5">
								{formatLongDate(selectedDate)}
							</Dialog.Description>
						</div>
						<Dialog.Close
							class="min-h-11 min-w-11 -mr-2 -mt-2 inline-flex items-center justify-center rounded text-[#57534E] hover:text-[#1C1917] dark:hover:text-[#F2F0EB]"
							aria-label="Tutup dialog"
						>
							<X class="w-5 h-5" aria-hidden="true" />
						</Dialog.Close>
					</div>

					<form onsubmit={handleAdd} class="space-y-4">
						<div class="grid grid-cols-2 gap-4">
							<div class="space-y-1.5">
								<label for="sched-time" class="block text-sm font-medium">Waktu *</label>
								<input
									id="sched-time"
									type="time"
									bind:value={time}
									class="w-full px-3 py-2 text-sm rounded-md bg-[#FFFFFF] dark:bg-[#141413] border border-[#D6D3CD] dark:border-[#3A3834] focus-visible:border-[#0F5132] focus-visible:ring-2 focus-visible:ring-[#0F5132]/30 dark:focus-visible:border-[#75D1A1] dark:focus-visible:ring-[#75D1A1]/30"
								/>
							</div>
							<div class="space-y-1.5">
								<label for="sched-dur" class="block text-sm font-medium">Durasi</label>
								<input
									id="sched-dur"
									type="text"
									bind:value={duration}
									placeholder="90 menit"
									class="w-full px-3 py-2 text-sm rounded-md bg-[#FFFFFF] dark:bg-[#141413] border border-[#D6D3CD] dark:border-[#3A3834] focus-visible:border-[#0F5132] focus-visible:ring-2 focus-visible:ring-[#0F5132]/30 dark:focus-visible:border-[#75D1A1] dark:focus-visible:ring-[#75D1A1]/30"
								/>
							</div>
						</div>

						<div class="space-y-1.5">
							<label for="sched-act" class="block text-sm font-medium">Nama Kegiatan *</label>
							<input
								id="sched-act"
								type="text"
								bind:value={activity}
								placeholder="Contoh: Kuliah Pengantar Ilmu Politik"
								class="w-full px-3 py-2 text-sm rounded-md bg-[#FFFFFF] dark:bg-[#141413] border border-[#D6D3CD] dark:border-[#3A3834] focus-visible:border-[#0F5132] focus-visible:ring-2 focus-visible:ring-[#0F5132]/30 dark:focus-visible:border-[#75D1A1] dark:focus-visible:ring-[#75D1A1]/30"
							/>
						</div>

						<div class="space-y-1.5">
							<label for="sched-loc" class="block text-sm font-medium">Lokasi / Ruangan</label>
							<input
								id="sched-loc"
								type="text"
								bind:value={location}
								placeholder="Contoh: Gedung A, Ruang 108 atau Daring"
								class="w-full px-3 py-2 text-sm rounded-md bg-[#FFFFFF] dark:bg-[#141413] border border-[#D6D3CD] dark:border-[#3A3834] focus-visible:border-[#0F5132] focus-visible:ring-2 focus-visible:ring-[#0F5132]/30 dark:focus-visible:border-[#75D1A1] dark:focus-visible:ring-[#75D1A1]/30"
							/>
						</div>

						{#if error}
							<p class="text-sm text-[#B42318]">{error}</p>
						{/if}

						<div class="flex justify-end gap-3 pt-2">
							<Dialog.Close class="px-4 py-2 rounded-md text-sm font-medium border border-[#D6D3CD] dark:border-[#3A3834] cursor-pointer">
								Batal
							</Dialog.Close>
							<button
								type="submit"
								disabled={submitting}
								class="px-4 py-2 rounded-md text-sm font-semibold text-white bg-[#0F5132] hover:bg-[#0B3D26] disabled:opacity-60"
							>
								{submitting ? 'Menyimpan...' : 'Simpan Jadwal'}
							</button>
						</div>
					</form>
				</Dialog.Content>
			</Dialog.Portal>
		</Dialog.Root>
	</header>

	<!-- Date Strip -->
	<div class="surface-card p-4 flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-4">
		<div class="grid grid-cols-7 gap-2 flex-1">
			{#each weekStrip as day}
				{@const isSelected = selectedDate === day.dateStr}
				{@const count = appStore.scheduleItems.filter((s) => s.date === day.dateStr).length}
				<button
					type="button"
					onclick={() => (selectedDate = day.dateStr)}
					class="flex flex-col items-center py-2 px-1 rounded-md border transition-colors cursor-pointer {isSelected
						? 'bg-[#0F5132] text-white border-[#0F5132]'
						: 'border-transparent hover:bg-[#F7F6F3] dark:hover:bg-[#242320] text-[#57534E] dark:text-[#A8A29E]'}"
				>
					<span class="text-[11px] uppercase">{day.dayShort}</span>
					<span class="text-base font-bold mt-0.5 tabular-nums">{day.dayNum}</span>
					<span class="h-1.5 mt-1">
						{#if count > 0}
							<span class="block w-1.5 h-1.5 rounded-full {isSelected ? 'bg-white' : 'bg-[#0F5132] dark:bg-[#75D1A1]'}"></span>
						{/if}
					</span>
				</button>
			{/each}
		</div>

		<div class="sm:border-l border-[#E5E2DC] dark:border-[#2E2C28] sm:pl-4">
			<label for="schedule-date-picker" class="sr-only">Pilih tanggal jadwal</label>
			<input
				id="schedule-date-picker"
				type="date"
				bind:value={selectedDate}
				class="w-full sm:w-auto text-sm px-3 py-2 rounded-md bg-[#F7F6F3] dark:bg-[#141413] border border-[#E5E2DC] dark:border-[#2E2C28] focus-visible:border-[#0F5132] focus-visible:ring-2 focus-visible:ring-[#0F5132]/30 dark:focus-visible:border-[#75D1A1] dark:focus-visible:ring-[#75D1A1]/30"
			/>
		</div>
	</div>

	<!-- Schedule List -->
	<div class="surface-card overflow-hidden">
		<div class="px-6 py-4 border-b border-[#E5E2DC] dark:border-[#2E2C28] flex items-center justify-between">
			<div>
				<h2 class="font-heading text-base font-bold text-[#1C1917] dark:text-[#F2F0EB]">{formatLongDate(selectedDate)}</h2>
				<p class="text-xs text-[#57534E] dark:text-[#A8A29E] mt-0.5">{filtered.length} kegiatan terjadwal</p>
			</div>
			{#if selectedDate !== today}
				<button
					type="button"
					onclick={() => (selectedDate = today)}
					class="text-xs font-semibold text-[#0F5132] dark:text-[#75D1A1] hover:underline cursor-pointer"
				>
					Kembali ke Hari Ini
				</button>
			{/if}
		</div>

		{#if filtered.length === 0}
			<div class="p-12 text-center space-y-3">
				<p class="text-[15px] font-semibold">Belum ada kegiatan di tanggal ini</p>
				<p class="text-sm text-[#57534E] dark:text-[#A8A29E]">
					Tambahkan jadwal kuliah atau sesi belajar mandiri agar waktumu lebih teratur.
				</p>
				<div class="pt-1">
					<button
						type="button"
						onclick={() => (modalOpen = true)}
						class="inline-flex items-center gap-2 min-h-11 px-4 py-2 rounded-md text-sm font-semibold text-white bg-[#0F5132] hover:bg-[#0B3D26]"
					>
						<Plus class="w-4 h-4" aria-hidden="true" />
						<span>Tambah Kegiatan</span>
					</button>
				</div>
			</div>
		{:else}
			<div class="divide-y divide-[#E5E2DC] dark:divide-[#2E2C28]">
				{#each filtered as item (item.id)}
					<div
						animate:flip={{ duration: motionDuration(200) }}
						class="group flex items-start justify-between gap-4 px-6 py-4 hover:bg-[#FAF9F6] dark:hover:bg-[#23221F] transition-colors"
					>
						<div class="flex flex-col sm:flex-row sm:items-baseline gap-1 sm:gap-6 min-w-0">
							<div class="w-24 shrink-0">
								<p class="font-mono text-sm font-semibold text-[#1C1917] dark:text-[#F2F0EB]">{item.time}</p>
								<p class="text-xs text-[#57534E] dark:text-[#A8A29E]">{item.duration}</p>
							</div>
							<div class="min-w-0">
								<p class="text-[15px] font-semibold text-[#1C1917] dark:text-[#F2F0EB]">{item.activity}</p>
								{#if item.location}
									<p class="text-sm text-[#57534E] dark:text-[#A8A29E] mt-0.5">{item.location}</p>
								{/if}
							</div>
						</div>

						<button
							type="button"
							onclick={() => (pendingDelete = item)}
							class="opacity-70 lg:opacity-0 group-hover:opacity-100 focus:opacity-100 min-h-11 min-w-11 sm:min-h-8 sm:min-w-8 inline-flex items-center justify-center rounded text-[#57534E] hover:text-[#B42318] transition-all"
							title="Hapus kegiatan"
							aria-label="Hapus kegiatan"
						>
							<Trash2 class="w-4 h-4" aria-hidden="true" />
						</button>
					</div>
				{/each}
			</div>
		{/if}
	</div>

	<!-- Delete Confirmation -->
	<AlertDialog.Root open={pendingDelete !== null} onOpenChange={(open) => { if (!open) pendingDelete = null; }}>
		<AlertDialog.Portal>
			<AlertDialog.Overlay class="fixed inset-0 z-50 bg-black/45" />
			<AlertDialog.Content class="fixed left-1/2 top-1/2 z-50 w-[calc(100vw-2rem)] max-w-md -translate-x-1/2 -translate-y-1/2 rounded-lg bg-[#FFFFFF] dark:bg-[#1D1C1A] border border-[#E5E2DC] dark:border-[#2E2C28] p-6 shadow-xl">
				<AlertDialog.Title class="font-heading text-lg font-bold">Hapus kegiatan ini?</AlertDialog.Title>
				<AlertDialog.Description class="text-sm text-[#57534E] dark:text-[#A8A29E] mt-2">
					Kegiatan <strong class="text-[#1C1917] dark:text-[#F2F0EB]">"{pendingDelete?.activity}"</strong> pada pukul {pendingDelete?.time} akan dihapus dari jadwal.
				</AlertDialog.Description>
				<div class="flex justify-end gap-3 mt-6">
					<AlertDialog.Cancel class="px-4 py-2 rounded-md text-sm font-medium border border-[#D6D3CD] dark:border-[#3A3834] cursor-pointer">
						Batal
					</AlertDialog.Cancel>
					<AlertDialog.Action
						onclick={confirmDelete}
						class="px-4 py-2 rounded-md text-sm font-semibold text-white bg-[#B42318] hover:bg-[#912018] cursor-pointer"
					>
						Ya, Hapus
					</AlertDialog.Action>
				</div>
			</AlertDialog.Content>
		</AlertDialog.Portal>
	</AlertDialog.Root>
</div>
