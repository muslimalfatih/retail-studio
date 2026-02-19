<script lang="ts">
	import { api } from '$lib/api';
	import type { Category, CategoryInput } from '$lib/types';
	import { formatDate } from '$lib/utils';
	import { Button } from '$lib/components/ui/button/index.js';
	import { Input } from '$lib/components/ui/input/index.js';
	import { Label } from '$lib/components/ui/label/index.js';
	import * as Table from '$lib/components/ui/table/index.js';
	import * as Dialog from '$lib/components/ui/dialog/index.js';
	import * as AlertDialog from '$lib/components/ui/alert-dialog/index.js';
	import PlusIcon from '@lucide/svelte/icons/plus';
	import PencilIcon from '@lucide/svelte/icons/pencil';
	import TrashIcon from '@lucide/svelte/icons/trash';

	let categories = $state<Category[]>([]);
	let loading = $state(false);
	let error = $state('');

	// Dialog state
	let showDialog = $state(false);
	let editing = $state<Category | null>(null);
	let form = $state<CategoryInput>({ name: '', description: '' });

	// Delete state
	let deleteTarget = $state<Category | null>(null);
	let showDeleteDialog = $state(false);

	async function loadCategories() {
		loading = true;
		error = '';
		try {
			const res = await api.getCategories();
			if (res.data) categories = res.data;
		} catch (e: any) {
			error = e.message || 'Failed to load categories';
		} finally {
			loading = false;
		}
	}

	function openCreate() {
		editing = null;
		form = { name: '', description: '' };
		showDialog = true;
	}

	function openEdit(cat: Category) {
		editing = cat;
		form = { name: cat.name, description: cat.description };
		showDialog = true;
	}

	async function handleSave() {
		error = '';
		try {
			if (editing) {
				await api.updateCategory(editing.id, form);
			} else {
				await api.createCategory(form);
			}
			showDialog = false;
			loadCategories();
		} catch (e: any) {
			error = e.message || 'Failed to save category';
		}
	}

	function confirmDelete(cat: Category) {
		deleteTarget = cat;
		showDeleteDialog = true;
	}

	async function handleDelete() {
		if (!deleteTarget) return;
		error = '';
		try {
			await api.deleteCategory(deleteTarget.id);
			showDeleteDialog = false;
			deleteTarget = null;
			loadCategories();
		} catch (e: any) {
			error = e.message || 'Failed to delete category';
		}
	}

	$effect(() => {
		loadCategories();
	});
</script>

<div class="space-y-6">
	<!-- Page header -->
	<div class="flex items-center justify-between">
		<div>
			<h1 class="text-2xl font-bold tracking-tight">Categories</h1>
			<p class="text-muted-foreground text-sm">Manage product categories</p>
		</div>
		<Button onclick={openCreate}>
			<PlusIcon class="mr-2 size-4" />
			Add Category
		</Button>
	</div>

	{#if error}
		<div class="bg-destructive/10 text-destructive rounded-md p-3 text-sm">{error}</div>
	{/if}

	<!-- Table -->
	<div class="rounded-md border">
		<Table.Root>
			<Table.Header>
				<Table.Row>
					<Table.Head>Name</Table.Head>
					<Table.Head>Description</Table.Head>
					<Table.Head>Created</Table.Head>
					<Table.Head class="text-right">Actions</Table.Head>
				</Table.Row>
			</Table.Header>
			<Table.Body>
				{#if loading}
					<Table.Row>
						<Table.Cell colspan={4} class="text-muted-foreground h-24 text-center">Loading...</Table.Cell>
					</Table.Row>
				{:else if categories.length === 0}
					<Table.Row>
						<Table.Cell colspan={4} class="text-muted-foreground h-24 text-center">No categories found</Table.Cell>
					</Table.Row>
				{:else}
					{#each categories as cat}
						<Table.Row>
							<Table.Cell class="font-medium">{cat.name}</Table.Cell>
							<Table.Cell class="text-muted-foreground max-w-[300px] truncate">{cat.description || '-'}</Table.Cell>
							<Table.Cell class="text-muted-foreground">{formatDate(cat.created_at)}</Table.Cell>
							<Table.Cell class="text-right">
								<div class="flex justify-end gap-1">
									<Button variant="ghost" size="sm" onclick={() => openEdit(cat)}>
										<PencilIcon class="size-4" />
									</Button>
									<Button variant="ghost" size="sm" class="text-destructive hover:text-destructive" onclick={() => confirmDelete(cat)}>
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
</div>

<!-- Create/Edit Dialog -->
<Dialog.Root bind:open={showDialog}>
	<Dialog.Content class="sm:max-w-md">
		<Dialog.Header>
			<Dialog.Title>{editing ? 'Edit Category' : 'Add Category'}</Dialog.Title>
			<Dialog.Description>
				{editing ? 'Update the category details below.' : 'Fill in the details to add a new category.'}
			</Dialog.Description>
		</Dialog.Header>

		<form onsubmit={(e) => { e.preventDefault(); handleSave(); }} class="space-y-4">
			<div class="space-y-2">
				<Label for="name">Name</Label>
				<Input id="name" bind:value={form.name} placeholder="Category name" required />
			</div>

			<div class="space-y-2">
				<Label for="description">Description</Label>
				<Input id="description" bind:value={form.description} placeholder="Optional description" />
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
			<AlertDialog.Title>Delete Category</AlertDialog.Title>
			<AlertDialog.Description>
				Are you sure you want to delete <strong>{deleteTarget?.name}</strong>? Products in this category will become uncategorized.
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
