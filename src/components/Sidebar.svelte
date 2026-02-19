<script lang="ts">
	import { page } from '$app/state';
	import { auth } from '$lib/stores/auth.svelte';
	import { cn } from '$lib/utils';
	import { Button } from '$lib/components/ui/button/index.js';
	import { Separator } from '$lib/components/ui/separator/index.js';
	import LayoutDashboardIcon from '@lucide/svelte/icons/layout-dashboard';
	import ShoppingCartIcon from '@lucide/svelte/icons/shopping-cart';
	import PackageIcon from '@lucide/svelte/icons/package';
	import TagIcon from '@lucide/svelte/icons/tag';
	import ReceiptIcon from '@lucide/svelte/icons/receipt';
	import BarChart3Icon from '@lucide/svelte/icons/bar-chart-3';
	import UsersIcon from '@lucide/svelte/icons/users';

const links = [
{ to: '/dashboard', label: 'Dashboard', icon: LayoutDashboardIcon },
		{ to: '/pos', label: 'POS', icon: ShoppingCartIcon },
		{ to: '/products', label: 'Products', icon: PackageIcon },
		{ to: '/categories', label: 'Categories', icon: TagIcon },
		{ to: '/transactions', label: 'Transactions', icon: ReceiptIcon },
		{ to: '/reports', label: 'Reports', icon: BarChart3Icon }
	];

	const ownerLinks = [{ to: '/users', label: 'Users', icon: UsersIcon }];
</script>

<aside class="flex w-56 flex-col border-r bg-sidebar">
	<div class="flex h-14 items-center border-b px-4">
		<span class="text-lg font-bold text-primary">Retail Studio</span>
	</div>

	<nav class="flex-1 space-y-1 px-2 py-3">
		{#each links as link (link.to)}
			<a
				href={link.to}
				class={cn(
					'flex items-center gap-3 rounded-md px-3 py-2 text-sm font-medium transition-colors',
					page.url.pathname === link.to
						? 'bg-sidebar-accent text-sidebar-accent-foreground'
						: 'text-sidebar-foreground hover:bg-sidebar-accent hover:text-sidebar-accent-foreground'
				)}
			>
				<link.icon class="size-4" />
				{link.label}
			</a>
		{/each}

		{#if auth.isOwner}
			<Separator class="my-2" />
			<p class="px-3 py-1 text-xs font-semibold uppercase tracking-wider text-muted-foreground">Admin</p>
			{#each ownerLinks as link (link.to)}
				<a
					href={link.to}
					class={cn(
						'flex items-center gap-3 rounded-md px-3 py-2 text-sm font-medium transition-colors',
						page.url.pathname === link.to
							? 'bg-sidebar-accent text-sidebar-accent-foreground'
							: 'text-sidebar-foreground hover:bg-sidebar-accent hover:text-sidebar-accent-foreground'
					)}
				>
					<link.icon class="size-4" />
					{link.label}
				</a>
			{/each}
		{/if}
	</nav>
</aside>
