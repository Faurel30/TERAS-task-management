<script lang="ts">
	import { appStore, getTodayStr, motionDuration, type JournalEntry } from '$lib/stores/app.svelte';
	import { AlertDialog, Dialog } from 'bits-ui';
	import { fade } from 'svelte/transition';
	import { Download, PenLine, Trash2, X } from '@lucide/svelte';

	const moods = ['Produktif', 'Cukup Baik', 'Tenang', 'Biasa', 'Lelah', 'Tertekan'];

	let writeOpen = $state(false);
	let readingEntry = $state<JournalEntry | null>(null);
	let pendingDelete = $state<JournalEntry | null>(null);
	let moodFilter = $state<string>('Semua');

	let date = $state(getTodayStr());
	let mood = $state('Produktif');
	let content = $state('');
	let error = $state('');
	let submitting = $state(false);

	let filteredEntries = $derived(
		moodFilter === 'Semua'
			? appStore.journalEntries
			: appStore.journalEntries.filter((e) => e.mood === moodFilter)
	);

	function formatDate(d: string) {
		return new Date(d + 'T00:00:00').toLocaleDateString('id-ID', {
			weekday: 'long',
			day: 'numeric',
			month: 'long',
			year: 'numeric'
		});
	}

	async function handleSave(e: SubmitEvent) {
		e.preventDefault();
		if (!mood || !content.trim()) {
			error = 'Pilih kondisi harian dan isi catatan refleksi terlebih dahulu.';
			return;
		}
		submitting = true;
		const res = await appStore.addJournalEntry({ date, mood, content: content.trim() });
		submitting = false;
		if (!res.ok) {
			error = res.error ?? 'Gagal menyimpan catatan jurnal.';
			return;
		}
		content = '';
		error = '';
		writeOpen = false;
	}

	function confirmDelete() {
		if (pendingDelete) {
			appStore.deleteJournalEntry(pendingDelete.id);
			pendingDelete = null;
		}
	}

	function exportToWord(entry: JournalEntry) {
		const dateStr = formatDate(entry.date);
		const html = `<!DOCTYPE html>
<html><head><meta charset="UTF-8"><style>
body { font-family: Calibri, sans-serif; margin: 2cm; color: #1C1917; }
h1 { font-size: 20pt; border-bottom: 1px solid #D6D3CD; padding-bottom: 8px; }
.meta { color: #57534E; font-size: 11pt; margin-bottom: 20px; }
p { font-size: 12pt; line-height: 1.7; }
</style></head><body>
<h1>Jurnal Harian - Teras</h1>
<div class="meta"><strong>Tanggal:</strong> ${dateStr}<br><strong>Kondisi:</strong> ${entry.mood}</div>
<p>${entry.content.replace(/\n/g, '<br>')}</p>
</body></html>`;
		const blob = new Blob([html], { type: 'application/msword' });
		const url = URL.createObjectURL(blob);
		const a = document.createElement('a');
		a.href = url;
		a.download = `jurnal-${entry.date}.doc`;
		a.click();
		URL.revokeObjectURL(url);
		appStore.pushToast('Berhasil diunduh', `jurnal-${entry.date}.doc siap dibuka di Word.`, 'success');
	}
</script>

<svelte:head>
	<title>Jurnal Harian - Teras</title>
</svelte:head>

<div class="space-y-8 max-w-4xl" in:fade={{ duration: motionDuration(180) }}>
	<header class="flex flex-col sm:flex-row sm:items-end justify-between gap-4 pb-6 border-b border-[#E5E2DC] dark:border-[#2E2C28]">
		<div>
			<h1 class="font-heading text-2xl sm:text-3xl font-bold text-[#1C1917] dark:text-[#F2F0EB]">Jurnal Harian</h1>
			<p class="text-[15px] text-[#57534E] dark:text-[#A8A29E] mt-1">
				Tulis evaluasi singkat setiap hari dan ekspor ke berkas Word bila diperlukan.
			</p>
		</div>

		<Dialog.Root bind:open={writeOpen}>
			<Dialog.Trigger
				class="inline-flex items-center justify-center gap-2 min-h-11 px-4 py-2.5 rounded-md text-sm font-semibold text-white bg-[#0F5132] hover:bg-[#0B3D26] active:bg-[#082E1C] transition-colors self-start sm:self-auto"
			>
				<PenLine class="w-4 h-4" aria-hidden="true" />
				<span>Tulis Catatan</span>
			</Dialog.Trigger>

			<Dialog.Portal>
				<Dialog.Overlay class="fixed inset-0 z-50 bg-black/45" />
				<Dialog.Content class="fixed left-1/2 top-1/2 z-50 w-[calc(100vw-2rem)] max-w-lg -translate-x-1/2 -translate-y-1/2 rounded-lg bg-[#FFFFFF] dark:bg-[#1D1C1A] border border-[#E5E2DC] dark:border-[#2E2C28] p-6 shadow-xl">
					<div class="flex items-center justify-between mb-5">
						<Dialog.Title class="font-heading text-lg font-bold">Catatan Jurnal Baru</Dialog.Title>
						<Dialog.Close
							class="min-h-11 min-w-11 -mr-2 inline-flex items-center justify-center rounded text-[#57534E] hover:text-[#1C1917] dark:hover:text-[#F2F0EB]"
							aria-label="Tutup dialog"
						>
							<X class="w-5 h-5" aria-hidden="true" />
						</Dialog.Close>
					</div>

					<form onsubmit={handleSave} class="space-y-4">
						<div class="space-y-1.5">
							<label for="j-date" class="block text-sm font-medium">Tanggal</label>
							<input
								id="j-date"
								type="date"
								bind:value={date}
								class="w-full px-3 py-2 text-sm rounded-md bg-[#FFFFFF] dark:bg-[#141413] border border-[#D6D3CD] dark:border-[#3A3834] focus-visible:border-[#0F5132] focus-visible:ring-2 focus-visible:ring-[#0F5132]/30 dark:focus-visible:border-[#75D1A1] dark:focus-visible:ring-[#75D1A1]/30"
							/>
						</div>

						<div class="space-y-2">
							<span class="block text-sm font-medium">Kondisi Hari Ini</span>
							<div class="flex flex-wrap gap-2">
								{#each moods as m}
									<button
										type="button"
										onclick={() => (mood = m)}
										class="px-3 py-1.5 rounded-md text-xs font-medium border transition-colors cursor-pointer {mood === m
											? 'bg-[#0F5132] text-white border-[#0F5132]'
											: 'border-[#D6D3CD] dark:border-[#3A3834] text-[#57534E] dark:text-[#A8A29E] hover:border-[#1C1917]'}"
									>
										{m}
									</button>
								{/each}
							</div>
						</div>

						<div class="space-y-1.5">
							<label for="j-content" class="block text-sm font-medium">Isi Refleksi *</label>
							<textarea
								id="j-content"
								rows="5"
								bind:value={content}
								placeholder="Apa yang berjalan baik hari ini? Apa yang perlu diperbaiki besok?"
								class="w-full px-3.5 py-2.5 text-[15px] rounded-md bg-[#FFFFFF] dark:bg-[#141413] border border-[#D6D3CD] dark:border-[#3A3834] focus-visible:border-[#0F5132] focus-visible:ring-2 focus-visible:ring-[#0F5132]/30 dark:focus-visible:border-[#75D1A1] dark:focus-visible:ring-[#75D1A1]/30 resize-none"
							></textarea>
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
								{submitting ? 'Menyimpan...' : 'Simpan Catatan'}
							</button>
						</div>
					</form>
				</Dialog.Content>
			</Dialog.Portal>
		</Dialog.Root>
	</header>

	<!-- Filter -->
	<div class="flex flex-wrap items-center gap-2">
		<button
			type="button"
			onclick={() => (moodFilter = 'Semua')}
			class="min-h-11 sm:min-h-8 px-3 py-1.5 rounded-md text-xs font-medium border transition-colors {moodFilter === 'Semua'
				? 'bg-[#1C1917] text-white border-[#1C1917] dark:bg-[#F2F0EB] dark:text-[#1C1917] dark:border-[#F2F0EB]'
				: 'bg-[#FFFFFF] dark:bg-[#1D1C1A] text-[#57534E] dark:text-[#A8A29E] border-[#E5E2DC] dark:border-[#2E2C28]'}"
		>
			Semua ({appStore.journalEntries.length})
		</button>
		{#each moods as m}
			{@const count = appStore.journalEntries.filter((e) => e.mood === m).length}
			{#if count > 0}
				<button
					type="button"
					onclick={() => (moodFilter = m)}
					class="min-h-11 sm:min-h-8 px-3 py-1.5 rounded-md text-xs font-medium border transition-colors {moodFilter === m
						? 'bg-[#1C1917] text-white border-[#1C1917] dark:bg-[#F2F0EB] dark:text-[#1C1917] dark:border-[#F2F0EB]'
						: 'bg-[#FFFFFF] dark:bg-[#1D1C1A] text-[#57534E] dark:text-[#A8A29E] border-[#E5E2DC] dark:border-[#2E2C28]'}"
				>
					{m} ({count})
				</button>
			{/if}
		{/each}
	</div>

	{#if filteredEntries.length === 0}
		<div class="surface-card p-12 text-center space-y-3">
			<p class="text-[15px] font-semibold">Belum ada catatan jurnal</p>
			<p class="text-sm text-[#57534E] dark:text-[#A8A29E]">
				Mulai tulis refleksi harianmu untuk memantau ritme belajar setiap minggu.
			</p>
			<div class="pt-1">
				<button
					type="button"
					onclick={() => (writeOpen = true)}
					class="inline-flex items-center gap-2 min-h-11 px-4 py-2 rounded-md text-sm font-semibold text-white bg-[#0F5132] hover:bg-[#0B3D26]"
				>
					<PenLine class="w-4 h-4" aria-hidden="true" />
					<span>Tulis Catatan Pertama</span>
				</button>
			</div>
		</div>
	{:else}
		<div class="space-y-4">
			{#each filteredEntries as entry (entry.id)}
				<article class="surface-card p-6 space-y-4">
					<div class="flex flex-wrap items-baseline justify-between gap-2 pb-3 border-b border-[#E5E2DC] dark:border-[#2E2C28]">
						<h2 class="font-heading text-base font-bold text-[#1C1917] dark:text-[#F2F0EB]">
							{formatDate(entry.date)}
						</h2>
						<span class="text-xs font-semibold text-[#0F5132] dark:text-[#75D1A1]">
							{entry.mood}
						</span>
					</div>

					<p class="text-[15px] text-[#1C1917] dark:text-[#E7E5E4] leading-relaxed line-clamp-3">
						{entry.content}
					</p>

					<div class="flex items-center justify-between pt-2">
						<button
							type="button"
							onclick={() => (readingEntry = entry)}
							class="text-sm font-semibold text-[#0F5132] dark:text-[#75D1A1] hover:underline cursor-pointer"
						>
							Baca selengkapnya
						</button>
						<div class="flex items-center gap-2">
							<button
								type="button"
								onclick={() => exportToWord(entry)}
								class="inline-flex items-center gap-1.5 min-h-11 sm:min-h-8 px-3 py-1.5 rounded-md text-xs font-medium border border-[#D6D3CD] dark:border-[#3A3834] hover:border-[#1C1917] dark:hover:border-[#A8A29E] transition-colors"
							>
								<Download class="w-3.5 h-3.5" aria-hidden="true" />
								<span>Ekspor Word</span>
							</button>
							<button
								type="button"
								onclick={() => (pendingDelete = entry)}
								class="min-h-11 min-w-11 sm:min-h-8 sm:min-w-8 inline-flex items-center justify-center rounded text-[#57534E] hover:text-[#B42318] transition-colors"
								title="Hapus catatan"
								aria-label="Hapus catatan"
							>
								<Trash2 class="w-4 h-4" aria-hidden="true" />
							</button>
						</div>
					</div>
				</article>
			{/each}
		</div>
	{/if}

	<!-- Read Dialog -->
	<Dialog.Root open={readingEntry !== null} onOpenChange={(open) => { if (!open) readingEntry = null; }}>
		<Dialog.Portal>
			<Dialog.Overlay class="fixed inset-0 z-50 bg-black/45" />
			<Dialog.Content class="fixed left-1/2 top-1/2 z-50 w-[calc(100vw-2rem)] max-w-lg -translate-x-1/2 -translate-y-1/2 rounded-lg bg-[#FFFFFF] dark:bg-[#1D1C1A] border border-[#E5E2DC] dark:border-[#2E2C28] p-6 shadow-xl">
				{#if readingEntry}
					<div class="flex items-start justify-between gap-4 pb-4 border-b border-[#E5E2DC] dark:border-[#2E2C28]">
						<div>
							<p class="text-xs font-semibold text-[#0F5132] dark:text-[#75D1A1]">{readingEntry.mood}</p>
							<Dialog.Title class="font-heading text-lg font-bold mt-0.5">
								{formatDate(readingEntry.date)}
							</Dialog.Title>
						</div>
						<Dialog.Close
							class="min-h-11 min-w-11 -mr-2 -mt-2 inline-flex items-center justify-center rounded text-[#57534E] hover:text-[#1C1917] dark:hover:text-[#F2F0EB]"
							aria-label="Tutup dialog"
						>
							<X class="w-5 h-5" aria-hidden="true" />
						</Dialog.Close>
					</div>
					<p class="text-[15px] text-[#1C1917] dark:text-[#E7E5E4] leading-relaxed whitespace-pre-line py-4">
						{readingEntry.content}
					</p>
					<div class="flex justify-end gap-2 pt-4 border-t border-[#E5E2DC] dark:border-[#2E2C28]">
						<button
							type="button"
							onclick={() => readingEntry && exportToWord(readingEntry)}
							class="inline-flex items-center gap-1.5 min-h-11 px-4 py-2 rounded-md text-sm font-semibold text-white bg-[#0F5132] hover:bg-[#0B3D26]"
						>
							<Download class="w-4 h-4" aria-hidden="true" />
							<span>Ekspor ke Word (.doc)</span>
						</button>
					</div>
				{/if}
			</Dialog.Content>
		</Dialog.Portal>
	</Dialog.Root>

	<!-- Delete Confirmation -->
	<AlertDialog.Root open={pendingDelete !== null} onOpenChange={(open) => { if (!open) pendingDelete = null; }}>
		<AlertDialog.Portal>
			<AlertDialog.Overlay class="fixed inset-0 z-50 bg-black/45" />
			<AlertDialog.Content class="fixed left-1/2 top-1/2 z-50 w-[calc(100vw-2rem)] max-w-md -translate-x-1/2 -translate-y-1/2 rounded-lg bg-[#FFFFFF] dark:bg-[#1D1C1A] border border-[#E5E2DC] dark:border-[#2E2C28] p-6 shadow-xl">
				<AlertDialog.Title class="font-heading text-lg font-bold">Hapus catatan jurnal?</AlertDialog.Title>
				<AlertDialog.Description class="text-sm text-[#57534E] dark:text-[#A8A29E] mt-2">
					Catatan tanggal <strong class="text-[#1C1917] dark:text-[#F2F0EB]">{pendingDelete ? formatDate(pendingDelete.date) : ''}</strong> akan dihapus secara permanen.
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
