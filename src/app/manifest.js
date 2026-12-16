export default function manifest() {
  return {
    name: 'Unilorin Exam Prep',
    short_name: 'UIL Prep',
    description:
      'Read detailed lecture guides, preview course PDFs, practice objective CBT drills, German short-answer questions, and written theory exams.',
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
