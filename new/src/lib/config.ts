import dotenv from 'dotenv';
dotenv.config();

export const config = {
	env: process.env.NODE_ENV || 'development',
	port: process.env.PORT || 3002,
	// Supabase
	supabaseUrl: process.env.SUPABASE_URL || '',
	supabaseAnonKey: process.env.SUPABASE_ANON_KEY || '',
	supabaseServiceKey: process.env.SUPABASE_SERVICE_ROLE_KEY || '',
	// Resend
	resendApiKey: process.env.RESEND_API_KEY || '',
	resendFromEmail: process.env.RESEND_FROM_EMAIL || 'noreply@example.com',
	// DigitalOcean Spaces (S3-compatible)
	spacesEndpoint: process.env.DO_SPACES_ENDPOINT || '',
	spacesRegion: process.env.DO_SPACES_REGION || 'nyc3',
	spacesAccessKeyId: process.env.DO_SPACES_ACCESS_KEY_ID || '',
	spacesSecretAccessKey: process.env.DO_SPACES_SECRET_ACCESS_KEY || '',
	spacesBucket: process.env.DO_SPACES_BUCKET || '',
	spacesCdnUrl: process.env.DO_SPACES_CDN_URL || '',
	// OAuth (for Supabase Auth)
	googleClientId: process.env.GOOGLE_CLIENT_ID || '',
	facebookAppId: process.env.FACEBOOK_APP_ID || '',
	// App URLs
	appUrl: process.env.APP_URL || 'http://localhost:5173'
};

