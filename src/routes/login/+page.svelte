<script lang="ts">
	import { api } from '$lib/api';
	import { auth } from '$lib/stores/auth.svelte';
	import { goto } from '$app/navigation';
	import { Button } from '$lib/components/ui/button/index.js';
	import { Input } from '$lib/components/ui/input/index.js';
	import { Label } from '$lib/components/ui/label/index.js';
	import * as Card from '$lib/components/ui/card/index.js';

	let email = $state('');
	let password = $state('');
	let error = $state('');
	let loading = $state(false);

	$effect(() => {
		if (auth.isLoggedIn) goto('/');
	});

	async function handleLogin(e: Event) {
		e.preventDefault();
		error = '';
		loading = true;
		try {
			const res = await api.login({ email, password });
			if (res.data) {
				auth.setAuth(res.data.token, res.data.user);
				goto('/');
			}
		} catch (err: unknown) {
			error = err instanceof Error ? err.message : 'Login failed';
		} finally {
			loading = false;
		}
	}
</script>

<svelte:head>
	<title>Login — Retail Studio</title>
</svelte:head>

<div class="flex min-h-svh items-center justify-center bg-background px-4">
	<div class="w-full max-w-sm">
		<div class="mb-8 text-center">
			<h1 class="text-2xl font-bold text-primary">Retail Studio</h1>
			<p class="mt-1 text-sm text-muted-foreground">Sign in to your account</p>
		</div>

		<Card.Root>
			<Card.Content>
				<form onsubmit={handleLogin} class="space-y-4 pt-6">
					{#if error}
						<div class="rounded-md bg-destructive/10 px-4 py-3 text-sm text-destructive">{error}</div>
					{/if}

					<div class="space-y-2">
						<Label for="email">Email</Label>
						<Input id="email" type="email" bind:value={email} required placeholder="admin@retail.com" />
					</div>

					<div class="space-y-2">
						<Label for="password">Password</Label>
						<Input id="password" type="password" bind:value={password} required placeholder="••••••••" />
					</div>

					<Button type="submit" disabled={loading} class="w-full">
						{loading ? 'Signing in...' : 'Sign in'}
					</Button>
				</form>
			</Card.Content>
		</Card.Root>
	</div>
</div>
