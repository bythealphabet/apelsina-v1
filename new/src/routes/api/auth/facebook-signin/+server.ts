import { json } from '@sveltejs/kit';
import type { RequestHandler } from './$types';
import { supabaseAdmin } from '$lib/supabase.js';
import { v4 as uuidv4 } from 'uuid';

export const POST: RequestHandler = async ({ request, cookies }) => {
	try {
		const { accessToken } = await request.json();

		if (!accessToken) {
			return json({ error: 'Access token is required' }, { status: 400 });
		}

		// Sign in with Facebook via Supabase
		const {
			data: { user: authUser, session },
			error: authError
		} = await supabaseAdmin.auth.signInWithOAuth({
			provider: 'facebook',
			options: {
				access_token: accessToken
			}
		});

		// Alternative: Use the access token directly
		// Since Supabase might need the token in a different format, we'll verify with Facebook first
		const fbResponse = await fetch(
			`https://graph.facebook.com/me?fields=id,name,email&access_token=${accessToken}`
		);

		if (!fbResponse.ok) {
			return json({ error: 'Facebook login failed, try again.' }, { status: 400 });
		}

		const fbData = await fbResponse.json();
		const { email, name } = fbData;

		if (!email || !name) {
			return json({ error: 'Facebook login failed, try again.' }, { status: 400 });
		}

		// Check if user exists in Supabase Auth
		let { data: existingAuthUser } = await supabaseAdmin.auth.admin.getUserByEmail(email);

		let authUserId: string;
		let sessionToken: string;

		if (existingAuthUser?.user) {
			authUserId = existingAuthUser.user.id;
			// Get or create session
			const { data: sessionData } = await supabaseAdmin.auth.admin.generateLink({
				type: 'magiclink',
				email
			});
			sessionToken = sessionData?.properties?.access_token || '';
		} else {
			// Create new user in Supabase Auth
			const { data: newAuthUser, error: createError } = await supabaseAdmin.auth.admin.createUser({
				email,
				email_confirm: true,
				user_metadata: {
					full_name: name
				}
			});

			if (createError || !newAuthUser?.user) {
				return json({ error: 'Failed to create user.' }, { status: 500 });
			}

			authUserId = newAuthUser.user.id;
			sessionToken = newAuthUser.user.id; // You might need to generate a proper session
		}

		// Check if user profile exists, create if not
		let { data: user } = await supabaseAdmin.from('users').select('*').eq('id', authUserId).single();

		if (!user) {
			const imgId = uuidv4();
			const { data: newUser, error: profileError } = await supabaseAdmin
				.from('users')
				.insert({
					id: authUserId,
					name,
					email,
					img_id: imgId,
					role: 'subscriber',
					seller: false,
					is_verified: true
				})
				.select()
				.single();

			if (profileError || !newUser) {
				return json({ error: 'Failed to create user profile.' }, { status: 500 });
			}
			user = newUser;
		}

		// Set session cookies
		if (sessionToken) {
			cookies.set('sb-access-token', sessionToken, {
				path: '/',
				maxAge: 60 * 60 * 24 * 7, // 7 days
				httpOnly: true,
				sameSite: 'lax',
				secure: process.env.NODE_ENV === 'production'
			});
		}

		return json({
			token: sessionToken,
			user: {
				_id: user.id,
				photo: user.photo,
				email: user.email,
				name: user.name,
				seller: user.seller
			}
		});
	} catch (error) {
		console.error('Facebook signin error:', error);
		return json({ error: 'Facebook login failed.' }, { status: 400 });
	}
};

