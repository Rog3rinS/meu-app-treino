/** @type {import('next').NextConfig} */
const nextConfig = {
  reactStrictMode: true,
  // Redirect /confirm to app deep link
  async redirects() {
    return [
      {
        source: '/auth/confirm',
        has: [
          {
            type: 'query',
            key: 'token_hash',
          },
          {
            type: 'query',
            key: 'type',
          },
        ],
        destination: 'neverdrop://auth/confirm?token_hash=:token_hash&type=:type',
        permanent: false,
      },
      {
        source: '/auth/reset',
        has: [
          {
            type: 'query',
            key: 'token_hash',
          },
        ],
        destination: 'neverdrop://auth/reset?token_hash=:token_hash',
        permanent: false,
      },
    ];
  },
};

module.exports = nextConfig;
