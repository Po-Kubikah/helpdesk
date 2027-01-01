import type { NextConfig } from 'next';

const config: NextConfig = {
  // Сторінка збирається зі статичної оболонки, кешованих і динамічних частин
  cacheComponents: true,
  partialPrefetching: true, // посилання заздалегідь завантажують лише оболонку
  poweredByHeader: false,
  headers: () =>
    Promise.resolve([
      {
        source: '/:path*',
        headers: [
          // Чужий сайт не покаже нашу сторінку у своїй рамці
          {
            key: 'Content-Security-Policy',
            value: "frame-ancestors 'none'; base-uri 'self'; object-src 'none'",
          },
          { key: 'X-Content-Type-Options', value: 'nosniff' },
          { key: 'Referrer-Policy', value: 'same-origin' },
        ],
      },
    ]),
};
export default config;
