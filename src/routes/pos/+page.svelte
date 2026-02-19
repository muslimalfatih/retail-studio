<script lang="ts">
	import { api } from '$lib/api';
	import type { Product, CartItem, Category } from '$lib/types';
	import { formatRupiah } from '$lib/utils';
	import { Button } from '$lib/components/ui/button/index.js';
	import { Input } from '$lib/components/ui/input/index.js';
	import { Label } from '$lib/components/ui/label/index.js';
	import { Badge } from '$lib/components/ui/badge/index.js';
	import { Separator } from '$lib/components/ui/separator/index.js';
	import * as Card from '$lib/components/ui/card/index.js';
	import * as Select from '$lib/components/ui/select/index.js';
	import * as AlertDialog from '$lib/components/ui/alert-dialog/index.js';
	import SearchIcon from '@lucide/svelte/icons/search';
	import PlusIcon from '@lucide/svelte/icons/plus';
	import MinusIcon from '@lucide/svelte/icons/minus';
	import TrashIcon from '@lucide/svelte/icons/trash';
	import ShoppingCartIcon from '@lucide/svelte/icons/shopping-cart';
	import CreditCardIcon from '@lucide/svelte/icons/credit-card';
	import BanknoteIcon from '@lucide/svelte/icons/banknote';

	let products = $state<Product[]>([]);
	let categories = $state<Category[]>([]);
	let cart = $state<CartItem[]>([]);
	let search = $state('');
	let filterCategory = $state<string>('all');
	let paymentMethod = $state<string>('cash');
	let discount = $state(0);
	let notes = $state('');
	let loading = $state(false);
	let error = $state('');
	let checkoutSuccess = $state(false);
	let showCheckoutDialog = $state(false);

	let searchTimeout: ReturnType<typeof setTimeout>;

	let cartTotal = $derived(cart.reduce((sum, item) => sum + item.product.price * item.quantity, 0));
	let cartFinal = $derived(Math.max(0, cartTotal - discount));

	async function loadCategories() {
		try {
			const res = await api.getCategories();
			if (res.data) categories = res.data;
		} catch {}
	}

	async function loadProducts() {
		loading = true;
		try {
			const params: { search?: string; category_id?: number; limit?: number } = { limit: 100 };
			if (search) params.search = search;
			if (filterCategory && filterCategory !== 'all') params.category_id = Number(filterCategory);
			const res = await api.getProducts(params);
			products = res.data.filter((p) => p.is_active);
		} catch (e: any) {
			error = e.message || 'Failed to load products';
		} finally {
			loading = false;
		}
	}

	function onSearchInput() {
		clearTimeout(searchTimeout);
		searchTimeout = setTimeout(loadProducts, 300);
	}

	function onCategoryFilter(value: string | undefined) {
		filterCategory = value || 'all';
		loadProducts();
	}

	function addToCart(product: Product) {
		const existing = cart.find((c) => c.product.id === product.id);
		if (existing) {
			if (existing.quantity < product.stock) {
				existing.quantity++;
				cart = [...cart];
			}
		} else {
			cart = [...cart, { product, quantity: 1 }];
		}
	}

	function updateQuantity(productId: number, delta: number) {
		const item = cart.find((c) => c.product.id === productId);
		if (!item) return;
		const newQty = item.quantity + delta;
		if (newQty <= 0) {
			cart = cart.filter((c) => c.product.id !== productId);
		} else if (newQty <= item.product.stock) {
			item.quantity = newQty;
			cart = [...cart];
		}
	}

	function removeFromCart(productId: number) {
		cart = cart.filter((c) => c.product.id !== productId);
	}

	function clearCart() {
		cart = [];
		discount = 0;
		notes = '';
	}

	function confirmCheckout() {
		if (cart.length === 0) return;
		showCheckoutDialog = true;
	}

	async function handleCheckout() {
		error = '';
		try {
			await api.checkout({
				items: cart.map((c) => ({ product_id: c.product.id, quantity: c.quantity })),
				payment_method: paymentMethod,
				discount,
				notes
			});
			checkoutSuccess = true;
			showCheckoutDialog = false;
			clearCart();
			loadProducts();
			setTimeout(() => (checkoutSuccess = false), 3000);
		} catch (e: any) {
			error = e.message || 'Checkout failed';
			showCheckoutDialog = false;
		}
	}

	$effect(() => {
		loadCategories();
		loadProducts();
	});
</script>

<div class="flex h-[calc(100vh-4rem)] gap-6">
	<!-- Product Grid -->
	<div class="flex flex-1 flex-col space-y-4 overflow-hidden">
		<div>
			<h1 class="text-2xl font-bold tracking-tight">Point of Sale</h1>
			<p class="text-muted-foreground text-sm">Select products to add to cart</p>
		</div>

		{#if error}
			<div class="bg-destructive/10 text-destructive rounded-md p-3 text-sm">{error}</div>
		{/if}

		{#if checkoutSuccess}
			<div class="rounded-md bg-emerald-50 p-3 text-sm text-emerald-700 dark:bg-emerald-950/30 dark:text-emerald-400">
				Transaction completed successfully!
			</div>
		{/if}

		<!-- Filters -->
		<div class="flex items-center gap-3">
			<div class="relative flex-1">
				<SearchIcon class="text-muted-foreground absolute left-3 top-1/2 -translate-y-1/2 size-4" />
				<Input type="text" placeholder="Search products..." class="pl-9" bind:value={search} oninput={onSearchInput} />
			</div>
			<Select.Root type="single" value={filterCategory} onValueChange={onCategoryFilter}>
				<Select.Trigger class="w-[160px]">
					{#if filterCategory && filterCategory !== 'all'}
						{categories.find((c) => String(c.id) === filterCategory)?.name || 'Category'}
					{:else}
						All
					{/if}
				</Select.Trigger>
				<Select.Content>
					<Select.Item value="all" label="All" />
					{#each categories as cat}
						<Select.Item value={String(cat.id)} label={cat.name} />
					{/each}
				</Select.Content>
			</Select.Root>
		</div>

		<!-- Products grid -->
		<div class="flex-1 overflow-y-auto pr-1">
			{#if loading}
				<div class="text-muted-foreground flex h-32 items-center justify-center">Loading products...</div>
			{:else if products.length === 0}
				<div class="text-muted-foreground flex h-32 items-center justify-center">No products found</div>
			{:else}
				<div class="grid grid-cols-2 gap-3 lg:grid-cols-3 xl:grid-cols-4">
					{#each products as product}
						{@const inCart = cart.find((c) => c.product.id === product.id)}
						<button
							class="hover:border-primary/50 group rounded-lg border bg-card p-3 text-left transition-colors"
							class:border-primary={!!inCart}
							class:opacity-50={product.stock === 0}
							disabled={product.stock === 0}
							onclick={() => addToCart(product)}
						>
							<p class="truncate text-sm font-medium">{product.name}</p>
							<p class="text-primary mt-1 text-sm font-semibold">{formatRupiah(product.price)}</p>
							<div class="mt-2 flex items-center justify-between">
								<span class="text-muted-foreground text-xs">Stock: {product.stock}</span>
								{#if inCart}
									<Badge variant="default" class="text-xs">{inCart.quantity}x</Badge>
								{/if}
							</div>
						</button>
					{/each}
				</div>
			{/if}
		</div>
	</div>

	<!-- Cart Sidebar -->
	<Card.Root class="flex w-[360px] shrink-0 flex-col">
		<Card.Header class="pb-3">
			<Card.Title class="flex items-center gap-2">
				<ShoppingCartIcon class="size-5" />
				Cart
				{#if cart.length > 0}
					<Badge variant="secondary">{cart.length}</Badge>
				{/if}
			</Card.Title>
		</Card.Header>

		<Card.Content class="flex flex-1 flex-col gap-4 overflow-hidden p-4 pt-0">
			<!-- Cart items -->
			<div class="flex-1 space-y-3 overflow-y-auto">
				{#if cart.length === 0}
					<div class="text-muted-foreground flex h-full items-center justify-center text-sm">Cart is empty</div>
				{:else}
					{#each cart as item}
						<div class="flex items-center gap-3 rounded-md border p-2">
							<div class="min-w-0 flex-1">
								<p class="truncate text-sm font-medium">{item.product.name}</p>
								<p class="text-muted-foreground text-xs">{formatRupiah(item.product.price)}</p>
							</div>
							<div class="flex items-center gap-1">
								<Button variant="outline" size="sm" class="size-7 p-0" onclick={() => updateQuantity(item.product.id, -1)}>
									<MinusIcon class="size-3" />
								</Button>
								<span class="w-8 text-center text-sm font-medium">{item.quantity}</span>
								<Button
									variant="outline"
									size="sm"
									class="size-7 p-0"
									disabled={item.quantity >= item.product.stock}
									onclick={() => updateQuantity(item.product.id, 1)}
								>
									<PlusIcon class="size-3" />
								</Button>
								<Button variant="ghost" size="sm" class="text-destructive size-7 p-0" onclick={() => removeFromCart(item.product.id)}>
									<TrashIcon class="size-3" />
								</Button>
							</div>
						</div>
					{/each}
				{/if}
			</div>

			<Separator />

			<!-- Payment section -->
			<div class="space-y-3">
				<div class="space-y-2">
					<Label for="payment">Payment</Label>
					<Select.Root type="single" value={paymentMethod} onValueChange={(v) => (paymentMethod = v || 'cash')}>
						<Select.Trigger class="w-full">
							<div class="flex items-center gap-2">
								{#if paymentMethod === 'cash'}
									<BanknoteIcon class="size-4" /> Cash
								{:else}
									<CreditCardIcon class="size-4" /> Card
								{/if}
							</div>
						</Select.Trigger>
						<Select.Content>
							<Select.Item value="cash" label="Cash" />
							<Select.Item value="card" label="Card" />
						</Select.Content>
					</Select.Root>
				</div>

				<div class="space-y-2">
					<Label for="discount">Discount</Label>
					<Input id="discount" type="number" bind:value={discount} min={0} placeholder="0" />
				</div>

				<div class="space-y-2">
					<Label for="notes">Notes</Label>
					<Input id="notes" bind:value={notes} placeholder="Optional notes" />
				</div>
			</div>

			<Separator />

			<!-- Total -->
			<div class="space-y-2">
				<div class="text-muted-foreground flex justify-between text-sm">
					<span>Subtotal</span>
					<span>{formatRupiah(cartTotal)}</span>
				</div>
				{#if discount > 0}
					<div class="text-muted-foreground flex justify-between text-sm">
						<span>Discount</span>
						<span class="text-destructive">-{formatRupiah(discount)}</span>
					</div>
				{/if}
				<div class="flex justify-between text-lg font-bold">
					<span>Total</span>
					<span>{formatRupiah(cartFinal)}</span>
				</div>
			</div>

			<div class="flex gap-2">
				<Button variant="outline" class="flex-1" onclick={clearCart} disabled={cart.length === 0}>
					Clear
				</Button>
				<Button class="flex-1" onclick={confirmCheckout} disabled={cart.length === 0}>
					Checkout
				</Button>
			</div>
		</Card.Content>
	</Card.Root>
</div>

<!-- Checkout Confirmation -->
<AlertDialog.Root bind:open={showCheckoutDialog}>
	<AlertDialog.Content>
		<AlertDialog.Header>
			<AlertDialog.Title>Confirm Checkout</AlertDialog.Title>
			<AlertDialog.Description>
				{cart.length} item(s) — Total: <strong>{formatRupiah(cartFinal)}</strong> via {paymentMethod}.
				Proceed with this transaction?
			</AlertDialog.Description>
		</AlertDialog.Header>
		<AlertDialog.Footer>
			<AlertDialog.Cancel>Cancel</AlertDialog.Cancel>
			<AlertDialog.Action onclick={handleCheckout}>Confirm</AlertDialog.Action>
		</AlertDialog.Footer>
	</AlertDialog.Content>
</AlertDialog.Root>
