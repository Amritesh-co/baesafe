/** @type {import('next').NextConfig} */
const nextConfig = {
  // Hosted on Hostinger's managed Node.js runtime, which runs `npm run build`
  // then `npm start` (= `next start`). Leave `output` unset: no static export
  // (server actions, cookies, the webhook route and the server-only Shopify
  // token all need a live Node server) and no 'standalone' (the preset runs
  // `next start`, not `node server.js`).
  images: {
    formats: ['image/webp'],
    // Shopify-hosted product and content media.
    remotePatterns: [{ protocol: 'https', hostname: 'cdn.shopify.com' }],
  },
  // gzip responses from Next itself (the default, kept explicit so nobody
  // turns it off assuming the host compresses).
  compress: true,
  poweredByHeader: false,
};
export default nextConfig;
