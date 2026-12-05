<script lang="ts">
	import { appStore, motionDuration } from '$lib/stores/app.svelte';
	import { fly, fade } from 'svelte/transition';
	import { Check, Info, AlertCircle, X } from '@lucide/svelte';
</script>

<div
	role="status"
	aria-live="polite"
	class="fixed bottom-6 right-6 z-[100] flex flex-col gap-2 max-w-sm w-[calc(100vw-3rem)] pointer-events-none"
>
	{#each appStore.toasts as toast (toast.id)}
		<div
			in:fly={{ y: 12, duration: motionDuration(200) }}
			out:fade={{ duration: motionDuration(150) }}
			class="pointer-events-auto flex items-start gap-3 rounded-lg p-4 bg-[#1C1917] text-[#F7F6F3] dark:bg-[#F2F0EB] dark:text-[#1C1917] border border-[#2E2C28] dark:border-[#D6D3CD] shadow-lg"
		>
			<div class="mt-0.5 shrink-0">
				{#if toast.type === 'success'}
					<Check class="w-4 h-4 text-[#4ADE80] dark:text-[#0F5132]" aria-hidden="true" />
				{:else if toast.type === 'warning'}
					<AlertCircle class="w-4 h-4 text-[#FBBF24] dark:text-[#B54708]" aria-hidden="true" />
				{:else}
					<Info class="w-4 h-4 text-[#A8A29E] dark:text-[#57534E]" aria-hidden="true" />
				{/if}
			</div>
			<div class="flex-1 min-w-0">
				<p class="text-sm font-semibold leading-snug">{toast.title}</p>
				{#if toast.description}
					<p class="text-xs opacity-80 mt-0.5 line-clamp-2">{toast.description}</p>
				{/if}
			</div>
			<button
				type="button"
				onclick={() => appStore.dismissToast(toast.id)}
				class="min-h-11 min-w-11 -mr-2 -my-2 inline-flex items-center justify-center rounded opacity-70 hover:opacity-100 transition-opacity"
				aria-label="Tutup notifikasi"
			>
				<X class="w-4 h-4" aria-hidden="true" />
			</button>
		</div>
	{/each}
</div>
