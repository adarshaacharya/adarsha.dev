import { withContentlayer } from "next-contentlayer2";

/** @type {import('next').NextConfig} */
const nextConfig = {
  reactStrictMode: true,
  cacheComponents: true,
  turbopack: {},

  redirects: async () => {
    return [
      {
        source: "/resume",
        destination:
          "https://docs.google.com/document/d/1jVX1D--iSqTOtFp_wR7tGbtvLeZIu9AAiQSf3bc0-fY/edit?usp=sharing",
        permanent: true,
      },
      {
        source: "/call",
        destination: "https://cal.com/adarshaacharya/book-a-call",
        permanent: false,
      },
      {
        source: "/blog/category/react-nextjs",
        destination: "/blog/category/frontend",
        permanent: true,
      },
    ];
  },

  rewrites: async () => {
    return [
      {
        source: "/blog/:slug.md",
        destination: "/api/blog/:slug/markdown",
      },
    ];
  },
};

export default withContentlayer(nextConfig);
