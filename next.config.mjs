/** @type {import('next').NextConfig} */
const nextConfig = {
  experimental: {
    agentUpgrade: "security",
  },
  allowedDevOrigins: ["10.62.89.173:3000", "10.62.89.173", "localhost:3000"],
  turbopack: {
    root: process.cwd(),
  },
  // firebase-admin uses native Node.js modules (gRPC, etc.) that cannot be
  // bundled by webpack. Mark it as external so Next.js requires it at runtime.
  serverExternalPackages: ["firebase-admin"],
  async redirects() {
    return [
      {
        source: '/emergency/hospitals/bengali-doctors',
        destination: '/emergency/hospitals/odia-doctors',
        permanent: true,
      },
      {
        source: '/emergency/hospitals/bengali-doctors/:path*',
        destination: '/emergency/hospitals/odia-doctors/:path*',
        permanent: true,
      },
      {
        source: '/emergency/hospitals/bengali-staff',
        destination: '/emergency/hospitals/odia-staff',
        permanent: true,
      },
      {
        source: '/emergency/hospitals/bengali-staff/:path*',
        destination: '/emergency/hospitals/odia-staff/:path*',
        permanent: true,
      },
      {
        source: '/emergency/hospitals/bengali-hospitals',
        destination: '/emergency/hospitals/odia-hospitals',
        permanent: true,
      },
    ];
  },
};

export default nextConfig;
