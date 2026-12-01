<script lang="ts">
	import { appStore, getTodayStr, type Difficulty, type Task } from '$lib/stores/app.svelte';
	import { AlertDialog, Checkbox, Tabs } from 'bits-ui';
	import { fade } from 'svelte/transition';
	import { flip } from 'svelte/animate';
	import { ArrowRight, Check, Plus, Search, Trash2 } from '@lucide/svelte';

	const today = getTodayStr();
	let activeTab = $state<'all' | 'active' | 'completed'>('all');
	let searchQuery = $state('');
	let difficultyFilter = $state<Difficulty | 'all'>('all');
	let pendingDelete = $state<Task | null>(null);

	let totalTasks = $derived(appStore.tasks.length);
	let completedTasks = $derived(appStore.tasks.filter((t) => t.completed).length);
	let pendingTasks = $derived(appStore.tasks.filter((t) => !t.completed).length);
	let dueTodayCount = $derived(appStore.tasks.filter((t) => !t.completed && t.dueDate === today).length);
	let progress = $derived(totalTasks > 0 ? Math.round((completedTasks / totalTasks) * 100) : 0);

	let todaySchedule = $derived(
		appStore.scheduleItems
			.filter((s) => s.date === today)
			.sort((a, b) => a.time.localeCompare(b.time))
	);

	let upcomingTasks = $derived(
		appStore.tasks
			.filter((t) => !t.completed)
			.sort((a, b) => a.dueDate.localeCompare(b.dueDate))
			.slice(0, 3)
	);

	let filteredTasks = $derived(
		appStore.tasks.filter((t) => {
			if (activeTab === 'active' && t.completed) return false;
			if (activeTab === 'completed' && !t.completed) return false;
			if (difficultyFilter !== 'all' && t.difficulty !== difficultyFilter) return false;
			if (searchQuery.trim()) {
				const q = searchQuery.toLowerCase();
				return (
					t.title.toLowerCase().includes(q) ||
					t.subject.toLowerCase().includes(q) ||
					t.description.toLowerCase().includes(q)
				);
			}
			return true;
		})
	);

	const diffMeta: Record<Difficulty, { label: string; text: string; dot: string }> = {
		easy: { label: 'Mudah', text: 'text-[#0F5132] dark:text-[#75D1A1]', dot: 'bg-[#0F5132] dark:bg-[#75D1A1]' },
		medium: { label: 'Sedang', text: 'text-[#B54708] dark:text-[#FBBF24]', dot: 'bg-[#B54708] dark:bg-[#FBBF24]' },
		hard: { label: 'Sulit', text: 'text-[#B42318] dark:text-[#F87171]', dot: 'bg-[#B42318] dark:bg-[#F87171]' }
	};

	function formatDueText(dateStr: string): { text: string; urgent: boolean } {
		const diff = Math.round(
			(new Date(dateStr + 'T00:00:00').getTime() - new Date(today + 'T00:00:00').getTime()) / 86400000
		);
		if (diff < 0) return { text: `Lewat ${Math.abs(diff)} hari`, urgent: true };
		if (diff === 0) return { text: 'Hari ini', urgent: true };
		if (diff === 1) return { text: 'Besok', urgent: true };
		return { text: `${diff} hari lagi`, urgent: false };
	}

	function confirmDelete() {
		if (pendingDelete) {
			appStore.deleteTask(pendingDelete.id);
			pendingDelete = null;
		}
	}

	function resetFilters() {
		searchQuery = '';
		difficultyFilter = 'all';
		activeTab = 'all';
	}

	const formattedToday = new Date().toLocaleDateString('id-ID', {
		weekday: 'long',
		day: 'numeric',
		month: 'long',
		year: 'numeric'
	});
</script>

<div class="space-y-8" in:fade={{ duration: 180 }}>
	<!-- Header -->
	<header class="flex flex-col sm:flex-row sm:items-end justify-between gap-4 pb-6 border-b border-[#E5E2DC] dark:border-[#2E2C28]">
		<div>
			<p class="text-sm text-[#57534E] dark:text-[#A8A29E]">{formattedToday}</p>
			<h1 class="font-heading text-2xl sm:text-3xl font-bold text-[#1C1917] dark:text-[#F2F0EB] mt-1">
				Halo, {appStore.username.split(' ')[0]}
			</h1>
		</div>
		<a
			href="/add-task"
			class="inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-md text-sm font-semibold text-white bg-[#0F5132] hover:bg-[#0B3D26] transition-colors self-start sm:self-auto"
		>
			<Plus class="w-4 h-4" />
			<span>Tambah Tugas</span>
		</a>
	</header>

	<!-- Asymmetric Overview Strip (Replaces uniform 4-card metric row) -->
	<section class="surface-card grid md:grid-cols-12 divide-y md:divide-y-0 md:divide-x divide-[#E5E2DC] dark:divide-[#2E2C28]">
		<!-- Primary Focus: Task Progress -->
		<div class="md:col-span-7 p-6 space-y-4">
			<div class="flex items-baseline justify-between gap-4">
				<div>
					<p class="text-xs font-semibold uppercase tracking-wider text-[#57534E] dark:text-[#A8A29E]">
						Progres Penyelesaian Tugas
					</p>
					<div class="flex items-baseline gap-3 mt-1">
						<span class="font-heading text-3xl font-bold text-[#1C1917] dark:text-[#F2F0EB] tabular-nums">
							{completedTasks} / {totalTasks}
						</span>
						<span class="text-sm text-[#57534E] dark:text-[#A8A29E]">tugas selesai ({progress}%)</span>
					</div>
				</div>
				<div class="text-right text-sm text-[#57534E] dark:text-[#A8A29E]">
					<p><strong class="text-[#1C1917] dark:text-[#F2F0EB] font-semibold">{pendingTasks}</strong> masih aktif</p>
					{#if dueTodayCount > 0}
						<p class="text-[#B42318] dark:text-[#F87171] font-medium">{dueTodayCount} tenggat hari ini</p>
					{/if}
				</div>
			</div>

			<div class="h-2 w-full rounded-sm bg-[#EFECE6] dark:bg-[#2A2825] overflow-hidden">
				<div
					class="h-full bg-[#0F5132] dark:bg-[#4ADE80] transition-all duration-300"
					style="width: {progress}%"
				></div>
			</div>
		</div>

		<!-- Secondary Focus: Next Schedule Item Today -->
		<div class="md:col-span-5 p-6 flex flex-col justify-between gap-4">
			<div class="flex items-center justify-between">
				<p class="text-xs font-semibold uppercase tracking-wider text-[#57534E] dark:text-[#A8A29E]">
					Agenda Hari Ini ({todaySchedule.length})
				</p>
				<a
					href="/schedule"
					class="inline-flex items-center gap-1 text-xs font-semibold text-[#0F5132] dark:text-[#75D1A1] hover:underline"
				>
					<span>Kelola jadwal</span>
					<ArrowRight class="w-3.5 h-3.5" />
				</a>
			</div>

			{#if todaySchedule.length > 0}
				{@const nextItem = todaySchedule[0]}
				<div>
					<p class="font-mono text-xs text-[#0F5132] dark:text-[#75D1A1] font-medium">
						{nextItem.time} • {nextItem.duration}
					</p>
					<p class="text-[15px] font-semibold text-[#1C1917] dark:text-[#F2F0EB] mt-0.5">
						{nextItem.activity}
					</p>
					{#if nextItem.location}
						<p class="text-xs text-[#57534E] dark:text-[#A8A29E] mt-0.5">{nextItem.location}</p>
					{/if}
				</div>
			{:else}
				<p class="text-sm text-[#57534E] dark:text-[#A8A29E]">
					Belum ada kegiatan terjadwal untuk hari ini.
				</p>
			{/if}
		</div>
	</section>

	<!-- Main Workspace Grid -->
	<section class="grid lg:grid-cols-12 gap-8 items-start">
		<!-- Left 8 cols: Task List -->
		<div class="lg:col-span-8 surface-card overflow-hidden">
			<div class="p-6 border-b border-[#E5E2DC] dark:border-[#2E2C28] space-y-4">
				<div class="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
					<h2 class="font-heading text-lg font-bold text-[#1C1917] dark:text-[#F2F0EB]">Daftar Tugas Kuliah</h2>

					<div class="relative w-full sm:w-64">
						<Search class="w-4 h-4 text-[#57534E] absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
						<input
							type="text"
							bind:value={searchQuery}
							placeholder="Cari judul atau mata kuliah..."
							class="w-full pl-9 pr-3 py-2 text-sm rounded-md bg-[#F7F6F3] dark:bg-[#141413] border border-[#E5E2DC] dark:border-[#2E2C28] focus:border-[#0F5132] focus:outline-none"
						/>
					</div>
				</div>

				<div class="flex flex-wrap items-center justify-between gap-3">
					<Tabs.Root value={activeTab} onValueChange={(v) => (activeTab = v as 'all' | 'active' | 'completed')}>
						<Tabs.List class="inline-flex border border-[#E5E2DC] dark:border-[#2E2C28] rounded-md p-0.5 bg-[#F7F6F3] dark:bg-[#141413]">
							{#each [{ value: 'all', label: `Semua (${totalTasks})` }, { value: 'active', label: `Aktif (${pendingTasks})` }, { value: 'completed', label: `Selesai (${completedTasks})` }] as tab}
								<Tabs.Trigger
									value={tab.value}
									class="px-3 py-1.5 rounded text-xs font-medium transition-colors text-[#57534E] dark:text-[#A8A29E] data-[state=active]:bg-[#FFFFFF] dark:data-[state=active]:bg-[#262522] data-[state=active]:text-[#1C1917] dark:data-[state=active]:text-[#F2F0EB] data-[state=active]:font-semibold cursor-pointer"
								>
									{tab.label}
								</Tabs.Trigger>
							{/each}
						</Tabs.List>
					</Tabs.Root>

					<div class="flex items-center gap-1.5">
						{#each [{ value: 'all', label: 'Semua tingkat' }, { value: 'easy', label: 'Mudah' }, { value: 'medium', label: 'Sedang' }, { value: 'hard', label: 'Sulit' }] as f}
							<button
								type="button"
								onclick={() => (difficultyFilter = f.value as Difficulty | 'all')}
								class="px-2.5 py-1 rounded text-xs font-medium border transition-colors cursor-pointer {difficultyFilter === f.value
									? 'bg-[#1C1917] text-white border-[#1C1917] dark:bg-[#F2F0EB] dark:text-[#1C1917] dark:border-[#F2F0EB]'
									: 'bg-transparent text-[#57534E] dark:text-[#A8A29E] border-[#E5E2DC] dark:border-[#2E2C28] hover:border-[#1C1917] dark:hover:border-[#A8A29E]'}"
							>
								{f.label}
							</button>
						{/each}
					</div>
				</div>
			</div>

			{#if filteredTasks.length === 0}
				<!-- Actionable Empty State -->
				<div class="p-12 text-center space-y-3">
					<p class="text-[15px] font-semibold text-[#1C1917] dark:text-[#F2F0EB]">
						{totalTasks === 0 ? 'Belum ada tugas yang dicatat' : 'Tidak ada tugas yang sesuai filter'}
					</p>
					<p class="text-sm text-[#57534E] dark:text-[#A8A29E] max-w-sm mx-auto">
						{totalTasks === 0
							? 'Mulai dengan mencatat tugas kuliah terdekat agar tenggatnya mudah dipantau.'
							: 'Coba ubah kata kunci pencarian atau tampilkan semua tugas kembali.'}
					</p>
					<div class="pt-2">
						{#if totalTasks === 0}
							<a
								href="/add-task"
								class="inline-flex items-center gap-2 px-4 py-2 rounded-md text-sm font-semibold text-white bg-[#0F5132] hover:bg-[#0B3D26]"
							>
								<Plus class="w-4 h-4" />
								<span>Tambah Tugas Pertama</span>
							</a>
						{:else}
							<button
								type="button"
								onclick={resetFilters}
								class="px-4 py-2 rounded-md text-sm font-medium border border-[#D6D3CD] dark:border-[#3A3834] hover:border-[#1C1917] cursor-pointer"
							>
								Tampilkan Semua Tugas
							</button>
						{/if}
					</div>
				</div>
			{:else}
				<div class="divide-y divide-[#E5E2DC] dark:divide-[#2E2C28]">
					{#each filteredTasks as task (task.id)}
						{@const meta = diffMeta[task.difficulty]}
						{@const due = formatDueText(task.dueDate)}
						<div
							animate:flip={{ duration: 200 }}
							class="group flex items-start gap-4 px-6 py-4 hover:bg-[#FAF9F6] dark:hover:bg-[#23221F] transition-colors"
						>
							<Checkbox.Root
								checked={task.completed}
								onCheckedChange={() => appStore.toggleTask(task.id)}
								class="mt-1 flex h-[18px] w-[18px] shrink-0 items-center justify-center rounded border transition-colors cursor-pointer data-[state=checked]:bg-[#0F5132] data-[state=checked]:border-[#0F5132] border-[#A8A29E] dark:border-[#57534E] hover:border-[#0F5132]"
								aria-label="Tandai tugas selesai"
							>
								{#snippet children({ checked })}
									{#if checked}
										<Check class="w-3 h-3 text-white stroke-[3]" />
									{/if}
								{/snippet}
							</Checkbox.Root>

							<div class="flex-1 min-w-0">
								<div class="flex flex-wrap items-baseline justify-between gap-x-4 gap-y-1">
									<p class="text-[15px] font-semibold {task.completed ? 'line-through text-[#78716C]' : 'text-[#1C1917] dark:text-[#F2F0EB]'}">
										{task.title}
									</p>
									<span class="font-mono text-xs shrink-0 {due.urgent && !task.completed ? 'text-[#B42318] dark:text-[#F87171] font-semibold' : 'text-[#57534E] dark:text-[#A8A29E]'}">
										{due.text} ({task.dueDate})
									</span>
								</div>

								{#if task.description}
									<p class="text-sm text-[#57534E] dark:text-[#A8A29E] mt-1 line-clamp-2">{task.description}</p>
								{/if}

								<div class="flex flex-wrap items-center gap-4 mt-2 text-xs text-[#57534E] dark:text-[#A8A29E]">
									<span class="font-medium text-[#1C1917] dark:text-[#D6D3CD]">{task.subject}</span>
									<span>•</span>
									<span class="inline-flex items-center gap-1.5 font-medium {meta.text}">
										<span class="w-1.5 h-1.5 rounded-full {meta.dot}"></span>
										{meta.label}
									</span>
								</div>
							</div>

							<button
								type="button"
								onclick={() => (pendingDelete = task)}
								class="opacity-70 lg:opacity-0 group-hover:opacity-100 focus:opacity-100 p-1.5 rounded text-[#57534E] hover:text-[#B42318] transition-all cursor-pointer"
								title="Hapus tugas"
								aria-label="Hapus tugas"
							>
								<Trash2 class="w-4 h-4" />
							</button>
						</div>
					{/each}
				</div>
			{/if}
		</div>

		<!-- Right 4 cols: Schedule & Deadlines -->
		<div class="lg:col-span-4 space-y-6">
			<!-- Jadwal Hari Ini -->
			<div class="surface-card p-6 space-y-4">
				<div class="flex items-center justify-between">
					<h3 class="font-heading text-base font-bold text-[#1C1917] dark:text-[#F2F0EB]">Jadwal Hari Ini</h3>
					<a href="/schedule" class="text-xs font-semibold text-[#0F5132] dark:text-[#75D1A1] hover:underline">
						Lihat semua
					</a>
				</div>

				{#if todaySchedule.length === 0}
					<div class="py-4 space-y-2">
						<p class="text-sm text-[#57534E] dark:text-[#A8A29E]">Belum ada jadwal di hari ini.</p>
						<a href="/schedule" class="inline-block text-xs font-semibold text-[#0F5132] dark:text-[#75D1A1] hover:underline">
							+ Tambah kegiatan baru
						</a>
					</div>
				{:else}
					<div class="divide-y divide-[#E5E2DC] dark:divide-[#2E2C28]">
						{#each todaySchedule.slice(0, 5) as item}
							<div class="py-3 first:pt-0 last:pb-0 flex items-start gap-4">
								<span class="font-mono text-xs font-medium text-[#57534E] dark:text-[#A8A29E] w-12 shrink-0 pt-0.5">
									{item.time}
								</span>
								<div class="min-w-0 flex-1">
									<p class="text-sm font-medium text-[#1C1917] dark:text-[#F2F0EB]">{item.activity}</p>
									<p class="text-xs text-[#57534E] dark:text-[#A8A29E] mt-0.5">
										{item.duration}{item.location ? ` · ${item.location}` : ''}
									</p>
								</div>
							</div>
						{/each}
					</div>
				{/if}
			</div>

			<!-- Tenggat Terdekat -->
			<div class="surface-card p-6 space-y-4">
				<div class="flex items-center justify-between">
					<h3 class="font-heading text-base font-bold text-[#1C1917] dark:text-[#F2F0EB]">Tenggat Terdekat</h3>
					<a href="/calendar" class="text-xs font-semibold text-[#0F5132] dark:text-[#75D1A1] hover:underline">
						Buka kalender
					</a>
				</div>

				{#if upcomingTasks.length === 0}
					<p class="text-sm text-[#57534E] dark:text-[#A8A29E] py-2">Semua tugas sudah selesai.</p>
				{:else}
					<div class="divide-y divide-[#E5E2DC] dark:divide-[#2E2C28]">
						{#each upcomingTasks as task}
							{@const due = formatDueText(task.dueDate)}
							<div class="py-3 first:pt-0 last:pb-0 flex items-start justify-between gap-3">
								<div class="min-w-0">
									<p class="text-sm font-medium text-[#1C1917] dark:text-[#F2F0EB] truncate">{task.title}</p>
									<p class="text-xs text-[#57534E] dark:text-[#A8A29E] mt-0.5">{task.subject}</p>
								</div>
								<span class="font-mono text-xs shrink-0 {due.urgent ? 'text-[#B42318] dark:text-[#F87171] font-semibold' : 'text-[#57534E] dark:text-[#A8A29E]'}">
									{due.text}
								</span>
							</div>
						{/each}
					</div>
				{/if}
			</div>
		</div>
	</section>

	<!-- Delete Confirmation AlertDialog (Bits UI) -->
	<AlertDialog.Root open={pendingDelete !== null} onOpenChange={(open) => { if (!open) pendingDelete = null; }}>
		<AlertDialog.Portal>
			<AlertDialog.Overlay class="fixed inset-0 z-50 bg-black/45" />
			<AlertDialog.Content class="fixed left-1/2 top-1/2 z-50 w-[calc(100vw-2rem)] max-w-md -translate-x-1/2 -translate-y-1/2 rounded-lg bg-[#FFFFFF] dark:bg-[#1D1C1A] border border-[#E5E2DC] dark:border-[#2E2C28] p-6 shadow-xl">
				<AlertDialog.Title class="font-heading text-lg font-bold text-[#1C1917] dark:text-[#F2F0EB]">
					Hapus tugas ini?
				</AlertDialog.Title>
				<AlertDialog.Description class="text-sm text-[#57534E] dark:text-[#A8A29E] mt-2 leading-relaxed">
					Tugas <strong class="text-[#1C1917] dark:text-[#F2F0EB]">"{pendingDelete?.title}"</strong> akan dihapus dari daftar. Tindakan ini tidak dapat dibatalkan.
				</AlertDialog.Description>
				<div class="flex justify-end gap-3 mt-6">
					<AlertDialog.Cancel class="px-4 py-2 rounded-md text-sm font-medium border border-[#D6D3CD] dark:border-[#3A3834] text-[#1C1917] dark:text-[#F2F0EB] hover:bg-[#F7F6F3] dark:hover:bg-[#262522] cursor-pointer">
						Batal
					</AlertDialog.Cancel>
					<AlertDialog.Action
						onclick={confirmDelete}
						class="px-4 py-2 rounded-md text-sm font-semibold text-white bg-[#B42318] hover:bg-[#912018] cursor-pointer"
					>
						Ya, Hapus Tugas
					</AlertDialog.Action>
				</div>
			</AlertDialog.Content>
		</AlertDialog.Portal>
	</AlertDialog.Root>
</div>
