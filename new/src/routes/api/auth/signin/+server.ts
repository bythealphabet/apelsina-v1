import { json } from '@sveltejs/kit';
import type { RequestHandler } from './$types';
import { supabaseAdmin } from '$lib/supabase.js';

export const POST: RequestHandler = async ({ request, cookies }) => {
	try {
		const { email, password } = await request.json();

		if (!email || !password) {
			return json({ error: 'Email and password are required' }, { status: 400 });
		}

		// Sign in with Supabase Auth
		const {
			data: { user: authUser, session },
			error: authError
		} = await supabaseAdmin.auth.signInWithPassword({
			email,
			password
		});

		if (authError || !authUser || !session) {
			return json({ error: 'Email and password don\'t match.' }, { status: 401 });
		}

		// Get user profile from database
		const { data: user, error: dbError } = await supabaseAdmin
			.from('users')
			.select('id, name, email, photo, seller')
			.eq('id', authUser.id)
			.single();

		if (dbError || !user) {
			return json({ error: 'User profile not found.' }, { status: 404 });
		}

		// Set session cookies
		cookies.set('sb-access-token', session.access_token, {
			path: '/',
			maxAge: 60 * 60 * 24 * 7, // 7 days
			httpOnly: true,
			sameSite: 'lax',
			secure: process.env.NODE_ENV === 'production'
		});

		return json({
			token: session.access_token,
			user: {
				_id: user.id,
				photo: user.photo,
				email: user.email,
				name: user.name,
				seller: user.seller
			}
		});
	} catch (error) {
		console.error('Signin error:', error);
		return json({ error: 'Server error' }, { status: 500 });
	}
};

