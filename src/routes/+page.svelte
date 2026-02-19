<script lang="ts">
import { auth } from '$lib/stores/auth.svelte';
import { goto } from '$app/navigation';
import { Button } from '$lib/components/ui/button/index.js';
import * as Card from '$lib/components/ui/card/index.js';
import { cn } from '$lib/utils';
import StoreIcon from '@lucide/svelte/icons/store';
import BarChart3Icon from '@lucide/svelte/icons/bar-chart-3';
import PackageIcon from '@lucide/svelte/icons/package';
import UsersIcon from '@lucide/svelte/icons/users';
import CreditCardIcon from '@lucide/svelte/icons/credit-card';
import TrendingUpIcon from '@lucide/svelte/icons/trending-up';
import ZapIcon from '@lucide/svelte/icons/zap';
import ShieldIcon from '@lucide/svelte/icons/shield';
import ClockIcon from '@lucide/svelte/icons/clock';
import ArrowRightIcon from '@lucide/svelte/icons/arrow-right';
import ChevronRightIcon from '@lucide/svelte/icons/chevron-right';
import MenuIcon from '@lucide/svelte/icons/menu';
import XIcon from '@lucide/svelte/icons/x';
import TwitterIcon from '@lucide/svelte/icons/twitter';
import LinkedinIcon from '@lucide/svelte/icons/linkedin';
import FacebookIcon from '@lucide/svelte/icons/facebook';
import InstagramIcon from '@lucide/svelte/icons/instagram';

let isMenuOpen = $state(false);
let scrollY = $state(0);

// Redirect authenticated users to dashboard
$effect(() => {
	if (auth.isLoggedIn) {
		goto('/dashboard');
	}
});

function toggleMenu() {
	isMenuOpen = !isMenuOpen;
}

const features = [
	{
		icon: BarChart3Icon,
		title: 'Real-time Analytics',
		description:
			'Track sales, inventory, and customer data in real-time with powerful analytics dashboards.'
	},
	{
		icon: PackageIcon,
		title: 'Inventory Management',
		description:
			'Manage stock levels, track products, and automate reordering with intelligent inventory tools.'
	},
	{
		icon: UsersIcon,
		title: 'Customer Management',
		description:
			'Build customer profiles, track purchase history, and create targeted loyalty programs.'
	},
	{
		icon: CreditCardIcon,
		title: 'Payment Processing',
		description:
			'Accept all major payment methods with secure, fast, and reliable payment processing.'
	},
	{
		icon: TrendingUpIcon,
		title: 'Sales Reporting',
		description:
			'Generate detailed sales reports and insights to make data-driven business decisions.'
	},
	{
		icon: ZapIcon,
		title: 'Quick Checkout',
		description:
			'Speed up transactions with intuitive checkout flows and barcode scanning capabilities.'
	}
];

const navLinks = ['Features', 'Pricing', 'About', 'Contact'];

const socialIcons = [
	{ icon: TwitterIcon, label: 'Twitter' },
	{ icon: LinkedinIcon, label: 'LinkedIn' },
	{ icon: FacebookIcon, label: 'Facebook' },
	{ icon: InstagramIcon, label: 'Instagram' }
];
</script>

<svelte:window bind:scrollY />

<svelte:head>
	<title>Retail Studio — Modern POS Management Platform</title>
	<meta
		name="description"
		content="Streamline your retail operations with our all-in-one POS management platform. Manage inventory, process payments, and grow your business with ease."
	/>
</svelte:head>

<div class="flex min-h-screen flex-col bg-background">
	<!-- Header -->
	<header
		class={cn(
			'animate-slide-down sticky top-0 z-50 w-full border-b bg-background/95 backdrop-blur transition-shadow supports-[backdrop-filter]:bg-background/60',
			scrollY > 50 && 'shadow-md'
		)}
	>
		<div class="container mx-auto flex h-16 items-center justify-between px-4 md:px-6">
			<div class="flex items-center gap-3">
				<a href="/" class="flex items-center space-x-2 transition-transform hover:scale-105">
					<div class="flex h-10 w-10 items-center justify-center rounded-lg bg-primary">
						<StoreIcon class="h-6 w-6 text-primary-foreground" />
					</div>
					<span class="text-xl font-bold">Retail Studio</span>
				</a>
			</div>

			<nav class="hidden gap-6 md:flex">
				{#each navLinks as item}
					<a
						href="#{item.toLowerCase()}"
						class="text-sm font-medium transition-colors hover:text-primary"
					>
						{item}
					</a>
				{/each}
			</nav>

			<div class="hidden items-center gap-3 md:flex">
				<Button variant="ghost" size="sm" href="/login">Login</Button>
				<Button size="sm" href="/login" class="group">
					Get Started
					<ArrowRightIcon
						class="ml-2 h-4 w-4 transition-transform group-hover:translate-x-1"
					/>
				</Button>
			</div>

			<button class="flex md:hidden" onclick={toggleMenu}>
				<MenuIcon class="h-6 w-6" />
				<span class="sr-only">Toggle menu</span>
			</button>
		</div>
	</header>

	<!-- Mobile Menu -->
	{#if isMenuOpen}
		<div class="animate-fade-in fixed inset-0 z-50 bg-background md:hidden">
			<div class="container mx-auto flex h-16 items-center justify-between px-4">
				<div class="flex items-center gap-2">
					<div class="flex h-10 w-10 items-center justify-center rounded-lg bg-primary">
						<StoreIcon class="h-6 w-6 text-primary-foreground" />
					</div>
					<span class="text-xl font-bold">Retail Studio</span>
				</div>
				<button onclick={toggleMenu}>
					<XIcon class="h-6 w-6" />
					<span class="sr-only">Close menu</span>
				</button>
			</div>
			<nav class="container mx-auto grid gap-4 px-4 pb-8 pt-6">
				{#each navLinks as item, index}
					<a
						href="#{item.toLowerCase()}"
						class="animate-fade-in-up flex items-center justify-between rounded-lg px-4 py-3 text-lg font-medium hover:bg-accent"
						style="animation-delay: {index * 100}ms"
						onclick={toggleMenu}
					>
						{item}
						<ChevronRightIcon class="h-4 w-4" />
					</a>
				{/each}
				<div
					class="animate-fade-in-up flex flex-col gap-3 pt-4"
					style="animation-delay: {navLinks.length * 100}ms"
				>
					<Button variant="outline" class="w-full" href="/login">Login</Button>
					<Button class="w-full" href="/login">Get Started</Button>
				</div>
			</nav>
		</div>
	{/if}

	<main class="flex-1">
		<!-- Hero Section -->
		<section class="w-full py-12 md:py-24 lg:py-32 xl:py-40">
			<div class="container mx-auto px-4 md:px-6">
				<div class="grid gap-6 lg:grid-cols-[1fr_500px] lg:gap-12 xl:grid-cols-[1fr_600px]">
					<div class="animate-fade-in-up flex flex-col justify-center space-y-4">
						<div class="space-y-4">
							<div
								class="inline-flex items-center rounded-full bg-muted px-3 py-1 text-sm"
							>
								<ShieldIcon class="mr-2 h-4 w-4" />
								Trusted by retailers
							</div>
							<h1
								class="text-4xl font-bold tracking-tighter sm:text-5xl xl:text-6xl/none"
							>
								Modern POS System for
								<span
									class="bg-gradient-to-r from-primary to-purple-600 bg-clip-text text-transparent"
								>
									Retail Success
								</span>
							</h1>
							<p class="max-w-[600px] text-lg text-muted-foreground md:text-xl">
								Streamline your retail operations with our all-in-one POS management
								platform. Manage inventory, process payments, and grow your business
								with ease.
							</p>
						</div>
						<div class="flex flex-col gap-3 sm:flex-row">
							<Button size="lg" href="/login" class="group">
								Start Free Trial
								<ArrowRightIcon
									class="ml-2 h-4 w-4 transition-transform group-hover:translate-x-1"
								/>
							</Button>
							<Button variant="outline" size="lg" href="#features">Watch Demo</Button>
						</div>
						<div class="flex items-center gap-4 text-sm text-muted-foreground">
							<div class="flex items-center gap-1">
								<ClockIcon class="h-4 w-4" />
								<span>No credit card required</span>
							</div>
							<div class="flex items-center gap-1">
								<ShieldIcon class="h-4 w-4" />
								<span>14-day free trial</span>
							</div>
						</div>
					</div>
					<div
						class="animate-fade-in-right flex items-center justify-center"
					>
						<div
							class="relative h-[400px] w-full overflow-hidden rounded-xl border bg-muted shadow-2xl md:h-[500px] lg:h-[600px]"
						>
							<div
								class="absolute inset-0 bg-gradient-to-br from-primary/20 to-purple-600/20"
							></div>
							<img
								src="/dashboard-preview.svg"
								alt="Retail Studio Dashboard Preview"
								class="absolute inset-0 h-full w-full object-cover object-left-top"
							/>
						</div>
					</div>
				</div>
			</div>
		</section>

		<!-- Features Section -->
		<section id="features" class="w-full bg-muted/50 py-12 md:py-24 lg:py-32">
			<div class="container mx-auto px-4 md:px-6">
				<div class="flex flex-col items-center justify-center space-y-4 text-center">
					<div class="space-y-3">
						<div
							class="inline-block rounded-full bg-primary/10 px-3 py-1 text-sm font-medium text-primary"
						>
							Features
						</div>
						<h2 class="text-3xl font-bold tracking-tighter sm:text-4xl md:text-5xl">
							Everything You Need to Run Your Store
						</h2>
						<p class="mx-auto max-w-[900px] text-muted-foreground md:text-xl">
							Powerful features designed to help you manage your retail business
							efficiently
						</p>
					</div>
				</div>
				<div class="mx-auto grid max-w-5xl gap-6 py-12 md:grid-cols-2 lg:grid-cols-3">
					{#each features as feature, index}
						<div
							class="animate-fade-in-up"
							style="animation-delay: {index * 100}ms"
						>
							<Card.Root
								class="relative h-full overflow-hidden p-6 transition-shadow hover:shadow-lg"
							>
								<div class="space-y-3">
									<div class="mb-4">
										<feature.icon class="h-10 w-10 text-primary" />
									</div>
									<h3 class="text-xl font-bold">{feature.title}</h3>
									<p class="text-muted-foreground">{feature.description}</p>
								</div>
							</Card.Root>
						</div>
					{/each}
				</div>
			</div>
		</section>

		<!-- CTA Section -->
		<section class="w-full py-12 md:py-24 lg:py-32">
			<div class="container mx-auto px-4 md:px-6">
				<div class="flex flex-col items-center justify-center space-y-4 text-center">
					<div class="space-y-3">
						<h2 class="text-3xl font-bold tracking-tighter sm:text-4xl md:text-5xl">
							Ready to Transform Your Retail Business?
						</h2>
						<p class="mx-auto max-w-[600px] text-muted-foreground md:text-xl">
							Join thousands of retailers who trust Retail Studio to power their
							business
						</p>
					</div>
					<div class="flex flex-col gap-3 sm:flex-row">
						<Button size="lg" href="/login" class="group">
							Get Started Free
							<ArrowRightIcon
								class="ml-2 h-4 w-4 transition-transform group-hover:translate-x-1"
							/>
						</Button>
						<Button variant="outline" size="lg" href="#contact">Contact Sales</Button>
					</div>
				</div>
			</div>
		</section>
	</main>

	<!-- Footer -->
	<footer class="w-full border-t bg-muted/50">
		<div class="container mx-auto px-4 py-12 md:px-6">
			<div class="grid gap-8 md:grid-cols-2 lg:grid-cols-4">
				<div class="space-y-3">
					<div class="flex items-center gap-2">
						<div class="flex h-8 w-8 items-center justify-center rounded-lg bg-primary">
							<StoreIcon class="h-5 w-5 text-primary-foreground" />
						</div>
						<span class="text-lg font-bold">Retail Studio</span>
					</div>
					<p class="text-sm text-muted-foreground">
						Modern POS management platform for retail success.
					</p>
<div class="flex space-x-3">
{#each socialIcons as social}
<span
class="cursor-pointer text-muted-foreground transition-colors hover:text-foreground"
role="link"
tabindex="0"
aria-label={social.label}
>
<social.icon class="h-5 w-5" />
</span>
{/each}
</div>
				</div>
				<div>
					<h3 class="mb-3 font-semibold">Product</h3>
					<nav class="flex flex-col space-y-2 text-sm">
						<a href="#features" class="text-muted-foreground hover:text-foreground"
							>Features</a
						>
						<a href="#pricing" class="text-muted-foreground hover:text-foreground"
							>Pricing</a
						>
<span class="cursor-pointer text-muted-foreground hover:text-foreground">Security</span>
<span class="cursor-pointer text-muted-foreground hover:text-foreground"
>Integrations</span
>
					</nav>
				</div>
				<div>
					<h3 class="mb-3 font-semibold">Company</h3>
					<nav class="flex flex-col space-y-2 text-sm">
						<a href="#about" class="text-muted-foreground hover:text-foreground">About</a
						>
<span class="cursor-pointer text-muted-foreground hover:text-foreground">Blog</span>
<span class="cursor-pointer text-muted-foreground hover:text-foreground">Careers</span>
						<a href="#contact" class="text-muted-foreground hover:text-foreground"
							>Contact</a
						>
					</nav>
				</div>
				<div>
					<h3 class="mb-3 font-semibold">Legal</h3>
					<nav class="flex flex-col space-y-2 text-sm">
<span class="cursor-pointer text-muted-foreground hover:text-foreground">Privacy</span>
<span class="cursor-pointer text-muted-foreground hover:text-foreground">Terms</span>
<span class="cursor-pointer text-muted-foreground hover:text-foreground"
>Cookie Policy</span
>
					</nav>
				</div>
			</div>
			<div class="mt-8 border-t pt-8 text-center text-sm text-muted-foreground">
				<p>&copy; {new Date().getFullYear()} Retail Studio. All rights reserved.</p>
			</div>
		</div>
	</footer>
</div>

<style>
	@keyframes fade-in {
		from {
			opacity: 0;
		}
		to {
			opacity: 1;
		}
	}

	@keyframes fade-in-up {
		from {
			opacity: 0;
			transform: translateY(20px);
		}
		to {
			opacity: 1;
			transform: translateY(0);
		}
	}

	@keyframes fade-in-right {
		from {
			opacity: 0;
			transform: translateX(100px);
		}
		to {
			opacity: 1;
			transform: translateX(0);
		}
	}

	@keyframes slide-down {
		from {
			transform: translateY(-100%);
		}
		to {
			transform: translateY(0);
		}
	}

	:global(.animate-fade-in) {
		animation: fade-in 0.5s ease-out both;
	}

	:global(.animate-fade-in-up) {
		animation: fade-in-up 0.6s ease-out both;
	}

	:global(.animate-fade-in-right) {
		animation: fade-in-right 0.8s ease-out both;
	}

	:global(.animate-slide-down) {
		animation: slide-down 0.5s ease-out both;
	}
</style>