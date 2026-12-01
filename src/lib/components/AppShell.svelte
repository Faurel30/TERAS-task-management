<script lang="ts">
	import type { Snippet } from 'svelte';
	import { page } from '$app/state';
	import { goto } from '$app/navigation';
	import { appStore } from '$lib/stores/app.svelte';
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
		X
	} from '@lucide/svelte';

	let { children }: { children: Snippet } = $props();
	let mobileOpen = $state(false);

	const navItems = [
		{ href: '/dashboard', label: 'Ringkasan', icon: LayoutDashboard },
		{ href: '/add-task', label: 'Tambah Tugas', icon: Plus },
		{ href: '/schedule', label: 'Jadwal Harian', icon: Clock },
		{ href: '/calendar', label: 'Kalender', icon: CalendarDays },
		{ href: '/journal', label: 'Jurnal', icon: BookOpenText }
	];

	let pendingCount = $derived(appStore.tasks.filter((t) => !t.completed).length);
	let currentPath = $derived(page.url.pathname);

	function handleLogout() {
		appStore.logout();
		mobileOpen = false;
		goto('/');
	}
</script>

<div class="min-h-screen flex bg-[#F7F6F3] dark:bg-[#141413] text-[#1C1917] dark:text-[#F2F0EB]">
	<!-- Desktop Sidebar -->
	<aside class="hidden lg:flex lg:flex-col lg:w-64 lg:fixed lg:inset-y-0 z-30 border-r border-[#E5E2DC] dark:border-[#2E2C28] bg-[#FFFFFF] dark:bg-[#1A1917]">
		<!-- Brand -->
		<div class="px-6 py-6 border-b border-[#E5E2DC] dark:border-[#2E2C28]">
			<a href="/dashboard" class="flex items-baseline gap-2">
				<span class="font-heading text-lg font-extrabold tracking-tight text-[#1C1917] dark:text-[#F2F0EB]">Teras</span>
				<span class="text-xs font-medium text-[#57534E] dark:text-[#A8A29E]">Catatan Kuliah</span>
			</a>
		</div>

		<!-- Primary Action -->
		<div class="px-4 pt-6 pb-2">
			<a
				href="/add-task"
				class="w-full flex items-center justify-center gap-2 py-2.5 px-4 rounded-md text-sm font-semibold text-white bg-[#0F5132] hover:bg-[#0B3D26] transition-colors"
			>
				<Plus class="w-4 h-4" />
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
						<Icon class="w-4 h-4 shrink-0" />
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
						<Moon class="w-4 h-4" />
						<span>Tampilan Gelap</span>
					{:else}
						<Sun class="w-4 h-4" />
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

			<div class="flex items-center justify-between gap-2 px-2 pt-2 border-t border-[#E5E2DC] dark:border-[#2E2C28]">
				<div class="min-w-0">
					<p class="text-sm font-semibold text-[#1C1917] dark:text-[#F2F0EB] truncate">{appStore.username}</p>
					<p class="text-xs text-[#57534E] dark:text-[#A8A29E] truncate">{appStore.major}</p>
				</div>
				<button
					type="button"
					onclick={handleLogout}
					class="p-2 rounded-md text-[#57534E] dark:text-[#A8A29E] hover:text-[#B42318] hover:bg-[#F7F6F3] dark:hover:bg-[#242320] transition-colors cursor-pointer"
					title="Keluar"
					aria-label="Keluar"
				>
					<LogOut class="w-4 h-4" />
				</button>
			</div>
		</div>
	</aside>

	<!-- Main Content -->
	<div class="flex-1 flex flex-col lg:pl-64 min-w-0">
		<!-- Mobile Top Bar -->
		<header class="lg:hidden sticky top-0 z-30 flex items-center justify-between px-4 h-16 bg-[#FFFFFF] dark:bg-[#1A1917] border-b border-[#E5E2DC] dark:border-[#2E2C28]">
			<a href="/dashboard" class="font-heading text-lg font-extrabold tracking-tight text-[#1C1917] dark:text-[#F2F0EB]">
				Teras
			</a>

			<div class="flex items-center gap-2">
				<button
					type="button"
					onclick={() => appStore.toggleTheme()}
					class="p-2 rounded-md border border-[#E5E2DC] dark:border-[#2E2C28] text-[#57534E] dark:text-[#A8A29E]"
					aria-label="Ubah tema"
				>
					{#if appStore.theme === 'dark'}
						<Sun class="w-4 h-4" />
					{:else}
						<Moon class="w-4 h-4" />
					{/if}
				</button>

				<Dialog.Root bind:open={mobileOpen}>
					<Dialog.Trigger
						class="p-2 rounded-md border border-[#E5E2DC] dark:border-[#2E2C28] text-[#1C1917] dark:text-[#F2F0EB]"
						aria-label="Buka menu"
					>
						<Menu class="w-5 h-5" />
					</Dialog.Trigger>
					<Dialog.Portal>
						<Dialog.Overlay class="fixed inset-0 z-50 bg-black/40" />
						<Dialog.Content class="fixed inset-y-0 right-0 z-50 w-72 bg-[#FFFFFF] dark:bg-[#1A1917] border-l border-[#E5E2DC] dark:border-[#2E2C28] p-6 flex flex-col">
							<div class="flex items-center justify-between mb-6">
								<Dialog.Title class="font-heading text-base font-bold">Menu</Dialog.Title>
								<Dialog.Close class="p-1.5 rounded-md text-[#57534E] hover:bg-[#F7F6F3] dark:hover:bg-[#242320]">
									<X class="w-5 h-5" />
								</Dialog.Close>
							</div>
							<nav class="space-y-1 flex-1">
								{#each navItems as item}
									{@const active = currentPath === item.href}
									{@const Icon = item.icon}
									<a
										href={item.href}
										onclick={() => (mobileOpen = false)}
										class="flex items-center gap-3 px-3 py-2.5 rounded-md text-[15px] {active
											? 'bg-[#ECF4EF] dark:bg-[#192B22] text-[#0F5132] dark:text-[#75D1A1] font-semibold'
											: 'text-[#57534E] dark:text-[#A8A29E]'}"
									>
										<Icon class="w-4 h-4" />
										<span>{item.label}</span>
									</a>
								{/each}
							</nav>
							<button
								type="button"
								onclick={handleLogout}
								class="mt-4 w-full flex items-center justify-center gap-2 py-2.5 rounded-md text-sm font-semibold text-[#B42318] border border-[#E5E2DC] dark:border-[#2E2C28]"
							>
								<LogOut class="w-4 h-4" />
								<span>Keluar</span>
							</button>
						</Dialog.Content>
					</Dialog.Portal>
				</Dialog.Root>
			</div>
		</header>

		<main class="flex-1 w-full max-w-6xl mx-auto px-4 sm:px-8 py-8">
			{@render children()}
		</main>
	</div>
</div>
