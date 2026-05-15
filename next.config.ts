import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  serverExternalPackages: ['discord.js', '@discordjs/rest', '@discordjs/ws'],
  typescript: {
    ignoreBuildErrors: true,
  },
  turbopack: {},
  webpack: (config) => {
    config.externals.push({
      'bufferutil': 'commonjs bufferutil',
      'utf-8-validate': 'commonjs utf-8-validate',
      'zlib-sync': 'commonjs zlib-sync',
    });
    return config;
  },
};

export default nextConfig;
