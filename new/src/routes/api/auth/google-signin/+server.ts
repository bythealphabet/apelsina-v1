import { json } from '@sveltejs/kit';
import type { RequestHandler } from './$types';
import { supabaseAdmin } from '$lib/supabase.js';
import { v4 as uuidv4 } from 'uuid';

export const POST: RequestHandler = async ({ request, cookies }) => {
	try {
		const { idToken } = await request.json();

		if (!idToken) {
			return json({ error: 'ID token is required' }, { status: 400 });
		}

		// Verify and sign in with Google via Supabase
		const {
			data: { user: authUser, session },
			error: authError
		} = await supabaseAdmin.auth.signInWithIdToken({
			provider: 'google',
			token: idToken
		});

		if (authError || !authUser || !session) {
			return json({ error: 'Google login failed, try again.' }, { status: 400 });
		}

		// Check if user profile exists, create if not
		let { data: user } = await supabaseAdmin.from('users').select('*').eq('id', authUser.id).single();

		if (!user) {
			// Create user profile
			const imgId = uuidv4();
			const { data: newUser, error: createError } = await supabaseAdmin
				.from('users')
				.insert({
					id: authUser.id,
					name: authUser.user_metadata?.full_name || authUser.email?.split('@')[0] || 'User',
					email: authUser.email!,
					img_id: imgId,
					photo: authUser.user_metadata?.avatar_url,
					role: 'subscriber',
					seller: false,
					is_verified: true
				})
				.select()
				.single();

			if (createError || !newUser) {
				return json({ error: 'Failed to create user profile.' }, { status: 500 });
			}
			user = newUser;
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
		console.error('Google signin error:', error);
		return json({ error: 'Google login failed.' }, { status: 400 });
	}
};

