/** @type {import('next').NextConfig} */
const nextConfig = {
  images: {
    domains: ['localhost', 'premufy.ir'],
    remotePatterns: [
      {
        protocol: 'https',
        hostname: '**',
      },
    ],
  },
}

module.exports = nextConfig

