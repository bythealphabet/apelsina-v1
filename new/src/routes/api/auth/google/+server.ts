import { json } from '@sveltejs/kit';
import type { RequestHandler } from './$types';
import { config } from '$lib/config.js';

export const GET: RequestHandler = async () => {
	return json({ api: config.googleClientId });
};

