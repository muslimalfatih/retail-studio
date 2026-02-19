import { PUBLIC_API_URL } from '$env/static/public';
import { auth } from './stores/auth.svelte';
import type { ApiResponse, PaginatedResponse } from './types';

const BASE = PUBLIC_API_URL || 'http://localhost:8080';

async function request<T>(
	path: string,
	options: RequestInit = {}
): Promise<T> {
	const headers: Record<string, string> = {
		'Content-Type': 'application/json',
		...(options.headers as Record<string, string>)
	};

	const token = auth.token;
	if (token) {
		headers['Authorization'] = `Bearer ${token}`;
	}

	const res = await fetch(`${BASE}${path}`, {
		...options,
		headers,
		credentials: 'include'
	});

	if (res.status === 401) {
		auth.logout();
		if (typeof window !== 'undefined') {
			window.location.href = '/login';
		}
		throw new Error('Unauthorized');
	}

	const body = await res.json();

	if (!res.ok) {
		throw new Error(body.message || body.error || 'Request failed');
	}

	return body as T;
}

// ── Generic helpers ─────────────────────────────────────────────────

export function get<T>(path: string) {
	return request<T>(path, { method: 'GET' });
}

export function post<T>(path: string, data?: unknown) {
	return request<T>(path, { method: 'POST', body: JSON.stringify(data) });
}

export function put<T>(path: string, data?: unknown) {
	return request<T>(path, { method: 'PUT', body: JSON.stringify(data) });
}

export function patch<T>(path: string, data?: unknown) {
	return request<T>(path, { method: 'PATCH', body: data ? JSON.stringify(data) : undefined });
}

export function del<T>(path: string) {
	return request<T>(path, { method: 'DELETE' });
}

// ── Auth ────────────────────────────────────────────────────────────

import type {
	LoginInput,
	LoginResponse,
	UserInput,
	User,
	Category,
	CategoryInput,
	Product,
	ProductInput,
	Transaction,
	TransactionListItem,
	CheckoutRequest,
	DashboardStats,
	SalesReport,
	ReportSummary
} from './types';

export const api = {
	// Auth
	login: (data: LoginInput) => post<ApiResponse<LoginResponse>>('/auth/login', data),
	register: (data: UserInput) => post<ApiResponse<User>>('/auth/register', data),

	// Dashboard
	dashboard: () => get<ApiResponse<DashboardStats>>('/api/dashboard'),

	// Categories
	getCategories: () => get<ApiResponse<Category[]>>('/api/categories'),
	getCategory: (id: number) => get<ApiResponse<Category>>(`/api/categories/${id}`),
	createCategory: (data: CategoryInput) => post<ApiResponse<Category>>('/api/categories', data),
	updateCategory: (id: number, data: CategoryInput) => put<ApiResponse<Category>>(`/api/categories/${id}`, data),
	deleteCategory: (id: number) => del<ApiResponse<null>>(`/api/categories/${id}`),

	// Products
	getProducts: (params?: { search?: string; category_id?: number; page?: number; limit?: number }) => {
		const q = new URLSearchParams();
		if (params?.search) q.set('search', params.search);
		if (params?.category_id) q.set('category_id', String(params.category_id));
		if (params?.page) q.set('page', String(params.page));
		if (params?.limit) q.set('limit', String(params.limit));
		const qs = q.toString();
		return get<PaginatedResponse<Product>>(`/api/products${qs ? `?${qs}` : ''}`);
	},
	getProduct: (id: number) => get<ApiResponse<Product>>(`/api/products/${id}`),
	createProduct: (data: ProductInput) => post<ApiResponse<Product>>('/api/products', data),
	updateProduct: (id: number, data: ProductInput) => put<ApiResponse<Product>>(`/api/products/${id}`, data),
	deleteProduct: (id: number) => del<ApiResponse<null>>(`/api/products/${id}`),

	// Transactions
	checkout: (data: CheckoutRequest) => post<ApiResponse<Transaction>>('/api/checkout', data),
	getTransactions: (params?: { page?: number; limit?: number; start_date?: string; end_date?: string }) => {
		const q = new URLSearchParams();
		if (params?.page) q.set('page', String(params.page));
		if (params?.limit) q.set('limit', String(params.limit));
		if (params?.start_date) q.set('start_date', params.start_date);
		if (params?.end_date) q.set('end_date', params.end_date);
		const qs = q.toString();
		return get<PaginatedResponse<TransactionListItem>>(`/api/transactions${qs ? `?${qs}` : ''}`);
	},
	getTransaction: (id: number) => get<ApiResponse<Transaction>>(`/api/transactions/${id}`),
	voidTransaction: (id: number) => patch<ApiResponse<null>>(`/api/transactions/${id}/void`),

	// Reports
	reportToday: () => get<ApiResponse<SalesReport>>('/api/report/today'),
	reportRange: (startDate: string, endDate: string) =>
		get<ApiResponse<SalesReport>>(`/api/report?start_date=${startDate}&end_date=${endDate}`),
	reportSummary: (startDate: string, endDate: string) =>
		get<ApiResponse<ReportSummary>>(`/api/report/summary?start_date=${startDate}&end_date=${endDate}`),

	// Users (owner only)
	getUsers: () => get<ApiResponse<User[]>>('/api/users'),
	getUser: (id: number) => get<ApiResponse<User>>(`/api/users/${id}`),
	updateUser: (id: number, data: UserInput) => put<ApiResponse<User>>(`/api/users/${id}`, data),
	deleteUser: (id: number) => del<ApiResponse<null>>(`/api/users/${id}`)
};
