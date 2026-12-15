export default function manifest() {
  return {
    name: 'Unilorin CBT Practice',
    short_name: 'UIL CBT',
    description:
      'Read simplified lecture notes, preview course PDFs, drill shuffled CBT questions, and take 45-question timed mocks.',
    start_url: '/',
    display: 'standalone',
    background_color: '#f2f2f0',
    theme_color: '#171717',
    icons: [
      {
        src: '/icon-192.png',
        sizes: '192x192',
        type: 'image/png',
        purpose: 'any maskable',
      },
      {
        src: '/icon-512.png',
        sizes: '512x512',
        type: 'image/png',
        purpose: 'any maskable',
      },
      {
        src: '/icon.svg',
        sizes: 'any',
        type: 'image/svg+xml',
      },
    ],
  };
}
