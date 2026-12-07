/** @type {import('next').NextConfig} */
const nextConfig = {
  // Static project pages live in public/<name>/index.html; serve them at /<name>.
  // Old links to the self-hosted RAD paper (shared before it was on arXiv) now go to arXiv.
  async redirects() {
    return [
      { source: "/rad/RAD.pdf", destination: "https://arxiv.org/pdf/2611.38485", permanent: false },
    ];
  },
  async rewrites() {
    return [
      { source: "/rad", destination: "/rad/index.html" },
      // Conference landing page (QR code target).
      { source: "/hi", destination: "/hi/index.html" },
      // Unlisted committee scheduling page — delete this line and public/advancement/ to remove it.
      { source: "/advancement", destination: "/advancement/index.html" },
    ];
  },
}

module.exports = nextConfig
