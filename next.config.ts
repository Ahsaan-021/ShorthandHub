import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // Pages that were removed: send visitors (and search engines) to the right place.
  async redirects() {
    return [
      { source: "/pricing", destination: "/", permanent: true },
      { source: "/practice", destination: "/", permanent: true },
      { source: "/dashboard/:path*", destination: "/", permanent: false },
      { source: "/auth/register", destination: "/", permanent: true },
    ];
  },
};

export default nextConfig;
