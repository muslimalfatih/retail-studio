<script lang="ts">
	import { api } from '$lib/api';
	import { auth } from '$lib/stores/auth.svelte';
	import { formatRupiah } from '$lib/utils';
	import { goto } from '$app/navigation';
	import type { DashboardStats } from '$lib/types';
	import * as Card from '$lib/components/ui/card/index.js';
	import { Button } from '$lib/components/ui/button/index.js';
	import DollarSignIcon from '@lucide/svelte/icons/dollar-sign';
	import ReceiptIcon from '@lucide/svelte/icons/receipt';
	import PackageIcon from '@lucide/svelte/icons/package';
	import TagIcon from '@lucide/svelte/icons/tag';
	import AlertTriangleIcon from '@lucide/svelte/icons/alert-triangle';
	import TrophyIcon from '@lucide/svelte/icons/trophy';

	let stats = $state<DashboardStats | null>(null);
	let loading = $state(true);
	let error = $state('');

	$effect(() => {
		if (!auth.isLoggedIn) {
			goto('/login');
			return;
		}
		loadDashboard();
	});

	async function loadDashboard() {
		loading = true;
		error = '';
		try {
			const res = await api.dashboard();
			stats = res.data ?? null;
		} catch (err: unknown) {
			error = err instanceof Error ? err.message : 'Failed to load dashboard';
		} finally {
			loading = false;
		}
	}
</script>

<svelte:head>
	<title>Dashboard — Retail Studio</title>
</svelte:head>

<div>
	<h1 class="mb-6 text-2xl font-bold tracking-tight">Dashboard</h1>

	{#if loading}
		<div class="flex items-center justify-center py-20">
			<div
				class="h-8 w-8 animate-spin rounded-full border-4 border-muted border-t-primary"
			></div>
		</div>
	{:else if error}
		<div class="rounded-md bg-destructive/10 p-4 text-sm text-destructive">{error}</div>
	{:else if stats}
		<div class="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
			<Card.Root>
				<Card.Header class="flex flex-row items-center justify-between pb-2">
					<Card.Title class="text-sm font-medium text-muted-foreground">Revenue Today</Card.Title>
					<DollarSignIcon class="size-4 text-muted-foreground" />
				</Card.Header>
				<Card.Content>
					<div class="text-2xl font-bold">{formatRupiah(stats.total_revenue_today)}</div>
				</Card.Content>
			</Card.Root>

			<Card.Root>
				<Card.Header class="flex flex-row items-center justify-between pb-2">
					<Card.Title class="text-sm font-medium text-muted-foreground"
						>Transactions Today</Card.Title
					>
					<ReceiptIcon class="size-4 text-muted-foreground" />
				</Card.Header>
				<Card.Content>
					<div class="text-2xl font-bold">{stats.transactions_today}</div>
				</Card.Content>
			</Card.Root>

			<Card.Root>
				<Card.Header class="flex flex-row items-center justify-between pb-2">
					<Card.Title class="text-sm font-medium text-muted-foreground"
						>Total Products</Card.Title
					>
					<PackageIcon class="size-4 text-muted-foreground" />
				</Card.Header>
				<Card.Content>
					<div class="text-2xl font-bold">{stats.total_products}</div>
				</Card.Content>
			</Card.Root>

			<Card.Root>
				<Card.Header class="flex flex-row items-center justify-between pb-2">
					<Card.Title class="text-sm font-medium text-muted-foreground"
						>Total Categories</Card.Title
					>
					<TagIcon class="size-4 text-muted-foreground" />
				</Card.Header>
				<Card.Content>
					<div class="text-2xl font-bold">{stats.total_categories}</div>
				</Card.Content>
			</Card.Root>

			<Card.Root>
				<Card.Header class="flex flex-row items-center justify-between pb-2">
					<Card.Title class="text-sm font-medium text-muted-foreground"
						>Low Stock Items</Card.Title
					>
					<AlertTriangleIcon class="size-4 text-muted-foreground" />
				</Card.Header>
				<Card.Content>
					<div class="text-2xl font-bold" class:text-amber-600={stats.low_stock_count > 0}>
						{stats.low_stock_count}
					</div>
				</Card.Content>
			</Card.Root>

			<Card.Root>
				<Card.Header class="flex flex-row items-center justify-between pb-2">
					<Card.Title class="text-sm font-medium text-muted-foreground"
						>Best Seller Today</Card.Title
					>
					<TrophyIcon class="size-4 text-muted-foreground" />
				</Card.Header>
				<Card.Content>
					{#if stats.best_selling_today}
						<div class="text-lg font-bold">{stats.best_selling_today.name}</div>
						<p class="text-sm text-muted-foreground">{stats.best_selling_today.qty_sold} sold</p>
					{:else}
						<p class="text-lg text-muted-foreground">No sales yet</p>
					{/if}
				</Card.Content>
			</Card.Root>
		</div>

		<div class="mt-8">
			<h2 class="mb-3 text-lg font-semibold">Quick Actions</h2>
			<div class="flex flex-wrap gap-3">
				<Button href="/pos">New Transaction</Button>
				<Button variant="outline" href="/products">Manage Products</Button>
				<Button variant="outline" href="/reports">View Reports</Button>
			</div>
		</div>
	{/if}
</div>