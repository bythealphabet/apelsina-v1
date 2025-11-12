import { supabaseAdmin } from './supabase.js';
import type { RequestEvent } from '@sveltejs/kit';
import type { User } from './types/database.js';

/**
 * Get the current user from the request
 * Uses Supabase Auth to verify the session
 */
export async function getCurrentUser(event: RequestEvent): Promise<User | null> {
	try {
		// Get the authorization token from headers or cookies
		const authHeader = event.request.headers.get('authorization');
		const token = authHeader?.replace('Bearer ', '') || event.cookies.get('sb-access-token') || '';

		if (!token) {
			return null;
		}

		// Verify the token and get user
		const {
			data: { user: authUser },
			error
		} = await supabaseAdmin.auth.getUser(token);

		if (error || !authUser) {
			return null;
		}

		// Get user profile from database
		const { data: user, error: dbError } = await supabaseAdmin
			.from('users')
			.select('*')
			.eq('id', authUser.id)
			.single();

		if (dbError || !user) {
			return null;
		}

		return user as User;
	} catch (error) {
		console.error('Auth error:', error);
		return null;
	}
}

/**
 * Require authentication - throws error if user is not authenticated
 */
export async function requireAuth(event: RequestEvent): Promise<User> {
	const user = await getCurrentUser(event);
	if (!user) {
		throw new Error('Authentication required');
	}
	return user;
}

/**
 * Check if user has authorization (owns the resource)
 */
export function hasAuthorization(user: User, resourceUserId: string): boolean {
	return user.id === resourceUserId;
}

/**
 * Check if user is a seller
 */
export function isSeller(user: User): boolean {
	return user.seller === true;
}
