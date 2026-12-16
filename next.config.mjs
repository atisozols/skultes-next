/** @type {import('next').NextConfig} */
const nextConfig = {
  experimental: {
    // The Wrapped image route reads its fonts and the logo from disk.
    outputFileTracingIncludes: {
      '/api/wrapped/card': ['./lib/wrapped/assets/**', './public/fonts/BakbakOne-Regular.ttf', './public/logo_red.png'],
    },
  },
};

export default nextConfig;
