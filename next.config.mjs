const csp =
  "default-src 'self'; worker-src 'self' blob:; base-uri 'self'; object-src 'none'; frame-ancestors 'none'; frame-src https://www.google.com; form-action 'self'; img-src 'self' data: blob: https://*.google-analytics.com https://*.googletagmanager.com; style-src 'self' 'unsafe-inline'; script-src 'self' 'unsafe-inline' https://www.googletagmanager.com" +
  (process.env.NODE_ENV === "development" ? " 'unsafe-eval'" : "") +
  "; connect-src 'self' https://*.google-analytics.com https://*.analytics.google.com https://*.googletagmanager.com";
export default {
  devIndicators: false,
  poweredByHeader: false,
  images: { qualities: [75, 85] },
  async redirects() {
    return [
      {
        source: "/:path*",
        has: [{ type: "host", value: "sargarchitects\\.design" }],
        destination: "https://www.sargarchitects.design/:path*",
        permanent: true,
      },
      ...Object.entries({
        "/index.html": "/",
        "/about-us": "/about",
        "/contact-us": "/contact",
        "/blog": "/insights",
        "/portfolio": "/projects",
      }).map(([source, destination]) => ({
        source,
        destination,
        permanent: true,
      })),
    ];
  },
  async headers() {
    return [
      {
        source: "/:path*",
        headers: Object.entries({
          "Content-Security-Policy": csp,
          "X-Content-Type-Options": "nosniff",
          "X-Frame-Options": "DENY",
          "Referrer-Policy": "strict-origin-when-cross-origin",
          "Permissions-Policy": "camera=(), microphone=(), geolocation=()",
          "Strict-Transport-Security": "max-age=31536000",
        }).map(([key, value]) => ({ key, value })),
      },
    ];
  },
};
