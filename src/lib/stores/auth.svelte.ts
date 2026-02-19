import type { User } from '$lib/types';

const TOKEN_KEY = 'retail_token';
const USER_KEY = 'retail_user';

function createAuth() {
	let token = $state<string | null>(null);
	let user = $state<User | null>(null);

	// Hydrate from localStorage on init
	if (typeof window !== 'undefined') {
		token = localStorage.getItem(TOKEN_KEY);
		const saved = localStorage.getItem(USER_KEY);
		if (saved) {
			try {
				user = JSON.parse(saved);
			} catch {
				user = null;
			}
		}
	}

	return {
		get token() { return token; },
		get user() { return user; },
		get isLoggedIn() { return !!token && !!user; },
		get isOwner() { return user?.role === 'owner'; },

		setAuth(t: string, u: User) {
			token = t;
			user = u;
			if (typeof window !== 'undefined') {
				localStorage.setItem(TOKEN_KEY, t);
				localStorage.setItem(USER_KEY, JSON.stringify(u));
			}
		},

		logout() {
			token = null;
			user = null;
			if (typeof window !== 'undefined') {
				localStorage.removeItem(TOKEN_KEY);
				localStorage.removeItem(USER_KEY);
			}
		}
	};
}

export const auth = createAuth();
