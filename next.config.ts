import type { NextConfig } from "next";

/** GitHub Pages project site: https://khrrmmalik.github.io/mediasaver/ */
const useGithubPagesBase =
  process.env.NODE_ENV === "production" || process.env.GITHUB_PAGES === "true";

const basePath = useGithubPagesBase ? "/mediasaver" : "";

const nextConfig: NextConfig = {
  output: "export",
  basePath,
  assetPrefix: basePath || undefined,
  trailingSlash: true,
  images: {
    unoptimized: true,
  },
  env: {
    NEXT_PUBLIC_BASE_PATH: basePath,
  },
};

export default nextConfig;