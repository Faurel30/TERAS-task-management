<script lang="ts">
	import { appStore, getTodayStr, motionDuration, type Difficulty } from '$lib/stores/app.svelte';
	import { Checkbox } from 'bits-ui';
	import { fade } from 'svelte/transition';
	import { Check, ChevronLeft, ChevronRight } from '@lucide/svelte';

	const DAYS = ['Min', 'Sen', 'Sel', 'Rab', 'Kam', 'Jum', 'Sab'];
	const MONTHS = [
		'Januari', 'Februari', 'Maret', 'April', 'Mei', 'Juni',
		'Juli', 'Agustus', 'September', 'Oktober', 'November', 'Desember'
	];

	const todayStr = getTodayStr();
	const now = new Date();
	let viewYear = $state(now.getFullYear());
	let viewMonth = $state(now.getMonth());
	let selectedDay = $state(todayStr);

	function toDateStr(y: number, m: number, d: number) {
		const dt = new Date(y, m, d);
		return `${dt.getFullYear()}-${String(dt.getMonth() + 1).padStart(2, '0')}-${String(dt.getDate()).padStart(2, '0')}`;
	}

	let cells = $derived.by(() => {
		const firstDay = new Date(viewYear, viewMonth, 1).getDay();
		const daysInMonth = new Date(viewYear, viewMonth + 1, 0).getDate();
		const prevMonthDays = new Date(viewYear, viewMonth, 0).getDate();

		const list: { dateStr: string; day: number; inMonth: boolean }[] = [];
		for (let i = 0; i < firstDay; i++) {
			const day = prevMonthDays - firstDay + 1 + i;
			list.push({ dateStr: toDateStr(viewYear, viewMonth - 1, day), day, inMonth: false });
		}
		for (let d = 1; d <= daysInMonth; d++) {
			list.push({ dateStr: toDateStr(viewYear, viewMonth, d), day: d, inMonth: true });
		}
		const remaining = 42 - list.length;
		for (let d = 1; d <= remaining; d++) {
			list.push({ dateStr: toDateStr(viewYear, viewMonth + 1, d), day: d, inMonth: false });
		}
		return list;
	});

	function prevMonth() {
		if (viewMonth === 0) {
			viewMonth = 11;
			viewYear -= 1;
		} else {
			viewMonth -= 1;
		}
	}

	function nextMonth() {
		if (viewMonth === 11) {
			viewMonth = 0;
			viewYear += 1;
		} else {
			viewMonth += 1;
		}
	}

	function jumpToday() {
		viewYear = now.getFullYear();
		viewMonth = now.getMonth();
		selectedDay = todayStr;
	}

	function getEvents(dateStr: string) {
		return {
			tasks: appStore.tasks.filter((t) => t.dueDate === dateStr),
			schedule: appStore.scheduleItems
				.filter((s) => s.date === dateStr)
				.sort((a, b) => a.time.localeCompare(b.time))
		};
	}

	let selectedEvents = $derived(getEvents(selectedDay));

	const diffDot: Record<Difficulty, string> = {
		easy: 'bg-[#0F5132]',
		medium: 'bg-[#B54708]',
		hard: 'bg-[#B42318]'
	};

	function formatLong(d: string) {
		return new Date(d + 'T00:00:00').toLocaleDateString('id-ID', {
			weekday: 'long',
			day: 'numeric',
			month: 'long',
			year: 'numeric'
		});
	}
</script>

<svelte:head>
	<title>Kalender - Teras</title>
</svelte:head>

<div class="space-y-8" in:fade={{ duration: motionDuration(180) }}>
	<header class="flex flex-col sm:flex-row sm:items-end justify-between gap-4 pb-6 border-b border-[#E5E2DC] dark:border-[#2E2C28]">
		<div>
			<h1 class="font-heading text-2xl sm:text-3xl font-bold text-[#1C1917] dark:text-[#F2F0EB]">Kalender</h1>
			<p class="text-[15px] text-[#57534E] dark:text-[#A8A29E] mt-1">
				Lihat sebaran tenggat tugas dan jadwal kuliah sepanjang bulan.
			</p>
		</div>

		<button
			type="button"
			onclick={jumpToday}
			class="px-4 py-2 rounded-md text-sm font-medium bg-[#FFFFFF] dark:bg-[#1D1C1A] border border-[#D6D3CD] dark:border-[#3A3834] hover:border-[#0F5132] transition-colors self-start sm:self-auto cursor-pointer"
		>
			Hari Ini
		</button>
	</header>

	<div class="grid lg:grid-cols-12 gap-8 items-start">
		<!-- Month Grid -->
		<div class="lg:col-span-8 surface-card p-6">
			<div class="flex items-center justify-between mb-6">
				<h2 class="font-heading text-lg font-bold text-[#1C1917] dark:text-[#F2F0EB]">
					{MONTHS[viewMonth]} {viewYear}
				</h2>
				<div class="flex items-center gap-2">
					<button
						type="button"
						onclick={prevMonth}
						class="min-h-11 min-w-11 inline-flex items-center justify-center rounded-md border border-[#E5E2DC] dark:border-[#2E2C28] hover:border-[#1C1917] dark:hover:border-[#A8A29E] transition-colors"
						aria-label="Bulan sebelumnya"
					>
						<ChevronLeft class="w-4 h-4" aria-hidden="true" />
					</button>
					<button
						type="button"
						onclick={nextMonth}
						class="min-h-11 min-w-11 inline-flex items-center justify-center rounded-md border border-[#E5E2DC] dark:border-[#2E2C28] hover:border-[#1C1917] dark:hover:border-[#A8A29E] transition-colors"
						aria-label="Bulan berikutnya"
					>
						<ChevronRight class="w-4 h-4" aria-hidden="true" />
					</button>
				</div>
			</div>

			<div class="grid grid-cols-7 mb-2">
				{#each DAYS as day}
					<div class="text-center text-xs font-medium text-[#57534E] dark:text-[#A8A29E] py-2">
						{day}
					</div>
				{/each}
			</div>

			<div class="grid grid-cols-7 gap-1">
				{#each cells as cell}
					{@const ev = getEvents(cell.dateStr)}
					{@const isToday = cell.dateStr === todayStr}
					{@const isSelected = cell.dateStr === selectedDay}
					<button
						type="button"
						onclick={() => (selectedDay = cell.dateStr)}
						class="h-16 sm:h-20 p-2 rounded-md flex flex-col items-start justify-between border transition-colors cursor-pointer {isSelected
							? 'bg-[#0F5132] text-white border-[#0F5132]'
							: isToday
								? 'bg-[#ECF4EF] dark:bg-[#192B22] border-[#0F5132]/40 text-[#0F5132] dark:text-[#75D1A1]'
								: cell.inMonth
									? 'bg-[#FFFFFF] dark:bg-[#1D1C1A] border-[#E5E2DC] dark:border-[#2E2C28] hover:border-[#A8A29E] text-[#1C1917] dark:text-[#F2F0EB]'
									: 'bg-[#F7F6F3]/60 dark:bg-[#141413]/60 border-transparent text-[#57534E] dark:text-[#A8A29E]'}"
					>
						<span class="font-mono text-xs font-medium">{cell.day}</span>
						{#if ev.tasks.length > 0 || ev.schedule.length > 0}
							<div class="flex flex-wrap items-center gap-1">
								{#each ev.tasks.slice(0, 3) as t}
									<span class="w-1.5 h-1.5 rounded-full {isSelected ? 'bg-white' : diffDot[t.difficulty]}"></span>
								{/each}
								{#if ev.schedule.length > 0}
									<span class="w-1.5 h-1.5 rounded-full {isSelected ? 'bg-white/70' : 'bg-[#57534E] dark:bg-[#A8A29E]'}"></span>
								{/if}
							</div>
						{/if}
					</button>
				{/each}
			</div>

			<div class="flex flex-wrap items-center gap-6 mt-6 pt-4 border-t border-[#E5E2DC] dark:border-[#2E2C28] text-xs text-[#57534E] dark:text-[#A8A29E]">
				<span class="inline-flex items-center gap-1.5"><span class="w-2 h-2 rounded-full bg-[#0F5132]"></span> Tugas mudah</span>
				<span class="inline-flex items-center gap-1.5"><span class="w-2 h-2 rounded-full bg-[#B54708]"></span> Tugas sedang</span>
				<span class="inline-flex items-center gap-1.5"><span class="w-2 h-2 rounded-full bg-[#B42318]"></span> Tugas sulit</span>
				<span class="inline-flex items-center gap-1.5"><span class="w-2 h-2 rounded-full bg-[#57534E]"></span> Jadwal harian</span>
			</div>
		</div>

		<!-- Selected Day Panel -->
		<aside class="lg:col-span-4 surface-card p-6 space-y-6">
			<div>
				<p class="text-xs font-semibold text-[#57534E] dark:text-[#A8A29E]">Tanggal Dipilih</p>
				<h3 class="font-heading text-base font-bold text-[#1C1917] dark:text-[#F2F0EB] mt-1">{formatLong(selectedDay)}</h3>
			</div>

			<div class="space-y-3">
				<h4 class="text-xs font-semibold text-[#57534E] dark:text-[#A8A29E]">
					Tenggat Tugas ({selectedEvents.tasks.length})
				</h4>
				{#if selectedEvents.tasks.length === 0}
					<p class="text-sm text-[#57534E] dark:text-[#A8A29E]">Tidak ada tenggat tugas di tanggal ini.</p>
				{:else}
					<div class="divide-y divide-[#E5E2DC] dark:divide-[#2E2C28]">
						{#each selectedEvents.tasks as task (task.id)}
							<div class="py-3 first:pt-0 last:pb-0 flex items-start gap-3">
								<Checkbox.Root
									checked={task.completed}
									onCheckedChange={() => appStore.toggleTask(task.id)}
									class="mt-0.5 flex h-4 w-4 shrink-0 items-center justify-center rounded border data-[state=checked]:bg-[#0F5132] data-[state=checked]:border-[#0F5132] border-[#A8A29E]"
									aria-label={`Tandai tugas ${task.title} selesai`}
								>
									{#snippet children({ checked })}
										{#if checked}
											<Check class="w-3 h-3 text-white stroke-[3]" aria-hidden="true" />
										{/if}
									{/snippet}
								</Checkbox.Root>
								<div class="min-w-0">
									<p class="text-sm font-medium {task.completed ? 'line-through text-[#78716C]' : 'text-[#1C1917] dark:text-[#F2F0EB]'}">
										{task.title}
									</p>
									<p class="text-xs text-[#57534E] dark:text-[#A8A29E] mt-0.5">{task.subject}</p>
								</div>
							</div>
						{/each}
					</div>
				{/if}
			</div>

			<div class="space-y-3 pt-4 border-t border-[#E5E2DC] dark:border-[#2E2C28]">
				<h4 class="text-xs font-semibold text-[#57534E] dark:text-[#A8A29E]">
					Jadwal Harian ({selectedEvents.schedule.length})
				</h4>
				{#if selectedEvents.schedule.length === 0}
					<p class="text-sm text-[#57534E] dark:text-[#A8A29E]">Belum ada jadwal di tanggal ini.</p>
				{:else}
					<div class="divide-y divide-[#E5E2DC] dark:divide-[#2E2C28]">
						{#each selectedEvents.schedule as item}
							<div class="py-3 first:pt-0 last:pb-0">
								<p class="font-mono text-xs text-[#0F5132] dark:text-[#75D1A1] font-medium">
									{item.time} • {item.duration}
								</p>
								<p class="text-sm font-medium text-[#1C1917] dark:text-[#F2F0EB] mt-0.5">{item.activity}</p>
							</div>
						{/each}
					</div>
				{/if}
			</div>
		</aside>
	</div>
</div>
