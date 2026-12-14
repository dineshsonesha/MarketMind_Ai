/** @type {import("next").NextConfig} */
const nextConfig = {
  images: {
    domains: ["img.clerk.com", "www.gravatar.com", "logo.clearbit.com"],
  },
  env: {
    NEXT_PUBLIC_APP_NAME: "MarketMind AI",
  },
};

export default nextConfig;
