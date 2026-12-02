import type { NextConfig } from "next";

const nextConfig: NextConfig = {
    images: {
        remotePatterns: [
            {
                protocol: "https",
                hostname: "bhakticenter.org",
            },
        ],
    },
};

export default nextConfig;