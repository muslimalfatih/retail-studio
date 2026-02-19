<script lang="ts">
	import { api } from '$lib/api';
	import type { Product, ProductInput, Category, PaginationMeta } from '$lib/types';
	import { formatRupiah } from '$lib/utils';
	import { Button } from '$lib/components/ui/button/index.js';
	import { Input } from '$lib/components/ui/input/index.js';
	import { Label } from '$lib/components/ui/label/index.js';
	import { Badge } from '$lib/components/ui/badge/index.js';
	import * as Table from '$lib/components/ui/table/index.js';
	import * as Dialog from '$lib/components/ui/dialog/index.js';
	import * as AlertDialog from '$lib/components/ui/alert-dialog/index.js';
	import * as Select from '$lib/components/ui/select/index.js';
	import PlusIcon from '@lucide/svelte/icons/plus';
	import SearchIcon from '@lucide/svelte/icons/search';
	import PencilIcon from '@lucide/svelte/icons/pencil';
	import TrashIcon from '@lucide/svelte/icons/trash';
	import ChevronLeftIcon from '@lucide/svelte/icons/chevron-left';
	import ChevronRightIcon from '@lucide/svelte/icons/chevron-right';

	let products = $state<Product[]>([]);
	let categories = $state<Category[]>([]);
	let meta = $state<PaginationMeta>({ page: 1, limit: 10, total: 0, total_pages: 0 });
	let search = $state('');
	let filterCategory = $state<string>('all');
	let currentPage = $state(1);
	let loading = $state(false);
	let error = $state('');

	// Dialog state
	let showDialog = $state(false);
	let editing = $state<Product | null>(null);
	let form = $state<ProductInput>({ name: '', price: 0, stock: 0, sku: '', unit: 'pcs', is_active: true, category_id: null });

	// Delete state
	let deleteTarget = $state<Product | null>(null);
	let showDeleteDialog = $state(false);

	let searchTimeout: ReturnType<typeof setTimeout>;

	async function loadCategories() {
		try {
			const res = await api.getCategories();
			if (res.data) categories = res.data;
		} catch {}
	}

	async function loadProducts() {
		loading = true;
		error = '';
		try {
			const params: { search?: string; category_id?: number; page?: number; limit?: number } = {
				page: currentPage,
				limit: 10
			};
			if (search) params.search = search;
			if (filterCategory && filterCategory !== 'all') params.category_id = Number(filterCategory);
			const res = await api.getProducts(params);
			products = res.data;
			meta = res.meta;
		} catch (e: any) {
			error = e.message || 'Failed to load products';
		} finally {
			loading = false;
		}
	}

	function onSearchInput() {
		clearTimeout(searchTimeout);
		searchTimeout = setTimeout(() => {
			currentPage = 1;
			loadProducts();
		}, 300);
	}

	function onCategoryFilter(value: string | undefined) {
		filterCategory = value || 'all';
		currentPage = 1;
		loadProducts();
	}

	function openCreate() {
		editing = null;
		form = { name: '', price: 0, stock: 0, sku: '', unit: 'pcs', is_active: true, category_id: null };
		showDialog = true;
	}

	function openEdit(p: Product) {
		editing = p;
		form = {
			name: p.name,
			price: p.price,
			stock: p.stock,
			sku: p.sku || '',
			unit: p.unit || 'pcs',
			is_active: p.is_active,
			category_id: p.category_id
		};
		showDialog = true;
	}

	async function handleSave() {
		error = '';
		try {
			if (editing) {
				await api.updateProduct(editing.id, form);
			} else {
				await api.createProduct(form);
			}
			showDialog = false;
			loadProducts();
		} catch (e: any) {
			error = e.message || 'Failed to save product';
		}
	}

	function confirmDelete(p: Product) {
		deleteTarget = p;
		showDeleteDialog = true;
	}

	async function handleDelete() {
		if (!deleteTarget) return;
		error = '';
		try {
			await api.deleteProduct(deleteTarget.id);
			showDeleteDialog = false;
			deleteTarget = null;
			loadProducts();
		} catch (e: any) {
			error = e.message || 'Failed to delete product';
		}
	}

	function goToPage(page: number) {
		currentPage = page;
		loadProducts();
	}

	$effect(() => {
		loadCategories();
		loadProducts();
	});
</script>

<div class="space-y-6">
	<!-- Page header -->
	<div class="flex items-center justify-between">
		<div>
			<h1 class="text-2xl font-bold tracking-tight">Products</h1>
			<p class="text-muted-foreground text-sm">Manage your product catalog</p>
		</div>
		<Button onclick={openCreate}>
			<PlusIcon class="mr-2 size-4" />
			Add Product
		</Button>
	</div>

	{#if error}
		<div class="bg-destructive/10 text-destructive rounded-md p-3 text-sm">{error}</div>
	{/if}

	<!-- Filters -->
	<div class="flex flex-wrap items-center gap-3">
		<div class="relative flex-1 min-w-[200px] max-w-sm">
			<SearchIcon class="text-muted-foreground absolute left-3 top-1/2 -translate-y-1/2 size-4" />
			<Input
				type="text"
				placeholder="Search products..."
				class="pl-9"
				bind:value={search}
				oninput={onSearchInput}
			/>
		</div>
		<Select.Root type="single" value={filterCategory} onValueChange={onCategoryFilter}>
			<Select.Trigger class="w-[180px]">
				{#if filterCategory && filterCategory !== 'all'}
					{categories.find(c => String(c.id) === filterCategory)?.name || 'Category'}
				{:else}
					All Categories
				{/if}
			</Select.Trigger>
			<Select.Content>
				<Select.Item value="all" label="All Categories" />
				{#each categories as cat}
					<Select.Item value={String(cat.id)} label={cat.name} />
				{/each}
			</Select.Content>
		</Select.Root>
	</div>

	<!-- Table -->
	<div class="rounded-md border">
		<Table.Root>
			<Table.Header>
				<Table.Row>
					<Table.Head>Name</Table.Head>
					<Table.Head>SKU</Table.Head>
					<Table.Head>Category</Table.Head>
					<Table.Head class="text-right">Price</Table.Head>
					<Table.Head class="text-right">Stock</Table.Head>
					<Table.Head>Status</Table.Head>
					<Table.Head class="text-right">Actions</Table.Head>
				</Table.Row>
			</Table.Header>
			<Table.Body>
				{#if loading}
					<Table.Row>
						<Table.Cell colspan={7} class="text-muted-foreground h-24 text-center">Loading...</Table.Cell>
					</Table.Row>
				{:else if products.length === 0}
					<Table.Row>
						<Table.Cell colspan={7} class="text-muted-foreground h-24 text-center">No products found</Table.Cell>
					</Table.Row>
				{:else}
					{#each products as p}
						<Table.Row>
							<Table.Cell class="font-medium">{p.name}</Table.Cell>
							<Table.Cell class="text-muted-foreground">{p.sku || '-'}</Table.Cell>
							<Table.Cell>{p.category_name || '-'}</Table.Cell>
							<Table.Cell class="text-right">{formatRupiah(p.price)}</Table.Cell>
							<Table.Cell class="text-right">
								<span class={p.stock <= 5 ? 'text-amber-600 font-medium' : ''}>
									{p.stock} {p.unit || 'pcs'}
								</span>
							</Table.Cell>
							<Table.Cell>
								<Badge variant={p.is_active ? 'default' : 'secondary'}>
									{p.is_active ? 'Active' : 'Inactive'}
								</Badge>
							</Table.Cell>
							<Table.Cell class="text-right">
								<div class="flex justify-end gap-1">
									<Button variant="ghost" size="sm" onclick={() => openEdit(p)}>
										<PencilIcon class="size-4" />
									</Button>
									<Button variant="ghost" size="sm" class="text-destructive hover:text-destructive" onclick={() => confirmDelete(p)}>
										<TrashIcon class="size-4" />
									</Button>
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
					<Button
						variant={pg === currentPage ? 'default' : 'outline'}
						size="sm"
						onclick={() => goToPage(pg)}
					>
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

<!-- Create/Edit Dialog -->
<Dialog.Root bind:open={showDialog}>
	<Dialog.Content class="sm:max-w-lg">
		<Dialog.Header>
			<Dialog.Title>{editing ? 'Edit Product' : 'Add Product'}</Dialog.Title>
			<Dialog.Description>
				{editing ? 'Update the product details below.' : 'Fill in the details to add a new product.'}
			</Dialog.Description>
		</Dialog.Header>

		<form onsubmit={(e) => { e.preventDefault(); handleSave(); }} class="space-y-4">
			<div class="grid gap-4 sm:grid-cols-2">
				<div class="space-y-2 sm:col-span-2">
					<Label for="name">Name</Label>
					<Input id="name" bind:value={form.name} placeholder="Product name" required />
				</div>

				<div class="space-y-2">
					<Label for="price">Price</Label>
					<Input id="price" type="number" bind:value={form.price} min={0} required />
				</div>

				<div class="space-y-2">
					<Label for="stock">Stock</Label>
					<Input id="stock" type="number" bind:value={form.stock} min={0} required />
				</div>

				<div class="space-y-2">
					<Label for="sku">SKU</Label>
					<Input id="sku" bind:value={form.sku} placeholder="Optional" />
				</div>

				<div class="space-y-2">
					<Label for="unit">Unit</Label>
					<Input id="unit" bind:value={form.unit} placeholder="pcs" />
				</div>

				<div class="space-y-2">
					<Label>Category</Label>
					<Select.Root
						type="single"
						value={form.category_id ? String(form.category_id) : undefined}
						onValueChange={(v) => { form.category_id = v ? Number(v) : null; }}
					>
						<Select.Trigger class="w-full">
							{#if form.category_id}
								{categories.find(c => c.id === form.category_id)?.name || 'Select'}
							{:else}
								Select category
							{/if}
						</Select.Trigger>
						<Select.Content>
							{#each categories as cat}
								<Select.Item value={String(cat.id)} label={cat.name} />
							{/each}
						</Select.Content>
					</Select.Root>
				</div>

				<div class="flex items-center gap-2 pt-6">
					<input type="checkbox" id="is_active" bind:checked={form.is_active} class="size-4 rounded border" />
					<Label for="is_active">Active</Label>
				</div>
			</div>

			<Dialog.Footer>
				<Button variant="outline" type="button" onclick={() => (showDialog = false)}>Cancel</Button>
				<Button type="submit">{editing ? 'Update' : 'Create'}</Button>
			</Dialog.Footer>
		</form>
	</Dialog.Content>
</Dialog.Root>

<!-- Delete Confirmation -->
<AlertDialog.Root bind:open={showDeleteDialog}>
	<AlertDialog.Content>
		<AlertDialog.Header>
			<AlertDialog.Title>Delete Product</AlertDialog.Title>
			<AlertDialog.Description>
				Are you sure you want to delete <strong>{deleteTarget?.name}</strong>? This action cannot be undone.
			</AlertDialog.Description>
		</AlertDialog.Header>
		<AlertDialog.Footer>
			<AlertDialog.Cancel onclick={() => (showDeleteDialog = false)}>Cancel</AlertDialog.Cancel>
			<AlertDialog.Action
				class="bg-destructive text-destructive-foreground hover:bg-destructive/90"
				onclick={handleDelete}
			>
				Delete
			</AlertDialog.Action>
		</AlertDialog.Footer>
	</AlertDialog.Content>
</AlertDialog.Root>
