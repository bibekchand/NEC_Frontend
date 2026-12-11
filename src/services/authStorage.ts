import { queryClient } from "../api/queryClient";

const TOKEN_KEY = "token";

export function getToken() {
	return localStorage.getItem(TOKEN_KEY);
}

export function setToken(token: string) {
	localStorage.setItem(TOKEN_KEY, token);
}

export function clearSession() {
	localStorage.removeItem(TOKEN_KEY);
	// Prevent user-specific cached data from leaking across authenticated sessions.
	queryClient.clear();
}
