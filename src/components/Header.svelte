<script lang="ts">
	import { auth } from '$lib/stores/auth.svelte';
	import { goto } from '$app/navigation';
	import { Button } from '$lib/components/ui/button/index.js';
	import { Badge } from '$lib/components/ui/badge/index.js';
	import { Separator } from '$lib/components/ui/separator/index.js';
	import LogOutIcon from '@lucide/svelte/icons/log-out';

	function handleLogout() {
		auth.logout();
		goto('/login');
	}
</script>

<header class="flex h-14 items-center justify-between border-b bg-background px-6">
	<div></div>
	<div class="flex items-center gap-3">
		{#if auth.user}
			<span class="text-sm text-muted-foreground">{auth.user.name}</span>
			<Badge variant="secondary">{auth.user.role}</Badge>
			<Separator orientation="vertical" class="h-6" />
			<Button variant="ghost" size="sm" onclick={handleLogout}>
				<LogOutIcon class="mr-1.5 size-4" />
				Logout
			</Button>
		{/if}
	</div>
</header>
