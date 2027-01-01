/** @type {import('next').NextConfig} */
const nextConfig = {
  reactStrictMode: true,
  pageExtensions: ['js', 'jsx', 'ts', 'tsx'],
  images: {
    domains: ['localhost', 'res.cloudinary.com', 'images.unsplash.com'],
    remotePatterns: [
      {
        protocol: 'http',
        hostname: 'localhost',
        port: '5001',
        pathname: '/uploads/**'
      }
    ]
  },
  async rewrites() {
    const backend = process.env.BACKEND_URL || 'http://localhost:5001';
    return [
      {
        source: '/api/backend/:path*',
        destination: `${backend}/api/:path*`
      }
    ];
  }
};

module.exports = nextConfig;