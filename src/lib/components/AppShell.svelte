<script lang="ts">
	import type { Snippet } from 'svelte';
	import { page } from '$app/state';
	import { goto } from '$app/navigation';
	import { appStore } from '$lib/stores/app.svelte';
	import terasLogo from '$lib/assets/teras.png';
	import { Dialog, Switch } from 'bits-ui';
	import {
		LayoutDashboard,
		Plus,
		Clock,
		CalendarDays,
		BookOpenText,
		LogOut,
		Moon,
		Sun,
		Menu,
		User,
		Users,
		X
	} from '@lucide/svelte';

	let { children }: { children: Snippet } = $props();
	let mobileOpen = $state(false);

	const navItems = [
		{ href: '/dashboard', label: 'Ringkasan', icon: LayoutDashboard },
		{ href: '/add-task', label: 'Tambah Tugas', icon: Plus },
		{ href: '/schedule', label: 'Jadwal Harian', icon: Clock },
		{ href: '/calendar', label: 'Kalender', icon: CalendarDays },
		{ href: '/journal', label: 'Jurnal', icon: BookOpenText },
		{ href: '/friends', label: 'Teman', icon: Users }
	];

	let pendingCount = $derived(appStore.tasks.filter((t) => !t.completed).length);
	let currentPath = $derived(page.url.pathname);

	async function handleLogout() {
		await appStore.logout();
		mobileOpen = false;
		goto('/');
	}
</script>

<div class="min-h-screen flex bg-[#F7F6F3] dark:bg-[#141413] text-[#1C1917] dark:text-[#F2F0EB]">
	<!-- Desktop Sidebar -->
	<aside class="hidden lg:flex lg:flex-col lg:w-64 lg:fixed lg:inset-y-0 z-30 border-r border-[#E5E2DC] dark:border-[#2E2C28] bg-[#FFFFFF] dark:bg-[#1A1917]">
		<!-- Brand -->
		<div class="px-6 py-5 border-b border-[#E5E2DC] dark:border-[#2E2C28]">
			<a href="/dashboard" class="flex items-center gap-3">
				<img src={terasLogo} alt="Logo Teras" width="32" height="32" class="w-8 h-8 rounded-md object-cover shrink-0" />
				<div class="min-w-0">
					<span class="font-heading text-lg font-extrabold tracking-tight text-[#1C1917] dark:text-[#F2F0EB] block leading-tight">Teras</span>
					<span class="text-[11px] font-medium text-[#57534E] dark:text-[#A8A29E] block leading-tight mt-0.5">Catatan Kuliah</span>
				</div>
			</a>
		</div>

		<!-- Primary Action -->
		<div class="px-4 pt-6 pb-2">
			<a
				href="/add-task"
				class="w-full flex items-center justify-center gap-2 py-2.5 px-4 rounded-md text-sm font-semibold text-white bg-[#0F5132] hover:bg-[#0B3D26] active:bg-[#082E1C] transition-colors"
			>
				<Plus class="w-4 h-4" aria-hidden="true" />
				<span>Tugas Baru</span>
			</a>
		</div>

		<!-- Navigation -->
		<nav class="flex-1 px-4 py-4 space-y-1 overflow-y-auto" aria-label="Menu utama">
			{#each navItems as item}
				{@const active = currentPath === item.href}
				{@const Icon = item.icon}
				<a
					href={item.href}
					class="flex items-center justify-between px-3 py-2.5 rounded-md text-[15px] transition-colors {active
						? 'bg-[#ECF4EF] dark:bg-[#192B22] text-[#0F5132] dark:text-[#75D1A1] font-semibold'
						: 'text-[#57534E] dark:text-[#A8A29E] hover:bg-[#F7F6F3] dark:hover:bg-[#242320] hover:text-[#1C1917] dark:hover:text-[#F2F0EB]'}"
				>
					<span class="flex items-center gap-3">
						<Icon class="w-4 h-4 shrink-0" aria-hidden="true" />
						<span>{item.label}</span>
					</span>
					{#if item.href === '/dashboard' && pendingCount > 0}
						<span class="font-mono text-xs font-medium text-[#57534E] dark:text-[#A8A29E]">
							{pendingCount}
						</span>
					{/if}
				</a>
			{/each}
		</nav>

		<!-- Bottom Controls -->
		<div class="p-4 border-t border-[#E5E2DC] dark:border-[#2E2C28] space-y-4">
			<div class="flex items-center justify-between px-2">
				<span class="flex items-center gap-2 text-sm text-[#57534E] dark:text-[#A8A29E]">
					{#if appStore.theme === 'dark'}
						<Moon class="w-4 h-4" aria-hidden="true" />
						<span>Tampilan Gelap</span>
					{:else}
						<Sun class="w-4 h-4" aria-hidden="true" />
						<span>Tampilan Terang</span>
					{/if}
				</span>
				<Switch.Root
					checked={appStore.theme === 'dark'}
					onCheckedChange={(checked) => appStore.setTheme(checked ? 'dark' : 'light')}
					class="inline-flex h-5 w-9 shrink-0 cursor-pointer items-center rounded-full border border-[#D6D3CD] dark:border-[#3A3834] transition-colors data-[state=checked]:bg-[#0F5132] data-[state=unchecked]:bg-[#E5E2DC] dark:data-[state=unchecked]:bg-[#2E2C28]"
					aria-label="Ubah tema"
				>
					<Switch.Thumb
						class="pointer-events-none block h-4 w-4 rounded-full bg-white shadow-xs transition-transform data-[state=checked]:translate-x-4 data-[state=unchecked]:translate-x-0.5"
					/>
				</Switch.Root>
			</div>

			<div class="flex items-center justify-between gap-2 pt-2 border-t border-[#E5E2DC] dark:border-[#2E2C28]">
				<a
					href="/profile"
					class="flex items-center gap-2.5 flex-1 min-w-0 px-2 py-2 rounded-md transition-colors {currentPath === '/profile'
						? 'bg-[#ECF4EF] dark:bg-[#192B22] text-[#0F5132] dark:text-[#75D1A1]'
						: 'hover:bg-[#F7F6F3] dark:hover:bg-[#242320]'}"
					aria-label="Buka halaman profil"
				>
					<span class="w-8 h-8 rounded-md bg-[#ECF4EF] dark:bg-[#192B22] text-[#0F5132] dark:text-[#75D1A1] flex items-center justify-center shrink-0">
						<User class="w-4 h-4" aria-hidden="true" />
					</span>
					<div class="min-w-0">
						<p class="text-sm font-semibold text-[#1C1917] dark:text-[#F2F0EB] truncate">{appStore.username || 'Profil'}</p>
						<p class="text-xs text-[#57534E] dark:text-[#A8A29E] truncate">{appStore.major || 'Lihat profil'}</p>
					</div>
				</a>
				<button
					type="button"
					onclick={handleLogout}
					class="min-h-11 min-w-11 inline-flex items-center justify-center rounded-md text-[#57534E] dark:text-[#A8A29E] hover:text-[#B42318] hover:bg-[#F7F6F3] dark:hover:bg-[#242320] transition-colors shrink-0"
					title="Keluar"
					aria-label="Keluar"
				>
					<LogOut class="w-4 h-4" aria-hidden="true" />
				</button>
			</div>
		</div>
	</aside>

	<!-- Main Content -->
	<div class="flex-1 flex flex-col lg:pl-64 min-w-0">
		<!-- Mobile Top Bar -->
		<header class="lg:hidden sticky top-0 z-30 flex items-center justify-between px-4 h-16 bg-[#FFFFFF] dark:bg-[#1A1917] border-b border-[#E5E2DC] dark:border-[#2E2C28]">
			<a href="/dashboard" class="flex items-center gap-2.5 font-heading text-lg font-extrabold tracking-tight text-[#1C1917] dark:text-[#F2F0EB]">
				<img src={terasLogo} alt="Logo Teras" width="28" height="28" class="w-7 h-7 rounded-md object-cover shrink-0" />
				<span>Teras</span>
			</a>

			<div class="flex items-center gap-2">
				<button
					type="button"
					onclick={() => appStore.toggleTheme()}
					class="min-h-11 min-w-11 inline-flex items-center justify-center rounded-md border border-[#E5E2DC] dark:border-[#2E2C28] text-[#57534E] dark:text-[#A8A29E] hover:text-[#1C1917] dark:hover:text-[#F2F0EB] transition-colors"
					aria-label="Ubah tema"
				>
					{#if appStore.theme === 'dark'}
						<Sun class="w-4 h-4" aria-hidden="true" />
					{:else}
						<Moon class="w-4 h-4" aria-hidden="true" />
					{/if}
				</button>

				<Dialog.Root bind:open={mobileOpen}>
					<Dialog.Trigger
						class="min-h-11 min-w-11 inline-flex items-center justify-center rounded-md border border-[#E5E2DC] dark:border-[#2E2C28] text-[#1C1917] dark:text-[#F2F0EB] hover:bg-[#F7F6F3] dark:hover:bg-[#242320] transition-colors"
						aria-label="Buka menu"
					>
						<Menu class="w-5 h-5" aria-hidden="true" />
					</Dialog.Trigger>
					<Dialog.Portal>
						<Dialog.Overlay class="fixed inset-0 z-50 bg-black/40" />
						<Dialog.Content class="fixed inset-y-0 right-0 z-50 w-72 bg-[#FFFFFF] dark:bg-[#1A1917] border-l border-[#E5E2DC] dark:border-[#2E2C28] p-6 flex flex-col">
							<div class="flex items-center justify-between mb-6">
								<Dialog.Title class="font-heading text-base font-bold">Menu</Dialog.Title>
								<Dialog.Close
									class="min-h-11 min-w-11 inline-flex items-center justify-center rounded-md text-[#57534E] dark:text-[#A8A29E] hover:bg-[#F7F6F3] dark:hover:bg-[#242320] transition-colors"
									aria-label="Tutup menu"
								>
									<X class="w-5 h-5" aria-hidden="true" />
								</Dialog.Close>
							</div>
							<nav class="space-y-1 flex-1" aria-label="Menu mobile">
								{#each navItems as item}
									{@const active = currentPath === item.href}
									{@const Icon = item.icon}
									<a
										href={item.href}
										onclick={() => (mobileOpen = false)}
										class="flex items-center gap-3 px-3 min-h-11 rounded-md text-[15px] {active
											? 'bg-[#ECF4EF] dark:bg-[#192B22] text-[#0F5132] dark:text-[#75D1A1] font-semibold'
											: 'text-[#57534E] dark:text-[#A8A29E] hover:bg-[#F7F6F3] dark:hover:bg-[#242320]'}"
									>
										<Icon class="w-4 h-4" aria-hidden="true" />
										<span>{item.label}</span>
									</a>
								{/each}
								<a
									href="/profile"
									onclick={() => (mobileOpen = false)}
									class="flex items-center gap-3 px-3 min-h-11 rounded-md text-[15px] {currentPath === '/profile'
										? 'bg-[#ECF4EF] dark:bg-[#192B22] text-[#0F5132] dark:text-[#75D1A1] font-semibold'
										: 'text-[#57534E] dark:text-[#A8A29E] hover:bg-[#F7F6F3] dark:hover:bg-[#242320]'}"
								>
									<User class="w-4 h-4" aria-hidden="true" />
									<span>Profil</span>
								</a>
							</nav>
							<button
								type="button"
								onclick={handleLogout}
								class="mt-4 w-full min-h-11 flex items-center justify-center gap-2 rounded-md text-sm font-semibold text-[#B42318] dark:text-[#F87171] border border-[#E5E2DC] dark:border-[#2E2C28] hover:bg-[#FEF3F2] dark:hover:bg-[#2C1615] transition-colors"
							>
								<LogOut class="w-4 h-4" aria-hidden="true" />
								<span>Keluar</span>
							</button>
						</Dialog.Content>
					</Dialog.Portal>
				</Dialog.Root>
			</div>
		</header>

		<main class="flex-1 w-full max-w-6xl mx-auto px-4 sm:px-8 py-8">
			{#if appStore.storageError}
				<div
					role="alert"
					class="mb-6 flex items-start justify-between gap-4 rounded-md border border-[#FECDCA] dark:border-[#5C2623] bg-[#FEF3F2] dark:bg-[#2C1615] px-4 py-3 text-sm text-[#B42318] dark:text-[#FCA5A5]"
				>
					<p>{appStore.storageError}</p>
					<button
						type="button"
						onclick={() => appStore.clearStorageError()}
						class="shrink-0 text-xs font-semibold underline"
					>
						Tutup
					</button>
				</div>
			{/if}

			{#if !appStore.initialized}
				<div role="status" aria-live="polite" class="surface-card p-8 text-center">
					<p class="text-sm text-[#57534E] dark:text-[#A8A29E]">Memuat data catatan kuliahmu...</p>
				</div>
			{:else}
				{@render children()}
			{/if}
		</main>
	</div>
</div>
