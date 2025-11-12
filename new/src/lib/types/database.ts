// TypeScript types for Supabase database tables
// These should match your Supabase schema

export interface User {
	id: string;
	name: string;
	email: string;
	img_id?: string;
	about?: string;
	photo?: string;
	role: string;
	seller: boolean;
	reset_password_link?: string;
	is_verified: boolean;
	created_at: string;
	updated_at: string;
}

export interface Shop {
	id: string;
	name: string;
	description?: string;
	logo?: string;
	banner?: string;
	owner_id: string;
	created_at: string;
	updated_at: string;
}

export interface Product {
	id: string;
	name: string;
	description?: string;
	photos?: string[];
	thumbnail?: string;
	category: string;
	quantity: number;
	price: number;
	shop_id: string;
	created_at: string;
	updated_at: string;
}

export interface Token {
	id: string;
	user_id: string;
	token: string;
	created_at: string;
}

// Database helper types
export type Tables<T extends keyof Database> = Database[T];
export type Insert<T extends keyof Database> = Database[T]['Insert'];
export type Update<T extends keyof Database> = Database[T]['Update'];

export interface Database {
	public: {
		Tables: {
			users: {
				Row: User;
				Insert: Omit<User, 'id' | 'created_at' | 'updated_at'>;
				Update: Partial<Omit<User, 'id' | 'created_at' | 'updated_at'>>;
			};
			shops: {
				Row: Shop;
				Insert: Omit<Shop, 'id' | 'created_at' | 'updated_at'>;
				Update: Partial<Omit<Shop, 'id' | 'created_at' | 'updated_at'>>;
			};
			products: {
				Row: Product;
				Insert: Omit<Product, 'id' | 'created_at' | 'updated_at'>;
				Update: Partial<Omit<Product, 'id' | 'created_at' | 'updated_at'>>;
			};
			tokens: {
				Row: Token;
				Insert: Omit<Token, 'id' | 'created_at'>;
				Update: Partial<Omit<Token, 'id' | 'created_at'>>;
			};
		};
	};
}

