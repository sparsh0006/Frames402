/** @type {import('next').NextConfig} */
const nextConfig = {
  images: {
    remotePatterns: [
      {
        protocol: 'https',
        hostname: 'via.placeholder.com',
      },
      {
        protocol: 'https',
        hostname: 'placehold.co', // ✅ Added reliable placeholder service
      },
      {
        protocol: 'https',
        hostname: 'gateway.pinata.cloud', // For real IPFS
      },
    ],
  },
}

module.exports = nextConfig