import type { NextConfig } from 'next';

// Сторінка збирається зі статичної оболонки, кешованих і динамічних частин
const config: NextConfig = {
  cacheComponents: true,
  partialPrefetching: true, // посилання заздалегідь завантажують лише оболонку
};
export default config;
