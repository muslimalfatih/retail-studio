import { type ClassValue, clsx } from "clsx";
import { twMerge } from "tailwind-merge";
import type { Snippet } from "svelte";

export function cn(...inputs: ClassValue[]) {
	return twMerge(clsx(inputs));
}

// ── shadcn-svelte type helpers ──────────────────────────────────────

export type WithElementRef<T, El extends HTMLElement = HTMLElement> = T & {
	ref?: El | null;
};

export type WithoutChild<T> = T extends { child?: infer _C } ? Omit<T, "child"> : T;

export type WithoutChildrenOrChild<T> = T extends { children?: infer _C; child?: infer _C2 }
	? Omit<T, "children" | "child">
	: T;

// ── App utility functions ───────────────────────────────────────────

/** Format number as Indonesian Rupiah */
export function formatRupiah(amount: number): string {
	return new Intl.NumberFormat('id-ID', { style: 'currency', currency: 'IDR', minimumFractionDigits: 0 }).format(amount);
}

/** Format ISO date string to locale display */
export function formatDate(iso: string): string {
	return new Date(iso).toLocaleDateString('id-ID', {
		year: 'numeric',
		month: 'short',
		day: 'numeric',
		hour: '2-digit',
		minute: '2-digit'
	});
}

/** Format ISO date to YYYY-MM-DD for inputs */
export function toDateInput(iso?: string): string {
	const d = iso ? new Date(iso) : new Date();
	return d.toISOString().slice(0, 10);
}

/** Get today as YYYY-MM-DD */
export function today(): string {
	return new Date().toISOString().slice(0, 10);
}
