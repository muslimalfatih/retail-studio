<script lang="ts">
	import { api } from '$lib/api';
	import { auth } from '$lib/stores/auth.svelte';
	import type { User, UserInput } from '$lib/types';
	import { formatDate } from '$lib/utils';
	import { goto } from '$app/navigation';
	import { Button } from '$lib/components/ui/button/index.js';
	import { Input } from '$lib/components/ui/input/index.js';
	import { Label } from '$lib/components/ui/label/index.js';
	import { Badge } from '$lib/components/ui/badge/index.js';
	import * as Table from '$lib/components/ui/table/index.js';
	import * as Dialog from '$lib/components/ui/dialog/index.js';
	import * as AlertDialog from '$lib/components/ui/alert-dialog/index.js';
	import * as Select from '$lib/components/ui/select/index.js';
	import PlusIcon from '@lucide/svelte/icons/plus';
	import PencilIcon from '@lucide/svelte/icons/pencil';
	import TrashIcon from '@lucide/svelte/icons/trash';
	import UsersIcon from '@lucide/svelte/icons/users';

	let users = $state<User[]>([]);
	let loading = $state(false);
	let error = $state('');

	// Dialog state
	let showDialog = $state(false);
	let editing = $state<User | null>(null);
	let form = $state<UserInput & { password: string }>({ name: '', email: '', password: '', role: 'cashier' });
	let saving = $state(false);
	let formError = $state('');

	// Delete state
	let deleteTarget = $state<User | null>(null);
	let showDeleteDialog = $state(false);

	$effect(() => {
		if (!auth.isOwner) {
			goto('/');
			return;
		}
		loadUsers();
	});

	async function loadUsers() {
		loading = true;
		error = '';
		try {
			const res = await api.getUsers();
			if (res.data) users = res.data;
		} catch (e: any) {
			error = e.message || 'Failed to load users';
		} finally {
			loading = false;
		}
	}

	function openCreate() {
		editing = null;
		form = { name: '', email: '', password: '', role: 'cashier' };
		formError = '';
		showDialog = true;
	}

	function openEdit(user: User) {
		editing = user;
		form = { name: user.name, email: user.email, password: '', role: user.role as 'owner' | 'cashier' };
		formError = '';
		showDialog = true;
	}

	async function handleSave() {
		formError = '';
		saving = true;
		try {
			if (editing) {
				await api.updateUser(editing.id, form);
			} else {
				await api.register(form);
			}
			showDialog = false;
			loadUsers();
		} catch (e: any) {
			formError = e.message || 'Failed to save user';
		} finally {
			saving = false;
		}
	}

	function confirmDelete(user: User) {
		deleteTarget = user;
		showDeleteDialog = true;
	}

	async function handleDelete() {
		if (!deleteTarget) return;
		error = '';
		try {
			await api.deleteUser(deleteTarget.id);
			showDeleteDialog = false;
			deleteTarget = null;
			loadUsers();
		} catch (e: any) {
			error = e.message || 'Failed to delete user';
		}
	}

	function roleVariant(role: string): 'default' | 'secondary' {
		return role === 'owner' ? 'default' : 'secondary';
	}
</script>

<svelte:head>
	<title>Users — Retail Studio</title>
</svelte:head>

<div class="space-y-6">
	<!-- Page header -->
	<div class="flex items-center justify-between">
		<div>
			<h1 class="text-2xl font-bold tracking-tight">Users</h1>
			<p class="text-muted-foreground text-sm">Manage staff accounts</p>
		</div>
		<Button onclick={openCreate}>
			<PlusIcon class="mr-2 size-4" />
			Add User
		</Button>
	</div>

	{#if error}
		<div class="bg-destructive/10 text-destructive rounded-md p-3 text-sm">{error}</div>
	{/if}

	<!-- Table -->
	<div class="rounded-lg border bg-card">
		<Table.Root>
			<Table.Header>
				<Table.Row>
					<Table.Head>Name</Table.Head>
					<Table.Head>Email</Table.Head>
					<Table.Head>Role</Table.Head>
					<Table.Head>Status</Table.Head>
					<Table.Head>Created</Table.Head>
					<Table.Head class="w-25">Actions</Table.Head>
				</Table.Row>
			</Table.Header>
			<Table.Body>
				{#if loading}
					<Table.Row>
						<Table.Cell colspan={6} class="text-muted-foreground py-10 text-center">
							Loading users...
						</Table.Cell>
					</Table.Row>
				{:else if users.length === 0}
					<Table.Row>
						<Table.Cell colspan={6} class="py-10 text-center">
							<div class="flex flex-col items-center gap-2">
								<UsersIcon class="text-muted-foreground size-8" />
								<p class="text-muted-foreground text-sm">No users found</p>
							</div>
						</Table.Cell>
					</Table.Row>
				{:else}
					{#each users as user (user.id)}
						<Table.Row>
							<Table.Cell class="font-medium">{user.name}</Table.Cell>
							<Table.Cell class="text-muted-foreground">{user.email}</Table.Cell>
							<Table.Cell>
								<Badge variant={roleVariant(user.role)}>
									{user.role}
								</Badge>
							</Table.Cell>
							<Table.Cell>
								{#if user.is_active}
									<Badge variant="outline" class="border-emerald-500 text-emerald-600">Active</Badge>
								{:else}
									<Badge variant="outline" class="border-destructive text-destructive">Inactive</Badge>
								{/if}
							</Table.Cell>
							<Table.Cell class="text-muted-foreground text-sm">{formatDate(user.created_at)}</Table.Cell>
							<Table.Cell>
								<div class="flex items-center gap-1">
									<Button
										variant="ghost"
										size="icon"
										onclick={() => openEdit(user)}
										disabled={user.id === auth.user?.id}
										title={user.id === auth.user?.id ? "Can't edit your own account here" : 'Edit'}
									>
										<PencilIcon class="size-4" />
									</Button>
									<Button
										variant="ghost"
										size="icon"
										class="text-destructive hover:text-destructive"
										onclick={() => confirmDelete(user)}
										disabled={user.id === auth.user?.id}
										title={user.id === auth.user?.id ? "Can't delete your own account" : 'Delete'}
									>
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

<!-- Create / Edit Dialog -->
<Dialog.Root bind:open={showDialog}>
	<Dialog.Content class="sm:max-w-md">
		<Dialog.Header>
			<Dialog.Title>{editing ? 'Edit User' : 'Add User'}</Dialog.Title>
			<Dialog.Description>
				{editing ? 'Update user details. Leave password blank to keep unchanged... but the server requires it.' : 'Create a new staff account.'}
			</Dialog.Description>
		</Dialog.Header>

		<div class="space-y-4 py-2">
			{#if formError}
				<div class="bg-destructive/10 text-destructive rounded-md p-3 text-sm">{formError}</div>
			{/if}

			<div class="space-y-1.5">
				<Label for="name">Name</Label>
				<Input id="name" bind:value={form.name} placeholder="Full name" />
			</div>

			<div class="space-y-1.5">
				<Label for="email">Email</Label>
				<Input id="email" type="email" bind:value={form.email} placeholder="user@example.com" />
			</div>

			<div class="space-y-1.5">
				<Label for="password">
					{editing ? 'New Password' : 'Password'}
				</Label>
				<Input
					id="password"
					type="password"
					bind:value={form.password}
					placeholder={editing ? 'Enter new password (required)' : 'Min. 6 characters'}
				/>
			</div>

			<div class="space-y-1.5">
				<Label for="role">Role</Label>
				<Select.Root type="single" value={form.role} onValueChange={(v) => { if (v) form.role = v as 'owner' | 'cashier'; }}>
					<Select.Trigger id="role" class="w-full">
						{form.role === 'owner' ? 'Owner' : 'Cashier'}
					</Select.Trigger>
					<Select.Content>
						<Select.Item value="cashier" label="Cashier" />
						<Select.Item value="owner" label="Owner" />
					</Select.Content>
				</Select.Root>
			</div>
		</div>

		<Dialog.Footer>
			<Button variant="outline" onclick={() => (showDialog = false)}>Cancel</Button>
			<Button onclick={handleSave} disabled={saving}>
				{saving ? 'Saving...' : editing ? 'Update' : 'Create'}
			</Button>
		</Dialog.Footer>
	</Dialog.Content>
</Dialog.Root>

<!-- Delete Confirmation -->
<AlertDialog.Root bind:open={showDeleteDialog}>
	<AlertDialog.Content>
		<AlertDialog.Header>
			<AlertDialog.Title>Delete User</AlertDialog.Title>
			<AlertDialog.Description>
				Are you sure you want to delete <strong>{deleteTarget?.name}</strong>? This action cannot be undone.
			</AlertDialog.Description>
		</AlertDialog.Header>
		<AlertDialog.Footer>
			<AlertDialog.Cancel onclick={() => (showDeleteDialog = false)}>Cancel</AlertDialog.Cancel>
			<AlertDialog.Action onclick={handleDelete} class="bg-destructive text-destructive-foreground hover:bg-destructive/90">
				Delete
			</AlertDialog.Action>
		</AlertDialog.Footer>
	</AlertDialog.Content>
</AlertDialog.Root>
