/** @type {import('next').NextConfig} */
const nextConfig = {
  output: 'export', // سایت ایستا برای Cloudflare Pages
  images: { unoptimized: true }
};
export default nextConfig;
