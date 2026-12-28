const NEXT_DEFAULT_HTML_LIMITED_BOTS =
  '[\\w-]+-Google|Google-[\\w-]+|Chrome-Lighthouse|Slurp|DuckDuckBot|baiduspider|yandex|sogou|bitlybot|tumblr|vkShare|quora link preview|redditbot|ia_archiver|Bingbot|BingPreview|applebot|facebookexternalhit|facebookcatalog|Twitterbot|LinkedInBot|Slackbot|Discordbot|WhatsApp|SkypeUriPreview|Yeti|googleweblight';

const SEARCH_AND_AI_BOTS =
  'Googlebot|GPTBot|OAI-SearchBot|ChatGPT-User|ClaudeBot|Claude-User|Claude-SearchBot|anthropic-ai|PerplexityBot|Perplexity-User|CCBot|Amazonbot|meta-externalagent|meta-externalfetcher|DuckAssistBot|MistralAI-User|cohere-ai|YouBot|Diffbot';

/** @type {import('next').NextConfig} */
const nextConfig = {
  reactStrictMode: true,

  htmlLimitedBots: new RegExp(`${NEXT_DEFAULT_HTML_LIMITED_BOTS}|${SEARCH_AND_AI_BOTS}`, 'i'),

  allowedDevOrigins: ['192.168.88.*'],

  images: {
    qualities: [25, 50, 70, 75, 85, 90, 100],
    remotePatterns: [
      {
        protocol: 'https',
        hostname: 'cdn.torqueblock.com',
      },
      {
        protocol: 'https',
        hostname: 'torqueblock.com',
      },
      {
        protocol: 'https',
        hostname: '**.torqueblock.com',
      },
      {
        protocol: 'https',
        hostname: 'i.postimg.cc',
      },
      {
        protocol: 'https',
        hostname: '**.postimg.cc',
      },
      {
        protocol: 'https',
        hostname: 'postimage.me',
      },
      {
        protocol: 'https',
        hostname: '**.postimage.me',
      },
    ],
  },

  async redirects() {
    return [
      {
        source: '/en-us',
        destination: '/',
        permanent: true,
      },
      {
        source: '/tyres/ceat-gripp-rad-steel/140-80-r17',
        destination: '/tyres/ceat-gripp-xl-rad-steel/140-80-r17',
        permanent: true,
      },
      {
        source: '/:path*',
        has: [
          {
            type: 'host',
            value: 'www.torqeblock.com',
          },
        ],
        destination: 'https://torqeblock.com/:path*',
        permanent: true,
      },
    ];
  },

  async headers() {
    const securityHeaders = [
      { key: 'X-Frame-Options', value: 'SAMEORIGIN' },
      { key: 'X-Content-Type-Options', value: 'nosniff' },
      { key: 'Strict-Transport-Security', value: 'max-age=63072000; includeSubDomains' },
      { key: 'Referrer-Policy', value: 'strict-origin-when-cross-origin' },
      { key: 'X-DNS-Prefetch-Control', value: 'on' },
      { key: 'Permissions-Policy', value: 'camera=(), microphone=()' },
    ];
    return [
      {
        source: '/:path*',
        headers: securityHeaders,
      },
    ];
  },
};

export default nextConfig;