<script lang="ts">
	import '../app.css';
	import Header from '../components/Header.svelte';
	import Sidebar from '../components/Sidebar.svelte';
	import { auth } from '$lib/stores/auth.svelte';
	import { page } from '$app/state';

	const { children } = $props();

const isPublicPage = $derived(page.url.pathname === '/login' || page.url.pathname === '/');
const showShell = $derived(auth.isLoggedIn && !isPublicPage);
</script>

{#if showShell}
	<div class="flex h-svh bg-background">
		<Sidebar />
		<div class="flex flex-1 flex-col overflow-hidden">
			<Header />
			<main class="flex-1 overflow-y-auto bg-muted/40 p-6">
				{@render children()}
			</main>
		</div>
	</div>
{:else}
	{@render children()}
{/if}
