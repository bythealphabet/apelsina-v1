# Backend Setup - SvelteKit with Supabase, Resend, and DigitalOcean Spaces

This document outlines the backend setup for the migrated SvelteKit project using modern services.

## ✅ Completed Setup

### 1. Dependencies Installed
- `@supabase/supabase-js` - Supabase client for database and auth
- `resend` - Email service (replaces SendGrid)
- `@aws-sdk/client-s3` & `@aws-sdk/s3-request-presigner` - DigitalOcean Spaces (S3-compatible)
- `sharp` - Image processing
- `uuid` - Unique ID generation
- `formidable` - File uploads

### 2. Database & Authentication
- **Supabase** - PostgreSQL database with built-in authentication
- **File**: `src/lib/supabase.ts`
- Server-side admin client for backend operations
- Client-side client for frontend operations
- Auto-connects on server startup via `hooks.server.ts`

### 3. Configuration
- **File**: `src/lib/config.ts`
- Centralized configuration from environment variables
- Includes Supabase credentials, Resend API key, DigitalOcean Spaces config, OAuth keys

### 4. TypeScript Types
- **File**: `src/lib/types/database.ts`
- TypeScript interfaces for all database tables
- Matches Supabase schema structure

### 5. Authentication System
- **File**: `src/lib/auth.ts`
- Uses Supabase Auth (no custom JWT needed)
- Helper functions for user authentication and authorization
- Session management via cookies

### 6. Email Service
- **File**: `src/lib/email.ts`
- Resend integration for sending emails
- Helper functions for confirmation and password reset emails

### 7. File Storage
- **File**: `src/lib/storage.ts`
- DigitalOcean Spaces integration (S3-compatible API)
- Image processing with Sharp
- Upload, delete, and presigned URL functions

### 8. API Routes (Auth)
Auth routes in `src/routes/api/auth/`:
- `POST /api/auth/signin` - User sign in (Supabase Auth)
- `GET /api/auth/signout` - User sign out
- `GET /api/auth/google` - Get Google client ID
- `POST /api/auth/google-signin` - Google OAuth sign in
- `GET /api/auth/facebook` - Get Facebook app ID
- `POST /api/auth/facebook-signin` - Facebook OAuth sign in

## 🔧 Environment Variables

Create a `.env` file in the project root:

```env
# Environment
NODE_ENV=development
PORT=3002
APP_URL=http://localhost:5173

# Supabase
SUPABASE_URL=https://your-project.supabase.co
SUPABASE_ANON_KEY=your_anon_key
SUPABASE_SERVICE_ROLE_KEY=your_service_role_key

# Resend
RESEND_API_KEY=re_your_api_key
RESEND_FROM_EMAIL=noreply@yourdomain.com

# DigitalOcean Spaces
DO_SPACES_ENDPOINT=https://nyc3.digitaloceanspaces.com
DO_SPACES_REGION=nyc3
DO_SPACES_ACCESS_KEY_ID=your_access_key
DO_SPACES_SECRET_ACCESS_KEY=your_secret_key
DO_SPACES_BUCKET=your-bucket-name
DO_SPACES_CDN_URL=https://your-bucket.nyc3.cdn.digitaloceanspaces.com

# OAuth (for Supabase Auth configuration)
GOOGLE_CLIENT_ID=your_google_client_id
FACEBOOK_APP_ID=your_facebook_app_id
```

## 📋 Database Setup

### 1. Create Supabase Project
1. Go to [supabase.com](https://supabase.com)
2. Create a new project
3. Get your project URL and API keys from Settings > API

### 2. Run SQL Schema
1. Open Supabase SQL Editor
2. Run the SQL from `supabase-schema.sql` to create:
   - `users` table (extends auth.users)
   - `shops` table
   - `products` table
   - `tokens` table
   - Indexes for performance
   - Row Level Security (RLS) policies

### 3. Configure Supabase Auth
1. Go to Authentication > Providers
2. Enable Email provider
3. Configure Google OAuth (if using)
4. Configure Facebook OAuth (if using)

## 📋 Next Steps

### Remaining API Routes to Create:
1. **User Routes** (`/api/users`)
   - POST - Create user (with email confirmation)
   - GET - List users
   - GET /:userId - Read user
   - PUT /:userId - Update user
   - DELETE /:userId - Delete user
   - POST /confirmation - Email confirmation
   - PUT /forgot-password - Password reset request
   - PUT /reset-password - Password reset

2. **Shop Routes** (`/api/shops`)
   - GET - List shops
   - GET /:shopId - Read shop
   - PUT /:shopId - Update shop
   - DELETE /:shopId - Delete shop
   - GET /by/:userId - List shops by owner
   - POST /by/:userId - Create shop

3. **Product Routes** (`/api/products`)
   - GET - List products
   - GET /categories - List categories
   - GET /latest - Latest products
   - GET /:productId - Read product
   - GET /photo/:productId - Get product photo
   - GET /related/:productId - Related products
   - GET /by/:shopId - List products by shop
   - POST /by/:shopId - Create product
   - PUT /:shopId/:productId - Update product
   - DELETE /:shopId/:productId - Delete product

## 🚀 Running the Project

1. Set up Supabase project and run the SQL schema
2. Create DigitalOcean Space and get credentials
3. Get Resend API key
4. Copy `.env.example` to `.env` and fill in your values
5. Run `npm run dev` to start the development server
6. Supabase connection is tested on server startup

## 📝 Key Differences from Old Project

### Database
- **Old**: MongoDB with Mongoose ODM
- **New**: PostgreSQL (Supabase) with Supabase client

### Authentication
- **Old**: Custom JWT with bcrypt password hashing
- **New**: Supabase Auth (handles JWT, sessions, OAuth)

### Email
- **Old**: SendGrid
- **New**: Resend

### File Storage
- **Old**: AWS S3
- **New**: DigitalOcean Spaces (S3-compatible)

### Benefits
- ✅ Built-in authentication with OAuth support
- ✅ Row Level Security (RLS) for data protection
- ✅ Real-time subscriptions available
- ✅ Better TypeScript support
- ✅ More cost-effective storage solution

## 🔒 Security Notes

- Row Level Security (RLS) is enabled on all tables
- Service role key should NEVER be exposed to the client
- Use anon key for client-side operations
- All file uploads should be validated
- Email templates should be sanitized
