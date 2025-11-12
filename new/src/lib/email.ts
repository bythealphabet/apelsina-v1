import { Resend } from 'resend';
import { config } from './config.js';

const resend = new Resend(config.resendApiKey);

export interface EmailOptions {
	to: string | string[];
	subject: string;
	html: string;
	from?: string;
}

export async function sendEmail(options: EmailOptions) {
	try {
		const { data, error } = await resend.emails.send({
			from: options.from || config.resendFromEmail,
			to: Array.isArray(options.to) ? options.to : [options.to],
			subject: options.subject,
			html: options.html
		});

		if (error) {
			console.error('Resend error:', error);
			throw error;
		}

		return data;
	} catch (error) {
		console.error('Email send error:', error);
		throw error;
	}
}

// Helper functions for common email templates
export async function sendConfirmationEmail(email: string, token: string) {
	const confirmationUrl = `${config.appUrl}/auth/confirm?token=${token}`;
	const html = `
		<h1>Account Activation</h1>
		<p>Please click the link below to activate your account:</p>
		<a href="${confirmationUrl}">${confirmationUrl}</a>
		<p>This link will expire in 10 minutes.</p>
	`;

	return sendEmail({
		to: email,
		subject: 'Account activation link',
		html
	});
}

export async function sendPasswordResetEmail(email: string, token: string) {
	const resetUrl = `${config.appUrl}/auth/reset-password?token=${token}`;
	const html = `
		<h1>Password Reset</h1>
		<p>Please click the link below to reset your password:</p>
		<a href="${resetUrl}">${resetUrl}</a>
		<p>This link will expire in 1 hour.</p>
		<p>If you didn't request this, please ignore this email.</p>
	`;

	return sendEmail({
		to: email,
		subject: 'Password Reset',
		html
	});
}

