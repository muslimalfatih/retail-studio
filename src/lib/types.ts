// ── API Response Envelopes ──────────────────────────────────────────

export interface ApiResponse<T = unknown> {
	status: boolean;
	message: string;
	data?: T;
	error?: string;
}

export interface PaginatedResponse<T = unknown> {
	status: boolean;
	message: string;
	data: T[];
	meta: PaginationMeta;
}

export interface PaginationMeta {
	page: number;
	limit: number;
	total: number;
	total_pages: number;
}

// ── User / Auth ─────────────────────────────────────────────────────

export interface User {
	id: number;
	name: string;
	email: string;
	role: 'owner' | 'cashier';
	is_active: boolean;
	created_at: string;
}

export interface UserInput {
	name: string;
	email: string;
	password: string;
	role: 'owner' | 'cashier';
}

export interface LoginInput {
	email: string;
	password: string;
}

export interface LoginResponse {
	token: string;
	user: User;
}

// ── Category ────────────────────────────────────────────────────────

export interface Category {
	id: number;
	name: string;
	description: string;
	created_at: string;
	updated_at: string;
}

export interface CategoryInput {
	name: string;
	description: string;
}

// ── Product ─────────────────────────────────────────────────────────

export interface Product {
	id: number;
	name: string;
	price: number;
	stock: number;
	sku: string;
	image_url: string;
	unit: string;
	is_active: boolean;
	category_id: number | null;
	category_name?: string;
	created_at: string;
	updated_at: string;
}

export interface ProductInput {
	name: string;
	price: number;
	stock: number;
	sku?: string;
	image_url?: string;
	unit?: string;
	is_active?: boolean;
	category_id?: number | null;
}

// ── Transaction ─────────────────────────────────────────────────────

export interface Transaction {
	id: number;
	total_amount: number;
	payment_method: string;
	discount: number;
	notes: string;
	status: string;
	created_at: string;
	details: TransactionDetail[];
}

export interface TransactionDetail {
	id: number;
	transaction_id: number;
	product_id: number;
	product_name?: string;
	quantity: number;
	unit_price: number;
	subtotal: number;
}

export interface TransactionListItem {
	id: number;
	total_amount: number;
	payment_method: string;
	discount: number;
	status: string;
	item_count: number;
	created_at: string;
}

export interface CheckoutItem {
	product_id: number;
	quantity: number;
}

export interface CheckoutRequest {
	items: CheckoutItem[];
	payment_method: string;
	discount: number;
	notes: string;
}

// ── Reports / Dashboard ─────────────────────────────────────────────

export interface BestSellingProduct {
	name: string;
	qty_sold: number;
}

export interface SalesReport {
	total_revenue: number;
	total_transactions: number;
	best_selling_product: BestSellingProduct | null;
}

export interface DashboardStats {
	total_revenue_today: number;
	transactions_today: number;
	total_products: number;
	total_categories: number;
	low_stock_count: number;
	best_selling_today: BestSellingProduct | null;
}

export interface CategoryRevenue {
	category_id: number;
	category_name: string;
	revenue: number;
	transactions: number;
}

export interface ReportSummary {
	total_revenue: number;
	total_transactions: number;
	best_selling_product: BestSellingProduct | null;
	category_breakdown: CategoryRevenue[];
}

// ── Cart (frontend-only) ────────────────────────────────────────────

export interface CartItem {
	product: Product;
	quantity: number;
}
