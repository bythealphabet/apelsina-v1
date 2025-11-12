import { createClient } from '@supabase/supabase-js';
import { config } from './config.js';

// Server-side Supabase client (uses service role key for admin operations)
export const supabaseAdmin = createClient(config.supabaseUrl, config.supabaseServiceKey, {
	auth: {
		autoRefreshToken: false,
		persistSession: false
	}
});

// Client-side Supabase client (uses anon key)
export const supabase = createClient(config.supabaseUrl, config.supabaseAnonKey);

// Helper to get Supabase client from request (for use in API routes)
export function getSupabaseClient(event: { cookies: any }) {
	// For server-side, we can use the admin client or create a client with user's session
	// This is a simplified version - you might want to handle user sessions differently
	return supabaseAdmin;
}

