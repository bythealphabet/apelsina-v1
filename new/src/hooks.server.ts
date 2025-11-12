import type { Handle } from '@sveltejs/kit';
import { supabaseAdmin } from '$lib/supabase.js';

// Test Supabase connection on server startup
supabaseAdmin
	.from('users')
	.select('id')
	.limit(1)
	.then(() => {
		console.log('✅ Supabase connected successfully');
	})
	.catch((err) => {
		console.error('❌ Supabase connection error:', err);
		console.log('Note: Make sure you have run the SQL schema in Supabase');
	});

export const handle: Handle = async ({ event, resolve }) => {
	// You can add middleware here if needed
	const response = await resolve(event);
	return response;
};

