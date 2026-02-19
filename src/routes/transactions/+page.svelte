<script lang="ts">
	import { api } from '$lib/api';
	import type { TransactionListItem, Transaction, PaginationMeta } from '$lib/types';
	import { formatRupiah, formatDate, today } from '$lib/utils';
	import { Button } from '$lib/components/ui/button/index.js';
	import { Input } from '$lib/components/ui/input/index.js';
	import { Label } from '$lib/components/ui/label/index.js';
	import { Badge } from '$lib/components/ui/badge/index.js';
	import { Separator } from '$lib/components/ui/separator/index.js';
	import * as Table from '$lib/components/ui/table/index.js';
	import * as Dialog from '$lib/components/ui/dialog/index.js';
	import * as AlertDialog from '$lib/components/ui/alert-dialog/index.js';
	import SearchIcon from '@lucide/svelte/icons/search';
	import EyeIcon from '@lucide/svelte/icons/eye';
	import XCircleIcon from '@lucide/svelte/icons/x-circle';
	import ChevronLeftIcon from '@lucide/svelte/icons/chevron-left';
	import ChevronRightIcon from '@lucide/svelte/icons/chevron-right';
	import ReceiptIcon from '@lucide/svelte/icons/receipt';

	let transactions = $state<TransactionListItem[]>([]);
	let meta = $state<PaginationMeta>({ page: 1, limit: 10, total: 0, total_pages: 0 });
	let currentPage = $state(1);
	let startDate = $state('');
	let endDate = $state(today());
	let loading = $state(false);
	let error = $state('');

	// Detail dialog
	let showDetail = $state(false);
	let detailTx = $state<Transaction | null>(null);
	let loadingDetail = $state(false);

	// Void dialog
	let voidTarget = $state<TransactionListItem | null>(null);
	let showVoidDialog = $state(false);

	async function loadTransactions() {
		loading = true;
		error = '';
		try {
			const params: { page?: number; limit?: number; start_date?: string; end_date?: string } = {
				page: currentPage,
				limit: 10
			};
			if (startDate) params.start_date = startDate;
			if (endDate) params.end_date = endDate;
			const res = await api.getTransactions(params);
			transactions = res.data;
			meta = res.meta;
		} catch (e: any) {
			error = e.message || 'Failed to load transactions';
		} finally {
			loading = false;
		}
	}

	async function viewDetail(tx: TransactionListItem) {
		loadingDetail = true;
		showDetail = true;
		try {
			const res = await api.getTransaction(tx.id);
			if (res.data) detailTx = res.data;
		} catch (e: any) {
			error = e.message || 'Failed to load transaction';
			showDetail = false;
		} finally {
			loadingDetail = false;
		}
	}

	function confirmVoid(tx: TransactionListItem) {
		voidTarget = tx;
		showVoidDialog = true;
	}

	async function handleVoid() {
		if (!voidTarget) return;
		error = '';
		try {
			await api.voidTransaction(voidTarget.id);
			showVoidDialog = false;
			voidTarget = null;
			loadTransactions();
		} catch (e: any) {
			error = e.message || 'Failed to void transaction';
		}
	}

	function applyFilter() {
		currentPage = 1;
		loadTransactions();
	}

	function goToPage(page: number) {
		currentPage = page;
		loadTransactions();
	}

	function statusVariant(status: string): 'default' | 'secondary' | 'destructive' | 'outline' {
		if (status === 'completed') return 'default';
		if (status === 'voided') return 'destructive';
		return 'secondary';
	}

	$effect(() => {
		loadTransactions();
	});
</script>

<div class="space-y-6">
	<!-- Page header -->
	<div>
		<h1 class="text-2xl font-bold tracking-tight">Transactions</h1>
		<p class="text-muted-foreground text-sm">View and manage transactions</p>
	</div>

	{#if error}
		<div class="bg-destructive/10 text-destructive rounded-md p-3 text-sm">{error}</div>
	{/if}

	<!-- Filters -->
	<div class="flex flex-wrap items-end gap-3">
		<div class="space-y-1">
			<Label class="text-xs">Start Date</Label>
			<Input type="date" bind:value={startDate} class="w-[160px]" />
		</div>
		<div class="space-y-1">
			<Label class="text-xs">End Date</Label>
			<Input type="date" bind:value={endDate} class="w-[160px]" />
		</div>
		<Button onclick={applyFilter}>
			<SearchIcon class="mr-2 size-4" />
			Filter
		</Button>
	</div>

	<!-- Table -->
	<div class="rounded-md border">
		<Table.Root>
			<Table.Header>
				<Table.Row>
					<Table.Head>ID</Table.Head>
					<Table.Head>Date</Table.Head>
					<Table.Head>Items</Table.Head>
					<Table.Head>Payment</Table.Head>
					<Table.Head class="text-right">Total</Table.Head>
					<Table.Head>Status</Table.Head>
					<Table.Head class="text-right">Actions</Table.Head>
				</Table.Row>
			</Table.Header>
			<Table.Body>
				{#if loading}
					<Table.Row>
						<Table.Cell colspan={7} class="text-muted-foreground h-24 text-center">Loading...</Table.Cell>
					</Table.Row>
				{:else if transactions.length === 0}
					<Table.Row>
						<Table.Cell colspan={7} class="text-muted-foreground h-24 text-center">No transactions found</Table.Cell>
					</Table.Row>
				{:else}
					{#each transactions as tx}
						<Table.Row>
							<Table.Cell class="font-mono text-sm">#{tx.id}</Table.Cell>
							<Table.Cell class="text-muted-foreground">{formatDate(tx.created_at)}</Table.Cell>
							<Table.Cell>{tx.item_count} item(s)</Table.Cell>
							<Table.Cell>
								<Badge variant="outline" class="capitalize">{tx.payment_method}</Badge>
							</Table.Cell>
							<Table.Cell class="text-right font-medium">{formatRupiah(tx.total_amount)}</Table.Cell>
							<Table.Cell>
								<Badge variant={statusVariant(tx.status)} class="capitalize">{tx.status}</Badge>
							</Table.Cell>
							<Table.Cell class="text-right">
								<div class="flex justify-end gap-1">
									<Button variant="ghost" size="sm" onclick={() => viewDetail(tx)}>
										<EyeIcon class="size-4" />
									</Button>
									{#if tx.status === 'completed'}
										<Button variant="ghost" size="sm" class="text-destructive hover:text-destructive" onclick={() => confirmVoid(tx)}>
											<XCircleIcon class="size-4" />
										</Button>
									{/if}
								</div>
							</Table.Cell>
						</Table.Row>
					{/each}
				{/if}
			</Table.Body>
		</Table.Root>
	</div>

	<!-- Pagination -->
	{#if meta.total_pages > 1}
		<div class="flex items-center justify-between">
			<p class="text-muted-foreground text-sm">
				Page {meta.page} of {meta.total_pages} ({meta.total} items)
			</p>
			<div class="flex items-center gap-1">
				<Button variant="outline" size="sm" disabled={currentPage <= 1} onclick={() => goToPage(currentPage - 1)}>
					<ChevronLeftIcon class="size-4" />
				</Button>
				{#each Array.from({ length: meta.total_pages }, (_, i) => i + 1) as pg}
					<Button variant={pg === currentPage ? 'default' : 'outline'} size="sm" onclick={() => goToPage(pg)}>
						{pg}
					</Button>
				{/each}
				<Button variant="outline" size="sm" disabled={currentPage >= meta.total_pages} onclick={() => goToPage(currentPage + 1)}>
					<ChevronRightIcon class="size-4" />
				</Button>
			</div>
		</div>
	{/if}
</div>

<!-- Transaction Detail Dialog -->
<Dialog.Root bind:open={showDetail}>
	<Dialog.Content class="sm:max-w-lg">
		<Dialog.Header>
			<Dialog.Title class="flex items-center gap-2">
				<ReceiptIcon class="size-5" />
				Transaction #{detailTx?.id}
			</Dialog.Title>
			<Dialog.Description>
				{#if detailTx}
					{formatDate(detailTx.created_at)} — <Badge variant={statusVariant(detailTx.status)} class="capitalize">{detailTx.status}</Badge>
				{/if}
			</Dialog.Description>
		</Dialog.Header>

		{#if loadingDetail}
			<div class="text-muted-foreground py-8 text-center">Loading...</div>
		{:else if detailTx}
			<div class="space-y-4">
				<!-- Items table -->
				<div class="rounded-md border">
					<Table.Root>
						<Table.Header>
							<Table.Row>
								<Table.Head>Product</Table.Head>
								<Table.Head class="text-right">Qty</Table.Head>
								<Table.Head class="text-right">Price</Table.Head>
								<Table.Head class="text-right">Subtotal</Table.Head>
							</Table.Row>
						</Table.Header>
						<Table.Body>
							{#each detailTx.details as item}
								<Table.Row>
									<Table.Cell class="font-medium">{item.product_name || `Product #${item.product_id}`}</Table.Cell>
									<Table.Cell class="text-right">{item.quantity}</Table.Cell>
									<Table.Cell class="text-right">{formatRupiah(item.unit_price)}</Table.Cell>
									<Table.Cell class="text-right">{formatRupiah(item.subtotal)}</Table.Cell>
								</Table.Row>
							{/each}
						</Table.Body>
					</Table.Root>
				</div>

				<Separator />

				<!-- Summary -->
				<div class="space-y-1 text-sm">
					<div class="flex justify-between">
						<span class="text-muted-foreground">Payment Method</span>
						<span class="capitalize">{detailTx.payment_method}</span>
					</div>
					{#if detailTx.discount > 0}
						<div class="flex justify-between">
							<span class="text-muted-foreground">Discount</span>
							<span class="text-destructive">-{formatRupiah(detailTx.discount)}</span>
						</div>
					{/if}
					{#if detailTx.notes}
						<div class="flex justify-between">
							<span class="text-muted-foreground">Notes</span>
							<span>{detailTx.notes}</span>
						</div>
					{/if}
					<Separator />
					<div class="flex justify-between text-base font-bold">
						<span>Total</span>
						<span>{formatRupiah(detailTx.total_amount)}</span>
					</div>
				</div>
			</div>
		{/if}
	</Dialog.Content>
</Dialog.Root>

<!-- Void Confirmation -->
<AlertDialog.Root bind:open={showVoidDialog}>
	<AlertDialog.Content>
		<AlertDialog.Header>
			<AlertDialog.Title>Void Transaction</AlertDialog.Title>
			<AlertDialog.Description>
				Are you sure you want to void transaction <strong>#{voidTarget?.id}</strong> ({formatRupiah(voidTarget?.total_amount ?? 0)})? This action cannot be undone.
			</AlertDialog.Description>
		</AlertDialog.Header>
		<AlertDialog.Footer>
			<AlertDialog.Cancel onclick={() => (showVoidDialog = false)}>Cancel</AlertDialog.Cancel>
			<AlertDialog.Action
				class="bg-destructive text-destructive-foreground hover:bg-destructive/90"
				onclick={handleVoid}
			>
				Void Transaction
			</AlertDialog.Action>
		</AlertDialog.Footer>
	</AlertDialog.Content>
</AlertDialog.Root>
