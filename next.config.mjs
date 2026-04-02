/** @type {import('next').NextConfig} */
const nextConfig = {
  // Static export for GitHub Pages
  output: "export",

  // GitHub Pages serves from /CitasSNII/
  basePath: "/CitasSNII",
  assetPrefix: "/CitasSNII",

  // Required for static export (no server-side image optimization)
  images: {
    unoptimized: true,
  },

  eslint: {
    ignoreDuringBuilds: false,
    dirs: ["app", "components", "lib"],
  },
};

export default nextConfig;
