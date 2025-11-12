import { json } from '@sveltejs/kit';
import type { RequestHandler } from './$types';
import { supabaseAdmin } from '$lib/supabase.js';

export const GET: RequestHandler = async ({ cookies, request }) => {
	try {
		const token = cookies.get('sb-access-token') || request.headers.get('authorization')?.replace('Bearer ', '');

		if (token) {
			// Sign out from Supabase
			await supabaseAdmin.auth.signOut(token);
		}

		// Clear cookies
		cookies.delete('sb-access-token', { path: '/' });
		cookies.delete('sb-refresh-token', { path: '/' });

		return json({ message: 'signed out' });
	} catch (error) {
		console.error('Signout error:', error);
		return json({ message: 'signed out' });
	}
};

