/** @type {import('next').NextConfig} */
const nextConfig = {
  images: {
    formats: ['image/webp'],
    // Shopify-hosted product media, for when images move to the store.
    remotePatterns: [{ protocol: 'https', hostname: 'cdn.shopify.com' }],
  },
  poweredByHeader: false,
};
export default nextConfig;
