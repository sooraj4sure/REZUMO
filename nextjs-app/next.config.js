// /** @type {import('next').NextConfig} */
// const nextConfig = {
//   experimental: {
//     serverComponentsExternalPackages: ['@react-pdf/renderer', 'mongoose'],
//   },
//   images: {
//     domains: ['res.cloudinary.com'],
//   },
// };

// module.exports = nextConfig;
/** @type {import('next').NextConfig} */
const nextConfig = {
  serverExternalPackages: ["@react-pdf/renderer", "mongoose", "pdfkit"],
  images: {
    domains: ["res.cloudinary.com"],
  },
};

module.exports = nextConfig;
