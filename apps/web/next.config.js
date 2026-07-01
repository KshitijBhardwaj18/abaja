/** @type {import('next').NextConfig} */
const BACKEND_API_URL =
	process.env.NEXT_PUBLIC_API_URL ?? 'http://localhost:3001';
const nextConfig = {
	transpilePackages: ['@repo/ui'],
	reactStrictMode: false,
	images: {
		remotePatterns: [
			{
				protocol: 'https',
				hostname: '*',
			},
		],
	},
	async rewrites() {
		return [
			{
				source: '/api/:path*',
				destination: `${BACKEND_API_URL}/api/:path*`,
			},
		];
	},
};

export default nextConfig;
