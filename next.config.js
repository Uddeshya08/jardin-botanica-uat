const checkEnvVariables = require("./check-env-variables")

checkEnvVariables()

/**
 * @type {import('next').NextConfig}
 */
const nextConfig = {
  reactStrictMode: true,
  async redirects() {
    return [
      { source: "/:path*", has: [{ type: "host", value: "jardinbotanica.com" }], destination: "https://www.jardinbotanica.com/:path*", permanent: true },
    ]
  },
  // Keep metadata in the initial head for crawlers, while retaining streaming for shoppers.
  htmlLimitedBots: /bot|crawler|spider|Google-InspectionTool|Screaming Frog|facebookexternalhit|facebookcatalog|WhatsApp|Twitter|Slack|Discord|LinkedIn|Pinterest|Skype|vkShare|W3C_Validator|quora link preview|Iframely|Embedly|reddit|ia_archiver|Baidu|Yandex|GoogleOther|Mediapartners-Google|AdsBot-Google|Slurp|sogou|tumblr|BingPreview|Yeti/i,
  logging: {
    fetches: {
      fullUrl: true,
    },
  },
  eslint: {
    ignoreDuringBuilds: true,
  },
  typescript: {
    ignoreBuildErrors: true,
  },
  images: {
    remotePatterns: [
      {
        protocol: "https",
        hostname: "images.ctfassets.net",
      },
      {
        protocol: "http",
        hostname: "localhost",
      },
      {
        protocol: "https",
        hostname: "medusa-public-images.s3.eu-west-1.amazonaws.com",
      },
      {
        protocol: "https",
        hostname: "medusa-server-testing.s3.amazonaws.com",
      },
      {
        protocol: "https",
        hostname: "medusa-server-testing.s3.us-east-1.amazonaws.com",
      },
      {
        protocol: "https",
        hostname: "jardin-botanica-uat.vercel.app",
        pathname: "/**",
      },
      {
        protocol: "http",
        hostname: "app.jardinbotanica.com",
        pathname: "/**",
      },
      {
        protocol: "https",
        hostname: "app.jardinbotanica.com",
        pathname: "/**",
      },
      {
        protocol: "http",
        hostname: "*.jardinbotanica.com",
        pathname: "/**",
      },
      {
        protocol: "https",
        hostname: "*.jardinbotanica.com",
        pathname: "/**",
      },
      {
        protocol: "https",
        hostname: "cdn.sanity.io",
        pathname: "/**",
      },
    ],
  },
}

module.exports = nextConfig
