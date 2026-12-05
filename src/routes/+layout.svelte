<script lang="ts">
	import type { Snippet } from 'svelte';
	import { onMount } from 'svelte';
	import '../app.css';
	import { appStore } from '$lib/stores/app.svelte';
	import ToastContainer from '$lib/components/ToastContainer.svelte';

	let {
		data,
		children
	}: {
		data: {
			supabaseConfigured: boolean;
			sessionUser: { id: string; email: string } | null;
		};
		children: Snippet;
	} = $props();

	onMount(() => {
		appStore.init({
			supabaseConfigured: data.supabaseConfigured,
			sessionUser: data.sessionUser
		});
	});
</script>

{@render children()}
<ToastContainer />
