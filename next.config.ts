import type { NextConfig } from 'next'

const nextConfig: NextConfig = {
  /* config options here */
  experimental: {
    optimizePackageImports: ['@radix-ui/react-icons', 'lucide-react']
  },
  webpack: (config) => {
    // Handle PDF.js worker
    config.resolve.alias.canvas = false
    config.resolve.alias.encoding = false
    return config
  }
}

export default nextConfig