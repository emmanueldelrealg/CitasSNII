/** @type {import('next').NextConfig} */
const nextConfig = {
  eslint: {
    // Suppress the custom-font warning during builds
    ignoreDuringBuilds: false,
    dirs: ["app", "components", "lib"],
  },
};

export default nextConfig;
