import { S3Client, PutObjectCommand, DeleteObjectCommand, GetObjectCommand } from '@aws-sdk/client-s3';
import { getSignedUrl } from '@aws-sdk/s3-request-presigner';
import { config } from './config.js';
import sharp from 'sharp';

// DigitalOcean Spaces uses S3-compatible API
const s3Client = new S3Client({
	endpoint: config.spacesEndpoint,
	region: config.spacesRegion,
	credentials: {
		accessKeyId: config.spacesAccessKeyId,
		secretAccessKey: config.spacesSecretAccessKey
	},
	forcePathStyle: false // DigitalOcean Spaces uses virtual-hosted-style
});

export interface UploadOptions {
	width?: number;
	height?: number;
	quality?: number;
	format?: 'jpeg' | 'png' | 'webp';
}

/**
 * Upload a file to DigitalOcean Spaces
 */
export async function uploadFile(
	file: Buffer | Uint8Array,
	key: string,
	contentType: string,
	options?: UploadOptions
): Promise<string> {
	try {
		let processedFile = file;

		// Process image if options are provided
		if (options && (options.width || options.height || options.format)) {
			let image = sharp(file);

			if (options.width || options.height) {
				image = image.resize(options.width, options.height, {
					fit: 'cover',
					withoutEnlargement: true
				});
			}

			if (options.format) {
				image = image.toFormat(options.format, { quality: options.quality || 80 });
			} else {
				image = image.jpeg({ quality: options.quality || 80 });
			}

			processedFile = await image.toBuffer();
		}

		const command = new PutObjectCommand({
			Bucket: config.spacesBucket,
			Key: key,
			Body: processedFile,
			ContentType: contentType,
			ACL: 'public-read'
		});

		await s3Client.send(command);

		// Return the public URL
		return config.spacesCdnUrl
			? `${config.spacesCdnUrl}/${key}`
			: `${config.spacesEndpoint}/${config.spacesBucket}/${key}`;
	} catch (error) {
		console.error('Upload error:', error);
		throw error;
	}
}

/**
 * Delete a file from DigitalOcean Spaces
 */
export async function deleteFile(key: string): Promise<void> {
	try {
		const command = new DeleteObjectCommand({
			Bucket: config.spacesBucket,
			Key: key
		});

		await s3Client.send(command);
	} catch (error) {
		console.error('Delete error:', error);
		throw error;
	}
}

/**
 * Get a presigned URL for temporary access (if needed)
 */
export async function getPresignedUrl(key: string, expiresIn: number = 3600): Promise<string> {
	try {
		const command = new GetObjectCommand({
			Bucket: config.spacesBucket,
			Key: key
		});

		return await getSignedUrl(s3Client, command, { expiresIn });
	} catch (error) {
		console.error('Presigned URL error:', error);
		throw error;
	}
}

/**
 * Extract key from full URL
 */
export function extractKeyFromUrl(url: string): string {
	if (config.spacesCdnUrl && url.startsWith(config.spacesCdnUrl)) {
		return url.replace(config.spacesCdnUrl + '/', '');
	}
	if (url.includes(config.spacesBucket)) {
		const parts = url.split(config.spacesBucket + '/');
		return parts[1] || '';
	}
	return url;
}

