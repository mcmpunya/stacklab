import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  allowedDevOrigins: [
    "127.0.0.1",
    "localhost",
    "preview-chat-db42be2b-13b6-4acc-9238-8205b196c6d6.space-z.ai",
    "*.space-z.ai",
    "stacklab.alwadykitchen.biz"
  ],
};

export default nextConfig;
