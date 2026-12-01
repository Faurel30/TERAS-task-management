<script lang="ts">
	import type { Snippet } from 'svelte';
	import { onMount } from 'svelte';
	import '../app.css';
	import { appStore } from '$lib/stores/app.svelte';
	import ToastContainer from '$lib/components/ToastContainer.svelte';

	let { children }: { children: Snippet } = $props();

	onMount(() => {
		appStore.init();
	});
</script>

{@render children()}
<ToastContainer />
