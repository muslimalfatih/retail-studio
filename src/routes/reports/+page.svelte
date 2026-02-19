<script lang="ts">
	import { api } from '$lib/api';
	import type { SalesReport, ReportSummary, CategoryRevenue } from '$lib/types';
	import { formatRupiah, today } from '$lib/utils';
	import { Button } from '$lib/components/ui/button/index.js';
	import { Input } from '$lib/components/ui/input/index.js';
	import { Label } from '$lib/components/ui/label/index.js';
	import * as Card from '$lib/components/ui/card/index.js';
	import * as Table from '$lib/components/ui/table/index.js';
	import { Separator } from '$lib/components/ui/separator/index.js';
	import BarChart3Icon from '@lucide/svelte/icons/bar-chart-3';
	import DollarSignIcon from '@lucide/svelte/icons/dollar-sign';
	import ReceiptIcon from '@lucide/svelte/icons/receipt';
	import TrophyIcon from '@lucide/svelte/icons/trophy';
	import CalendarIcon from '@lucide/svelte/icons/calendar';

	let startDate = $state(today());
	let endDate = $state(today());
	let loading = $state(false);
	let error = $state('');

	let todayReport = $state<SalesReport | null>(null);
	let summary = $state<ReportSummary | null>(null);

	async function loadTodayReport() {
		try {
			const res = await api.reportToday();
			if (res.data) todayReport = res.data;
		} catch {}
	}

	async function loadSummary() {
		loading = true;
		error = '';
		try {
			const res = await api.reportSummary(startDate, endDate);
			if (res.data) summary = res.data;
		} catch (e: any) {
			error = e.message || 'Failed to load report';
		} finally {
			loading = false;
		}
	}

	function applyFilter() {
		loadSummary();
	}

	$effect(() => {
		loadTodayReport();
		loadSummary();
	});
</script>

<div class="space-y-6">
	<!-- Page header -->
	<div>
		<h1 class="text-2xl font-bold tracking-tight">Reports</h1>
		<p class="text-muted-foreground text-sm">Sales reports and analytics</p>
	</div>

	{#if error}
		<div class="bg-destructive/10 text-destructive rounded-md p-3 text-sm">{error}</div>
	{/if}

	<!-- Today's Summary Cards -->
	<div>
		<h2 class="mb-3 text-sm font-medium text-muted-foreground">Today's Overview</h2>
		<div class="grid gap-4 sm:grid-cols-3">
			<Card.Root>
				<Card.Header class="flex flex-row items-center justify-between pb-2">
					<Card.Title class="text-sm font-medium">Revenue Today</Card.Title>
					<DollarSignIcon class="text-muted-foreground size-4" />
				</Card.Header>
				<Card.Content>
					<p class="text-2xl font-bold">{formatRupiah(todayReport?.total_revenue ?? 0)}</p>
				</Card.Content>
			</Card.Root>

			<Card.Root>
				<Card.Header class="flex flex-row items-center justify-between pb-2">
					<Card.Title class="text-sm font-medium">Transactions Today</Card.Title>
					<ReceiptIcon class="text-muted-foreground size-4" />
				</Card.Header>
				<Card.Content>
					<p class="text-2xl font-bold">{todayReport?.total_transactions ?? 0}</p>
				</Card.Content>
			</Card.Root>

			<Card.Root>
				<Card.Header class="flex flex-row items-center justify-between pb-2">
					<Card.Title class="text-sm font-medium">Best Seller Today</Card.Title>
					<TrophyIcon class="text-muted-foreground size-4" />
				</Card.Header>
				<Card.Content>
					{#if todayReport?.best_selling_product}
						<p class="text-lg font-bold">{todayReport.best_selling_product.name}</p>
						<p class="text-muted-foreground text-sm">{todayReport.best_selling_product.qty_sold} sold</p>
					{:else}
						<p class="text-muted-foreground text-sm">No sales yet</p>
					{/if}
				</Card.Content>
			</Card.Root>
		</div>
	</div>

	<Separator />

	<!-- Date Range Filter -->
	<div>
		<h2 class="mb-3 flex items-center gap-2 text-sm font-medium text-muted-foreground">
			<CalendarIcon class="size-4" />
			Custom Range Report
		</h2>
		<div class="flex flex-wrap items-end gap-3">
			<div class="space-y-1">
				<Label class="text-xs">Start Date</Label>
				<Input type="date" bind:value={startDate} class="w-[160px]" />
			</div>
			<div class="space-y-1">
				<Label class="text-xs">End Date</Label>
				<Input type="date" bind:value={endDate} class="w-[160px]" />
			</div>
			<Button onclick={applyFilter} disabled={loading}>
				<BarChart3Icon class="mr-2 size-4" />
				{loading ? 'Loading...' : 'Generate Report'}
			</Button>
		</div>
	</div>

	{#if summary}
		<!-- Range Summary Cards -->
		<div class="grid gap-4 sm:grid-cols-3">
			<Card.Root>
				<Card.Header class="flex flex-row items-center justify-between pb-2">
					<Card.Title class="text-sm font-medium">Total Revenue</Card.Title>
					<DollarSignIcon class="text-muted-foreground size-4" />
				</Card.Header>
				<Card.Content>
					<p class="text-2xl font-bold">{formatRupiah(summary.total_revenue)}</p>
				</Card.Content>
			</Card.Root>

			<Card.Root>
				<Card.Header class="flex flex-row items-center justify-between pb-2">
					<Card.Title class="text-sm font-medium">Total Transactions</Card.Title>
					<ReceiptIcon class="text-muted-foreground size-4" />
				</Card.Header>
				<Card.Content>
					<p class="text-2xl font-bold">{summary.total_transactions}</p>
				</Card.Content>
			</Card.Root>

			<Card.Root>
				<Card.Header class="flex flex-row items-center justify-between pb-2">
					<Card.Title class="text-sm font-medium">Best Seller</Card.Title>
					<TrophyIcon class="text-muted-foreground size-4" />
				</Card.Header>
				<Card.Content>
					{#if summary.best_selling_product}
						<p class="text-lg font-bold">{summary.best_selling_product.name}</p>
						<p class="text-muted-foreground text-sm">{summary.best_selling_product.qty_sold} sold</p>
					{:else}
						<p class="text-muted-foreground text-sm">No sales in range</p>
					{/if}
				</Card.Content>
			</Card.Root>
		</div>

		<!-- Category Breakdown -->
		{#if summary.category_breakdown && summary.category_breakdown.length > 0}
			<Card.Root>
				<Card.Header>
					<Card.Title>Revenue by Category</Card.Title>
					<Card.Description>Breakdown of sales across product categories</Card.Description>
				</Card.Header>
				<Card.Content>
					<div class="rounded-md border">
						<Table.Root>
							<Table.Header>
								<Table.Row>
									<Table.Head>Category</Table.Head>
									<Table.Head class="text-right">Revenue</Table.Head>
									<Table.Head class="text-right">Transactions</Table.Head>
									<Table.Head class="text-right">Share</Table.Head>
								</Table.Row>
							</Table.Header>
							<Table.Body>
								{#each summary.category_breakdown as cat}
									<Table.Row>
										<Table.Cell class="font-medium">{cat.category_name || 'Uncategorized'}</Table.Cell>
										<Table.Cell class="text-right">{formatRupiah(cat.revenue)}</Table.Cell>
										<Table.Cell class="text-right">{cat.transactions}</Table.Cell>
										<Table.Cell class="text-right">
											{summary.total_revenue > 0
												? ((cat.revenue / summary.total_revenue) * 100).toFixed(1)
												: '0.0'}%
										</Table.Cell>
									</Table.Row>
								{/each}
							</Table.Body>
						</Table.Root>
					</div>
				</Card.Content>
			</Card.Root>
		{/if}
	{/if}
</div>
