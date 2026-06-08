/** @type {import('next').NextConfig} */
const nextConfig = {
  reactStrictMode: true,
  async redirects() {
    return [
      {
        source: '/community',
        destination: '/bugbounty',
        permanent: true,
      },
      {
        source: '/community/:id',
        destination: '/bugbounty/:id',
        permanent: true,
      },
    ]
  },
  images: {
    // Современные форматы: avif (самый лёгкий) с фолбэком на webp.
    // next/image сам отдаёт нужный формат под браузер пользователя.
    formats: ['image/avif', 'image/webp'],
    // Долго кэшируем оптимизированные варианты (31 день), чтобы next start
    // не пересжимал одну и ту же картинку на каждый запрос.
    minimumCacheTTL: 60 * 60 * 24 * 31,
    deviceSizes: [360, 480, 640, 750, 828, 1080, 1200, 1440, 1920, 2048],
    imageSizes: [16, 24, 32, 48, 64, 96, 128, 256, 384],
    domains: ['picsum.photos', 'www.figma.com'],
    remotePatterns: [
      {
        protocol: 'https',
        hostname: 'picsum.photos',
      },
      {
        protocol: 'https',
        hostname: 'www.figma.com',
      },
    ],
  },
  webpack: (config, { webpack }) => {
    const path = require('path')
    const fontMock = path.resolve(__dirname, 'src/lib/font-mock.js')

    config.resolve.fallback = {
      ...config.resolve.fallback,
      fs: false,
    }

    // Без сети к fonts.gstatic.com build падает — подменяем next/font/google на локальный mock
    config.resolve.alias = {
      ...config.resolve.alias,
      'next/font/google': fontMock,
    }
    config.plugins.push(
      new webpack.NormalModuleReplacementPlugin(/^next\/font\/google$/, fontMock),
    )

    return config
  },
  // Позволяем build продолжать даже при ошибках шрифтов
  onDemandEntries: {
    maxInactiveAge: 25 * 1000,
    pagesBufferLength: 2,
  },
}

module.exports = nextConfig
